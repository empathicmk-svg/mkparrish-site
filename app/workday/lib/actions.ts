// Every change to the planner, as a pure function from state to new state.
// Views call these through store.update(); tests call them directly.
// A function returns the same object when nothing changes, so the store can
// skip no-op saves.

import type { EventKind, Stage } from "./content";
import { addDays } from "./dates";
import type { AppState, CalEvent, Category, Goal, Project, Purchase, Settings, Txn } from "./schema";

export function newId(prefix: string): string {
  const rand = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}${Date.now().toString(36)}${rand}`;
}

function patchById<T extends { id: string }>(items: T[], id: string, patch: Partial<NoInfer<T>>): T[] {
  return items.map((it) => (it.id === id ? { ...it, ...patch } : it));
}

// ── Settings ─────────────────────────────────────────────────────────────────

export const setSettings = (s: AppState, patch: Partial<Settings>): AppState => ({ ...s, settings: { ...s.settings, ...patch } });

export function togglePaidKind(s: AppState, kind: EventKind): AppState {
  const has = s.settings.paidKinds.includes(kind);
  return setSettings(s, { paidKinds: has ? s.settings.paidKinds.filter((k) => k !== kind) : [...s.settings.paidKinds, kind] });
}

// ── Calendar ─────────────────────────────────────────────────────────────────

export type EventDraft = Omit<CalEvent, "id">;

export function blankEvent(date: string, start: number, kind: EventKind = "session"): EventDraft {
  return { date, start, end: Math.min(start + 180, 24 * 60), title: "", kind, projectId: null, notes: "", miles: 0, tipsCents: 0, done: false };
}

/** Add an entry, optionally repeated weekly (the same weekday and time) for `weeks` weeks in total. */
export function addEvent(s: AppState, draft: EventDraft, weeks = 1): AppState {
  const copies = Array.from({ length: Math.max(1, Math.min(52, weeks)) }, (_, i) => ({
    ...draft,
    id: newId("e"),
    date: addDays(draft.date, i * 7),
    done: i === 0 && draft.done,
  }));
  return { ...s, events: [...s.events, ...copies] };
}

export const saveEvent = (s: AppState, e: CalEvent): AppState => ({ ...s, events: s.events.map((x) => (x.id === e.id ? e : x)) });
export const removeEvent = (s: AppState, id: string): AppState => ({ ...s, events: s.events.filter((e) => e.id !== id) });
export const setEventDone = (s: AppState, id: string, done: boolean): AppState => ({ ...s, events: patchById(s.events, id, { done }) });

// ── Tasks ────────────────────────────────────────────────────────────────────

export const addTask = (s: AppState, date: string, text: string): AppState => ({
  ...s,
  tasks: [...s.tasks, { id: newId("k"), date, text: text.slice(0, 300), done: false }],
});
export const setTaskDone = (s: AppState, id: string, done: boolean): AppState => ({ ...s, tasks: patchById(s.tasks, id, { done }) });
export const removeTask = (s: AppState, id: string): AppState => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) });

/** Bring every unfinished task from before `today` forward to today. */
export function carryTasksForward(s: AppState, today: string): AppState {
  if (!s.tasks.some((t) => !t.done && t.date < today)) return s;
  return { ...s, tasks: s.tasks.map((t) => (!t.done && t.date < today ? { ...t, date: today } : t)) };
}

// ── Clients and projects ─────────────────────────────────────────────────────

export function addProject(s: AppState, client: string, space: string, now = Date.now()): AppState {
  const p: Project = {
    id: newId("p"),
    client: client.slice(0, 80),
    space: space.slice(0, 120),
    stage: "consult",
    quotedMinutes: 0,
    productBudgetCents: 0,
    purchases: [],
    notes: "",
    createdAt: now,
  };
  return { ...s, projects: [p, ...s.projects] };
}

export const saveProject = (s: AppState, id: string, patch: Partial<Omit<Project, "id" | "purchases">>): AppState => ({
  ...s,
  projects: patchById(s.projects, id, patch),
});
export const setStage = (s: AppState, id: string, stage: Stage): AppState => saveProject(s, id, { stage });

/** Remove a project; its calendar entries stay but are no longer linked to it. */
export function removeProject(s: AppState, id: string): AppState {
  return { ...s, projects: s.projects.filter((p) => p.id !== id), events: s.events.map((e) => (e.projectId === id ? { ...e, projectId: null } : e)) };
}

export function addPurchase(s: AppState, projectId: string, p: Omit<Purchase, "id" | "reimbursed">): AppState {
  const purchase: Purchase = { ...p, id: newId("pp"), reimbursed: false };
  return { ...s, projects: s.projects.map((x) => (x.id === projectId ? { ...x, purchases: [...x.purchases, purchase] } : x)) };
}

export function patchPurchase(s: AppState, projectId: string, purchaseId: string, patch: Partial<Purchase>): AppState {
  return { ...s, projects: s.projects.map((x) => (x.id === projectId ? { ...x, purchases: patchById(x.purchases, purchaseId, patch) } : x)) };
}

export function removePurchase(s: AppState, projectId: string, purchaseId: string): AppState {
  return { ...s, projects: s.projects.map((x) => (x.id === projectId ? { ...x, purchases: x.purchases.filter((p) => p.id !== purchaseId) } : x)) };
}

// ── Budget ───────────────────────────────────────────────────────────────────

export const addTxn = (s: AppState, t: Omit<Txn, "id">): AppState => ({ ...s, txns: [...s.txns, { ...t, id: newId("x") }] });
export const removeTxn = (s: AppState, id: string): AppState => ({ ...s, txns: s.txns.filter((t) => t.id !== id) });

export const addCategory = (s: AppState, name: string): AppState => ({
  ...s,
  categories: [...s.categories, { id: newId("c"), name: name.slice(0, 60), plannedCents: 0 }],
});
export const saveCategory = (s: AppState, id: string, patch: Partial<Omit<Category, "id">>): AppState => ({
  ...s,
  categories: patchById(s.categories, id, patch),
});

/** Remove a category; its transactions are kept as uncategorized. */
export function removeCategory(s: AppState, id: string): AppState {
  return { ...s, categories: s.categories.filter((c) => c.id !== id), txns: s.txns.map((t) => (t.categoryId === id ? { ...t, categoryId: null } : t)) };
}

export const addGoal = (s: AppState, name: string, targetCents: number): AppState => ({
  ...s,
  goals: [...s.goals, { id: newId("g"), name: name.slice(0, 80), targetCents, savedCents: 0 }],
});
export const saveGoal = (s: AppState, id: string, patch: Partial<Omit<Goal, "id">>): AppState => ({ ...s, goals: patchById(s.goals, id, patch) });
export const removeGoal = (s: AppState, id: string): AppState => ({ ...s, goals: s.goals.filter((g) => g.id !== id) });

/** Put money toward a goal (or take it back out with a negative amount); never below zero. */
export function contributeToGoal(s: AppState, id: string, cents: number): AppState {
  return { ...s, goals: s.goals.map((g) => (g.id === id ? { ...g, savedCents: Math.max(0, g.savedCents + cents) } : g)) };
}

// ── Example data ─────────────────────────────────────────────────────────────

/**
 * A realistic example week so the planner can be explored before it's filled
 * in: two client projects, sessions linked to them, a consult, product
 * shopping and a personal evening. Added alongside existing data.
 */
export function addExampleWeek(s: AppState, monday: string): AppState {
  const closet = newId("p");
  const pantry = newId("p");
  const projects: Project[] = [
    {
      id: closet,
      client: "Example: Jordan",
      space: "Primary closet",
      stage: "optimize",
      quotedMinutes: 12 * 60,
      productBudgetCents: 60_000,
      purchases: [],
      notes: "Velvet hangers, shoe shelves, labelled bins.",
      createdAt: Date.now(),
    },
    {
      id: pantry,
      client: "Example: Sam",
      space: "Kitchen and pantry",
      stage: "schedule",
      quotedMinutes: 8 * 60,
      productBudgetCents: 40_000,
      purchases: [],
      notes: "",
      createdAt: Date.now(),
    },
  ];
  projects[0].purchases.push({
    id: newId("pp"),
    date: monday,
    item: "Velvet hangers (100)",
    store: "The Container Store",
    cents: 8_999,
    reimbursable: true,
    reimbursed: false,
  });
  const ev = (d: number, start: number, end: number, title: string, kind: EventKind, projectId: string | null, miles = 0): CalEvent => ({
    id: newId("e"),
    date: addDays(monday, d),
    start,
    end,
    title,
    kind,
    projectId,
    notes: "",
    miles,
    tipsCents: 0,
    done: false,
  });
  const events = [
    ev(0, 9 * 60, 13 * 60, "Closet session", "session", closet, 18),
    ev(0, 14 * 60, 15 * 60, "Product run", "shopping", closet, 9),
    ev(1, 10 * 60, 11 * 60, "In-home consult", "consult", null, 22),
    ev(2, 9 * 60, 14 * 60, "Closet session", "session", closet, 18),
    ev(3, 9 * 60, 13 * 60, "Pantry session", "session", pantry, 12),
    ev(4, 19 * 60, 21 * 60 + 30, "Date night", "personal", null),
  ];
  return { ...s, projects: [...projects, ...s.projects], events: [...s.events, ...events] };
}
