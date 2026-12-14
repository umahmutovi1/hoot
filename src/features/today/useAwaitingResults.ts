import { usePlanUi } from '@/features/plan/ui'
import { useSubjects } from '@/features/subjects/api'
import { attemptExam } from '@/features/subjects/grades'
import { localDateOf } from '@/features/subjects/model'
import { activeExamIds } from '@/lib/grades'
import { examsAwaitingResult } from './results'

/** The exams on Danas that wait for a result, as one hook so ActionCards can count them. */
export function useAwaitingResults(today: string) {
  const { data: subjects = [] } = useSubjects()
  const snoozed = usePlanUi((s) => s.snoozed)
  const exams = subjects
    .filter((s) => !s.archived)
    .flatMap((s) => {
      const attempts = s.assessments.map(attemptExam)
      // A contingent exam is asked about only if it was in the plan on its day (taken).
      const took = (at: string) =>
        activeExamIds(attempts, { today: localDateOf(at), dayOf: localDateOf })
      return s.assessments
        .filter((a) => !a.contingent || took(a.at).has(a.id))
        .map((a) => ({ ...a, subject: s }))
    })
  return examsAwaitingResult(exams, today, localDateOf, snoozed)
}
