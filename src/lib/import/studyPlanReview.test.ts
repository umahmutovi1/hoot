import { describe, expect, it } from 'vitest'
import type { StudyModule, StudySlot } from '@shared/schemas.ts'
import type { StudyPlanDraft } from './studyPlan'
import { reviewStudyPlan, slotDues, slotKey, userSlots } from './studyPlanReview'

const none = { amount: null, unit: null, quote: null }
const pace = { due_on: null, day_from: null, day_to: null, week: null, quote: null }

const mod = (label: string, over: Partial<StudyModule> = {}): StudyModule => ({
  subject_name: 'Stručni ispit',
  label,
  title: `${label} naslov`,
  budget: none,
  pace,
  tasks: [
    {
      label: '1',
      title: 'Čitanje',
      kind: 'reading',
      budget: { amount: 2, unit: 'hours', quote: '2 sata' },
    },
    {
      label: '2',
      title: 'Kviz',
      kind: 'test',
      budget: { amount: 30, unit: 'minutes', quote: '30 min' },
    },
  ],
  ...over,
})

const draft = (modules: StudyModule[], slots: StudySlot[] = []): StudyPlanDraft => ({
  title: 'Plan',
  warnings: [],
  starts_on: '2026-11-02',
  day_minutes: 240,
  modules,
  anchors: [],
  slots,
})

const slot = (on: string, module: string | null, tasks: string[] = []): StudySlot => ({
  on,
  start: '18:00',
  end: '20:00',
  subject_name: null,
  module_label: module,
  task_labels: tasks,
  quote: on,
})

describe('reviewStudyPlan', () => {
  it('a first import: every module is new, with minutes and pace dates', () => {
    const r = reviewStudyPlan(
      draft([mod('Modul 1', { pace: { ...pace, day_from: 1, day_to: 2 } }), mod('Modul 2')]),
      { dayMinutes: 240, existing: [] },
    )
    expect(r.modules.map((m) => [m.status, m.include, m.minutes, m.due])).toEqual([
      ['new', true, 150, '2026-11-03'],
      ['new', true, 150, null],
    ])
  })

  it('a module without tasks is one task with the module budget', () => {
    const r = reviewStudyPlan(
      draft([mod('Modul 1', { tasks: [], budget: { amount: 1, unit: 'days', quote: '1 dan' } })]),
      { dayMinutes: 240, existing: [] },
    )
    expect(r.modules[0]!.tasks).toEqual([
      expect.objectContaining({ label: 'Modul 1', minutes: 240, estimated: false }),
    ])
  })

  it('a re-import merges by label: unchanged, changed and archived', () => {
    const existing = [
      {
        id: 'a',
        label: 'Modul 1',
        title: 'Modul 1 naslov',
        dueOn: null,
        tasks: [
          { id: 'a1', label: '1', title: 'Čitanje', minutes: 120 },
          { id: 'a2', label: '2', title: 'Kviz', minutes: 30 },
        ],
      },
      { id: 'b', label: 'Modul 2', title: 'Modul 2 naslov', dueOn: null, tasks: [] },
      { id: 'c', label: 'Modul 9', title: 'Staro', dueOn: null, tasks: [] },
    ]
    const r = reviewStudyPlan(draft([mod('Modul 1'), mod('Modul 2'), mod('Modul 3')]), {
      dayMinutes: 240,
      existing,
    })
    expect(r.modules.map((m) => [m.label, m.status, m.include, m.existingId])).toEqual([
      ['Modul 1', 'unchanged', false, 'a'],
      ['Modul 2', 'changed', true, 'b'],
      ['Modul 3', 'new', true, null],
    ])
    expect(r.modules[0]!.tasks.map((t) => t.existingId)).toEqual(['a1', 'a2'])
    expect(r.archived.map((m) => m.id)).toEqual(['c'])
  })
})

describe('slots', () => {
  it('gives unpinned work its slot date as a soft deadline; pinned slots give none', () => {
    const slots = [
      slot('2026-11-02', 'Modul 1', ['2']),
      slot('2026-11-03', 'Modul 1'),
      slot('2026-11-05', 'Modul 1'),
      slot('2026-11-06', 'Modul 2'),
    ]
    const r = reviewStudyPlan(draft([mod('Modul 1'), mod('Modul 2')], slots), {
      dayMinutes: 240,
      existing: [],
    })
    const dues = slotDues(r.modules, slots, new Set([slotKey(slots[3]!)]))
    expect(Object.fromEntries(dues)).toEqual({ '0:0': '2026-11-05', '0:1': '2026-11-02' })
  })

  it('keys slots by date, start and module', () => {
    const [s] = userSlots([slot('2026-11-02', 'Modul 1')])
    expect(s).toMatchObject({ key: '2026-11-02 18:00 Modul 1', startMin: 1080, endMin: 1200 })
  })
})
