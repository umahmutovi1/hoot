import { useScheduleData } from '@/features/schedule/useScheduleData'
import { useDayBoundary } from '@/features/settings/profile'
import { isMidSemester } from '@/lib/academic'
import { localDay } from '@/lib/day'

/**
 * "Dokle si stigla?" comes after a new source when the semester is under way: teaching has run
 * two weeks (academic calendar, else from 1 Oct / 1 Mar) or the subject has an exam behind it.
 */
export function useCaughtUpAsked() {
  const boundary = useDayBoundary()
  const { periods } = useScheduleData()
  return (exams: readonly { at: string; archived_at: string | null }[]) => {
    const today = localDay(new Date(), boundary)
    const behind = exams.some(
      (a) => !a.archived_at && localDay(new Date(a.at), { ...boundary, dayStartMin: 0 }) < today,
    )
    const teaching = periods
      .filter((p) => p.kind === 'teaching')
      .map((p) => ({ startsOn: p.startsOn, endsOn: p.endsOn, academicYearId: null }))
    return isMidSemester(teaching, today, behind)
  }
}

/** Path of the step that then continues to `next`. */
export const caughtUpPath = (subjectId: string, next: string) =>
  `/subjects/${subjectId}/caught-up?next=${encodeURIComponent(next)}`
