import { useMemo, useState } from 'react'
import { examDate } from '@/features/plan/state'
import { usePlanStore } from '@/features/plan/store'
import { useScheduleData } from '@/features/schedule/useScheduleData'
import { useDayBoundary, useProfile } from '@/features/settings/profile'
import { useSubjects } from '@/features/subjects/api'
import type { SubjectWithAssessments } from '@/features/subjects/model'
import { addDays, localDay, type LocalDate } from '@/lib/day'
import { matchSubject } from '@/lib/import'
import { withImport } from '@/lib/import/dryRun'
import { adviseSlots, diffSchedules, type SlotAdvice } from '@/lib/import/slots'
import type { StudyPlanDraft } from '@/lib/import/studyPlan'
import {
  reviewStudyPlan,
  slotDues,
  userSlots,
  type ReviewModule,
  type StudyPlanReview,
} from '@/lib/import/studyPlanReview'
import {
  busyEventsOn,
  capFor,
  classesOn,
  freeSlotsOn,
  type DayInput,
  type Slot,
} from '@/lib/schedule'
import { feasibility, plan, type PlanDay, type PlannedBlock } from '@/lib/scheduler'
import { useExistingImport, type ExistingImport } from './api'
import { dayMinutesOf } from './store'

export type ImportExam =
  | { assessmentId: string; on: LocalDate; title: string }
  | { on: LocalDate; title: string; start: string | null }
  | null

export interface ImportModel {
  subjectName: string
  subject: SubjectWithAssessments | null
  exam: ImportExam
  eveReview: boolean
  dayMinutes: number
  existing: ExistingImport | null
  review: StudyPlanReview
}

/** The review of a draft: subject, exam, "1 dan" and modules against an earlier import. */
export function useImportModel(
  draft: StudyPlanDraft,
  overrides: { dayMinutes: number | null; include: Record<string, boolean> },
): ImportModel {
  const subjects = (useSubjects().data ?? []).filter((s) => !s.archived)
  const profile = useProfile().data
  const boundary = useDayBoundary()
  const subjectName =
    draft.modules[0]?.subject_name ?? draft.anchors[0]?.subject_name ?? draft.title
  const subjectId = matchSubject({ subject_id: null, subject_name: subjectName }, subjects)
  const subject = subjects.find((s) => s.id === subjectId) ?? null
  const existing = useExistingImport(subjectId).data ?? null
  const dayMinutes = overrides.dayMinutes ?? dayMinutesOf(draft, profile?.daily_cap_min ?? [])

  const review = useMemo(() => {
    const r = reviewStudyPlan(draft, { dayMinutes, existing: existing?.modules ?? [] })
    return {
      ...r,
      modules: r.modules.map((m) =>
        m.key in overrides.include ? { ...m, include: overrides.include[m.key]! } : m,
      ),
    }
  }, [draft, dayMinutes, existing, overrides.include])

  const [today] = useState(() => localDay(new Date(), boundary))
  const anchor = draft.anchors.find((a) => a.kind === 'exam' && a.on !== null)
  let exam: ImportExam = null
  if (anchor) {
    const same = subject?.assessments.find((a) => examDate(a, boundary) === anchor.on)
    exam = same
      ? { assessmentId: same.id, on: anchor.on!, title: same.title }
      : { on: anchor.on!, title: anchor.title, start: anchor.start }
  } else if (subject) {
    const next = subject.assessments
      .filter((a) => !a.passed && !a.contingent && examDate(a, boundary) > today)
      .sort((a, b) => (a.at < b.at ? -1 : 1))[0]
    if (next) exam = { assessmentId: next.id, on: examDate(next, boundary), title: next.title }
  }
  return {
    subjectName,
    subject,
    exam,
    eveReview: draft.anchors.some((a) => a.kind === 'eve_review'),
    dayMinutes,
    existing,
    review,
  }
}

export interface SlotModel {
  slots: ReturnType<typeof userSlots>
  advice: SlotAdvice
  /** Classes, busy time and clashes per slot key. */
  checks: Map<string, SlotAdvice['checks'][number]>
  /** The dry run of the Hoot schedule with the given pins; null until the plan is loaded. */
  hoot: { blocks: PlannedBlock[]; diff: ReturnType<typeof diffSchedules> } | null
}

/**
 * "Tvoji termini": the choice marked in advance (every slot pinned, checked against free time,
 * classes, busy time and feasibility) and the dry run with the current pins.
 */
export function useSlotModel(
  draft: StudyPlanDraft,
  model: ImportModel,
  pinned: ReadonlySet<string>,
): SlotModel {
  const planModel = usePlanStore((s) => s.model)
  const schedule = useScheduleData()
  const boundary = useDayBoundary()
  const subjectId = model.subject?.id ?? 'import:subject'
  const included = model.review.modules.filter((m) => m.include || m.existingId)

  return useMemo(() => {
    const slots = userSlots(draft.slots)
    const input = (on: LocalDate): DayInput => schedule.dayInput(on)
    const ctx = {
      free: (on: LocalDate): Slot[] => freeSlotsOn(on, input(on)),
      classes: (on: LocalDate): Slot[] => {
        const i = input(on)
        return classesOn(on, i.entries, i.periods).filter((e) => !i.cancelledEntryIds?.has(e.id))
      },
      busy: (on: LocalDate): Slot[] => {
        const i = input(on)
        return busyEventsOn(on, i.events ?? [], i.feeds ?? [], i.timeZone ?? boundary.timeZone)
      },
    }
    const run = (pins: ReadonlySet<string>) => {
      if (!planModel) return null
      const state = planModel.built.state
      const last = state.days.at(-1)?.date ?? state.from
      const until = model.exam?.on ?? last
      const extraDays: PlanDay[] = []
      for (let d = addDays(last, 1); d < until; d = addDays(d, 1))
        extraDays.push({
          date: d,
          slots: ctx.free(d),
          cap: capFor(d, input(d)),
          lectureSubjectIds: [],
        })
      return withImport(state, {
        subjectId,
        exam: !model.exam
          ? null
          : 'assessmentId' in model.exam
            ? { goalId: model.exam.assessmentId }
            : { on: model.exam.on },
        modules: included,
        slots: draft.slots,
        pinned: pins,
        dues: slotDues(included as ReviewModule[], draft.slots, pins),
        extraDays,
      })
    }
    const allPinned = run(new Set(slots.map((s) => s.key)))
    const shortfall = allPinned ? feasibility(allPinned).shortfall : 0
    const advice = adviseSlots(slots, { ...ctx, shortfall, examOn: model.exam?.on ?? null })
    const current = run(pinned)
    let hoot: SlotModel['hoot'] = null
    if (current) {
      const blocks = plan(current).blocks.filter((b) => b.subjectId === subjectId)
      const fixed = current.fixed
        .filter((f) => f.subjectId === subjectId && f.id.startsWith('import-slot:'))
        .map((f) => ({ onDate: f.onDate, startMin: f.startMin }))
      hoot = { blocks, diff: diffSchedules(slots, [...blocks, ...fixed], pinned) }
    }
    return { slots, advice, checks: new Map(advice.checks.map((c) => [c.key, c])), hoot }
    // Recomputed when the plan, the pins or the review change.
  }, [draft, model.exam, included, pinned, planModel, schedule, subjectId, boundary.timeZone])
}
