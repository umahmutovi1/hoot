import { describe, expect, it } from 'vitest'
import type { StudyModule } from '@shared/schemas.ts'
import {
  budgetMinutes,
  moduleDue,
  moduleMinutes,
  paceStatus,
  parseBudget,
  parseClock,
  parseDate,
  parseIcsPlan,
  parseTable,
  taskKind,
  taskMinutes,
} from './studyPlan'

const none = { amount: null, unit: null, quote: null }
const pace = { due_on: null, day_from: null, day_to: null, week: null, quote: null }

function mod(over: Partial<StudyModule> = {}): StudyModule {
  return {
    subject_name: 'Pravosudni',
    label: 'Modul 1',
    title: 'Ustavno pravo',
    budget: none,
    pace,
    tasks: [],
    ...over,
  }
}

describe('budgets', () => {
  it('reads "1 dan" as the plan day', () => {
    expect(budgetMinutes({ amount: 2, unit: 'days', quote: '2 dana' }, 240)).toBe(480)
    expect(budgetMinutes({ amount: 1.5, unit: 'hours', quote: '1,5 h' }, 240)).toBe(90)
    expect(budgetMinutes(none, 240)).toBeNull()
  })

  it('splits a module budget over tasks without one, by kind, and marks it estimated', () => {
    const m = mod({
      budget: { amount: 4, unit: 'hours', quote: '4 h' },
      tasks: [
        { label: '1', title: 'Čitanje', kind: 'reading', budget: none },
        { label: '2', title: 'Video', kind: 'video', budget: none },
        {
          label: '3',
          title: 'Test',
          kind: 'test',
          budget: { amount: 30, unit: 'minutes', quote: '30 min' },
        },
      ],
    })
    const list = taskMinutes(m, 240)
    expect(list[2]).toEqual({ label: '3', minutes: 30, estimated: false })
    // 210 min left: reading 1 : video 0.6.
    expect(list[0]).toMatchObject({ minutes: 130, estimated: true })
    expect(list[1]).toMatchObject({ minutes: 80, estimated: true })
    expect(moduleMinutes(m, 240)).toBe(240)
  })

  it('leaves tasks empty when nothing is written (never invented)', () => {
    const m = mod({ tasks: [{ label: '1', title: 'Čitanje', kind: 'reading', budget: none }] })
    expect(taskMinutes(m, 240)[0]!.minutes).toBeNull()
    expect(moduleMinutes(m, 240)).toBeNull()
  })

  it('parses budget cells, with the header’s unit for a bare number', () => {
    expect(parseBudget('3 h')).toMatchObject({ amount: 3, unit: 'hours' })
    expect(parseBudget('1,5 sati')).toMatchObject({ amount: 1.5, unit: 'hours' })
    expect(parseBudget('90 min')).toMatchObject({ amount: 90, unit: 'minutes' })
    expect(parseBudget('2 dana')).toMatchObject({ amount: 2, unit: 'days' })
    expect(parseBudget('2', 'hours')).toMatchObject({ amount: 2, unit: 'hours' })
    expect(parseBudget('')).toEqual(none)
  })
})

describe('pace', () => {
  it('gives a module its soft deadline from a date, plan days or a week', () => {
    expect(moduleDue(mod({ pace: { ...pace, due_on: '2026-11-14' } }), null)).toBe('2026-11-14')
    expect(moduleDue(mod({ pace: { ...pace, day_from: 4, day_to: 6 } }), '2026-11-02')).toBe(
      '2026-11-07',
    )
    expect(moduleDue(mod({ pace: { ...pace, week: 2 } }), '2026-11-02')).toBe('2026-11-15')
    expect(moduleDue(mod({ pace: { ...pace, week: 2 } }), null)).toBeNull()
  })

  it('says how many plan days ahead or behind, and where each is', () => {
    const modules = [
      { label: 'Modul 1', minutes: 240, due: '2026-11-03', done: 240 },
      { label: 'Modul 2', minutes: 240, due: '2026-11-04', done: 0 },
      { label: 'Modul 3', minutes: 240, due: '2026-11-05', done: 0 },
    ]
    expect(paceStatus(modules, '2026-11-05', 240)).toEqual({
      days: -1,
      plannedModule: 'Modul 3',
      currentModule: 'Modul 2',
    })
    const ahead = modules.map((m) => ({ ...m, done: m.minutes }))
    expect(paceStatus(ahead, '2026-11-04', 240)!.days).toBe(2)
    expect(paceStatus(modules, '2026-11-04', 240)!.days).toBe(0)
    expect(
      paceStatus(
        modules.map((m) => ({ ...m, due: null })),
        '2026-11-04',
        240,
      ),
    ).toBeNull()
  })
})

