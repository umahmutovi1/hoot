// Ready-made study plan (Sprint 19, PRD "Gotov plan učenja"): budgets, pace dates and the two
// inputs read without AI, a pasted table or CSV and an `.ics` file. Both give the same shape as
// `parse-document` (`StudyPlanParse` without pages), so one review serves every source.
import type {
  StudyAnchor,
  StudyBudget,
  StudyModule,
  StudyPlanParse,
  StudySlot,
  StudyTask,
} from '@shared/schemas.ts'
import { parseIcs } from '@shared/ics.ts'
import { addDays, toLocalDate, wallClock, type LocalDate } from '@/lib/day'
import { fold } from '@/lib/calendar/classify'

export type StudyPlanDraft = Omit<StudyPlanParse, 'pages'>
export type TaskKind = StudyTask['kind']

// ------------------------------------------------------------------ budgets

/** A budget in minutes; "1 dan" is the plan's day (or the profile's daily maximum). */
export function budgetMinutes(b: StudyBudget, dayMinutes: number): number | null {
  if (b.amount === null || b.unit === null) return null
  const per = b.unit === 'minutes' ? 1 : b.unit === 'hours' ? 60 : dayMinutes
  return Math.round(b.amount * per)
}

/**
 * Share of a module budget a task takes when only the module has one: reading counts fully,
 * a video less (watched at speed), a test and questions less still.
 */
export const TASK_WEIGHT: Record<TaskKind, number> = {
  reading: 1,
  video: 0.6,
  test: 0.4,
  questions: 0.5,
  other: 0.5,
}

export interface TaskMinutes {
  label: string
  minutes: number | null
  /** Split from the module budget: an estimate the timer may learn (not `assigned_by = 'user'`). */
  estimated: boolean
}

/**
 * Minutes per task: its own budget when written; otherwise the rest of the module budget split by
 * kind (rounded to 5 min, at least 5); null when neither is written (Hoot estimates as usual).
 */
export function taskMinutes(module: StudyModule, dayMinutes: number): TaskMinutes[] {
  const own = module.tasks.map((t) => budgetMinutes(t.budget, dayMinutes))
  const total = budgetMinutes(module.budget, dayMinutes)
  const missing = module.tasks.filter((_, i) => own[i] === null)
  const rest =
    total === null ? null : Math.max(0, total - own.reduce<number>((s, m) => s + (m ?? 0), 0))
  const weight = missing.reduce((s, t) => s + TASK_WEIGHT[t.kind], 0)
  return module.tasks.map((t, i) => {
    if (own[i] !== null) return { label: t.label, minutes: own[i]!, estimated: false }
    if (rest === null || rest === 0 || weight === 0)
      return { label: t.label, minutes: null, estimated: false }
    const share = (rest * TASK_WEIGHT[t.kind]) / weight
    return { label: t.label, minutes: Math.max(5, Math.round(share / 5) * 5), estimated: true }
  })
}

/** Minutes of a whole module: its tasks, or its own budget when it has no tasks. */
export function moduleMinutes(module: StudyModule, dayMinutes: number): number | null {
  if (module.tasks.length === 0) return budgetMinutes(module.budget, dayMinutes)
  const list = taskMinutes(module, dayMinutes)
  if (list.every((t) => t.minutes === null)) return budgetMinutes(module.budget, dayMinutes)
  return list.reduce((s, t) => s + (t.minutes ?? 0), 0)
}

// ------------------------------------------------------------------ pace

/**
 * The soft deadline of a module: a written date, else the last plan day ("Dan 4–6" → day 6) or
 * the last day of its week, counted from the plan start. Null when the plan has no start or the
 * module has no pace.
 */
export function moduleDue(module: StudyModule, startsOn: LocalDate | null): LocalDate | null {
  const p = module.pace
  if (p.due_on) return p.due_on
  if (!startsOn) return null
  const last = p.day_to ?? p.day_from
  if (last !== null) return addDays(startsOn, last - 1)
  if (p.week !== null) return addDays(startsOn, p.week * 7 - 1)
  return null
}

