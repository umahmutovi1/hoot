import { useSubjects } from '@/features/subjects/api'
import { attemptExam } from '@/features/subjects/grades'
import { localDateOf } from '@/features/subjects/model'
import { attemptChoice } from '@/lib/grades'

/** The first subject that waits for "Popravni ili integralni?", with both exam rows. */
export function useAttemptChoice(today: string) {
  const { data: subjects = [] } = useSubjects()
  for (const s of subjects) {
    if (s.archived) continue
    const live = s.assessments.filter((a) => !a.archived_at)
    const choice = attemptChoice(live.map(attemptExam), { today, dayOf: localDateOf })
    if (!choice) continue
    const row = (id: string) => live.find((a) => a.id === id)!
    const makeup = row(choice.makeup.id)
    return {
      subject: s,
      choice,
      makeup,
      integral: row(choice.integral.id),
      target: live.find((a) => a.id === makeup.retake_of) ?? null,
    }
  }
  return null
}
