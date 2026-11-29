import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { CalendarIcon, ChartIcon } from '@/components/icons'
import { useToast } from '@/components/toast-store'
import { useRaiseCaps } from '@/features/plan/actions'
import { SNOOZE_DAYS, usePlanUi } from '@/features/plan/ui'
import { useDayBoundary } from '@/features/settings/profile'
import { useLocale } from '@/features/settings/useLocale'
import { addDays, diffDays, toDisplayDate, type LocalDate } from '@/lib/day'
import { draftFromEvents } from '@/lib/import/studyPlan'
import { dateFnsLocales } from '@/lib/locale'
import { usePlanImport } from './store'
import { useStudySlots, type PaceCardData } from './useImportCards'

// Danas cards of an imported plan (Sprint 19, board UvozPlana 3).

export function PaceCard({ data, today }: { data: PaceCardData; today: LocalDate }) {
  const { t } = useTranslation()
  const { locale } = useLocale()
  const snooze = usePlanUi((s) => s.snooze)
  const caps = useRaiseCaps()
  const show = useToast((s) => s.show)
  const { status, imp, until } = data
  const behind = status.days < 0
  const n = Math.abs(status.days)
  const ok = () => snooze(`pace:${imp.id}`, addDays(today, SNOOZE_DAYS - 1))
  const day = (d: LocalDate) => format(toDisplayDate(d), 'EEEE', { locale: dateFnsLocales[locale] })
  // "Dodaj dan za sustizanje": one plan day more, spread from tomorrow to the module's date.
  const catchUp = () => {
    const last = until ?? addDays(today, 7)
    const span = Math.max(1, diffDays(addDays(today, 1), last) + 1)
    const extra = Math.ceil(imp.dayMinutes / span / 5) * 5
    caps.mutate(
      { from: addDays(today, 1), until: last, cap: (c) => c + extra },
      { onSuccess: () => show(t('planImport.pace.added', { minutes: extra, day: day(last) })) },
    )
    ok()
  }
  return (
    <div className="surface flex flex-col gap-2.5 rounded-card p-4">
      <div className="flex items-start gap-3">
        <span
          className="icon-tile flex size-[38px] shrink-0 items-center justify-center rounded-[12px]"
          aria-hidden="true"
        >
          <ChartIcon size={18} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-semibold">
            {behind
              ? t('planImport.pace.behind', { count: n })
              : t('planImport.pace.ahead', { count: n })}
          </span>
          {behind && (
            <span className="text-[13px] leading-[1.4] text-ink-secondary">
              {[
                status.plannedModule && status.currentModule
                  ? t('planImport.pace.where', {
                      planned: status.plannedModule,
                      current: status.currentModule,
                    })
                  : null,
                until ? t('planImport.pace.spread', { day: day(until) }) : null,
              ]
                .filter(Boolean)
                .join(' ')}
            </span>
          )}
        </span>
      </div>
      <div className="flex gap-2">
        {behind && (
          <button
            type="button"
            onClick={catchUp}
            disabled={caps.isPending}
            className="h-11 flex-1 rounded-full bg-brand-soft px-3 text-sm font-semibold text-brand-strong"
          >
            {t('planImport.pace.catchUp')}
          </button>
        )}
        <button
          type="button"
          onClick={ok}
          className="h-11 flex-1 rounded-full bg-canvas text-sm font-semibold text-brand"
        >
          {t('planImport.pace.ok')}
        </button>
      </div>
    </div>
  )
}

/** "Našla sam N termina učenja u kalendaru · Pregledaj" → the same review as an import. */
export function StudySlotsCard({ today }: { today: LocalDate }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const boundary = useDayBoundary()
  const events = useStudySlots(today)
  const start = usePlanImport((s) => s.start)
  const snooze = usePlanUi((s) => s.snooze)
  if (events.length === 0) return null
  const first = events[0]!.title ?? t('planImport.slots.slot')
  return (
    <div className="surface flex flex-col gap-2.5 rounded-card p-4">
      <div className="flex items-start gap-3">
        <span
          className="icon-tile flex size-[38px] shrink-0 items-center justify-center rounded-[12px]"
          aria-hidden="true"
        >
          <CalendarIcon size={18} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-semibold">
            {t('planImport.calendar.title', { count: events.length })}
          </span>
          <span className="text-[13px] leading-[1.4] text-ink-secondary">
            {t('planImport.calendar.sub', { title: first, count: events.length - 1 })}
          </span>
        </span>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            const draft = draftFromEvents(events, {
              subjectName: t('planImport.defaultSubject'),
              title: t('planImport.calendar.planTitle'),
              timeZone: boundary.timeZone,
            })
            start(draft, 'calendar', { eventIds: events.map((e) => e.id) })
            navigate('/plan/import')
          }}
          className="btn-primary h-11 flex-1 rounded-full text-sm font-semibold"
        >
          {t('planImport.calendar.review')}
        </button>
        <button
          type="button"
          onClick={() => snooze('study-slots', addDays(today, SNOOZE_DAYS - 1))}
          className="h-11 flex-1 rounded-full bg-canvas text-sm font-semibold text-brand"
        >
          {t('planImport.calendar.later')}
        </button>
      </div>
    </div>
  )
}