export interface PaceStatus {
  /** Original-plan days ahead (> 0) or behind (< 0), rounded to whole days; 0 = on plan. */
  days: number
  /** Module the original plan is at today, and the one the user is at (labels). */
  plannedModule: string | null
  currentModule: string | null
}

/**
 * Where the user is against the original plan (card "ispred / iza plana"): the budget the plan
 * scheduled up to today minus what is done, in the plan's days. The original schedule is only the
 * yardstick; the plan itself is always `plan()`'s.
 */
export function paceStatus(
  modules: { label: string; minutes: number; due: LocalDate | null; done: number }[],
  today: LocalDate,
  dayMinutes: number,
): PaceStatus | null {
  const dated = modules.filter((m) => m.due !== null)
  if (dated.length === 0 || dayMinutes <= 0) return null
  const expected = dated.filter((m) => m.due! < today).reduce((s, m) => s + m.minutes, 0)
  const done = modules.reduce((s, m) => s + Math.min(m.done, m.minutes), 0)
  const days = Math.trunc((done - expected) / dayMinutes)
  const planned = dated.find((m) => m.due! >= today) ?? dated.at(-1)!
  const current = modules.find((m) => m.done < m.minutes) ?? modules.at(-1) ?? null
  return { days, plannedModule: planned.label, currentModule: current?.label ?? null }
}

// ------------------------------------------------------------------ pasted table / CSV

type Column =
  'subject' | 'module' | 'task' | 'kind' | 'budget' | 'date' | 'start' | 'end' | 'day' | 'week'

/** Header words (bs/en, without diacritics) per column; the first matching column wins. */
const HEADERS: [Column, string[]][] = [
  ['subject', ['predmet', 'subject', 'ispit', 'exam', 'kurs', 'course']],
  ['module', ['modul', 'module', 'cjelina', 'poglavlje', 'chapter', 'tema', 'topic', 'unit']],
  ['task', ['zadatak', 'task', 'aktivnost', 'activity', 'lekcija', 'lesson', 'naziv', 'title']],
  ['kind', ['tip', 'vrsta', 'type', 'kind']],
  [
    'budget',
    ['trajanje', 'budzet', 'vrijeme', 'sati', 'sat', 'h', 'duration', 'hours', 'time', 'min'],
  ],
  ['date', ['datum', 'date', 'kad', 'when']],
  ['start', ['od', 'pocetak', 'start', 'from', 'begin', 'vrijeme', 'termin', 'time', 'sat']],
  ['end', ['do', 'kraj', 'end', 'to', 'until']],
  ['day', ['dan', 'day', 'dani', 'days']],
  ['week', ['sedmica', 'tjedan', 'week']],
]

function splitRow(line: string, sep: string): string[] {
  if (sep === '|')
    return line
      .replace(/^\s*\|/, '')
      .replace(/\|\s*$/, '')
      .split('|')
      .map((c) => c.trim())
  const out: string[] = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"'
        i++
      } else quoted = !quoted
    } else if (ch === sep && !quoted) {
      out.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  out.push(cur.trim())
  return out
}

function separatorOf(lines: string[]): string {
  const head = lines[0] ?? ''
  if (head.includes('\t')) return '\t'
  if (/^\s*\|/.test(head)) return '|'
  const count = (c: string) => head.split(c).length
  return count(';') > count(',') ? ';' : ','
}

function columnsOf(header: string[]): Map<Column, number> {
  const map = new Map<Column, number>()
  header.forEach((h, i) => {
    const words = fold(h).split(' ')
    // A word can name two roles ("Vrijeme" = time spent or time of day): the first free one wins.
    for (const [col, names] of HEADERS) {
      if (map.has(col)) continue
      if (words.some((w) => names.includes(w))) {
        map.set(col, i)
        return
      }
    }
  })
  return map
}

