/**
 * Which exams of a subject the plan prepares for (PRD "Ispiti i obim gradiva" → "Samo ako
 * zatreba", and "Dopune, 2. nov 2026" → "Kako je prošla?", "Popravni ili integralni").
 *
 * A regular exam is active until it is passed. A contingent one ("samo ako zatreba": a makeup or
 * an integral) is a candidate once an earlier attempt failed: a result below the threshold, an
 * annulled result, or "Nisam" on the card (`outcome = 'failed'`, no points needed). When a failed
 * partial has both a makeup and an integral, the user picks one with `activated` (true on the
 * chosen, false on the other); until then the plan takes the nearer one. A declined exam is a
 * candidate again once the chosen one fails too.
 */
import type { GradeItemKind } from './index'

export type ExamOutcome = 'passed' | 'failed'

export interface AttemptExam {
  id: string
  kind: GradeItemKind
  /** ISO timestamp of the (earliest) exam day. */
  at: string
  contingent: boolean
  /** Makeups: the exam they repeat. */
  retakeOf: string | null
  /** Stored "Položeno". */
  passed: boolean
  outcome: ExamOutcome | null
  /** Contingent exams: null = by the rule, true = chosen, false = declined. */
  activated: boolean | null
  resultPoints: number | null
  resultMax: number | null
  annulled: boolean
  passMinPct: number | null
}

export interface AttemptDays {
  /** Local `yyyy-MM-dd` of today. */
  today: string
  /** Local `yyyy-MM-dd` of an exam timestamp. */
  dayOf: (at: string) => string
}

export function examPassed(e: AttemptExam): boolean {
  return e.passed || e.outcome === 'passed'
}

/** The attempt is over and did not pass: "Nisam", an annulled result or one not marked passed. */
export function examFailed(e: AttemptExam): boolean {
  if (examPassed(e)) return false
  if (e.outcome === 'failed' || e.annulled) return true
  return e.resultPoints !== null
}

const isIntegral = (e: AttemptExam) => e.contingent && e.kind !== 'makeup' && !e.retakeOf

/** Contingent exams the rule asks for: a makeup of a failed exam, an integral after any failure. */
function ruleNeeded(e: AttemptExam, exams: readonly AttemptExam[]): boolean {
  if (e.retakeOf) {
    const target = exams.find((x) => x.id === e.retakeOf)
    return target !== undefined && examFailed(target)
  }
  return exams.some((x) => x.id !== e.id && !x.contingent && examFailed(x))
}

/**
 * `activated` as the rule reads it: a declined exam counts as unanswered again once an exam the
 * user chose (in the same subject) failed.
 */
function effectiveActivated(e: AttemptExam, exams: readonly AttemptExam[]): boolean | null {
  if (e.activated !== false) return e.activated
  const chosenFailed = exams.some((x) => x.contingent && x.activated === true && examFailed(x))
  return chosenFailed ? null : false
}

function byDay(days: AttemptDays) {
  return (a: AttemptExam, b: AttemptExam) =>
    days.dayOf(a.at).localeCompare(days.dayOf(b.at)) || a.id.localeCompare(b.id)
}

interface Candidates {
  makeups: AttemptExam[]
  integrals: AttemptExam[]
}

/** Upcoming contingent exams the rule asks for that are still open (not declined, not passed). */
function candidatesOf(exams: readonly AttemptExam[], days: AttemptDays): Candidates {
  const open = exams.filter(
    (e) =>
      e.contingent &&
      !examPassed(e) &&
      !examFailed(e) &&
      days.dayOf(e.at) >= days.today &&
      effectiveActivated(e, exams) !== false &&
      (effectiveActivated(e, exams) === true || ruleNeeded(e, exams)),
  )
  const sort = byDay(days)
  return {
    makeups: open.filter((e) => !isIntegral(e)).sort(sort),
    integrals: open.filter(isIntegral).sort(sort),
  }
}

/**
 * Ids of the exams the plan prepares for. Dates are not checked for regular exams (the plan
 * keeps only upcoming days anyway); contingent ones must still be ahead to be chosen.
 */
export function activeExamIds(exams: readonly AttemptExam[], days: AttemptDays): Set<string> {
  const active = new Set<string>()
  for (const e of exams) if (!e.contingent && !examPassed(e)) active.add(e.id)

  const { makeups, integrals } = candidatesOf(exams, days)
  const chosen = (e: AttemptExam) => effectiveActivated(e, exams) === true
  if (makeups.length === 0 || integrals.length === 0) {
    for (const e of [...makeups, ...integrals]) active.add(e.id)
    return active
  }
  // Both a makeup and an integral: the chosen ones, else the nearer kind.
  const picked = [...makeups, ...integrals].filter(chosen)
  if (picked.length > 0) {
    for (const e of picked) active.add(e.id)
    // An integral was chosen: it covers everything, the makeups wait. A makeup was chosen: other
    // makeups the rule asks for (another failed partial) still count.
    if (!picked.some(isIntegral)) for (const e of makeups) active.add(e.id)
    return active
  }
  const nearest = [...makeups, ...integrals].sort(byDay(days))[0]!
  for (const e of isIntegral(nearest) ? integrals.slice(0, 1) : makeups) active.add(e.id)
  return active
}

/**
 * "Popravni ili integralni?": asked when a makeup and an integral both wait for a failed exam and
 * none of them was chosen. Returns the nearest of each; null when there is nothing to ask.
 */
export function attemptChoice(
  exams: readonly AttemptExam[],
  days: AttemptDays,
): { makeup: AttemptExam; integral: AttemptExam } | null {
  const { makeups, integrals } = candidatesOf(exams, days)
  if (makeups.length === 0 || integrals.length === 0) return null
  if ([...makeups, ...integrals].some((e) => effectiveActivated(e, exams) === true)) return null
  return { makeup: makeups[0]!, integral: integrals[0]! }
}

/**
 * `activated` values to save for a choice: true on the chosen exam, false on the other. Exams
 * already declined earlier keep false.
 */
export function chooseAttempt(
  choice: { makeup: AttemptExam; integral: AttemptExam },
  chosenId: string,
): { id: string; activated: boolean }[] {
  return [choice.makeup, choice.integral].map((e) => ({ id: e.id, activated: e.id === chosenId }))
}
