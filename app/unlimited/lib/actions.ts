// Every change to AppState, as a pure function: (state, ...args) => new state.
//
// Views never build state objects themselves; they call these through the
// store (`update(s => actions.x(s, ...))`). Keeping them pure means each one is
// unit-tested in isolation and the store stays a thin persistence layer.

import { emptyDay, SEASON_COUNT, TILE_KINDS, type AppState, type Day, type JournalEntry, type Tile } from "./schema";

/** Short random id. Not cryptographic: only has to be unique within one person's data. */
export function newId(prefix = ""): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().replace(/-/g, "").slice(0, 10) : Math.random().toString(36).slice(2, 12);
  return prefix + rand;
}

/** Add or remove `i` from a sorted list of unique indexes. */
export function setIndex(list: number[], i: number, on: boolean): number[] {
  const has = list.includes(i);
  if (on === has) return list;
  return on ? [...list, i].sort((a, b) => a - b) : list.filter((x) => x !== i);
}

const clampPct = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

// ── Profile ──────────────────────────────────────────────────────────────────
export const setWord = (s: AppState, word: string): AppState => ({ ...s, word: word.slice(0, 60) });
export const setIam = (s: AppState, iam: string): AppState => ({ ...s, iam });

// ── Daily check-in ───────────────────────────────────────────────────────────
export const getDay = (s: AppState, key: string): Day => s.days[key] ?? emptyDay();

export const patchDay = (s: AppState, key: string, patch: Partial<Day>): AppState => ({
  ...s,
  days: { ...s.days, [key]: { ...getDay(s, key), ...patch } },
});

export const setMood = (s: AppState, key: string, mood: string): AppState => {
  const current = getDay(s, key).mood;
  return patchDay(s, key, { mood: current === mood ? "" : mood });
};

export const setIntention = (s: AppState, key: string, i: number, text: string): AppState =>
  patchDay(s, key, { int: getDay(s, key).int.map((t, j) => (j === i ? text : t)) });

export const setIntentionDone = (s: AppState, key: string, i: number, done: boolean): AppState =>
  patchDay(s, key, { id: getDay(s, key).id.map((d, j) => (j === i ? done : d)) });

export const setHabit = (s: AppState, key: string, habit: number, on: boolean): AppState => patchDay(s, key, { h: setIndex(getDay(s, key).h, habit, on) });

// ── Vision board ─────────────────────────────────────────────────────────────
export function newTile(s: AppState): Tile {
  return { id: newId("t"), k: TILE_KINDS[s.tiles.length % TILE_KINDS.length], title: "A new dream", why: "", step: "My first step", pct: 0 };
}
export const addTile = (s: AppState, tile: Tile): AppState => ({ ...s, tiles: [...s.tiles, tile] });
export const saveTile = (s: AppState, tile: Tile): AppState => ({
  ...s,
  tiles: s.tiles.map((t) => (t.id === tile.id ? { ...tile, title: tile.title.trim() || "My dream", pct: clampPct(tile.pct) } : t)),
});
export const removeTile = (s: AppState, id: string): AppState => ({ ...s, tiles: s.tiles.filter((t) => t.id !== id) });

// ── Plan ─────────────────────────────────────────────────────────────────────
export const addStep = (s: AppState, season: number, text: string): AppState => {
  const t = text.trim();
  if (!t || season < 0 || season >= SEASON_COUNT) return s;
  return { ...s, plan: [...s.plan, { id: newId("p"), q: season, t, d: false }] };
};
export const setStepDone = (s: AppState, id: string, done: boolean): AppState => ({
  ...s,
  plan: s.plan.map((p) => (p.id === id ? { ...p, d: done } : p)),
});
export const removeStep = (s: AppState, id: string): AppState => ({ ...s, plan: s.plan.filter((p) => p.id !== id) });

export function planProgress(s: AppState) {
  const done = s.plan.filter((p) => p.d).length;
  return { done, total: s.plan.length, pct: s.plan.length ? Math.round((done / s.plan.length) * 100) : 0 };
}

// ── Let go ───────────────────────────────────────────────────────────────────
export const addRelease = (s: AppState, text: string): AppState => {
  const t = text.trim();
  return t ? { ...s, rel: [...s.rel, { id: newId("r"), t, x: false }] } : s;
};
export const releaseItem = (s: AppState, id: string): AppState => ({ ...s, rel: s.rel.map((r) => (r.id === id ? { ...r, x: true } : r)) });
export const removeRelease = (s: AppState, id: string): AppState => ({ ...s, rel: s.rel.filter((r) => r.id !== id) });
export const addKeep = (s: AppState, text: string): AppState => {
  const t = text.trim();
  return t ? { ...s, keeps: [...s.keeps, t] } : s;
};
export const removeKeep = (s: AppState, index: number): AppState => ({ ...s, keeps: s.keeps.filter((_, i) => i !== index) });
export const countLetter = (s: AppState): AppState => ({ ...s, letters: s.letters + 1 });

// ── Date nights ──────────────────────────────────────────────────────────────
export const setDateFav = (s: AppState, i: number, on: boolean): AppState => ({ ...s, dates: { ...s.dates, fav: setIndex(s.dates.fav, i, on) } });
export const setDateDone = (s: AppState, i: number, on: boolean): AppState => ({ ...s, dates: { ...s.dates, done: setIndex(s.dates.done, i, on) } });

// ── Learn ────────────────────────────────────────────────────────────────────
export const setWeekDone = (s: AppState, i: number, on: boolean): AppState => ({ ...s, learn: setIndex(s.learn, i, on) });

// ── Journal ──────────────────────────────────────────────────────────────────
export function addEntry(s: AppState, entry: Omit<JournalEntry, "id" | "at">, at = Date.now()): AppState {
  const t = entry.t.trim();
  if (!t) return s;
  return { ...s, journal: [{ id: newId("j"), at, p: entry.p, t, g: entry.g.trim() }, ...s.journal] };
}
export const removeEntry = (s: AppState, id: string): AppState => ({ ...s, journal: s.journal.filter((j) => j.id !== id) });

export function searchJournal(entries: JournalEntry[], query: string): JournalEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return entries;
  return entries.filter((j) => `${j.t}\n${j.g}\n${j.p}`.toLowerCase().includes(q));
}
