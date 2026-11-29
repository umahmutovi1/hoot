import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { addDays } from '@/lib/day'
import type { Energy } from '@/lib/energy'
import { mergeSlots } from '@/lib/schedule'
import { inputHash, plan, type PlanState, type PlanUnit } from '.'
import { days, exam, FROM, state, subject, units } from './fixtures'

// Sprint 19, imported plan (PRD "Gotov plan učenja"): the modules of an imported source are
// learned in their order, and the plan's pace gives soft deadlines.

const day = (n: number) => addDays(FROM, n)

/** First and last day each unit is learned (learning blocks only). */
function learnDays(s: PlanState) {
  const out = new Map<string, { first: string; last: string }>()
  for (const b of plan(s).blocks) {
    if (b.kind !== 'learn' && b.kind !== 'questions') continue
    for (const u of b.units) {
      const x = out.get(u.unitId)
      if (!x) out.set(u.unitId, { first: b.onDate, last: b.onDate })
      else {
        if (b.onDate < x.first) x.first = b.onDate
        if (b.onDate > x.last) x.last = b.onDate
      }
    }
  }
  return out
}

describe('plan: imported plan', () => {
  it('learns an imported source in its order even when later units look more urgent', () => {
    const list = units('a', 6, 90).map((u, i) => ({
      ...u,
      sequential: true,
      // Later units are harder and rated with low confidence: without the rule they would move.
      difficulty: 5 - i,
      level: i >= 3 ? 1 : 0,
      confidence: i >= 3 ? 1 : null,
    }))
    const s = state({
      subjects: [subject('a')],
      units: list,
      goals: [
        exam(
          'e1',
          'a',
          day(10),
          list.map((u) => u.id),
        ),
      ],
      days: days(12, undefined, 120).map((d, i) => (i % 2 ? { ...d, energy: 'low' as Energy } : d)),
    })
    const seen = learnDays(s)
    for (let i = 1; i < list.length; i++) {
      const prev = seen.get(list[i - 1]!.id)
      const cur = seen.get(list[i]!.id)
      if (prev && cur) expect(cur.first >= prev.last).toBe(true)
    }
  })

  it('aims at a module’s soft deadline when there is room', () => {
    const list = units('a', 4, 60).map((u) => ({ ...u, sequential: true }))
    // Module 1 (units 1–2) by day 2, the rest only by the exam.
    const paced = list.map((u, i) => (i < 2 ? { ...u, softDue: day(2) } : u))
    const base = {
      subjects: [subject('a'), subject('b')],
      goals: [
        exam(
          'e1',
          'a',
          day(14),
          list.map((u) => u.id),
        ),
        exam(
          'e2',
          'b',
          day(6),
          units('b', 4, 60).map((u) => u.id),
        ),
      ],
      days: days(15, undefined, 120),
      settings: { ...state().settings, maxSubjectsPerDay: 2 },
    }
    const seen = learnDays(state({ ...base, units: [...paced, ...units('b', 4, 60)] }))
    expect(seen.get(list[1]!.id)!.last <= day(2)).toBe(true)
    // Without the pace the earlier exam of the other subject goes first.
    const plain = learnDays(state({ ...base, units: [...list, ...units('b', 4, 60)] }))
    expect(plain.get(list[1]!.id)!.last > day(2)).toBe(true)
  })

  it('a later module’s earlier date pulls the earlier modules with it', () => {
    const list = units('a', 3, 60).map((u, i) => ({
      ...u,
      sequential: true,
      softDue: i === 2 ? day(1) : null,
    }))
    const s = state({
      subjects: [subject('a')],
      units: list,
      goals: [
        exam(
          'e1',
          'a',
          day(10),
          list.map((u) => u.id),
        ),
      ],
      days: days(11, undefined, 240),
    })
    const seen = learnDays(s)
    for (const u of list) expect(seen.get(u.id)!.last <= day(1)).toBe(true)
  })

  it('imported units always count as required work', () => {
    const list = units('a', 6, 60).map((u) => ({ ...u, sequential: true }))
    const s = state({
      subjects: [subject('a', { priority: 1 })],
      units: list,
      goals: [
        exam(
          'e1',
          'a',
          day(10),
          list.map((u) => u.id),
        ),
      ],
      days: days(11, undefined, 240),
    })
    expect(plan(s).blocks.every((b) => !b.optional)).toBe(true)
  })
})

