import { activeExamsOf, examDate, roughScopeRows } from '@/features/plan/state'
import type { SubjectWithAssessments } from '@/features/subjects/model'
import type { DayBoundary, LocalDate } from '@/lib/day'
import { subtreeLeaves } from '@/lib/progress'
import { scopeOf } from '@/lib/progress/scope'
import {
  activeUnits,
  measureOf,
  scopeExamOf,
  toScopeRows,
  type AssessmentUnit,
  type SourceWithUnits,
  type Unit,
} from './model'

export interface CaughtUpTop {
  unit: Unit
  /** Leaves under it in the scope of an active exam, in source order. */
  leafIds: string[]
}

export interface CaughtUpSource {
  source: SourceWithUnits
  /** Top-level units with material still ahead ("do pogl. X"). */
  tops: CaughtUpTop[]
  /** Every in-scope leaf in order (rough chips take a share of these). */
  leafIds: string[]
  /** The nearest active exam this material is for. */
  exam: { title: string; on: LocalDate }
}

export interface CaughtUpModel {
  sources: CaughtUpSource[]
  /** Deadline of each in-scope leaf: the earliest upcoming active exam covering it. */
  examDayOf: Map<string, LocalDate>
  units: Map<string, Unit>
}

/**
 * What "Dokle si stigla?" asks about (PRD "Dopune, 2. nov 2026"): only material in the scope of
 * the subject's active upcoming exams, so the gradivo of a passed partial is never asked. Scope as
 * the plan reads it: rows, `scope_all`, makeups inheriting their exam and rough sources split
 * over the partials.
 */
export function caughtUpModel(
  subject: SubjectWithAssessments,
  sources: SourceWithUnits[],
  scope: AssessmentUnit[],
  today: LocalDate,
  boundary: DayBoundary,
): CaughtUpModel {
  const active = activeExamsOf(subject, today, boundary)
  const exams = subject.assessments
    .filter((a) => active.has(a.id) && !a.archived_at)
    .map((a) => ({ a, on: examDate(a, boundary) }))
    .filter((x) => x.on >= today)
    .sort((x, y) => (x.on < y.on ? -1 : x.on > y.on ? 1 : 0))
  const partials = subject.assessments
    .filter((a) => a.kind === 'partial' && !a.scope_all && !a.contingent)
    .sort((x, y) => x.at.localeCompare(y.at))

  const units = new Map<string, Unit>()
  const ordered = new Map<string, Unit[]>()
  for (const s of sources) {
    const list = activeUnits(s)
    ordered.set(s.id, list)
    for (const u of list) units.set(u.id, u)
  }
  const progress = (list: Unit[]) =>
    list.map((u) => ({ id: u.id, parentId: u.parent_id, level: u.level, minutes: 0 }))
  const leavesOfSource = (s: SourceWithUnits) => {
    const list = ordered.get(s.id)!
    const all = progress(list)
    return list.filter((u) => u.parent_id === null).flatMap((t) => subtreeLeaves(all, t.id))
  }

  const rows = toScopeRows(scope)
  const extra = sources
    .filter((s) => s.is_rough)
    .flatMap((s) => roughScopeRows(leavesOfSource(s), partials, rows))
  const scopeUnits = [...units.values()].map((u) => ({ id: u.id, parentId: u.parent_id }))
  const examDayOf = new Map<string, LocalDate>()
  const examOf = new Map<string, { title: string; on: LocalDate }>()
  for (const { a, on } of exams) {
    const scoped = scopeExamOf(a, subject.assessments)
    const ids = scopeOf({ id: scoped.id, scopeAll: scoped.scope_all }, scopeUnits, [
      ...rows,
      ...extra,
    ])
    for (const id of ids) {
      if (examDayOf.has(id)) continue
      examDayOf.set(id, on)
      examOf.set(id, { title: a.title, on })
    }
  }

  const out: CaughtUpSource[] = []
  // Exam questions are not "covered" in order; they come from the plan and the recall gate.
  for (const s of sources.filter((x) => measureOf(x) !== 'questions')) {
    const list = ordered.get(s.id)!
    const all = progress(list)
    const tops = list
      .filter((u) => u.parent_id === null)
      .map((unit) => ({
        unit,
        leafIds: subtreeLeaves(all, unit.id)
          .map((l) => l.id)
          .filter((id) => examDayOf.has(id)),
      }))
      .filter((t) => t.leafIds.length > 0)
    if (tops.length === 0) continue
    const leafIds = tops.flatMap((t) => t.leafIds)
    const exam = leafIds.map((id) => examOf.get(id)!).reduce((a, b) => (b.on < a.on ? b : a))
    out.push({ source: s, tops, leafIds, exam })
  }
  return { sources: out, examDayOf, units }
}
