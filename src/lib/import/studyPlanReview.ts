// Review of a ready-made study plan (Sprint 19, PRD "Gotov plan učenja"): what is new, changed or
// unchanged against an earlier import (merged by label, as other imports), what a re-import
// archives, and the soft deadlines unpinned slots give. Nothing is written here.
import type { StudySlot, StudyTask } from '@shared/schemas.ts'
import type { LocalDate } from '@/lib/day'
import type { ProposalStatus } from './index'
import { moduleDue, taskMinutes, toMin, type StudyPlanDraft } from './studyPlan'
import type { UserSlot } from './slots'

export interface ExistingTask {
  id: string
  label: string | null
  title: string
  minutes: number | null
}

export interface ExistingModule {
  id: string
  /** The module label is the source title's key (`sources.title` starts with it). */
  label: string
  title: string
  dueOn: LocalDate | null
  tasks: ExistingTask[]
}

export interface ReviewTask {
  key: string
  label: string
  title: string
  kind: StudyTask['kind']
  minutes: number | null
  /** Split from the module budget (learnable), not written for the task. */
  estimated: boolean
  quote: string | null
  existingId: string | null
}

export interface ReviewModule {
  key: string
  label: string
  title: string
  subjectName: string
  status: ProposalStatus
  include: boolean
  existingId: string | null
  due: LocalDate | null
  dueQuote: string | null
  minutes: number | null
  budgetQuote: string | null
  tasks: ReviewTask[]
}

export interface StudyPlanReview {
  modules: ReviewModule[]
  /** Modules of the earlier import missing now: archived on save, never deleted. */
  archived: ExistingModule[]
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

/**
 * Modules in the plan's order with minutes per task ("1 dan" = `dayMinutes`), pace dates and
 * status against an earlier import of the same plan (by module label, tasks by label).
 */
export function reviewStudyPlan(
  draft: StudyPlanDraft,
  opts: { dayMinutes: number; existing: ExistingModule[] },
): StudyPlanReview {
  const startsOn = draft.starts_on
  const seen = new Set<string>()
  const modules = draft.modules.map((m, i): ReviewModule => {
    const old = opts.existing.find((e) => norm(e.label) === norm(m.label)) ?? null
    if (old) seen.add(old.id)
    const minutes = taskMinutes(m, opts.dayMinutes)
    const tasks: ReviewTask[] = (
      m.tasks.length > 0
        ? m.tasks
        : // A module without tasks is learned as one unit.
          [{ label: m.label, title: m.title, kind: 'reading' as const, budget: m.budget }]
    ).map((t, j) => {
      const own = m.tasks.length > 0 ? minutes[j]! : null
      const prev = old?.tasks.find((x) => x.label !== null && norm(x.label) === norm(t.label))
      return {
        key: `${i}:${j}`,
        label: t.label,
        title: t.title,
        kind: t.kind,
        minutes:
          own?.minutes ??
          (m.tasks.length === 0 ? moduleMinutesOf(m.budget, opts.dayMinutes) : null),
        estimated: own?.estimated ?? false,
        quote: t.budget.quote,
        existingId: prev?.id ?? null,
      }
    })
    const due = moduleDue(m, startsOn)
    const total = tasks.every((t) => t.minutes === null)
      ? null
      : tasks.reduce((s, t) => s + (t.minutes ?? 0), 0)
    const status: ProposalStatus = !old
      ? 'new'
      : old.title !== m.title ||
          old.dueOn !== due ||
          tasks.length !== old.tasks.length ||
          tasks.some((t) => {
            const prev = old.tasks.find((x) => x.id === t.existingId)
            return !prev || prev.title !== t.title || prev.minutes !== t.minutes
          })
        ? 'changed'
        : 'unchanged'
    return {
      key: `m${i}`,
      label: m.label,
      title: m.title,
      subjectName: m.subject_name,
      status,
      include: status !== 'unchanged',
      existingId: old?.id ?? null,
      due,
      dueQuote: m.pace.quote,
      minutes: total,
      budgetQuote: m.budget.quote,
      tasks,
    }
  })
  return { modules, archived: opts.existing.filter((e) => !seen.has(e.id)) }
}

function moduleMinutesOf(
  b: StudyPlanDraft['modules'][number]['budget'],
  dayMinutes: number,
): number | null {
  if (b.amount === null || b.unit === null) return null
  return Math.round(b.amount * (b.unit === 'minutes' ? 1 : b.unit === 'hours' ? 60 : dayMinutes))
}

/** The user's own slots, keyed by date, start and module (a re-import merges by this key). */
export function userSlots(slots: StudySlot[]): (UserSlot & { slot: StudySlot })[] {
  return slots.map((s) => ({
    key: slotKey(s),
    on: s.on,
    startMin: toMin(s.start),
    endMin: toMin(s.end),
    slot: s,
  }))
}

export function slotKey(s: Pick<StudySlot, 'on' | 'start' | 'module_label'>): string {
  return `${s.on} ${s.start} ${s.module_label ?? ''}`.trim().slice(0, 200)
}

/**
 * Soft deadlines from slots that are not pinned (their work goes into the pace): a slot naming
 * tasks gives those tasks its date; a slot naming only its module gives the module's tasks the
 * date of the module's last such slot. The earliest date wins when several apply. Keys are
 * `ReviewTask.key`.
 */
export function slotDues(
  modules: ReviewModule[],
  slots: StudySlot[],
  pinned: ReadonlySet<string>,
): Map<string, LocalDate> {
  const out = new Map<string, LocalDate>()
  const set = (key: string, on: LocalDate) => {
    const prev = out.get(key)
    if (!prev || on < prev) out.set(key, on)
  }
  const lastForModule = new Map<string, LocalDate>()
  for (const s of slots) {
    if (pinned.has(slotKey(s)) || !s.module_label) continue
    const m = modules.find((x) => norm(x.label) === norm(s.module_label!))
    if (!m) continue
    if (s.task_labels.length > 0) {
      for (const l of s.task_labels) {
        const t = m.tasks.find((x) => norm(x.label) === norm(l))
        if (t) set(t.key, s.on)
      }
    } else {
      const prev = lastForModule.get(m.key)
      if (!prev || s.on > prev) lastForModule.set(m.key, s.on)
    }
  }
  for (const [mk, on] of lastForModule) {
    const m = modules.find((x) => x.key === mk)!
    for (const t of m.tasks) if (!out.has(t.key)) set(t.key, on)
  }
  return out
}

/** Minutes of a slot, for the manual block a pinned slot becomes. */
export function slotMinutes(s: StudySlot): number {
  return Math.max(0, toMin(s.end) - toMin(s.start))
}
