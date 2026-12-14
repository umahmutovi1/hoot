import { useState } from 'react'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { FlagIcon } from '@/components/icons'
import { useToast } from '@/components/toast-store'
import { useGlobalScale } from '@/features/settings/profile'
import { useLocale } from '@/features/settings/useLocale'
import { useDeadlines, useSaveExamResult, type ExamResultPatch } from '@/features/subjects/api'
import { attemptExam, gradeItemsOf, gradeSubjectOf, worthOf } from '@/features/subjects/grades'
import { localDateOf, type SubjectWithAssessments } from '@/features/subjects/model'
import { ResultSheet } from '@/features/subjects/ResultSheet'
import { addDays, toDisplayDate } from '@/lib/day'
import { activeExamIds, attemptChoice } from '@/lib/grades'
import { dateFnsLocales } from '@/lib/locale'
import { useAwaitingResults } from './useAwaitingResults'

/** "Još ne znam" asks again after this many days (PRD "Kako je prošla?"). */
export const OUTCOME_SNOOZE_DAYS = 3

/**
 * "Kako je prošlo?" the day after an exam without a result (PRD "Dopune, 2. nov 2026"): the
 * material is already out of the plan, the card only decides what comes next. Položila / Nisam /
 * Još ne znam are one tap each with Poništi; "Unesi bodove" opens the result sheet.
 */
export function ResultPromptCard({ today }: { today: string }) {
  const { t } = useTranslation()
  const { locale } = useLocale()
  const awaiting = useAwaitingResults(today)
  const { data: deadlines = [] } = useDeadlines()
  const globalScale = useGlobalScale()
  const save = useSaveExamResult()
  const [open, setOpen] = useState<string | null>(null)
  const exam = awaiting[0]
  // Keep the sheet's exam while it closes, even after the saved result removes the card.
  const [shown, setShown] = useState(exam)
  if (exam && exam.id !== shown?.id && !open) setShown(exam)
  const target = shown
  if (!target) return null
  const subject = target.subject
  const items = gradeItemsOf(
    subject,
    deadlines.filter((d) => d.subject_id === subject.id),
  )
  const worth = worthOf(target.id, items, gradeSubjectOf(subject, globalScale).pointsTotal)

  const answer = (patch: ExamResultPatch, message: string) => {
    if (!exam) return
    const undo: ExamResultPatch = {
      outcome: exam.outcome,
      passed: exam.passed,
      outcome_snoozed_until: exam.outcome_snoozed_until,
    }
    save.mutate({ id: exam.id, patch })
    useToast.getState().success(message, {
      label: t('common.undo'),
      run: () => save.mutate({ id: exam.id, patch: undo }),
    })
  }
  const failedMessage = (s: SubjectWithAssessments, examId: string) => {
    const after = s.assessments.map((a) =>
      a.id === examId ? attemptExam({ ...a, outcome: 'failed' }) : attemptExam(a),
    )
    const days = { today, dayOf: localDateOf }
    // Both a makeup and an integral: the choice card asks; one of them: say which is in the plan.
    if (attemptChoice(after, days)) return t('today.outcome.failedChoose')
    const before = activeExamIds(s.assessments.map(attemptExam), days)
    const next = s.assessments.find(
      (a) => a.contingent && activeExamIds(after, days).has(a.id) && !before.has(a.id),
    )
    return next ? t('today.outcome.failedNext', { exam: next.title }) : t('today.outcome.failed')
  }

  const chip =
    'h-11 min-w-0 flex-1 rounded-[14px] bg-raised px-2 text-sm font-semibold whitespace-nowrap text-ink'
  return (
    <>
      {exam && (
        <div className="surface flex flex-col gap-3 rounded-card p-4">
          <div className="flex items-start gap-3">
            <span
              className="icon-tile flex size-[38px] shrink-0 items-center justify-center rounded-[12px]"
              aria-hidden="true"
            >
              <FlagIcon size={18} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{t('today.outcome.title')}</span>
              <span className="text-[13px] leading-[1.35] text-ink-muted">
                {t('today.outcome.sub', {
                  subject: exam.subject.name,
                  exam: exam.title,
                  day: format(toDisplayDate(localDateOf(exam.at)), 'd. MMM', {
                    locale: dateFnsLocales[locale],
                  }),
                })}
              </span>
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className={chip}
              onClick={() =>
                answer(
                  { outcome: 'passed', passed: true },
                  t('today.outcome.passed', { exam: exam.title }),
                )
              }
            >
              {t('today.outcome.pass')}
            </button>
            <button
              type="button"
              className={chip}
              onClick={() => answer({ outcome: 'failed' }, failedMessage(exam.subject, exam.id))}
            >
              {t('today.outcome.fail')}
            </button>
            <button
              type="button"
              className={chip}
              onClick={() => {
                const until = addDays(today, OUTCOME_SNOOZE_DAYS)
                answer(
                  { outcome_snoozed_until: until },
                  t('today.outcome.later', {
                    day: format(toDisplayDate(until), 'd. MMM', { locale: dateFnsLocales[locale] }),
                  }),
                )
              }}
            >
              {t('today.outcome.wait')}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setShown(exam)
              setOpen(exam.id)
            }}
            className="-my-1 h-11 self-start px-1 text-[15px] font-semibold text-brand-strong"
          >
            {t('today.outcome.points')}
          </button>
        </div>
      )}
      <ResultSheet
        target={{ kind: 'exam', row: target }}
        subjectName={subject.name}
        worth={worth}
        open={open === target.id}
        onOpenChange={(o) => setOpen(o ? target.id : null)}
      />
    </>
  )
}
