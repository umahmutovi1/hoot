/**
 * "Dokle si stigla?" (PRD "Dopune, 2. nov 2026"): one tap per source marks what was covered before
 * Hoot, then one answer for all of it. "Pročitala sam" = level 1 (the plan adds a second pass, no
 * check of the reading); "Znam ga" = level 2 by hand with first checks spread up to the exam.
 * A unit already further along is never lowered.
 */
import type { LocalDate } from '@/lib/day'
import { spreadFirstChecks } from '@/lib/srs'

/** Rough sources (no table of contents): share of their parts covered. */
export const ROUGH_SHARES = { none: 0, quarter: 0.25, half: 0.5, most: 0.75 } as const
export type RoughShare = keyof typeof ROUGH_SHARES

export type CaughtUpAnswer = 'read' | 'know'

/** First parts of a rough source for a chip. */
export function roughCovered(leafIds: readonly string[], share: RoughShare): string[] {
  return leafIds.slice(0, Math.round(leafIds.length * ROUGH_SHARES[share]))
}

/** Leaves of the top-level units up to and including the tapped one ("do pogl. X"). */
export function coveredUpTo(
  tops: readonly { id: string; leafIds: readonly string[] }[],
  lastId: string | null,
): string[] {
  const end = tops.findIndex((t) => t.id === lastId)
  return end < 0 ? [] : tops.slice(0, end + 1).flatMap((t) => t.leafIds)
}

export interface CaughtUpUnit {
  id: string
  level: number
  nextReviewOn: LocalDate | null
  completedAt: string | null
  /** The unit's deadline: earliest active exam that covers it. */
  examDay: LocalDate | null
}

export interface CaughtUpPatch {
  id: string
  level: number
  level_source: 'manual'
  completed_at?: string
  next_review_on?: LocalDate
}

/**
 * Patches for the covered units (in source order, earlier chapters first). Checks of "Znam ga"
 * are spread per exam day, so each exam's material is checked before it.
 */
export function caughtUpPatches(
  units: readonly CaughtUpUnit[],
  answer: CaughtUpAnswer,
  today: LocalDate,
  at: string,
): CaughtUpPatch[] {
  const level = answer === 'know' ? 2 : 1
  const raised = units.filter((u) => u.level < level)
  const checks = new Map<string, LocalDate>()
  if (answer === 'know') {
    const byExam = new Map<string, string[]>()
    for (const u of raised) {
      const key = u.examDay ?? ''
      byExam.set(key, [...(byExam.get(key) ?? []), u.id])
    }
    for (const [exam, ids] of byExam) {
      for (const [id, on] of spreadFirstChecks(ids, today, exam || null)) checks.set(id, on)
    }
  }
  return raised.map((u) => {
    const patch: CaughtUpPatch = { id: u.id, level, level_source: 'manual' }
    if (!u.completedAt) patch.completed_at = at
    const on = checks.get(u.id)
    if (on && (u.nextReviewOn === null || on < u.nextReviewOn)) patch.next_review_on = on
    return patch
  })
}
