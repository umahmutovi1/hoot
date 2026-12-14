import { describe, expect, it } from 'vitest'
import {
  activeExamIds,
  attemptChoice,
  chooseAttempt,
  examFailed,
  examPassed,
  type AttemptExam,
} from './attempts'

const days = { today: '2026-11-10', dayOf: (at: string) => at.slice(0, 10) }

function exam(patch: Partial<AttemptExam> & { id: string }): AttemptExam {
  return {
    kind: 'partial',
    at: '2026-10-20T09:00:00Z',
    contingent: false,
    retakeOf: null,
    passed: false,
    outcome: null,
    activated: null,
    resultPoints: null,
    resultMax: null,
    annulled: false,
    passMinPct: null,
    ...patch,
  }
}

// I partial (past), II partial (ahead), makeup of I (12 Dec) and integral (28 Jan).
const I = exam({ id: 'I' })
const II = exam({ id: 'II', at: '2026-11-18T09:00:00Z' })
const makeup = exam({
  id: 'M',
  kind: 'makeup',
  retakeOf: 'I',
  contingent: true,
  at: '2026-12-12T09:00:00Z',
})
const integral = exam({ id: 'Int', kind: 'integral', contingent: true, at: '2027-01-28T09:00:00Z' })
const ids = (s: Set<string>) => [...s].sort()

describe('examPassed / examFailed', () => {
  it('reads the stored flag, the card answer and the result', () => {
    expect(examPassed(exam({ id: 'a', outcome: 'passed' }))).toBe(true)
    expect(examFailed(exam({ id: 'a', outcome: 'failed' }))).toBe(true)
    expect(examFailed(exam({ id: 'a', resultPoints: 8, resultMax: 20 }))).toBe(true)
    expect(examFailed(exam({ id: 'a', resultPoints: 18, resultMax: 20, passed: true }))).toBe(false)
    expect(examFailed(exam({ id: 'a', annulled: true }))).toBe(true)
    expect(examFailed(exam({ id: 'a' }))).toBe(false)
  })
})

describe('activeExamIds', () => {
  it('keeps regular exams until passed and contingent ones out without a failure', () => {
    expect(ids(activeExamIds([I, II, makeup, integral], days))).toEqual(['I', 'II'])
    const passed = { ...I, outcome: 'passed' as const }
    expect(ids(activeExamIds([passed, II, makeup, integral], days))).toEqual(['II'])
  })

  it('"Nisam" without points activates the next attempt', () => {
    const failed = { ...I, outcome: 'failed' as const }
    expect(ids(activeExamIds([failed, II, makeup], days))).toEqual(['I', 'II', 'M'])
    expect(ids(activeExamIds([failed, II, integral], days))).toEqual(['I', 'II', 'Int'])
  })

  it('takes the nearer of a makeup and an integral until the user picks', () => {
    const failed = { ...I, outcome: 'failed' as const }
    expect(activeExamIds([failed, II, makeup, integral], days).has('M')).toBe(true)
    expect(activeExamIds([failed, II, makeup, integral], days).has('Int')).toBe(false)
    const lateMakeup = { ...makeup, at: '2027-02-10T09:00:00Z' }
    const active = activeExamIds([failed, II, lateMakeup, integral], days)
    expect(active.has('Int')).toBe(true)
    expect(active.has('M')).toBe(false)
  })

  it('follows the choice, and a declined exam stays out', () => {
    const failed = { ...I, outcome: 'failed' as const }
    const all = [failed, II, { ...makeup, activated: false }, { ...integral, activated: true }]
    const active = activeExamIds(all, days)
    expect(active.has('Int')).toBe(true)
    expect(active.has('M')).toBe(false)
  })

  it('offers the declined exam again when the chosen one fails', () => {
    const failed = { ...I, outcome: 'failed' as const }
    const chosenFailed = { ...makeup, activated: true, outcome: 'failed' as const }
    const declined = { ...integral, activated: false }
    expect(activeExamIds([failed, II, chosenFailed, declined], days).has('Int')).toBe(true)
  })

  it('a manual activation counts without a failure', () => {
    expect(activeExamIds([I, II, { ...integral, activated: true }], days).has('Int')).toBe(true)
  })

  it('never picks a candidate whose day is over', () => {
    const failed = { ...I, outcome: 'failed' as const }
    const pastMakeup = { ...makeup, at: '2026-11-01T09:00:00Z' }
    const active = activeExamIds([failed, II, pastMakeup, integral], days)
    expect(active.has('M')).toBe(false)
    expect(active.has('Int')).toBe(true)
  })
})

describe('attemptChoice', () => {
  it('asks only when both a makeup and an integral wait and none is chosen', () => {
    const failed = { ...I, outcome: 'failed' as const }
    const choice = attemptChoice([failed, II, makeup, integral], days)
    expect(choice?.makeup.id).toBe('M')
    expect(choice?.integral.id).toBe('Int')
    expect(attemptChoice([I, II, makeup, integral], days)).toBeNull()
    expect(attemptChoice([failed, II, makeup], days)).toBeNull()
    const chosen = [failed, II, { ...makeup, activated: true }, { ...integral, activated: false }]
    expect(attemptChoice(chosen, days)).toBeNull()
  })

  it('writes true on the chosen exam and false on the other', () => {
    const failed = { ...I, outcome: 'failed' as const }
    const choice = attemptChoice([failed, II, makeup, integral], days)!
    expect(chooseAttempt(choice, 'Int')).toEqual([
      { id: 'M', activated: false },
      { id: 'Int', activated: true },
    ])
  })
})
