import { create } from 'zustand'
import type { StudyPlanDraft } from '@/lib/import/studyPlan'

/**
 * The plan being imported (Sprint 19): from the assistant (a document read as `study_plan`), a
 * pasted table, an `.ics` file or study slots found in a connected calendar. It lives until it is
 * saved or dropped; nothing is written before "Spasi".
 */
export type ImportOrigin = 'document' | 'table' | 'ics' | 'calendar'

interface PlanImportState {
  draft: StudyPlanDraft | null
  origin: ImportOrigin
  /** Where to go after saving (onboarding continues with step 8). */
  returnTo: string | null
  /** Calendar events the slots came from (their ids), so they are not offered again. */
  eventIds: string[]
  start: (
    draft: StudyPlanDraft,
    origin: ImportOrigin,
    opts?: { returnTo?: string | null; eventIds?: string[] },
  ) => void
  /** Where to go after saving, set before the draft exists (onboarding step 7). */
  setReturnTo: (to: string | null) => void
  clear: () => void
}

export const usePlanImport = create<PlanImportState>()((set) => ({
  draft: null,
  origin: 'table',
  returnTo: null,
  eventIds: [],
  start: (draft, origin, opts) =>
    set((s) => ({
      draft,
      origin,
      returnTo: opts?.returnTo ?? s.returnTo,
      eventIds: opts?.eventIds ?? [],
    })),
  setReturnTo: (returnTo) => set({ returnTo }),
  clear: () => set({ draft: null, returnTo: null, eventIds: [] }),
}))

/** "1 dan" of a plan: what the document says, else the user's usual daily maximum. */
export function dayMinutesOf(draft: StudyPlanDraft, dailyCaps: readonly number[]): number {
  if (draft.day_minutes) return draft.day_minutes
  const caps = dailyCaps.filter((c) => c > 0).sort((a, b) => a - b)
  return caps.length > 0 ? caps[Math.floor(caps.length / 2)]! : 240
}
