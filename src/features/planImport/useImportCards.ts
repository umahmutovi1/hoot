import { useState } from 'react'
import { useAllSources } from '@/features/plan/api'
import { usePlanUi } from '@/features/plan/ui'
import { useScheduleData } from '@/features/schedule/useScheduleData'
import { materialOf } from '@/features/sources/model'
import type { LocalDate } from '@/lib/day'
import { paceStatus, type PaceStatus } from '@/lib/import/studyPlan'
import { useImports, type ImportRow } from './api'

// Data of the Danas cards of an imported plan (Sprint 19).

export interface PaceCardData {
  imp: ImportRow
  status: PaceStatus
  /** The date the current module aims at (where the plan spreads the backlog to). */
  until: LocalDate | null
}

/**
 * "ispred / iza plana": the original schedule is only the yardstick. Shown when the difference
 * is at least one plan day and the card is not put off ("OK" hides it for a few days).
 */
export function usePaceCard(today: LocalDate): PaceCardData | null {
  const { data: imports = [] } = useImports()
  const { data: sources = [] } = useAllSources()
  const snoozed = usePlanUi((s) => s.snoozed)
  for (const imp of imports) {
    if ((snoozed[`pace:${imp.id}`] ?? '') >= today) continue
    const modules = imp.pace.map((p) => {
      const source = sources.find((s) => s.id === p.sourceId)
      return { label: p.label, minutes: p.minutes, due: p.due, done: doneShare(source) * p.minutes }
    })
    const status = paceStatus(modules, today, imp.dayMinutes)
    if (!status || status.days === 0) continue
    const current = imp.pace.find((p) => p.label === status.currentModule)
    return { imp, status, until: current?.due && current.due > today ? current.due : null }
  }
  return null
}

/** Share of a module's minutes done: read units fully, units being read by what is read. */
function doneShare(source: Parameters<typeof materialOf>[0] | undefined): number {
  if (!source) return 0
  const units = materialOf(source).units.filter((u) => u.archived_at === null)
  const total = units.reduce((s, u) => s + u.minutes, 0)
  const done = units.reduce(
    (s, u) =>
      s +
      u.minutes *
        (u.level > 0 ? 1 : Math.min(1, Number(u.read_amount ?? 0) / Math.max(1, Number(u.amount)))),
    0,
  )
  return total > 0 ? done / total : 0
}

/** Study slots of the user's own in connected calendars that are still ahead. */
export function useStudySlots(today: LocalDate) {
  const schedule = useScheduleData()
  const snoozed = usePlanUi((s) => s.snoozed)
  const [now] = useState(() => Date.now())
  if ((snoozed['study-slots'] ?? '') >= today) return []
  return (schedule.events ?? []).filter(
    (e) => e.kind === 'study' && !e.ignored && !e.allDay && e.startsAt.getTime() > now,
  )
}
