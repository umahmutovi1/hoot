/**
 * First checks for material marked at once ("Dokle si stigla?" → "Znam ga", PRD "Dopune, 2. nov
 * 2026" → Prve provjere). One "Razumijem" plans its check in READ_CHECK_DAYS; thirty at once
 * would bury the first week, so the checks are spread from the day after tomorrow to the last day
 * before the exam (at most SPREAD_MAX_DAYS days), earlier chapters first: they were learned
 * longest ago and are the most forgotten. Deterministic: the same input gives the same days.
 */
import { addDays, diffDays, type LocalDate } from '@/lib/day'
import { READ_CHECK_DAYS } from './index'

/** Longest window the first checks are spread over. */
export const SPREAD_MAX_DAYS = 21

/**
 * Check day per unit id. `unitIds` are in source order (earlier chapters first). `examDay` is the
 * unit's deadline; without one the window is SPREAD_MAX_DAYS long.
 */
export function spreadFirstChecks(
  unitIds: readonly string[],
  today: LocalDate,
  examDay: LocalDate | null,
): Map<string, LocalDate> {
  const out = new Map<string, LocalDate>()
  if (unitIds.length === 0) return out
  const first = addDays(today, READ_CHECK_DAYS)
  const maxLast = addDays(first, SPREAD_MAX_DAYS - 1)
  const beforeExam = examDay === null ? maxLast : addDays(examDay, -1)
  const last = beforeExam < first ? first : beforeExam > maxLast ? maxLast : beforeExam
  const span = diffDays(first, last) + 1
  unitIds.forEach((id, i) => {
    out.set(id, addDays(first, Math.floor((i * span) / unitIds.length)))
  })
  return out
}
