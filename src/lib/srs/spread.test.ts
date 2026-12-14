import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { addDays, diffDays } from '@/lib/day'
import { SPREAD_MAX_DAYS, spreadFirstChecks } from './spread'

const today = '2026-11-02'
const ids = (n: number) => Array.from({ length: n }, (_, i) => `u${i}`)

describe('spreadFirstChecks', () => {
  it('spreads from the day after tomorrow to the day before the exam, earlier chapters first', () => {
    const days = spreadFirstChecks(ids(4), today, '2026-11-10')
    expect([...days.values()]).toEqual(['2026-11-04', '2026-11-05', '2026-11-07', '2026-11-08'])
  })

  it('never spans more than 21 days, with or without an exam', () => {
    const far = spreadFirstChecks(ids(60), today, '2027-02-01')
    const values = [...far.values()]
    expect(values.at(-1)! <= addDays(today, 2 + SPREAD_MAX_DAYS - 1)).toBe(true)
    expect([...spreadFirstChecks(ids(3), today, null).values()].at(-1)).toBe('2026-11-18')
  })

  it('puts everything on the first day when the exam is too close', () => {
    expect(new Set(spreadFirstChecks(ids(5), today, '2026-11-03').values())).toEqual(
      new Set(['2026-11-04']),
    )
  })

  it('is ordered, inside the window and no denser than needed (property)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 80 }), fc.integer({ min: 0, max: 60 }), (n, gap) => {
        const exam = addDays(today, gap)
        const values = [...spreadFirstChecks(ids(n), today, exam).values()]
        const first = addDays(today, 2)
        const span = Math.max(1, Math.min(SPREAD_MAX_DAYS, diffDays(first, exam)))
        const perDay = new Map<string, number>()
        values.forEach((d, i) => {
          expect(d >= first).toBe(true)
          if (i > 0) expect(d >= values[i - 1]!).toBe(true)
          perDay.set(d, (perDay.get(d) ?? 0) + 1)
        })
        expect(Math.max(...perDay.values())).toBeLessThanOrEqual(Math.ceil(n / span))
      }),
    )
  })
})