const KIND_WORDS: [TaskKind, string[]][] = [
  ['video', ['video', 'snimak', 'predavanje', 'lecture', 'watch', 'gledaj']],
  ['test', ['test', 'kviz', 'quiz', 'probni', 'mock', 'kolokvij']],
  ['questions', ['pitanja', 'questions', 'zadaci', 'problems', 'exercises', 'vjezbe']],
  [
    'reading',
    ['citanje', 'citaj', 'procitaj', 'reading', 'read', 'knjiga', 'poglavlje', 'skripta'],
  ],
]

/** Task kind from a "Tip" cell or the task's own words; reading when nothing says otherwise. */
export function taskKind(text: string): TaskKind {
  const words = fold(text).split(' ')
  for (const [kind, list] of KIND_WORDS)
    if (words.some((w) => list.some((x) => w.startsWith(x)))) return kind
  return 'reading'
}

/**
 * "3 h", "1,5 sati", "90 min", "2 dana" → budget, quote = the cell. A bare number takes the unit
 * of its column header ("Sati" → hours), minutes otherwise.
 */
export function parseBudget(
  cell: string,
  bare: NonNullable<StudyBudget['unit']> = 'minutes',
): StudyBudget {
  const text = cell.trim()
  const m = /(\d+(?:[.,]\d+)?)\s*([a-zA-ZčćžšđČĆŽŠĐ]*)/.exec(text)
  if (!text || !m) return { amount: null, unit: null, quote: null }
  const amount = Number(m[1]!.replace(',', '.'))
  const unit = fold(m[2] ?? '')
  if (/^(d|dan|dana|dani|day|days)$/.test(unit)) return { amount, unit: 'days', quote: text }
  if (/^(h|sat|sata|sati|hr|hrs|hour|hours)$/.test(unit))
    return { amount, unit: 'hours', quote: text }
  if (/^(m|min|mins|minuta|minute|minutes)$/.test(unit))
    return { amount, unit: 'minutes', quote: text }
  return { amount, unit: bare, quote: text }
}

/** "10. 11. 2026", "10.11.", "2026-11-10", "10/11/2026" → local date (the year from `year`). */
export function parseDate(cell: string, year: number): LocalDate | null {
  const s = cell.trim()
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(s)
  if (iso) return toLocalDate(Number(iso[1]), Number(iso[2]), Number(iso[3]))
  const dmy = /(\d{1,2})\s*[./]\s*(\d{1,2})\s*[./]?\s*(\d{4})?/.exec(s)
  if (!dmy) return null
  const d = Number(dmy[1])
  const mo = Number(dmy[2])
  if (d < 1 || d > 31 || mo < 1 || mo > 12) return null
  return toLocalDate(dmy[3] ? Number(dmy[3]) : year, mo, d)
}

/** "9:00", "09.30", "14h" → "HH:MM". */
export function parseClock(cell: string): string | null {
  const m = /(\d{1,2})(?:[:.](\d{2}))?\s*h?/.exec(cell.trim())
  if (!m) return null
  const h = Number(m[1])
  const mi = Number(m[2] ?? '0')
  if (h > 23 || mi > 59) return null
  return `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`
}

/** "9:00–11:00" in one cell. */
function clockRange(cell: string): [string, string] | null {
  const parts = cell.split(/\s*[–—-]\s*/)
  if (parts.length !== 2) return null
  const a = parseClock(parts[0]!)
  const b = parseClock(parts[1]!)
  return a && b ? [a, b] : null
}

/** "Dan 4–6", "4-6", "4" → [from, to]. */
function dayRange(cell: string): [number, number] | null {
  const m = /(\d+)(?:\s*[–—-]\s*(\d+))?/.exec(cell)
  if (!m) return null
  const a = Number(m[1])
  return [a, m[2] ? Number(m[2]) : a]
}

