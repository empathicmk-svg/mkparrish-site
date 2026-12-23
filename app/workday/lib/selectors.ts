// Numbers the planner shows, derived from state on demand (nothing derived is
// ever stored, so it can't drift out of date). All pure; all in cents and
// minutes.

import { inMonth } from "./dates";
import { mileageValue, payFor, percent, sum } from "./money";
import type { AppState, CalEvent, Project, Settings } from "./schema";

export const durationOf = (e: Pick<CalEvent, "start" | "end">) => e.end - e.start;
export const isPaid = (e: CalEvent, settings: Settings) => settings.paidKinds.includes(e.kind);

/** Pay for one entry at the hourly rate, plus tips. Zero for unpaid kinds. */
export function earningsOf(e: CalEvent, settings: Settings): number {
  return isPaid(e, settings) ? payFor(durationOf(e), settings.hourlyCents) + e.tipsCents : 0;
}

const byStart = (a: CalEvent, b: CalEvent) => a.start - b.start || a.end - b.end || a.title.localeCompare(b.title);

export function eventsOn(s: AppState, date: string): CalEvent[] {
  return s.events.filter((e) => e.date === date).sort(byStart);
}

/** Ids of entries on the same day whose times overlap another entry's. */
export function overlapping(events: readonly CalEvent[]): Set<string> {
  const out = new Set<string>();
  const byDay = new Map<string, CalEvent[]>();
  for (const e of events) byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);
  for (const list of byDay.values()) {
    const sorted = [...list].sort(byStart);
    let latest: CalEvent | null = null;
    for (const e of sorted) {
      if (latest && e.start < latest.end) {
        out.add(e.id);
        out.add(latest.id);
      }
      if (!latest || e.end > latest.end) latest = e;
    }
  }
  return out;
}

export type DaySummary = { paidMinutes: number; earnedCents: number; miles: number; count: number };

export function summarize(events: readonly CalEvent[], settings: Settings): DaySummary {
  const paid = events.filter((e) => isPaid(e, settings));
  return {
    paidMinutes: sum(paid.map(durationOf)),
    earnedCents: sum(events.map((e) => earningsOf(e, settings))),
    miles: Math.round(sum(events.map((e) => e.miles)) * 10) / 10,
    count: events.length,
  };
}

/** The next entry that hasn't ended yet, today or later. */
export function nextUp(s: AppState, today: string, nowMinutes: number): CalEvent | null {
  return (
    s.events.filter((e) => e.date > today || (e.date === today && e.end > nowMinutes)).sort((a, b) => a.date.localeCompare(b.date) || byStart(a, b))[0] ?? null
  );
}

// ── Projects ─────────────────────────────────────────────────────────────────

export type ProjectStats = {
  doneMinutes: number;
  bookedMinutes: number;
  hoursPct: number;
  spentCents: number;
  budgetPct: number;
  owedCents: number;
  sessions: CalEvent[];
};

export function projectStats(s: AppState, p: Project): ProjectStats {
  const sessions = s.events.filter((e) => e.projectId === p.id).sort((a, b) => a.date.localeCompare(b.date) || byStart(a, b));
  const doneMinutes = sum(sessions.filter((e) => e.done).map(durationOf));
  const spentCents = sum(p.purchases.map((x) => x.cents));
  return {
    doneMinutes,
    bookedMinutes: sum(sessions.map(durationOf)),
    hoursPct: percent(doneMinutes, p.quotedMinutes),
    spentCents,
    budgetPct: percent(spentCents, p.productBudgetCents),
    owedCents: sum(p.purchases.filter((x) => x.reimbursable && !x.reimbursed).map((x) => x.cents)),
    sessions,
  };
}

// ── Budget ───────────────────────────────────────────────────────────────────

export type CategoryLine = { id: string | null; name: string; plannedCents: number; spentCents: number; leftCents: number; pct: number };

export type MonthSummary = {
  /** Pay for paid entries marked done, plus their tips. */
  earnedCents: number;
  /** Pay still to come for paid entries this month not yet marked done. */
  scheduledCents: number;
  otherIncomeCents: number;
  spentCents: number;
  plannedCents: number;
  /** Earned plus other income, minus spending. */
  netCents: number;
  /** Planned spending not yet spent (never negative per category). */
  leftToSpendCents: number;
  workMinutes: number;
  miles: number;
  mileageCents: number;
  owedCents: number;
  lines: CategoryLine[];
};

export function monthSummary(s: AppState, month: string): MonthSummary {
  const events = s.events.filter((e) => inMonth(e.date, month));
  const paid = events.filter((e) => isPaid(e, s.settings));
  const txns = s.txns.filter((t) => inMonth(t.date, month));
  const expenses = txns.filter((t) => t.type === "expense");

  const lines: CategoryLine[] = s.categories.map((c) => {
    const spent = sum(expenses.filter((t) => t.categoryId === c.id).map((t) => t.cents));
    return { id: c.id, name: c.name, plannedCents: c.plannedCents, spentCents: spent, leftCents: c.plannedCents - spent, pct: percent(spent, c.plannedCents) };
  });
  const uncategorized = sum(expenses.filter((t) => t.categoryId === null).map((t) => t.cents));
  if (uncategorized) lines.push({ id: null, name: "Uncategorized", plannedCents: 0, spentCents: uncategorized, leftCents: -uncategorized, pct: 0 });

  const earnedCents = sum(paid.filter((e) => e.done).map((e) => earningsOf(e, s.settings)));
  const otherIncomeCents = sum(txns.filter((t) => t.type === "income").map((t) => t.cents));
  const spentCents = sum(expenses.map((t) => t.cents));
  const miles = Math.round(sum(events.map((e) => e.miles)) * 10) / 10;
  const purchases = s.projects.flatMap((p) => p.purchases);

  return {
    earnedCents,
    scheduledCents: sum(paid.filter((e) => !e.done).map((e) => earningsOf(e, s.settings))),
    otherIncomeCents,
    spentCents,
    plannedCents: sum(s.categories.map((c) => c.plannedCents)),
    netCents: earnedCents + otherIncomeCents - spentCents,
    leftToSpendCents: sum(lines.map((l) => Math.max(0, l.leftCents))),
    workMinutes: sum(paid.map(durationOf)),
    miles,
    mileageCents: mileageValue(miles, s.settings.mileageRate),
    owedCents: sum(purchases.filter((p) => p.reimbursable && !p.reimbursed).map((p) => p.cents)),
    lines,
  };
}
