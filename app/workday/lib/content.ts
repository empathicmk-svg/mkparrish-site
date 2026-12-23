// Fixed vocabulary for the planner: sections, kinds of calendar entries,
// project stages, and the starting budget categories.

export const TABS = [
  ["today", "Today"],
  ["calendar", "Calendar"],
  ["clients", "Clients"],
  ["budget", "Budget"],
  ["settings", "Settings"],
] as const;
export type TabKey = (typeof TABS)[number][0];

export const EVENT_KINDS = [
  { key: "session", label: "Client session", short: "Session" },
  { key: "consult", label: "Consultation", short: "Consult" },
  { key: "move", label: "Move day", short: "Move" },
  { key: "shopping", label: "Product shopping", short: "Shopping" },
  { key: "admin", label: "Admin and planning", short: "Admin" },
  { key: "personal", label: "Personal", short: "Personal" },
] as const;
export type EventKind = (typeof EVENT_KINDS)[number]["key"];
export const EVENT_KIND_KEYS: readonly EventKind[] = EVENT_KINDS.map((k) => k.key);
export const kindLabel = (k: EventKind) => EVENT_KINDS.find((x) => x.key === k)?.label ?? k;
export const kindShort = (k: EventKind) => EVENT_KINDS.find((x) => x.key === k)?.short ?? k;
/** Kinds that are paid work unless Settings says otherwise. */
export const DEFAULT_PAID_KINDS: readonly EventKind[] = ["session", "consult", "move", "shopping"];

// How an organizing project moves, from first call to finished space.
export const STAGES = [
  { key: "consult", label: "Consult", blurb: "Virtual or in-home visit to see the space." },
  { key: "plan", label: "Plan", blurb: "Space plan, expectations and investment agreed." },
  { key: "schedule", label: "Schedule", blurb: "Session dates booked, all at once or over time." },
  { key: "optimize", label: "Optimize", blurb: "Hands-on: sorting, systems, product and styling." },
  { key: "done", label: "Done", blurb: "Finished, photographed and handed over." },
] as const;
export type Stage = (typeof STAGES)[number]["key"];
export const STAGE_KEYS: readonly Stage[] = STAGES.map((s) => s.key);
export const stageLabel = (s: Stage) => STAGES.find((x) => x.key === s)?.label ?? s;

export const DEFAULT_CATEGORIES: readonly [name: string, plannedDollars: number][] = [
  ["Housing", 0],
  ["Car and gas", 0],
  ["Groceries", 0],
  ["Phone and bills", 0],
  ["Beauty and self-care", 0],
  ["Date nights and fun", 0],
  ["Work supplies", 0],
  ["Savings", 0],
];

export const WORKDAY_START = 9 * 60;
