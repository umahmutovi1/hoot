// "Hoot raspored" in "Tvoji termini" (Sprint 19): the current scheduler state with the import as
// it would be saved, for a dry run of `plan()` (which also places times). Nothing is written.
import type { StudySlot } from '@shared/schemas.ts'
import type { LocalDate } from '@/lib/day'
import type { FixedBlock, PlanDay, PlanState, PlanUnit } from '@/lib/scheduler'
import { slotKey, slotMinutes, type ReviewModule } from './studyPlanReview'
import { toMin } from './studyPlan'

export interface DryRunImport {
  subjectId: string
  /** The exam the plan prepares for: an existing goal's id, or a new date from the plan. */
  exam: { goalId: string } | { on: LocalDate } | null
  modules: ReviewModule[]
  slots: StudySlot[]
  pinned: ReadonlySet<string>
  /** Soft deadlines of tasks from unpinned slots (`slotDues()`), by task key. */
  dues: ReadonlyMap<string, LocalDate>
  /** Days after the current state's last day, up to a new exam (free time and cap). */
  extraDays?: PlanDay[]
  /** Minutes of a task the plan gives no budget for (Hoot's own estimate). */
  defaultMinutes?: number
}

const earlier = (a: LocalDate | null, b: LocalDate | undefined) =>
  b === undefined ? a : a === null || b < a ? b : a

export const importUnitId = (taskKey: string) => `import:${taskKey}`
export const importSlotId = (key: string) => `import-slot:${key}`

/**
 * The state with the import applied: the modules' tasks as sequential units (replacing the units
 * of modules imported before), the exam, and pinned slots as manual blocks that reserve the
 * minutes of their module's tasks in order.
 */
export function withImport(state: PlanState, imp: DryRunImport): PlanState {
  const replaced = new Set(imp.modules.flatMap((m) => (m.existingId ? [m.existingId] : [])))
  const kept = state.units.filter((u) => !replaced.has(u.sourceId))
  const added: PlanUnit[] = []
  imp.modules.forEach((m, mi) => {
    m.tasks.forEach((t, ti) =>
      added.push({
        id: importUnitId(t.key),
        subjectId: imp.subjectId,
        sourceId: m.existingId ?? `import:${m.key}`,
        // After everything the subject already has, in the plan's order.
        order: 900_000_000 + mi * 1000 + ti,
        kind: t.kind === 'questions' ? 'question' : 'chapter',
        level: 0,
        minutes: t.minutes ?? imp.defaultMinutes ?? 60,
        difficulty: 3,
        confidence: null,
        questionCount: 0,
        pageStart: null,
        pageEnd: null,
        nextReviewOn: null,
        coveredOn: null,
        tracked: false,
        sequential: true,
        softDue: earlier(m.due, imp.dues.get(t.key)),
      }),
    )
  })
  const ids = added.map((u) => u.id)

  const subjects = state.subjects.some((s) => s.id === imp.subjectId)
    ? state.subjects
    : [
        ...state.subjects,
        {
          id: imp.subjectId,
          priority: 3,
          mode: 'regular' as const,
          campaignStartOn: null,
          boostUntil: null,
          requiredShare: null,
        },
      ]

  let goals = state.goals.map((g) => ({
    ...g,
    unitIds: g.unitIds.filter((id) => kept.some((u) => u.id === id)),
  }))
  let goalId: string | null = null
  if (imp.exam && 'goalId' in imp.exam) {
    goalId = imp.exam.goalId
    goals = goals.map((g) => (g.id === goalId ? { ...g, unitIds: [...g.unitIds, ...ids] } : g))
  } else if (imp.exam) {
    goalId = 'import:exam'
    goals = [
      ...goals,
      {
        id: goalId,
        subjectId: imp.subjectId,
        kind: 'exam',
        on: imp.exam.on,
        unitIds: ids,
        minutes: 0,
      },
    ]
  }

  // A pinned slot takes the minutes of its tasks (named ones, else the module's) in order.
  const left = new Map(added.map((u) => [u.id, u.minutes]))
  const fixed: FixedBlock[] = []
  for (const s of [...imp.slots].sort((a, b) => (a.on + a.start < b.on + b.start ? -1 : 1))) {
    if (!imp.pinned.has(slotKey(s))) continue
    const m = imp.modules.find((x) => x.label === s.module_label)
    const tasks = m
      ? s.task_labels.length > 0
        ? m.tasks.filter((t) => s.task_labels.includes(t.label))
        : m.tasks
      : []
    let room = slotMinutes(s)
    const units: FixedBlock['units'] = []
    for (const t of tasks) {
      const id = importUnitId(t.key)
      const take = Math.min(room, left.get(id) ?? 0)
      if (take <= 0) continue
      units.push({ unitId: id, minutes: take })
      left.set(id, left.get(id)! - take)
      room -= take
    }
    fixed.push({
      id: importSlotId(slotKey(s)),
      subjectId: imp.subjectId,
      goalId,
      onDate: s.on,
      startMin: toMin(s.start),
      minutes: slotMinutes(s),
      kind: 'learn',
      origin: 'user',
      units,
    })
  }

  return {
    ...state,
    subjects,
    units: [...kept, ...added],
    goals,
    fixed: [...state.fixed, ...fixed],
    days: [
      ...state.days,
      ...(imp.extraDays ?? []).filter((d) => !state.days.some((x) => x.date === d.date)),
    ],
  }
}
