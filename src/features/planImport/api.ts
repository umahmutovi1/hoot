import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { StudyAnchor, StudySlot } from '@shared/schemas.ts'
import { useAuth } from '@/features/auth/auth-context'
import { eventsKey } from '@/features/calendars/api'
import { useAcademicTerm } from '@/features/academic/api'
import { invalidatePlanInputs, planBlocksKey } from '@/features/plan/api'
import { usePlanStore } from '@/features/plan/store'
import { useDayBoundary } from '@/features/settings/profile'
import { subjectsKey } from '@/features/subjects/api'
import { EXAM_HOUR } from '@/features/subjects/model'
import { zonedInstant, type LocalDate } from '@/lib/day'
import { toMin } from '@/lib/import/studyPlan'
import {
  slotKey,
  slotMinutes,
  type ExistingModule,
  type ReviewModule,
} from '@/lib/import/studyPlanReview'
import { supabase } from '@/lib/supabase'
import type { ImportOrigin } from './store'

/** One module of the original plan, kept as the yardstick for "ispred / iza plana". */
export interface PaceEntry {
  label: string
  sourceId: string
  minutes: number
  due: LocalDate | null
}

export interface ExistingImport {
  id: string
  pace: PaceEntry[]
  modules: ExistingModule[]
}

export const importKey = (userId: string | undefined, subjectId: string | null) =>
  ['plan-import', userId, subjectId] as const

/** The latest import of a subject with its modules and tasks (for a re-import), or null. */
export function useExistingImport(subjectId: string | null) {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: importKey(userId, subjectId),
    enabled: Boolean(userId && subjectId),
    queryFn: async (): Promise<ExistingImport | null> => {
      const { data: imp, error } = await supabase
        .from('plan_imports')
        .select('id, pace')
        .eq('subject_id', subjectId!)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (error) throw error
      if (!imp) return null
      const pace = (imp.pace ?? []) as unknown as PaceEntry[]
      const { data: sources, error: sError } = await supabase
        .from('sources')
        .select('id, title, due_on, units(id, label, title, est_minutes, archived_at, position)')
        .eq('import_id', imp.id)
        .is('archived_at', null)
      if (sError) throw sError
      const modules = pace.flatMap((p): ExistingModule[] => {
        const s = sources.find((x) => x.id === p.sourceId)
        if (!s) return []
        return [
          {
            id: s.id,
            label: p.label,
            title: s.title,
            dueOn: s.due_on,
            tasks: s.units
              .filter((u) => u.archived_at === null)
              .sort((a, b) => a.position - b.position)
              .map((u) => ({
                id: u.id,
                label: u.label,
                title: u.title,
                minutes: u.est_minutes === null ? null : Number(u.est_minutes),
              })),
          },
        ]
      })
      return { id: imp.id, pace, modules }
    },
  })
}

export interface SaveStudyPlan {
  title: string
  origin: ImportOrigin
  startsOn: LocalDate | null
  dayMinutes: number
  subject: { id: string } | { name: string }
  /** The exam: an existing one, a new one from the plan's date, or none. */
  exam: { assessmentId: string } | { on: LocalDate; title: string; start: string | null } | null
  /** "Dan pred ispit samo ponavljanje". */
  eveReview: boolean
  /** Mock exams and review days on a real date: manual blocks. */
  anchors: StudyAnchor[]
  modules: ReviewModule[]
  archived: ExistingModule[]
  slots: StudySlot[]
  pinned: ReadonlySet<string>
  dues: ReadonlyMap<string, LocalDate>
  existingImportId: string | null
  /** Calendar events the slots came from: not offered again. */
  eventIds: string[]
}

/** A manual block's reason ("manual"); `edited` marks a block the user changed later. */
const MANUAL = JSON.stringify({ code: 'manual', mode: 'reading' })

/**
 * Saves an imported plan (PRD "Gotov plan učenja"): the subject and exam, the import with its
 * original pace, modules as sources and tasks as units (merged by label; what is gone is archived),
 * pinned slots and dated anchors as manual blocks. Blocks of an earlier import that the user
 * changed stay as they are. Then the plan is recalculated.
 */
