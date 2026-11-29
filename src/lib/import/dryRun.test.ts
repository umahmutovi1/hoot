import { describe, expect, it } from 'vitest'
import type { StudySlot } from '@shared/schemas.ts'
import { addDays } from '@/lib/day'
import { plan } from '@/lib/scheduler'
import { days, FROM, state, subject } from '@/lib/scheduler/fixtures'
import { importSlotId, importUnitId, withImport } from './dryRun'
import { slotKey, type ReviewModule } from './studyPlanReview'

const day = (n: number) => addDays(FROM, n)

const module = (i: number, minutes: number[], due: string | null = null): ReviewModule => ({
  key: `m${i}`,
  label: `Modul ${i + 1}`,
  title: `Modul ${i + 1}`,
  subjectName: 'Stručni',
  status: 'new',
  include: true,
  existingId: null,
  due,
  dueQuote: null,
  minutes: minutes.reduce((a, b) => a + b, 0),
  budgetQuote: null,
  tasks: minutes.map((m, j) => ({
    key: `${i}:${j}`,
    label: `${j + 1}`,
    title: `Zadatak ${j + 1}`,
    kind: 'reading' as const,
    minutes: m,
    estimated: false,
    quote: null,
    existingId: null,
  })),
})

const slot = (n: number, start: string, end: string, label: string): StudySlot => ({
  on: day(n),
  start,
  end,
  subject_name: null,
  module_label: label,
  task_labels: [],
  quote: null,
})

describe('withImport', () => {
  const base = state({ subjects: [subject('a')], days: days(14, undefined, 180) })
  const modules = [module(0, [60, 60]), module(1, [90], day(5))]
  const slots = [slot(1, '18:00', '19:30', 'Modul 1'), slot(3, '18:00', '20:00', 'Modul 2')]

  it('a new subject and exam: the tasks are planned in order before the exam', () => {
    const s = withImport(base, {
      subjectId: 'x',
      exam: { on: day(10) },
      modules,
      slots,
      pinned: new Set(),
      dues: new Map(),
    })
    expect(s.units.filter((u) => u.sequential).map((u) => u.id)).toEqual([
      importUnitId('0:0'),
      importUnitId('0:1'),
      importUnitId('1:0'),
    ])
    expect(s.goals.find((g) => g.id === 'import:exam')!.unitIds).toHaveLength(3)
    const planned = plan(s).blocks.flatMap((b) => b.units.map((u) => u.unitId))
    expect(planned).toContain(importUnitId('1:0'))
  })

  it('a pinned slot is a manual block with its time, taking its module’s tasks in order', () => {
    const s = withImport(base, {
      subjectId: 'x',
      exam: { on: day(10) },
      modules,
      slots,
      pinned: new Set([slotKey(slots[0]!)]),
      dues: new Map(),
    })
    const block = s.fixed.find((b) => b.id === importSlotId(slotKey(slots[0]!)))!
    expect(block).toMatchObject({ onDate: day(1), startMin: 18 * 60, minutes: 90, origin: 'user' })
    expect(block.units).toEqual([
      { unitId: importUnitId('0:0'), minutes: 60 },
      { unitId: importUnitId('0:1'), minutes: 30 },
    ])
    const r = plan(s)
    expect(r.blocks.some((b) => b.units.some((u) => u.unitId === importUnitId('0:0')))).toBe(false)
  })

  it('a re-import replaces the units of the modules it had', () => {
    const old = state({
      subjects: [subject('a')],
      days: days(14),
      units: [
        {
          ...state().units[0]!,
          id: 'old',
          subjectId: 'a',
          sourceId: 'src-1',
        },
      ].filter(Boolean),
    })
    const s = withImport(old, {
      subjectId: 'a',
      exam: null,
      modules: [{ ...module(0, [60]), existingId: 'src-1' }],
      slots: [],
      pinned: new Set(),
      dues: new Map([['0:0', day(2)]]),
    })
    expect(s.units.map((u) => u.id)).toEqual([importUnitId('0:0')])
    expect(s.units[0]).toMatchObject({ sourceId: 'src-1', softDue: day(2) })
  })
})
