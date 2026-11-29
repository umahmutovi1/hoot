import { useMemo, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { ChevronRightIcon, DocIcon, PinIcon, TextIcon, WarningIcon } from '@/components/icons'
import { RadioCard } from '@/components/RadioCard'
import { ScreenTitle } from '@/components/ScreenTitle'
import { useToast } from '@/components/toast-store'
import { Button } from '@/components/ui/button'
import { StatusChip } from '@/features/owl/ImportCard'
import { useOwlStore } from '@/features/owl/store'
import { useDayBoundary } from '@/features/settings/profile'
import { useLocale } from '@/features/settings/useLocale'
import { formatDuration } from '@/features/sources/format'
import { Segmented } from '@/features/subjects/fields'
import { toDisplayDate, type LocalDate } from '@/lib/day'
import { parseIcsPlan, parseTable, type StudyPlanDraft } from '@/lib/import/studyPlan'
import { slotDues, slotKey } from '@/lib/import/studyPlanReview'
import { dateFnsLocales } from '@/lib/locale'
import { formatClock } from '@/lib/schedule'
import { cn } from '@/lib/utils'
import { useSaveStudyPlan } from './api'
import { usePlanImport } from './store'
import { useImportModel, useSlotModel, type ImportModel } from './useImportModel'

const FOOTER =
  'fixed inset-x-0 bottom-[calc(16px+var(--nav-offset,0px)+env(safe-area-inset-bottom)+var(--vv-bottom,0px))] z-30 flex flex-col items-center gap-1 px-5'

/**
 * Plan → "Uvezi plan" (Sprint 19, board UvozPlana): a ready-made study plan from a document (the
 * assistant reads it), a pasted table or CSV, or an `.ics` file; then the content review and,
 * when the plan has slots with a time, "Tvoji termini". Nothing is written before "Spasi".
 */
export function PlanImportPage() {
  const draft = usePlanImport((s) => s.draft)
  return draft ? <Review draft={draft} /> : <Start />
}

// ------------------------------------------------------------------ start

function Start() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const boundary = useDayBoundary()
  const openSheet = useOwlStore((s) => s.openSheet)
  const start = usePlanImport((s) => s.start)
  const [text, setText] = useState('')
  const [subject, setSubject] = useState('')
  const [error, setError] = useState<string | null>(null)
  const name = subject.trim() || t('planImport.defaultSubject')
  const [year] = useState(() => new Date().getFullYear())

  const readTable = (raw: string) => {
    const draft = parseTable(raw, { subjectName: name, title: t('planImport.title'), year })
    if (!draft) return setError(t('planImport.start.unclear'))
    start(draft, 'table')
  }

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError(null)
    const raw = await file.text()
    if (/\.ics$/i.test(file.name) || /BEGIN:VCALENDAR/.test(raw)) {
      try {
        const now = new Date()
        const draft = parseIcsPlan(raw, {
          subjectName: name,
          title: file.name.replace(/\.ics$/i, ''),
          timeZone: boundary.timeZone,
          from: new Date(now.getTime() - 7 * 86_400_000),
          to: new Date(now.getTime() + 365 * 86_400_000),
        })
        if (draft.slots.length === 0 && draft.modules.length === 0)
          return setError(t('planImport.start.emptyIcs'))
        start(draft, 'ics')
      } catch {
        setError(t('planImport.start.badIcs'))
      }
      return
    }
    readTable(raw)
  }

  return (
    <div className="flex flex-col gap-3.5 pb-6">
      <ScreenTitle title={t('planImport.title')} sub={t('planImport.start.sub')} />
      <p className="px-1 text-[14px] leading-[1.45] text-ink-secondary">
        {t('planImport.start.lead')}
      </p>
      <label className="flex flex-col gap-1.5">
        <span className="px-1 text-sm font-bold">{t('planImport.start.subject')}</span>
        <input
          id="plan-import-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={t('planImport.start.subjectPlaceholder')}
          maxLength={80}
          className="h-[52px] rounded-[18px] bg-raised px-4 text-base shadow-[inset_0_0_0_1.5px_var(--color-line)] outline-none"
        />
      </label>

      <button
        type="button"
        onClick={() => {
          navigate('/chat')
          openSheet('study_plan')
        }}
        className="flex min-h-16 items-center gap-3 rounded-card surface px-4 py-3 text-left"
      >
        <DocIcon size={22} className="shrink-0 text-brand" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-bold">{t('planImport.start.document')}</span>
          <span className="text-[13px] text-ink-secondary">
            {t('planImport.start.documentSub')}
          </span>
        </span>
        <ChevronRightIcon size={18} className="shrink-0 text-ink-muted" />
      </button>

      <label className="flex min-h-16 cursor-pointer items-center gap-3 rounded-card surface px-4 py-3">
        <TextIcon size={22} className="shrink-0 text-brand" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-bold">{t('planImport.start.file')}</span>
          <span className="text-[13px] text-ink-secondary">{t('planImport.start.fileSub')}</span>
        </span>
        <input
          id="plan-import-file"
          type="file"
          accept=".ics,.csv,.tsv,.txt,text/calendar,text/csv,text/plain"
          onChange={(e) => void onFile(e)}
          className="sr-only"
        />
        <ChevronRightIcon size={18} className="shrink-0 text-ink-muted" />
      </label>

      <div className="flex flex-col gap-2 rounded-card surface p-4">
        <span className="text-[15px] font-bold">{t('planImport.start.paste')}</span>
        <span className="text-[13px] text-ink-secondary">{t('planImport.start.pasteSub')}</span>
        <textarea
          id="plan-import-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder={t('planImport.start.pastePlaceholder')}
          className="resize-none rounded-input bg-raised p-3.5 text-[14px] leading-[1.45] outline-none"
        />
        <Button
          type="button"
          size="pill"
          disabled={!text.trim()}
          onClick={() => {
            setError(null)
            readTable(text)
          }}
        >
          {t('planImport.start.read')}
        </Button>
      </div>
      {error && (
        <div role="alert" className="flex flex-col gap-2 rounded-[20px] bg-warning-soft p-4">
          <span className="text-sm leading-[1.4] text-warning-ink">{error}</span>
          {text.trim() && (
            <button
              type="button"
              onClick={() => {
                navigate('/chat')
                openSheet('study_plan')
              }}
              className="h-11 self-start rounded-full bg-raised px-4 text-sm font-semibold text-brand"
            >
              {t('planImport.start.askAssistant')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ------------------------------------------------------------------ review

function Review({ draft }: { draft: StudyPlanDraft }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const show = useToast((s) => s.show)
  const { origin, returnTo, eventIds, clear } = usePlanImport()
  const [step, setStep] = useState<'content' | 'slots'>('content')
  const [include, setInclude] = useState<Record<string, boolean>>({})
  const [dayMinutes, setDayMinutes] = useState<number | null>(null)
  const model = useImportModel(draft, { dayMinutes, include })
  const [pinned, setPinned] = useState<ReadonlySet<string> | null>(null)
  const save = useSaveStudyPlan()

  const onSave = (pins: ReadonlySet<string>) => {
    const modules = model.review.modules
    save.mutate(
      {
        title: draft.title,
        origin,
        startsOn: draft.starts_on,
        dayMinutes: model.dayMinutes,
        subject: model.subject ? { id: model.subject.id } : { name: model.subjectName },
        exam: !model.exam
          ? null
          : 'assessmentId' in model.exam
            ? { assessmentId: model.exam.assessmentId }
            : model.exam,
        eveReview: model.eveReview,
        anchors: draft.anchors,
        modules,
        archived: model.review.archived,
        slots: draft.slots,
        pinned: pins,
        dues: slotDues(modules, draft.slots, pins),
        existingImportId: model.existing?.id ?? null,
        eventIds,
      },
      {
        onSuccess: ({ subjectId, modules: n }) => {
          clear()
          show(t('planImport.saved', { count: n }))
          navigate(returnTo ?? `/subjects/${subjectId}`, { replace: true })
        },
      },
    )
  }

  if (step === 'slots')
    return (
      <SlotsStep
        draft={draft}
        model={model}
        pinned={pinned}
        setPinned={setPinned}
        onBack={() => setStep('content')}
        onSave={onSave}
        saving={save.isPending}
        failed={save.isError}
      />
    )
  return (
    <ContentStep
      draft={draft}
      model={model}
      setInclude={(key, on) => setInclude((x) => ({ ...x, [key]: on }))}
      setDayMinutes={setDayMinutes}
      onNext={() => (draft.slots.length > 0 ? setStep('slots') : onSave(new Set<string>()))}
      onCancel={() => clear()}
      saving={save.isPending}
      failed={save.isError}
    />
  )
}

function useDate() {
  const { locale } = useLocale()
  return (d: LocalDate, pattern = 'd. MMM') =>
    format(toDisplayDate(d), pattern, { locale: dateFnsLocales[locale] })
}

const DAY_OPTIONS = [120, 180, 240, 300, 360, 480]
const NONE: ReadonlySet<string> = new Set()

function ContentStep({
  draft,
  model,
  setInclude,
  setDayMinutes,
  onNext,
  onCancel,
  saving,
  failed,
}: {
  draft: StudyPlanDraft
  model: ImportModel
  setInclude: (key: string, on: boolean) => void
  setDayMinutes: (m: number) => void
  onNext: () => void
  onCancel: () => void
  saving: boolean
  failed: boolean
}) {
  const { t } = useTranslation()
  const date = useDate()
  const dur = (m: number) => formatDuration(t, m)
  const [editDay, setEditDay] = useState(false)
  const count = model.review.modules.filter((m) => m.include).length
  const anchors = draft.anchors.filter((a) => a.kind !== 'exam')
  const exam = model.exam

  return (
    <div className="flex flex-col gap-3 pb-36">
      <ScreenTitle title={t('planImport.title')} sub={draft.title} />

      <div className="flex items-start gap-3 rounded-card surface px-4 py-3">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-bold">{model.subject?.name ?? model.subjectName}</span>
          <span className="text-[13px] leading-[1.35] text-ink-secondary">
            {[
              model.subject ? t('planImport.subjectKnown') : t('planImport.subjectNew'),
              exam ? t('planImport.examOn', { title: exam.title, date: date(exam.on) }) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </span>
        <span
          className={cn(
            'inline-flex h-6 shrink-0 items-center rounded-full px-2 text-[11px] font-semibold',
            model.subject ? 'bg-success-soft text-success-ink' : 'bg-brand-soft text-brand-strong',
          )}
        >
          {model.subject ? t('planImport.merged') : t('owl.status.new')}
        </span>
      </div>
      {!exam && (
        <p className="flex items-start gap-2 rounded-[18px] bg-warning-soft px-3.5 py-2.5 text-[13px] leading-[1.4] text-warning-ink">
          <WarningIcon size={18} className="mt-px shrink-0" />
          {t('planImport.noExam')}
        </p>
      )}

      <div className="flex flex-col gap-2 rounded-[18px] bg-raised px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-[14px]">
          <span className="flex-1">
            {t('planImport.oneDay', { time: dur(model.dayMinutes) })}{' '}
            <span className="text-ink-muted">
              {draft.day_minutes ? t('planImport.oneDayPlan') : t('planImport.oneDayYours')}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setEditDay((x) => !x)}
            className="tap shrink-0 text-[14px] font-bold text-brand-strong"
          >
            {t('common.change')}
          </button>
        </div>
        {editDay && (
          <div
            className="flex flex-wrap gap-1.5"
            role="radiogroup"
            aria-label={t('planImport.oneDayLabel')}
          >
            {DAY_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={model.dayMinutes === m}
                onClick={() => setDayMinutes(m)}
                className={cn(
                  'h-11 rounded-full px-4 text-[13px] font-semibold tabular-nums',
                  model.dayMinutes === m ? 'bg-ink text-white' : 'bg-canvas',
                )}
              >
                {dur(m)}
              </button>
            ))}
          </div>
        )}
      </div>

      {draft.warnings.length > 0 && (
        <ul className="flex flex-col gap-1 rounded-[18px] bg-warning-soft px-3.5 py-2.5 text-[13px] leading-[1.4] text-warning-ink">
          {draft.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}

      <h2 className="px-2 pt-2 text-[14px] font-bold text-ink-secondary">
        {t('planImport.modules')}
      </h2>
      {model.review.modules.map((m) => (
        <div
          key={m.key}
          className={cn('flex flex-col rounded-card surface', !m.include && 'opacity-60')}
        >
          <button
            type="button"
            role="checkbox"
            aria-checked={m.include}
            onClick={() => setInclude(m.key, !m.include)}
            className="flex items-start gap-3 px-4 py-3 text-left"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-[15px] font-bold">
                {m.title === m.label ? m.label : `${m.label} · ${m.title}`}
              </span>
              <span className="text-[13px] text-ink-secondary tabular-nums">
                {[
                  m.due ? t('planImport.dueBy', { date: date(m.due) }) : null,
                  m.minutes !== null ? dur(m.minutes) : t('planImport.noBudget'),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              {(m.dueQuote || m.budgetQuote) && (
                <span className="self-start rounded-lg bg-raised px-2 py-0.5 text-xs text-ink-secondary">
                  „{m.dueQuote ?? m.budgetQuote}“
                </span>
              )}
            </span>
            <span className="flex flex-col items-end gap-1">
              <StatusChip status={m.include ? m.status : 'skipped'} />
            </span>
          </button>
          {m.tasks.length > 1 || m.tasks[0]?.label !== m.label ? (
            <ul className="flex flex-col gap-1.5 px-4 pb-3">
              {m.tasks.map((task) => (
                <li key={task.key} className="flex items-center gap-2.5 text-[14px]">
                  <span className="w-[62px] shrink-0 text-xs font-bold text-ink-muted">
                    {t(`planImport.kind.${task.kind}`)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{task.title}</span>
                  <span
                    className={cn(
                      'shrink-0 tabular-nums',
                      task.estimated ? 'text-ink-muted' : 'font-semibold',
                    )}
                  >
                    {task.minutes === null
                      ? '—'
                      : `${task.estimated ? '~' : ''}${dur(task.minutes)}`}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
      {model.review.modules.some((m) => m.tasks.some((x) => x.estimated)) && (
        <p className="px-2 text-xs leading-[1.45] text-ink-muted">{t('planImport.estimated')}</p>
      )}
      {model.review.archived.length > 0 && (
        <p className="px-2 text-xs leading-[1.45] text-ink-muted">
          {t('planImport.archived', { count: model.review.archived.length })}
        </p>
      )}

      {(anchors.length > 0 || model.eveReview) && (
        <>
          <h2 className="px-2 pt-2 text-[14px] font-bold text-ink-secondary">
            {t('planImport.anchors')}
          </h2>
          <div className="flex flex-col rounded-card surface">
            {anchors.map((a) => (
              <div
                key={`${a.kind}${a.on}${a.title}`}
                className="flex items-start gap-3 border-b border-hairline px-4 py-3 last:border-0"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-[15px] font-bold">
                    {a.on ? `${a.title} · ${date(a.on)}${a.start ? `, ${a.start}` : ''}` : a.title}
                  </span>
                  {a.quote && (
                    <span className="self-start rounded-lg bg-raised px-2 py-0.5 text-xs text-ink-secondary">
                      „{a.quote}“
                    </span>
                  )}
                </span>
                <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-success-soft px-2 text-[11px] font-semibold text-success-ink">
                  {t('planImport.fixed')}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      <div className={FOOTER}>
        <Button
          type="button"
          size="pill"
          className="w-full max-w-[390px] shadow-[0_6px_24px_rgba(23,24,31,0.18)]"
          disabled={count === 0 || saving}
          onClick={onNext}
        >
          {draft.slots.length > 0
            ? t('planImport.nextSlots', { count: draft.slots.length })
            : t('common.save')}
        </Button>
        <button
          type="button"
          onClick={onCancel}
          className="h-11 text-sm font-semibold text-brand-strong"
        >
          {t('planImport.drop')}
        </button>
        {failed && <p className="text-sm text-danger">{t('owl.error.failed')}</p>}
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ slots

function SlotsStep({
  draft,
  model,
  pinned,
  setPinned,
  onBack,
  onSave,
  saving,
  failed,
}: {
  draft: StudyPlanDraft
  model: ImportModel
  pinned: ReadonlySet<string> | null
  setPinned: (p: ReadonlySet<string>) => void
  onBack: () => void
  onSave: (pins: ReadonlySet<string>) => void
  saving: boolean
  failed: boolean
}) {
  const { t } = useTranslation()
  const date = useDate()
  const all = useMemo(() => new Set(draft.slots.map(slotKey)), [draft.slots])
  // Until the user picks, the advice decides (keep mine = all pinned, Hoot = none).
  const first = useSlotModel(draft, model, NONE)
  const pins = pinned ?? (first.advice.choice === 'mine' ? all : NONE)
  const view = useSlotModel(draft, model, pins)
  const [side, setSide] = useState<'mine' | 'hoot'>(first.advice.choice)
  const choice = pins.size === all.size ? 'mine' : pins.size === 0 ? 'hoot' : null
  const r = first.advice.reason
  const reasons = [
    r.overClass > 0 ? t('planImport.slots.overClass', { count: r.overClass }) : null,
    r.overBusy > 0 ? t('planImport.slots.overBusy', { count: r.overBusy }) : null,
    r.outside > 0 ? t('planImport.slots.outside', { count: r.outside }) : null,
    r.clash > 0 ? t('planImport.slots.clash', { count: r.clash }) : null,
    r.shortfall > 0 && r.examOn
      ? t('planImport.slots.short', {
          time: formatDuration(t, r.shortfall),
          date: date(r.examOn),
        })
      : null,
  ].filter(Boolean)
  const toggle = (key: string) => {
    const next = new Set(pins)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setPinned(next)
  }
  const moved = new Map<string, string>()
  if (view.hoot && side === 'hoot') {
    // Where Hoot puts an unpinned slot's day: the first of its subject's blocks on another time.
    for (const s of view.slots) {
      if (pins.has(s.key)) continue
      const same = view.hoot.blocks.find((b) => b.onDate === s.on && b.startMin === s.startMin)
      if (same) continue
      const other = view.hoot.blocks.find((b) => b.startMin !== null && b.onDate >= s.on)
      if (other) moved.set(s.key, `${date(other.onDate, 'EEE')} ${formatClock(other.startMin!)}`)
    }
  }
  const days = [...new Set(view.slots.map((s) => s.on))].sort()

  return (
    <div className="flex flex-col gap-3 pb-40">
      <ScreenTitle
        title={t('planImport.slots.title')}
        sub={t('planImport.slots.sub', { count: draft.slots.length })}
      />
      <div
        role="radiogroup"
        aria-label={t('planImport.slots.title')}
        className="flex flex-col gap-2"
      >
        <RadioCard
          checked={choice === 'mine'}
          title={t('planImport.slots.keep')}
          subtitle={
            first.advice.choice === 'mine'
              ? `${t('planImport.slots.recommended')} · ${t('planImport.slots.keepSub')}`
              : t('planImport.slots.keepSub')
          }
          onSelect={() => {
            setPinned(all)
            setSide('mine')
          }}
        />
        <RadioCard
          checked={choice === 'hoot'}
          title={t('planImport.slots.hoot')}
          subtitle={
            first.advice.choice === 'hoot'
              ? [t('planImport.slots.recommended'), ...reasons].join(' · ')
              : t('planImport.slots.hootSub')
          }
          onSelect={() => {
            setPinned(new Set())
            setSide('hoot')
          }}
        />
      </div>
      <Segmented
        label={t('planImport.slots.view')}
        value={side}
        onChange={setSide}
        options={[
          { value: 'mine', label: t('planImport.slots.mine') },
          { value: 'hoot', label: t('planImport.slots.hootView') },
        ]}
      />
      <p className="px-2 text-[13px] text-ink-secondary tabular-nums">
        {side === 'hoot' && view.hoot
          ? t('planImport.slots.diff', { ...view.hoot.diff })
          : t('planImport.slots.mineHint')}
      </p>
      {days.map((d) => (
        <div key={d} className="flex flex-col gap-1.5">
          <h2 className="px-2 text-[13px] font-bold text-ink-secondary first-letter:uppercase">
            {date(d, 'EEEE, d. MMM')}
          </h2>
          <div className="flex flex-col rounded-card surface">
            {view.slots
              .filter((s) => s.on === d)
              .map((s) => {
                const pin = pins.has(s.key)
                const check = view.checks.get(s.key)
                const away = moved.get(s.key)
                return (
                  <div
                    key={s.key}
                    className="flex items-center gap-2.5 border-b border-hairline py-1.5 pr-1 pl-4 last:border-0"
                  >
                    <span
                      className={cn(
                        'w-[92px] shrink-0 text-[14px] font-semibold tabular-nums',
                        away && 'text-ink-muted line-through',
                      )}
                    >
                      {s.slot.start}–{s.slot.end}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-[14px]">
                      <span className={cn('truncate', away && 'text-ink-muted line-through')}>
                        {s.slot.module_label ?? s.slot.quote ?? t('planImport.slots.slot')}
                      </span>
                      {check?.overClass && !away && (
                        <span className="text-xs font-semibold text-warning-ink">
                          {t('planImport.slots.warnClass')}
                        </span>
                      )}
                      {check?.overBusy && !away && (
                        <span className="text-xs font-semibold text-warning-ink">
                          {t('planImport.slots.warnBusy')}
                        </span>
                      )}
                      {away && (
                        <span className="text-xs font-semibold text-brand-strong">
                          {t('planImport.slots.movedTo', { when: away })}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      aria-pressed={pin}
                      aria-label={t(pin ? 'planImport.slots.unpin' : 'planImport.slots.pin', {
                        time: s.slot.start,
                      })}
                      onClick={() => toggle(s.key)}
                      className={cn(
                        'flex size-11 shrink-0 items-center justify-center',
                        pin ? 'text-brand' : 'text-ink-muted',
                      )}
                    >
                      <PinIcon size={20} fill={pin ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                )
              })}
          </div>
        </div>
      ))}
      <p className="px-2 text-xs leading-[1.45] text-ink-muted">{t('planImport.slots.pinHint')}</p>
      <div className={FOOTER}>
        <Button
          type="button"
          size="pill"
          className="w-full max-w-[390px] shadow-[0_6px_24px_rgba(23,24,31,0.18)]"
          disabled={saving}
          onClick={() => onSave(pins)}
        >
          {t('common.save')}
        </Button>
        <button
          type="button"
          onClick={onBack}
          className="h-11 text-sm font-semibold text-brand-strong"
        >
          {t('planImport.slots.back')}
        </button>
        {failed && <p className="text-sm text-danger">{t('owl.error.failed')}</p>}
      </div>
    </div>
  )
}
