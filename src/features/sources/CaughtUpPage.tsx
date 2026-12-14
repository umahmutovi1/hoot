import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BottomSheet } from '@/components/BottomSheet'
import { RadioCard } from '@/components/RadioCard'
import { ScreenTitle } from '@/components/ScreenTitle'
import { SplashScreen } from '@/components/SplashScreen'
import { Button } from '@/components/ui/button'
import { useScheduleData } from '@/features/schedule/useScheduleData'
import { useDayBoundary } from '@/features/settings/profile'
import { useLocale } from '@/features/settings/useLocale'
import { useSubject } from '@/features/subjects/api'
import { MID_SEMESTER_DAYS, teachingStartOn } from '@/lib/academic'
import { diffDays, localDay, toDisplayDate, type LocalDate } from '@/lib/day'
import { dateFnsLocales } from '@/lib/locale'
import {
  caughtUpPatches,
  coveredUpTo,
  roughCovered,
  ROUGH_SHARES,
  type CaughtUpAnswer,
  type RoughShare,
} from '@/lib/progress/caughtUp'
import { cn } from '@/lib/utils'
import { useScope, useSources, useUpdateUnits } from './api'
import { caughtUpModel, type CaughtUpModel } from './caughtUp'

/** The time stamped on units marked now (`completed_at`). */
const nowIso = () => new Date().toISOString()

/** Only in-app paths are followed after the step. */
function safeNext(next: string | null): string | null {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : null
}

export function CaughtUpPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next')) ?? `/subjects/${id}`
  const boundary = useDayBoundary()
  const { periods } = useScheduleData()
  const { data: subject, isPending } = useSubject(id)
  const { data: sources, isPending: sourcesPending } = useSources(id)
  const { data: scope, isPending: scopePending } = useScope(id)
  const [today] = useState(() => localDay(new Date(), boundary))
  const model = useMemo(
    () =>
      subject && sources && scope ? caughtUpModel(subject, sources, scope, today, boundary) : null,
    [subject, sources, scope, today, boundary],
  )
  if (isPending || sourcesPending || scopePending) return <SplashScreen />
  if (!subject || !model || model.sources.length === 0) return <Navigate to={next} replace />
  const teaching = periods.filter((p) => p.kind === 'teaching')
  const ran = diffDays(
    teachingStartOn(
      teaching.map((p) => ({ ...p, academicYearId: null })),
      today,
    ),
    today,
  )
  const behind = subject.assessments.some(
    (a) =>
      !a.archived_at &&
      (a.passed ||
        a.outcome !== null ||
        localDay(new Date(a.at), { ...boundary, dayStartMin: 0 }) < today),
  )
  return (
    <CaughtUpForm
      subjectId={subject.id}
      model={model}
      today={today}
      week={ran >= MID_SEMESTER_DAYS ? Math.floor(ran / 7) + 1 : null}
      behind={behind}
      next={next}
    />
  )
}