/**
 * A pasted table (Excel, Google Sheets, Notion, Markdown, ChatGPT) or CSV with a header row.
 * Each row is a task of its module; a row with a date and time is also a slot. Null when the
 * columns are not clear (no module/task column): then the AI reads it.
 */
export function parseTable(
  text: string,
  opts: { subjectName: string; title: string; year: number },
): StudyPlanDraft | null {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim() && !/^\s*\|?\s*:?-{2,}/.test(l))
  if (lines.length < 2) return null
  const sep = separatorOf(lines)
  const header = splitRow(lines[0]!, sep)
  const cols = columnsOf(header)
  const budgetHead = fold(header[cols.get('budget') ?? -1] ?? '').split(' ')
  const bareUnit = budgetHead.some((w) => ['dani', 'dana', 'days'].includes(w))
    ? ('days' as const)
    : budgetHead.some((w) => ['sati', 'sat', 'h', 'hours'].includes(w))
      ? ('hours' as const)
      : ('minutes' as const)
  if (!cols.has('module') && !cols.has('task')) return null
  const cell = (row: string[], c: Column) => {
    const i = cols.get(c)
    return i === undefined ? '' : (row[i] ?? '').trim()
  }

  const modules: StudyModule[] = []
  const slots: StudySlot[] = []
  const warnings: string[] = []
  let current: StudyModule | null = null
  for (const line of lines.slice(1)) {
    const row = splitRow(line, sep)
    const subject = cell(row, 'subject') || opts.subjectName
    const moduleCell = cell(row, 'module')
    const taskCell = cell(row, 'task')
    const label = moduleCell || taskCell
    if (!label) continue
    if (
      !current ||
      (moduleCell && moduleCell !== current.label) ||
      subject !== current.subject_name
    ) {
      current = {
        subject_name: subject,
        label: moduleCell || label,
        title: moduleCell || label,
        budget: { amount: null, unit: null, quote: null },
        pace: { due_on: null, day_from: null, day_to: null, week: null, quote: null },
        tasks: [],
      }
      modules.push(current)
    }
    const budget = parseBudget(cell(row, 'budget'), bareUnit)
    const kind = taskKind(cell(row, 'kind') || taskCell || moduleCell)
    if (taskCell && cols.has('module'))
      current.tasks.push({
        label: `${current.tasks.length + 1}`,
        title: taskCell,
        kind,
        budget,
      })
    else if (budget.amount !== null) current.budget = budget

    const days = dayRange(cell(row, 'day'))
    const week = /\d+/.exec(cell(row, 'week'))
    if (days) {
      const p = current.pace
      current.pace = {
        ...p,
        day_from: p.day_from === null ? days[0] : Math.min(p.day_from, days[0]),
        day_to: Math.max(p.day_to ?? 0, days[1]),
        quote: `${header[cols.get('day')!]?.trim() ?? ''} ${cell(row, 'day')}`.trim(),
      }
    } else if (week)
      current.pace = { ...current.pace, week: Number(week[0]), quote: cell(row, 'week') }

    const date = parseDate(cell(row, 'date'), opts.year)
    const range = clockRange(cell(row, 'start')) ?? clockRange(cell(row, 'date'))
    const start = range?.[0] ?? parseClock(cell(row, 'start'))
    const end = range?.[1] ?? parseClock(cell(row, 'end'))
    if (date && start && end && start < end)
      slots.push({
        on: date,
        start,
        end,
        subject_name: subject,
        module_label: current.label,
        task_labels: taskCell && cols.has('module') ? [current.tasks.at(-1)!.label] : [],
        quote: line.trim(),
      })
    else if (date && !current.pace.due_on)
      current.pace = { ...current.pace, due_on: date, quote: cell(row, 'date') }
    else if (date && date > current.pace.due_on!) current.pace = { ...current.pace, due_on: date }
  }
  if (modules.length === 0) return null
  return {
    title: opts.title,
    warnings,
    starts_on: null,
    day_minutes: null,
    modules,
    anchors: [],
    slots,
  }
}