describe('pasted table', () => {
  const opts = { subjectName: 'Pravosudni ispit', title: 'Moj plan', year: 2026 }

  it('reads a ChatGPT-style markdown table into modules, tasks, pace and slots', () => {
    const text = [
      '| Dan | Modul | Zadatak | Tip | Sati | Datum | Vrijeme |',
      '|---|---|---|---|---|---|---|',
      '| 1–2 | Modul 1 | Ustav, čl. 1–50 | čitanje | 3 | | |',
      '| 1–2 | Modul 1 | Predavanje 1 | video | 1,5 | | |',
      '| 3 | Modul 2 | Test iz ustavnog | test | 1 | 12. 11. | 9:00–11:00 |',
    ].join('\n')
    const plan = parseTable(text, opts)!
    expect(plan.modules.map((m) => m.label)).toEqual(['Modul 1', 'Modul 2'])
    expect(plan.modules[0]!.tasks).toHaveLength(2)
    expect(plan.modules[0]!.tasks[1]).toMatchObject({
      kind: 'video',
      budget: { amount: 1.5, unit: 'hours' },
    })
    expect(plan.modules[0]!.pace).toMatchObject({ day_from: 1, day_to: 2 })
    expect(plan.slots).toEqual([
      expect.objectContaining({
        on: '2026-11-12',
        start: '09:00',
        end: '11:00',
        module_label: 'Modul 2',
      }),
    ])
  })

  it('reads CSV with quoted cells and separate start and end columns', () => {
    const text = [
      'Module;Task;Hours;Date;Start;End',
      'M1;"Read ch. 1; notes";2;2026-11-10;09:00;11:00',
      'M1;Quiz 1;0,5;;;',
    ].join('\n')
    const plan = parseTable(text, opts)!
    expect(plan.modules[0]!.tasks.map((t) => t.title)).toEqual(['Read ch. 1; notes', 'Quiz 1'])
    expect(plan.modules[0]!.tasks[1]!.kind).toBe('test')
    expect(plan.slots[0]).toMatchObject({ on: '2026-11-10', start: '09:00', end: '11:00' })
  })

  it('gives up when the columns are not clear', () => {
    expect(parseTable('a,b\n1,2', opts)).toBeNull()
    expect(parseTable('Modul', opts)).toBeNull()
  })

  it('parses dates, clocks and kinds', () => {
    expect(parseDate('10. 11. 2026', 2025)).toBe('2026-11-10')
    expect(parseDate('10.11.', 2026)).toBe('2026-11-10')
    expect(parseDate('31.13.', 2026)).toBeNull()
    expect(parseClock('9.30')).toBe('09:30')
    expect(parseClock('14h')).toBe('14:00')
    expect(taskKind('Pogledaj snimak')).toBe('video')
    expect(taskKind('Ponovi')).toBe('reading')
  })
})

describe('.ics file', () => {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'UID:1',
    'DTSTART:20261110T080000Z',
    'DTEND:20261110T100000Z',
    'SUMMARY:Modul 1 – čitanje',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:2',
    'DTSTART:20261112T080000Z',
    'DTEND:20261112T090000Z',
    'SUMMARY:Modul 2 test',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:3',
    'DTSTART;VALUE=DATE:20261120',
    'DTEND;VALUE=DATE:20261121',
    'SUMMARY:Ispit',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  it('turns timed events into slots in the user’s zone, modules from titles and exams into anchors', () => {
    const plan = parseIcsPlan(ics, {
      subjectName: 'Pravosudni',
      title: 'Kurs',
      timeZone: 'Europe/Sarajevo',
      from: new Date('2026-11-01T00:00:00Z'),
      to: new Date('2026-12-01T00:00:00Z'),
    })
    expect(plan.slots[0]).toMatchObject({
      on: '2026-11-10',
      start: '09:00',
      end: '11:00',
      module_label: 'Modul 1',
    })
    expect(plan.modules.map((m) => [m.label, m.budget.amount, m.pace.due_on])).toEqual([
      ['Modul 1', 120, '2026-11-10'],
      ['Modul 2', 60, '2026-11-12'],
    ])
    expect(plan.anchors).toEqual([expect.objectContaining({ kind: 'exam', on: '2026-11-20' })])
    expect(plan.starts_on).toBe('2026-11-10')
  })
})
