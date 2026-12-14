import { describe, expect, it } from 'vitest'
import { caughtUpPatches, coveredUpTo, roughCovered, type CaughtUpUnit } from './caughtUp'

const unit = (id: string, patch: Partial<CaughtUpUnit> = {}): CaughtUpUnit => ({
  id,
  level: 0,
  nextReviewOn: null,
  completedAt: null,
  examDay: '2026-11-18',
  ...patch,
})

describe('caught up', () => {
  it('marks the leaves up to the tapped chapter', () => {
    const tops = [
      { id: 'c6', leafIds: ['c6.1', 'c6.2'] },
      { id: 'c7', leafIds: ['c7'] },
      { id: 'c8', leafIds: ['c8'] },
    ]
    expect(coveredUpTo(tops, 'c7')).toEqual(['c6.1', 'c6.2', 'c7'])
    expect(coveredUpTo(tops, null)).toEqual([])
  })

  it('rough chips cover a share of the parts', () => {
    const parts = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8']
    expect(roughCovered(parts, 'none')).toEqual([])
    expect(roughCovered(parts, 'quarter')).toEqual(['p1', 'p2'])
    expect(roughCovered(parts, 'half')).toHaveLength(4)
    expect(roughCovered(parts, 'most')).toHaveLength(6)
  })

  it('"Pročitala sam" sets level 1 by hand without a check', () => {
    const patches = caughtUpPatches([unit('a'), unit('b')], 'read', '2026-11-02', 'T')
    expect(patches).toEqual([
      { id: 'a', level: 1, level_source: 'manual', completed_at: 'T' },
      { id: 'b', level: 1, level_source: 'manual', completed_at: 'T' },
    ])
  })

  it('"Znam ga" sets level 2 and spreads the first checks before each exam', () => {
    const units = [
      unit('a'),
      unit('b'),
      unit('c', { examDay: '2026-11-06' }),
      unit('d', { level: 2, completedAt: 'old' }),
    ]
    const patches = caughtUpPatches(units, 'know', '2026-11-02', 'T')
    expect(patches.map((p) => p.id)).toEqual(['a', 'b', 'c'])
    expect(patches.every((p) => p.level === 2 && p.level_source === 'manual')).toBe(true)
    const on = Object.fromEntries(patches.map((p) => [p.id, p.next_review_on]))
    expect(on.a! < on.b!).toBe(true)
    expect(on.b! < '2026-11-18').toBe(true)
    expect(on.c).toBe('2026-11-04')
  })

  it('never lowers a unit or moves an earlier check later', () => {
    const patches = caughtUpPatches(
      [unit('a', { level: 1, completedAt: 'x', nextReviewOn: '2026-11-03' })],
      'know',
      '2026-11-02',
      'T',
    )
    expect(patches).toEqual([{ id: 'a', level: 2, level_source: 'manual' }])
    expect(caughtUpPatches([unit('a', { level: 3 })], 'read', '2026-11-02', 'T')).toEqual([])
  })
})