describe('plan: imported plan invariants', () => {
  const arb = fc
    .record({
      count: fc.integer({ min: 2, max: 12 }),
      minutes: fc.array(fc.integer({ min: 15, max: 150 }), { minLength: 12, maxLength: 12 }),
      levels: fc.array(fc.constantFrom(0, 0, 1, 2), { minLength: 12, maxLength: 12 }),
      difficulty: fc.array(fc.integer({ min: 1, max: 5 }), { minLength: 12, maxLength: 12 }),
      due: fc.array(fc.option(fc.integer({ min: 0, max: 20 }), { nil: null }), {
        minLength: 12,
        maxLength: 12,
      }),
      others: fc.integer({ min: 0, max: 8 }),
      examOn: fc.integer({ min: 3, max: 20 }),
      otherExamOn: fc.integer({ min: 2, max: 20 }),
      caps: fc.array(fc.integer({ min: 0, max: 300 }), { minLength: 21, maxLength: 21 }),
      low: fc.array(fc.boolean(), { minLength: 21, maxLength: 21 }),
      maxSubjects: fc.integer({ min: 1, max: 2 }),
      campaign: fc.boolean(),
    })
    .map((r): PlanState => {
      const imported: PlanUnit[] = units('a', r.count).map((u, i) => ({
        ...u,
        minutes: r.minutes[i]!,
        level: r.levels[i]!,
        difficulty: r.difficulty[i]!,
        sequential: true,
        softDue: r.due[i] === null ? null : day(r.due[i]!),
      }))
      const other = units('b', r.others, 60)
      return state({
        subjects: [subject('a', { mode: r.campaign ? 'campaign' : 'regular' }), subject('b')],
        units: [...imported, ...other],
        goals: [
          exam(
            'e1',
            'a',
            day(r.examOn),
            imported.map((u) => u.id),
          ),
          ...(other.length
            ? [
                exam(
                  'e2',
                  'b',
                  day(r.otherExamOn),
                  other.map((u) => u.id),
                ),
              ]
            : []),
        ],
        days: Array.from({ length: 21 }, (_, i) => ({
          date: day(i),
          slots: mergeSlots([{ startMin: 8 * 60, endMin: 22 * 60 }]),
          cap: r.caps[i]!,
          lectureSubjectIds: [],
          ...(r.low[i] ? { energy: 'low' as Energy } : {}),
        })),
        settings: { ...state().settings, maxSubjectsPerDay: r.maxSubjects },
      })
    })

  it('a unit of an imported source is never learned before the units ahead of it', () => {
    fc.assert(
      fc.property(arb, (s) => {
        const seen = learnDays(s)
        const list = s.units.filter((u) => u.sequential).sort((a, b) => a.order - b.order)
        for (let j = 1; j < list.length; j++)
          for (let i = 0; i < j; i++) {
            const a = seen.get(list[i]!.id)
            const b = seen.get(list[j]!.id)
            if (a && b) expect(b.first >= a.last).toBe(true)
          }
      }),
      { numRuns: 200 },
    )
  })

  it('the pace and the order flag are part of the input hash', () => {
    fc.assert(
      fc.property(arb, (s) => {
        const first = s.units.find((u) => u.sequential)!
        const paced = {
          ...s,
          units: s.units.map((u) => (u === first ? { ...u, softDue: day(40) } : u)),
        }
        const free = {
          ...s,
          units: s.units.map((u) => (u === first ? { ...u, sequential: false } : u)),
        }
        expect(inputHash(paced)).not.toBe(inputHash(s))
        expect(inputHash(free)).not.toBe(inputHash(s))
      }),
      { numRuns: 30 },
    )
  })
})