// ------------------------------------------------------------------ .ics

const MODULE_IN_TITLE = /\b(modul|module|poglavlje|chapter|cjelina|unit|tema)\s*([0-9]+[a-z]?)/i

/**
 * An `.ics` file (another calendar, a course): every timed event is a slot; a title naming a
 * module ("Modul 3 – čitanje") ties it to that module, and modules are made from those names in
 * the order they first appear. All-day events with an exam word are anchors.
 */
export function parseIcsPlan(
  ics: string,
  opts: { subjectName: string; title: string; timeZone: string; from: Date; to: Date },
): StudyPlanDraft {
  const events = parseIcs(ics, { from: opts.from, to: opts.to, timeZone: opts.timeZone })
  return draftFromEvents(events, opts)
}

/** Calendar events (an `.ics` file, or study slots from a connected calendar) → a draft. */
export function draftFromEvents(
  events: { startsAt: Date; endsAt: Date; allDay: boolean; title?: string | null }[],
  opts: { subjectName: string; title: string; timeZone: string },
): StudyPlanDraft {
  const modules: StudyModule[] = []
  const slots: StudySlot[] = []
  const anchors: StudyAnchor[] = []
  const wall = (d: Date) => wallClock(d, opts.timeZone)
  const clock = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  for (const e of events) {
    const title = e.title?.trim() || opts.title
    const words = fold(title).split(' ')
    if (words.some((w) => w.startsWith('ispit') || w === 'exam')) {
      const w = wall(e.startsAt)
      anchors.push({
        kind: 'exam',
        subject_name: opts.subjectName,
        title,
        on: toLocalDate(w.year, w.month, w.day),
        start: e.allDay ? null : clock(w.minutes),
        end: e.allDay ? null : clock(Math.min(1439, wall(e.endsAt).minutes)),
        quote: title,
      })
      continue
    }
    if (e.allDay) continue
    const m = MODULE_IN_TITLE.exec(title)
    const label = m ? `${m[1]![0]!.toUpperCase()}${m[1]!.slice(1).toLowerCase()} ${m[2]}` : null
    if (label && !modules.some((x) => x.label === label))
      modules.push({
        subject_name: opts.subjectName,
        label,
        title: label,
        budget: { amount: null, unit: null, quote: null },
        pace: { due_on: null, day_from: null, day_to: null, week: null, quote: null },
        tasks: [],
      })
    const s = wall(e.startsAt)
    const end = wall(e.endsAt)
    const sameDay = end.year === s.year && end.month === s.month && end.day === s.day
    slots.push({
      on: toLocalDate(s.year, s.month, s.day),
      start: clock(s.minutes),
      end: clock(sameDay ? end.minutes : 1439),
      subject_name: opts.subjectName,
      module_label: label,
      task_labels: [],
      quote: title,
    })
  }
  // A module's pace is the date of its last slot; each slot's time adds to its budget.
  for (const mod of modules) {
    const own = slots.filter((x) => x.module_label === mod.label)
    const minutes = own.reduce((sum, x) => sum + toMin(x.end) - toMin(x.start), 0)
    mod.budget = { amount: minutes, unit: 'minutes', quote: null }
    mod.pace = {
      ...mod.pace,
      due_on:
        own
          .map((x) => x.on)
          .sort()
          .at(-1) ?? null,
    }
  }
  return {
    title: opts.title,
    warnings: [],
    starts_on: slots.map((x) => x.on).sort()[0] ?? null,
    day_minutes: null,
    modules,
    anchors,
    slots,
  }
}

export function toMin(clock: string): number {
  const [h, m] = clock.split(':').map(Number)
  return h! * 60 + m!
}
