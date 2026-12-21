// ─────────────────────────────────────────────────────────────────────────────
// The couples app's saved state and every change to it, as plain functions so
// they can be tested without a browser. It shares its storage key with the
// preview on the book page, so check-ins made there carry over into the app.
// Nothing leaves the device: there is no account and no server.
// ─────────────────────────────────────────────────────────────────────────────

export const STORAGE_KEY = "odt-couples:v1";

export type Partner = "a" | "b";
export const PARTNERS: Partner[] = ["a", "b"];
export const other = (p: Partner): Partner => (p === "a" ? "b" : "a");

export type Note = { id: string; from: Partner; text: string; at: number; opened: boolean };
export type Answer = { q: number; a?: string; b?: string };

export type Saved = {
  names: Record<Partner, string>;
  days: Record<string, Record<Partner, string[]>>;
  moods: Record<string, Partial<Record<Partner, string>>>;
  answers: Record<string, Answer>;
  notes: Note[];
  /** The date you got together, YYYY-MM-DD, if you've said. */
  since: string;
  onboarded: boolean;
};

export const EMPTY: Saved = {
  names: { a: "Me", b: "My love" },
  days: {},
  moods: {},
  answers: {},
  notes: [],
  since: "",
  onboarded: false,
};

export const NAME_MAX = 16;
export const NOTE_MAX = 280;
export const ANSWER_MAX = 400;

// ── Dates (local time, as YYYY-MM-DD) ───────────────────────────────────────

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

export function daysBetween(from: string, to: string): number {
  // Noon avoids daylight-saving hours turning a day into 23 or 25.
  const a = parseKey(from);
  const b = parseKey(to);
  a.setHours(12);
  b.setHours(12);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function dayOfYear(d: Date): number {
  return daysBetween(`${d.getFullYear() - 1}-12-31`, dateKey(d));
}

// ── Loading and saving ──────────────────────────────────────────────────────

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const strList = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Accepts anything (old preview data, a hand-edited value, junk) and returns a whole, valid state. */
export function normalize(raw: unknown): Saved {
  if (!isObj(raw)) return EMPTY;
  const names = isObj(raw.names) ? raw.names : {};
  const days: Saved["days"] = {};
  if (isObj(raw.days)) {
    for (const [k, v] of Object.entries(raw.days)) {
      if (isObj(v)) days[k] = { a: strList(v.a), b: strList(v.b) };
    }
  }
  const moods: Saved["moods"] = {};
  if (isObj(raw.moods)) {
    for (const [k, v] of Object.entries(raw.moods)) {
      if (!isObj(v)) continue;
      moods[k] = {};
      for (const p of PARTNERS) if (typeof v[p] === "string") moods[k][p] = v[p] as string;
    }
  }
  const answers: Saved["answers"] = {};
  if (isObj(raw.answers)) {
    for (const [k, v] of Object.entries(raw.answers)) {
      if (!isObj(v) || typeof v.q !== "number") continue;
      answers[k] = { q: v.q };
      for (const p of PARTNERS) if (typeof v[p] === "string") answers[k][p] = v[p] as string;
    }
  }
  const notes = Array.isArray(raw.notes)
    ? raw.notes.filter(
        (n): n is Note =>
          isObj(n) && typeof n.id === "string" && (n.from === "a" || n.from === "b") && typeof n.text === "string" && typeof n.at === "number",
      ).map((n) => ({ ...n, opened: !!n.opened }))
    : [];
  return {
    names: {
      a: typeof names.a === "string" ? names.a.slice(0, NAME_MAX) : EMPTY.names.a,
      b: typeof names.b === "string" ? names.b.slice(0, NAME_MAX) : EMPTY.names.b,
    },
    days,
    moods,
    answers,
    notes,
    since: typeof raw.since === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.since) ? raw.since : "",
    onboarded: raw.onboarded === true,
  };
}

export function load(storage: Pick<Storage, "getItem">): Saved {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? normalize(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY; // storage blocked or corrupt: start fresh
  }
}

export function save(storage: Pick<Storage, "setItem">, s: Saved): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false; // private mode or full: keep it in memory
  }
}

// ── Changes ─────────────────────────────────────────────────────────────────

