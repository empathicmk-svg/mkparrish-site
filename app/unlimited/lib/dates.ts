// Calendar helpers. Days are keyed by the viewer's LOCAL date (YYYY-MM-DD),
// because "today" means the person's today, not UTC's.

import type { Day } from "./schema";

const pad = (n: number) => String(n).padStart(2, "0");

export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function shiftDays(d: Date, by: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + by); // setDate handles month ends and DST
  return next;
}

/** A day counts toward the streak if at least one habit was done. */
const counts = (day: Day | undefined) => !!day && day.h.length > 0;

/**
 * Consecutive days with at least one habit done, ending today. If today has
 * nothing yet, the streak still stands until the day is over, so it counts
 * back from yesterday.
 */
export function habitStreak(days: Record<string, Day>, today: Date = new Date()): number {
  let cursor = counts(days[dayKey(today)]) ? today : shiftDays(today, -1);
  let streak = 0;
  while (counts(days[dayKey(cursor)])) {
    streak++;
    cursor = shiftDays(cursor, -1);
  }
  return streak;
}
