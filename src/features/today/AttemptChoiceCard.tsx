import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { useToast } from '@/components/toast-store'
import { useLocale } from '@/features/settings/useLocale'
import { useSaveExamResult } from '@/features/subjects/api'
import { localDateOf, type Assessment } from '@/features/subjects/model'
import { toDisplayDate } from '@/lib/day'
import { chooseAttempt } from '@/lib/grades'
import { dateFnsLocales } from '@/lib/locale'
import { useAttemptChoice } from './useAttemptChoice'

/**
 * "Popravni ili integralni?" (PRD "Dopune, 2. nov 2026"): a failed exam has both a makeup and an
 * integral ahead. One tap saves `activated` (true on the chosen, false on the other); until then
 * the plan prepares for the nearer one.
 */
export function AttemptChoiceCard({ today }: { today: string }) {
  const { t } = useTranslation()
  const { locale } = useLocale()
  const data = useAttemptChoice(today)
  const save = useSaveExamResult()
  if (!data) return null
  const { subject, choice, makeup, integral, target } = data
  const day = (a: Assessment) =>
    format(toDisplayDate(localDateOf(a.at)), 'd. MMM', { locale: dateFnsLocales[locale] })
  const nearest = localDateOf(makeup.at) <= localDateOf(integral.at) ? makeup : integral

  const pick = (chosen: Assessment) => {
    for (const w of chooseAttempt(choice, chosen.id)) {
      save.mutate({ id: w.id, patch: { activated: w.activated } })
    }
    useToast.getState().success(t('today.attempt.saved', { exam: chosen.title }), {
      label: t('common.undo'),
      run: () => {
        for (const a of [makeup, integral]) {
          save.mutate({ id: a.id, patch: { activated: a.activated } })
        }
      },
    })
  }

  const option = (a: Assessment, scope: string) => (
    <button
      type="button"
      onClick={() => pick(a)}
      className="flex min-h-14 w-full flex-col gap-0.5 rounded-[18px] bg-raised px-4 py-3 text-left"
    >
      <span className="text-[15px] font-semibold tabular-nums">
        {a.title} · {day(a)}
      </span>
      <span className="text-[13px] text-ink-muted">{scope}</span>
    </button>
  )

  return (
    <div className="surface flex flex-col gap-3 rounded-card p-4">
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{t('today.attempt.title')}</span>
        <span className="text-[13px] leading-[1.35] text-ink-muted">
          {t('today.attempt.sub', { subject: subject.name, exam: target?.title ?? '' })}
        </span>
      </span>
      {option(
        makeup,
        target ? t('today.attempt.makeupScope', { exam: target.title }) : t('today.attempt.makeup'),
      )}
      {option(integral, t('today.attempt.integralScope'))}
      <span className="text-[13px] text-ink-muted">
        {t('today.attempt.default', { exam: nearest.title })}
      </span>
    </div>
  )
}
