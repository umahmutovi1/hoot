import { describe, expect, it } from 'vitest'
import { adviseSlots, diffSchedules, type UserSlot } from './slots'

const h = (x: number) => x * 60
const slot = (key: string, on: string, from: number, to: number): UserSlot => ({
  key,
  on,
  startMin: h(from),
  endMin: h(to),
})

const ctx = {
  free: () => [{ startMin: h(8), endMin: h(20) }],
  classes: (on: string) => (on === '2026-11-10' ? [{ startMin: h(12), endMin: h(14) }] : []),
  busy: (on: string) => (on === '2026-11-11' ? [{ startMin: h(17), endMin: h(18) }] : []),
  shortfall: 0,
  examOn: '2026-11-20',
}

describe('adviseSlots', () => {
  it('keeps the user’s slots when they fit free time and the plan is feasible', () => {
    const a = adviseSlots([slot('a', '2026-11-10', 9, 11), slot('b', '2026-11-11', 9, 11)], ctx)
    expect(a.choice).toBe('mine')
    expect(a.reason).toMatchObject({ overClass: 0, outside: 0, shortfall: 0, examOn: null })
  })

  it('lets Hoot schedule when slots overlap classes, with the count as the reason', () => {
    const a = adviseSlots([slot('a', '2026-11-10', 11, 13), slot('b', '2026-11-11', 9, 11)], ctx)
    expect(a.choice).toBe('hoot')
    expect(a.reason.overClass).toBe(1)
    expect(a.checks.find((c) => c.key === 'a')).toMatchObject({ overClass: true, outside: false })
  })

  it('counts busy time, time outside availability and clashes', () => {
    const a = adviseSlots(
      [
        slot('a', '2026-11-11', 17, 19),
        slot('b', '2026-11-12', 6, 7),
        slot('c', '2026-11-13', 9, 11),
        slot('d', '2026-11-13', 10, 12),
      ],
      ctx,
    )
    expect(a.reason).toMatchObject({ overBusy: 1, outside: 1, clash: 2 })
    expect(a.choice).toBe('hoot')
  })

  it('lets Hoot schedule when the plan does not fit with every slot pinned', () => {
    const a = adviseSlots([slot('a', '2026-11-10', 9, 11)], { ...ctx, shortfall: 240 })
    expect(a.choice).toBe('hoot')
    expect(a.reason).toMatchObject({ shortfall: 240, examOn: '2026-11-20' })
  })

  it('has nothing to keep without slots', () => {
    expect(adviseSlots([], ctx).choice).toBe('hoot')
  })
})

describe('diffSchedules', () => {
  it('counts kept, moved and added blocks', () => {
    const slots = [
      slot('a', '2026-11-10', 9, 11),
      slot('b', '2026-11-11', 9, 11),
      slot('c', '2026-11-12', 9, 11),
    ]
    const blocks = [
      { onDate: '2026-11-10', startMin: h(9) },
      { onDate: '2026-11-11', startMin: h(15) },
      { onDate: '2026-11-13', startMin: h(9) },
      { onDate: '2026-11-14', startMin: h(9) },
    ]
    expect(diffSchedules(slots, blocks, new Set(['c']))).toEqual({ kept: 2, moved: 1, added: 2 })
  })
})