function CaughtUpForm({
  subjectId,
  model,
  today,
  week,
  behind,
  next,
}: {
  subjectId: string
  model: CaughtUpModel
  today: LocalDate
  week: number | null
  behind: boolean
  next: string
}) {
  const { t } = useTranslation()
  const { locale } = useLocale()
  const navigate = useNavigate()
  const update = useUpdateUnits(subjectId)
  const [last, setLast] = useState<Record<string, string | null>>({})
  const [rough, setRough] = useState<Record<string, RoughShare>>({})
  const [asking, setAsking] = useState(false)
  const [answer, setAnswer] = useState<CaughtUpAnswer | null>(null)

  const covered = model.sources.flatMap((s) =>
    s.source.is_rough
      ? roughCovered(s.leafIds, rough[s.source.id] ?? 'none')
      : coveredUpTo(
          s.tops.map((top) => ({ id: top.unit.id, leafIds: top.leafIds })),
          last[s.source.id] ?? null,
        ),
  )
  const leave = () => navigate(next, { replace: true })
  const day = (d: LocalDate) =>
    format(toDisplayDate(d), 'd. MMM', { locale: dateFnsLocales[locale] })

  const save = () => {
    if (!answer) return
    const patches = caughtUpPatches(
      covered.map((id) => {
        const u = model.units.get(id)!
        return {
          id,
          level: u.level,
          nextReviewOn: u.next_review_on,
          completedAt: u.completed_at,
          examDay: model.examDayOf.get(id) ?? null,
        }
      }),
      answer,
      today,
      nowIso(),
    )
    if (patches.length > 0) update.mutate(patches)
    leave()
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle
        title={t('caughtUp.title')}
        sub={week ? t('caughtUp.subWeek', { week }) : t('caughtUp.sub')}
      />
      {model.sources.map((s) => (
        <section key={s.source.id} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2 px-1">
            <span className="min-w-0 truncate text-[15px] font-semibold">{s.source.title}</span>
            <span className="shrink-0 text-[13px] text-ink-muted tabular-nums">
              {s.exam.title} · {day(s.exam.on)}
            </span>
          </div>
          {s.source.is_rough ? (
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={s.source.title}>
              {(Object.keys(ROUGH_SHARES) as RoughShare[]).map((share) => {
                const on = (rough[s.source.id] ?? 'none') === share
                return (
                  <button
                    key={share}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setRough((r) => ({ ...r, [s.source.id]: share }))}
                    className={cn(
                      'h-11 rounded-[14px] px-4 text-sm font-semibold',
                      on ? 'bg-brand text-ground' : 'surface text-ink',
                    )}
                  >
                    {t(`caughtUp.rough.${share}`)}
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="surface overflow-hidden rounded-card">
              {s.tops.map((top, i) => {
                const lastIndex = s.tops.findIndex((x) => x.unit.id === last[s.source.id])
                const on = lastIndex >= 0 && i <= lastIndex
                const label =
                  top.unit.label && !top.unit.label.startsWith('~') ? top.unit.label : null
                return (
                  <button
                    key={top.unit.id}
                    type="button"
                    aria-pressed={i === lastIndex}
                    onClick={() =>
                      setLast((l) => ({
                        ...l,
                        [s.source.id]: i === lastIndex ? null : top.unit.id,
                      }))
                    }
                    className={cn(
                      'flex min-h-[52px] w-full items-center gap-3 px-4 py-1.5 text-left',
                      i > 0 && 'border-t border-hairline',
                      on && 'bg-brand/8',
                    )}
                  >
                    {label && (
                      <span className="w-8 shrink-0 font-semibold text-ink-muted tabular-nums">
                        {label}
                      </span>
                    )}
                    <span
                      className={cn(
                        'min-w-0 flex-1 text-[15px]',
                        i === lastIndex && 'font-semibold',
                      )}
                    >
                      {top.unit.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'size-[22px] shrink-0 rounded-full',
                        on ? 'bg-brand' : 'border-2 border-radio-ring',
                      )}
                    />
                  </button>
                )
              })}
            </div>
          )}
        </section>
      ))}
      {behind && (
        <p className="rounded-[18px] bg-raised px-4 py-3 text-[13px] text-ink-muted">
          {t('caughtUp.behindNote')}
        </p>
      )}

      <div className="mt-2 flex flex-col gap-1">
        <Button
          type="button"
          size="pill"
          className="btn-primary"
          onClick={() => (covered.length === 0 ? leave() : setAsking(true))}
        >
          {t('caughtUp.next')}
        </Button>
        <button
          type="button"
          onClick={leave}
          className="h-12 text-[15px] font-bold text-brand-strong"
        >
          {t('caughtUp.nothing')}
        </button>
      </div>

      <BottomSheet
        open={asking}
        onOpenChange={setAsking}
        title={t('caughtUp.ask.title')}
        subtitle={t('caughtUp.ask.count', { count: covered.length })}
      >
        <div className="flex flex-col gap-3 pb-2">
          <RadioCard
            checked={answer === 'read'}
            title={t('caughtUp.ask.read')}
            subtitle={t('caughtUp.ask.readSub')}
            onSelect={() => setAnswer('read')}
          />
          <RadioCard
            checked={answer === 'know'}
            title={t('caughtUp.ask.know')}
            subtitle={t('caughtUp.ask.knowSub')}
            onSelect={() => setAnswer('know')}
          />
          <Button
            type="button"
            size="pill"
            className="btn-primary"
            disabled={!answer}
            onClick={save}
          >
            {t('common.save')}
          </Button>
        </div>
      </BottomSheet>
    </div>
  )
}