export function useSaveStudyPlan() {
  const userId = useAuth().session?.user.id
  const queryClient = useQueryClient()
  const boundary = useDayBoundary()
  const { defaultTerm } = useAcademicTerm()
  const replanNow = usePlanStore((s) => s.replanNow)
  return useMutation({
    mutationFn: async (input: SaveStudyPlan): Promise<{ subjectId: string; modules: number }> => {
      const tz = boundary.timeZone
      const now = new Date().toISOString()

      // 1. Subject.
      let subjectId: string
      if ('id' in input.subject) subjectId = input.subject.id
      else {
        subjectId = crypto.randomUUID()
        const { error } = await supabase.from('subjects').insert({
          id: subjectId,
          name: input.subject.name.slice(0, 80),
          color: 'blue',
          ...(defaultTerm
            ? { academic_year_id: defaultTerm.academicYearId, semester_no: defaultTerm.semesterNo }
            : {}),
        })
        if (error) throw error
      }

      // 2. Exam (and "dan pred ispit samo ponavljanje").
      let assessmentId: string | null = null
      if (input.exam && 'assessmentId' in input.exam) {
        assessmentId = input.exam.assessmentId
        if (input.eveReview) {
          const { error } = await supabase
            .from('assessments')
            .update({ eve_reserved: true })
            .eq('id', assessmentId)
          if (error) throw error
        }
      } else if (input.exam) {
        assessmentId = crypto.randomUUID()
        const start = input.exam.start ? toMin(input.exam.start) : EXAM_HOUR * 60
        const { error } = await supabase.from('assessments').insert({
          id: assessmentId,
          subject_id: subjectId,
          kind: 'final',
          title: input.exam.title.slice(0, 60),
          at: zonedInstant(input.exam.on, start, tz).toISOString(),
          scope_all: true,
          contingent: false,
          eve_reserved: input.eveReview,
        })
        if (error) throw error
      }

      // 3. The import and its original pace (the yardstick).
      const importId = input.existingImportId ?? crypto.randomUUID()
      const sourceIds = input.modules.map((m) => m.existingId ?? crypto.randomUUID())
      const pace: PaceEntry[] = input.modules.map((m, i) => ({
        label: m.label,
        sourceId: sourceIds[i]!,
        minutes: m.minutes ?? 0,
        due: m.due,
      }))
      const { error: iError } = await supabase.from('plan_imports').upsert({
        id: importId,
        subject_id: subjectId,
        title: input.title.slice(0, 200) || 'Plan',
        origin: input.origin,
        starts_on: input.startsOn,
        day_minutes: input.dayMinutes,
        pace: pace as never,
      })
      if (iError) throw iError

      // 4. Modules and tasks. An unchanged module the user left out keeps its rows; only its
      // place in the plan's order is written.
      const unitIdOf = new Map<string, string>()
      for (const [i, m] of input.modules.entries()) {
        const sourceId = sourceIds[i]!
        for (const t of m.tasks) unitIdOf.set(t.key, t.existingId ?? crypto.randomUUID())
        if (!m.include && m.existingId) {
          const { error } = await supabase
            .from('sources')
            .update({ import_order: i })
            .eq('id', sourceId)
          if (error) throw error
          continue
        }
        if (!m.include) continue
        const { error } = await supabase.from('sources').upsert({
          id: sourceId,
          subject_id: subjectId,
          title: (m.title === m.label ? m.label : `${m.label}: ${m.title}`).slice(0, 200),
          kind: 'other',
          measure: 'items',
          base_min_per_unit: 60,
          is_rough: false,
          import_id: importId,
          import_order: i,
          due_on: m.due,
          archived_at: null,
        })
        if (error) throw error
        const rows = m.tasks.map((t, j) => ({
          id: unitIdOf.get(t.key)!,
          source_id: sourceId,
          kind: 'chapter' as const,
          position: j,
          label: t.label.slice(0, 40),
          title: t.title.slice(0, 200),
          amount: 1,
          est_minutes: t.minutes,
          // A budget the plan wrote is used as written; a split of the module budget is learnable.
          est_by: t.minutes !== null && !t.estimated ? ('user' as const) : null,
          due_on: input.dues.get(t.key) ?? null,
          archived_at: null,
        }))
        if (rows.length > 0) {
          const { error: uError } = await supabase.from('units').upsert(rows)
          if (uError) throw uError
        }
        // Tasks the plan no longer has are archived, never deleted (their sessions stay).
        const keep = rows.map((r) => r.id)
        if (m.existingId) {
          const { error: aError } = await supabase
            .from('units')
            .update({ archived_at: now })
            .eq('source_id', sourceId)
            .is('archived_at', null)
            .not('id', 'in', `(${keep.join(',')})`)
          if (aError) throw aError
        }
      }
      if (input.archived.length > 0) {
        const { error } = await supabase
          .from('sources')
          .update({ archived_at: now })
          .in(
            'id',
            input.archived.map((m) => m.id),
          )
        if (error) throw error
      }

      // 5. Pinned slots and dated anchors as manual blocks. A block of an earlier import the user
      // changed (moved, shortened) stays; untouched ones are replaced.
      const { data: oldBlocks, error: bError } = await supabase
        .from('plan_blocks')
        .select('id, import_label, reason, status')
        .eq('import_id', importId)
      if (bError) throw bError
      const edited = new Set(
        (oldBlocks ?? [])
          .filter((b) => b.status !== 'planned' || (b.reason ?? '').includes('"edited":true'))
          .map((b) => b.import_label),
      )
      const stale = (oldBlocks ?? []).filter(
        (b) => b.status === 'planned' && !edited.has(b.import_label),
      )
      if (stale.length > 0) {
        const { error } = await supabase
          .from('plan_blocks')
          .delete()
          .in(
            'id',
            stale.map((b) => b.id),
          )
        if (error) throw error
      }
      const blocks: {
        label: string
        on: LocalDate
        start: number | null
        minutes: number
        kind: 'learn' | 'questions' | 'review'
        title: string | null
        units: { unit_id: string; planned_minutes: number }[]
      }[] = []
      const left = new Map(
        input.modules.flatMap((m) => m.tasks.map((t) => [t.key, t.minutes ?? 60] as const)),
      )
      for (const s of [...input.slots].sort((a, b) => (a.on + a.start < b.on + b.start ? -1 : 1))) {
        const key = slotKey(s)
        if (!input.pinned.has(key) || edited.has(key)) continue
        const m = input.modules.find((x) => x.label === s.module_label)
        const tasks = m
          ? s.task_labels.length > 0
            ? m.tasks.filter((t) => s.task_labels.includes(t.label))
            : m.tasks
          : []
        let room = slotMinutes(s)
        const units: { unit_id: string; planned_minutes: number }[] = []
        for (const t of tasks) {
          const take = Math.min(room, left.get(t.key) ?? 0)
          if (take <= 0) continue
          units.push({ unit_id: unitIdOf.get(t.key)!, planned_minutes: take })
          left.set(t.key, left.get(t.key)! - take)
          room -= take
        }
        blocks.push({
          label: key,
          on: s.on,
          start: toMin(s.start),
          minutes: slotMinutes(s),
          kind: 'learn',
          title: null,
          units,
        })
      }
      for (const a of input.anchors) {
        if (a.on === null || (a.kind !== 'mock_exam' && a.kind !== 'review_day')) continue
        const label = `${a.kind} ${a.on}`
        if (edited.has(label)) continue
        const start = a.start ? toMin(a.start) : null
        const end = a.end ? toMin(a.end) : null
        blocks.push({
          label,
          on: a.on,
          start,
          minutes: start !== null && end !== null && end > start ? end - start : 120,
          kind: a.kind === 'mock_exam' ? 'questions' : 'review',
          title: a.title.slice(0, 80),
          units: [],
        })
      }
      if (blocks.length > 0) {
        const rows = blocks.map((b) => ({
          id: crypto.randomUUID(),
          subject_id: subjectId,
          assessment_id: assessmentId,
          deadline_id: null,
          on_date: b.on,
          start_min: b.start,
          planned_start: b.start === null ? null : zonedInstant(b.on, b.start, tz).toISOString(),
          planned_minutes: b.minutes,
          kind: b.kind,
          status: 'planned' as const,
          origin: 'user' as const,
          plan_run_id: null,
          title: b.title,
          reason: MANUAL,
          import_id: importId,
          import_label: b.label,
        }))
        const { error } = await supabase.from('plan_blocks').insert(rows)
        if (error) throw error
        const unitRows = blocks.flatMap((b, i) =>
          b.units.map((u) => ({ ...u, block_id: rows[i]!.id, page_from: null, page_to: null })),
        )
        if (unitRows.length > 0) {
          const { error: puError } = await supabase.from('plan_block_units').insert(unitRows)
          if (puError) throw puError
        }
      }

      // 6. Study slots from a connected calendar are not offered again.
      if (input.eventIds.length > 0) {
        const { error } = await supabase
          .from('external_events')
          .update({ ignored: true })
          .in('id', input.eventIds)
        if (error) throw error
      }
      return { subjectId, modules: input.modules.filter((m) => m.include).length }
    },
    onSettled: async () => {
      await Promise.all([
        invalidatePlanInputs(queryClient, userId),
        queryClient.invalidateQueries({ queryKey: subjectsKey(userId) }),
        queryClient.invalidateQueries({ queryKey: ['sources', userId] }),
        queryClient.invalidateQueries({ queryKey: planBlocksKey(userId) }),
        queryClient.invalidateQueries({ queryKey: ['plan-import', userId] }),
        queryClient.invalidateQueries({ queryKey: eventsKey(userId) }),
      ])
      replanNow()
    },
  })
}

export interface ImportRow {
  id: string
  subjectId: string
  dayMinutes: number
  pace: PaceEntry[]
}

/** Every import of the user (for the "ispred / iza plana" card). */
export function useImports() {
  const userId = useAuth().session?.user.id
  return useQuery({
    queryKey: ['plan-import', userId, 'all'],
    enabled: Boolean(userId),
    queryFn: async (): Promise<ImportRow[]> => {
      const { data, error } = await supabase
        .from('plan_imports')
        .select('id, subject_id, day_minutes, pace')
        .order('created_at', { ascending: false })
      if (error) throw error
      return data.map((r) => ({
        id: r.id,
        subjectId: r.subject_id,
        dayMinutes: r.day_minutes,
        pace: (r.pace ?? []) as unknown as PaceEntry[],
      }))
    },
  })
}
