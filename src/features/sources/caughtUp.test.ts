import { describe, expect, it } from 'vitest'
import { zonedInstant } from '@/lib/day'
import { assessmentRow, subjectRow } from '@/features/subjects/fixtures'
import { caughtUpModel } from './caughtUp'
import type { SourceWithUnits, Unit } from './model'

const TZ = 'Europe/Sarajevo'
const boundary = { timeZone: TZ, dayStartMin: 240 }
const at = (day: string) => zonedInstant(day, 540, TZ).toISOString()

// Only the columns caughtUpModel reads.
const part = (i: number) =>
  ({ id: `p${i}`, parent_id: null, position: i, archived_at: null, level: 0 }) as Unit
const rough = { id: 'r', is_rough: true, units: [0, 1, 2, 3].map(part) } as SourceWithUnits

describe('caughtUpModel', () => {
  const I = assessmentRow({ id: 'I', subject_id: 's', at: at('2026-10-20') })
  const II = assessmentRow({ id: 'II', subject_id: 's', title: 'II', at: at('2026-11-18') })

  it('asks only about the material of active exams ahead (II), not of the partial behind', () => {
    const subject = { ...subjectRow({ id: 's' }), assessments: [I, II] }
    const model = caughtUpModel(subject, [rough], [], '2026-11-02', boundary)
    expect(model.sources[0]!.leafIds).toEqual(['p2', 'p3'])
    expect(model.sources[0]!.exam).toEqual({ title: 'II', on: '2026-11-18' })
    expect(model.examDayOf.get('p2')).toBe('2026-11-18')
  })

  it('a failed partial with its makeup ahead asks about its material too', () => {
    const makeup = assessmentRow({
      id: 'M',
      subject_id: 's',
      kind: 'makeup',
      retake_of: 'I',
      contingent: true,
      at: at('2026-12-12'),
    })
    const failed = { ...I, outcome: 'failed' }
    const subject = { ...subjectRow({ id: 's' }), assessments: [failed, II, makeup] }
    const model = caughtUpModel(subject, [rough], [], '2026-11-02', boundary)
    expect(model.sources[0]!.leafIds).toEqual(['p0', 'p1', 'p2', 'p3'])
    expect(model.examDayOf.get('p0')).toBe('2026-12-12')
  })
})
