// "Tvoji termini" (Sprint 19, PRD "Gotov plan učenja"): which choice is marked in advance, and
// what the Hoot schedule changes against the user's slots. Pure: the caller passes free time,
// classes, busy time and the feasibility of the plan with every slot pinned.
import type { LocalDate } from '@/lib/day'
import type { Slot } from '@/lib/schedule'

export interface UserSlot {
  key: string
  on: LocalDate
  startMin: number
  endMin: number
}

export interface SlotContext {
  /** Free study time of a day: availability minus classes, busy time and exceptions. */
  free: (on: LocalDate) => Slot[]
  /** Classes of a day (lectures, exercises). */
  classes: (on: LocalDate) => Slot[]
  /** Busy time from connected calendars (not classes). */
  busy: (on: LocalDate) => Slot[]
  /** Required minutes that do not fit with every slot pinned (`feasibility().shortfall`). */
  shortfall: number
  /** Exam the shortfall is about, for the reason line. */
  examOn: LocalDate | null
}

export interface SlotCheck {
  key: string
  /** Overlaps a class: a warning on the row, never a block. */
  overClass: boolean
  overBusy: boolean
  /** Not inside the free time (outside availability). */
  outside: boolean
  /** Overlaps another of the user's slots. */
  clash: boolean
}

export interface SlotAdvice {
  choice: 'mine' | 'hoot'
  checks: SlotCheck[]
  /** Counts for the one reason line ("3 termina se preklapaju s predavanjima · fali 4 h …"). */
  reason: {
    overClass: number
    overBusy: number
    outside: number
    clash: number
    shortfall: number
    examOn: LocalDate | null
  }
}

const overlaps = (a: { startMin: number; endMin: number }, b: Slot) =>
  a.startMin < b.endMin && b.startMin < a.endMin

const inside = (a: { startMin: number; endMin: number }, list: Slot[]) =>
  list.some((s) => s.startMin <= a.startMin && a.endMin <= s.endMin)

/** Each slot against the day's classes, busy time, free time and the other slots. */
export function checkSlots(slots: UserSlot[], ctx: Omit<SlotContext, 'shortfall' | 'examOn'>) {
  return slots.map((s): SlotCheck => {
    const overClass = ctx.classes(s.on).some((c) => overlaps(s, c))
    const overBusy = ctx.busy(s.on).some((c) => overlaps(s, c))
    return {
      key: s.key,
      overClass,
      overBusy,
      // A slot over a class or busy time is outside free time too; counted once, as the overlap.
      outside: !overClass && !overBusy && !inside(s, ctx.free(s.on)),
      clash: slots.some((o) => o.key !== s.key && o.on === s.on && overlaps(s, o)),
    }
  })
}

/**
 * The choice marked in advance: "Zadrži moje termine" when every slot is in free time, none
 * overlaps classes, busy time or another slot, and the plan is feasible with them pinned;
 * otherwise "Neka Hoot rasporedi" with the reason. No slots: Hoot (nothing to keep).
 */
export function adviseSlots(slots: UserSlot[], ctx: SlotContext): SlotAdvice {
  const checks = checkSlots(slots, ctx)
  const count = (k: keyof Omit<SlotCheck, 'key'>) => checks.filter((c) => c[k]).length
  const reason = {
    overClass: count('overClass'),
    overBusy: count('overBusy'),
    outside: count('outside'),
    clash: count('clash'),
    shortfall: Math.max(0, Math.round(ctx.shortfall)),
    examOn: ctx.shortfall > 0 ? ctx.examOn : null,
  }
  const clean =
    slots.length > 0 &&
    reason.overClass + reason.overBusy + reason.outside + reason.clash === 0 &&
    reason.shortfall === 0
  return { choice: clean ? 'mine' : 'hoot', checks, reason }
}

export interface ScheduleDiff {
  /** A Hoot block at the same day and start as a slot. */
  kept: number
  /** A slot whose work Hoot put at another time or day. */
  moved: number
  /** Hoot blocks beyond the slots (more time the plan needs). */
  added: number
}

/**
 * The Hoot side of the toggle against the user's slots, for its summary line: kept (same day and
 * start), moved (a slot without such a block) and added (blocks beyond the slots). Pinned slots
 * are manual blocks in the dry run, so they always count as kept.
 */
export function diffSchedules(
  slots: UserSlot[],
  blocks: { onDate: LocalDate; startMin: number | null }[],
  pinned: ReadonlySet<string>,
): ScheduleDiff {
  const free = blocks.map((b) => ({ ...b, used: false }))
  let kept = 0
  let moved = 0
  for (const s of slots) {
    if (pinned.has(s.key)) {
      kept++
      continue
    }
    const hit = free.find((b) => !b.used && b.onDate === s.on && b.startMin === s.startMin)
    if (hit) {
      hit.used = true
      kept++
    } else moved++
  }
  const unpinnedBlocks = free.filter((b) => !b.used).length
  return { kept, moved, added: Math.max(0, unpinnedBlocks - moved) }
}