export function setNames(s: Saved, names: Partial<Record<Partner, string>>): Saved {
  return {
    ...s,
    names: {
      a: (names.a ?? s.names.a).slice(0, NAME_MAX),
      b: (names.b ?? s.names.b).slice(0, NAME_MAX),
    },
  };
}

export function start(s: Saved, a: string, b: string, since: string): Saved {
  return { ...setNames(s, { a: a.trim(), b: b.trim() }), since, onboarded: true };
}

export function toggleCheck(s: Saved, key: string, who: Partner, id: string): Saved {
  const day = s.days[key] ?? { a: [], b: [] };
  const mine = day[who].includes(id) ? day[who].filter((c) => c !== id) : [...day[who], id];
  return { ...s, days: { ...s.days, [key]: { ...day, [who]: mine } } };
}

export function setMood(s: Saved, key: string, who: Partner, mood: string): Saved {
  const day = s.moods[key] ?? {};
  const next = { ...day };
  if (day[who] === mood) delete next[who];
  else next[who] = mood;
  return { ...s, moods: { ...s.moods, [key]: next } };
}

/** Today's question: the one picked for the date, unless you've skipped to another. */
export function questionIndex(s: Saved, key: string, count: number): number {
  return (s.answers[key]?.q ?? dayOfYear(parseKey(key))) % count;
}

export function answer(s: Saved, key: string, who: Partner, text: string, count: number): Saved {
  const clean = text.trim().slice(0, ANSWER_MAX);
  if (!clean) return s;
  const cur = s.answers[key] ?? { q: questionIndex(s, key, count) };
  return { ...s, answers: { ...s.answers, [key]: { ...cur, [who]: clean } } };
}

/** Move to the next question, only while nobody has answered today's. */
export function skipQuestion(s: Saved, key: string, count: number): Saved {
  const cur = s.answers[key];
  if (cur?.a || cur?.b) return s;
  return { ...s, answers: { ...s.answers, [key]: { q: (questionIndex(s, key, count) + 1) % count } } };
}

export function addNote(s: Saved, from: Partner, text: string, at: number, id: string): Saved {
  const clean = text.trim().slice(0, NOTE_MAX);
  if (!clean) return s;
  return { ...s, notes: [{ id, from, text: clean, at, opened: false }, ...s.notes] };
}

export function openNote(s: Saved, id: string): Saved {
  return { ...s, notes: s.notes.map((n) => (n.id === id ? { ...n, opened: true } : n)) };
}

export function deleteNote(s: Saved, id: string): Saved {
  return { ...s, notes: s.notes.filter((n) => n.id !== id) };
}

// ── Reading ─────────────────────────────────────────────────────────────────

/** Days you both checked in at least once. Missing a day never resets it. */
export function daysTogether(s: Saved): number {
  return Object.values(s.days).filter((d) => d.a.length > 0 && d.b.length > 0).length;
}

export function kindnessCount(s: Saved): number {
  return Object.values(s.days).reduce((n, d) => n + d.a.length + d.b.length, 0);
}

export function answeredTogether(s: Saved): string[] {
  return Object.keys(s.answers)
    .filter((k) => s.answers[k].a && s.answers[k].b)
    .sort()
    .reverse();
}

/** 0 = nobody checked in, 1 = one of you, 2 = both. Oldest first, ending on `end`. */
export function calendar(s: Saved, end: string, count: number): { key: string; level: 0 | 1 | 2 }[] {
  return Array.from({ length: count }, (_, i) => {
    const key = addDays(end, i - count + 1);
    const d = s.days[key];
    const level = !d ? 0 : ((d.a.length > 0 ? 1 : 0) + (d.b.length > 0 ? 1 : 0)) as 0 | 1 | 2;
    return { key, level };
  });
}

/** Parses "6:10 AM" into minutes after midnight. */
export function minutesOf(time: string): number {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!m) return 0;
  const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return h * 60 + Number(m[2]);
}

/** The chapter for this minute of the day: the last one that has started, or the night's last before the first. */
export function currentHour(times: string[], minutes: number): number {
  let idx = times.length - 1;
  for (let i = 0; i < times.length; i++) if (minutesOf(times[i]) <= minutes) idx = i;
  return minutes < minutesOf(times[0]) ? times.length - 1 : idx;
}
