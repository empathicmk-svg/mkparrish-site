// Data model, validation and migrations for /unlimited.
//
// Everything the person types is stored in their own browser, so this module
// is the only thing standing between a corrupt, truncated, hand-edited or
// newer-format payload and a broken app. Two rules:
//
//   1. `sanitizeState` never throws. Whatever it is given, it returns a valid
//      AppState, keeping every field it can recognise and falling back to the
//      seed for the rest.
//   2. Data written by a NEWER schema is never silently downgraded: `migrate`
//      throws `FutureVersionError`, and the store goes read-only rather than
//      overwrite it (this is what keeps a deploy rollback from losing data).
//
// To change the shape of AppState: bump SCHEMA_VERSION, add a step to
// MIGRATIONS that turns version N-1 data into version N, update the sanitizer,
// and add a test in __tests__/schema.test.ts with a fixture of the old shape.

import { DATES, HABITS, WEEKS } from "./content";

export const APP_ID = "me-unlimited";
export const SCHEMA_VERSION = 2;

/** v2+: a versioned envelope `{ app, v, savedAt, data }`. */
export const STORAGE_KEY = "meUnlimited";
/** v1: the bare state object. Also the backup format of the standalone artifact. */
export const LEGACY_STORAGE_KEY = "meUnlimited.v1";

export type TileKind = "home" | "heart" | "body" | "style" | "career" | "car" | "grow" | "money";
export const TILE_KINDS: readonly TileKind[] = ["home", "heart", "body", "style", "career", "grow", "car", "money"];

export type Tile = { id: string; k: TileKind; title: string; why: string; step: string; pct: number; img?: string };
export type PlanStep = { id: string; q: number; t: string; d: boolean };
export type ReleaseItem = { id: string; t: string; x: boolean };
/** One day of check-ins: mood, three intentions and whether each is done, habit indexes done. */
export type Day = { mood: string; int: string[]; id: boolean[]; h: number[] };
export type JournalEntry = { id: string; at: number; p: string; t: string; g: string };

export type AppState = {
  word: string;
  iam: string;
  tiles: Tile[];
  plan: PlanStep[];
  rel: ReleaseItem[];
  keeps: string[];
  letters: number;
  days: Record<string, Day>;
  journal: JournalEntry[];
  dates: { fav: number[]; done: number[] };
  learn: number[];
};

export type Envelope = { app: typeof APP_ID; v: number; savedAt: string; data: AppState };

export const SEASON_COUNT = 5;
export const DEFAULT_INTENTIONS = ["Drink water before coffee", "Move my body for 30 minutes", "Text someone I love"];

export function seedState(): AppState {
  return {
    word: "Abundance",
    iam: "A woman who is calm, loved, healthy, stylish, well paid and free.",
    tiles: [
      {
        id: "t1",
        k: "home",
        title: "Home with my love",
        why: "A soft place to land. Peace, laughter and a home that feels like us.",
        step: "Pick a move-in date and make a packing plan",
        pct: 20,
      },
      { id: "t2", k: "heart", title: "Heal and let go", why: "I honor the past and stop carrying it.", step: "Write my letter in the Let go section", pct: 10 },
      {
        id: "t3",
        k: "body",
        title: "Strong, healthy, glowing",
        why: "Energy for the life I want, and to feel sexy in my skin.",
        step: "Book a check-up and walk 30 minutes, 4 days a week",
        pct: 10,
      },
      {
        id: "t4",
        k: "style",
        title: "My signature style",
        why: "Dressing like the woman I am becoming.",
        step: "Clear out what doesn't fit me or my life",
        pct: 15,
      },
      {
        id: "t5",
        k: "career",
        title: "A better-paying job",
        why: "Work that values me and pays what I'm worth.",
        step: "Update my resume with AI and apply to 3 roles a week",
        pct: 5,
      },
      {
        id: "t6",
        k: "grow",
        title: "Grow where I work",
        why: "Bring new ideas and AI tools that make me stand out.",
        step: "Pitch one AI-powered idea at work",
        pct: 10,
      },
      { id: "t7", k: "car", title: "My own car", why: "Freedom to go anywhere, anytime.", step: "Check my credit and set a monthly budget", pct: 5 },
      {
        id: "t8",
        k: "money",
        title: "Unlimited abundance",
        why: "Savings, peace of mind and money to enjoy life.",
        step: "Open a savings account and auto-save every payday",
        pct: 5,
      },
    ],
    plan: [
      { id: "p1", q: 0, t: "Choose a move-in date", d: false },
      { id: "p2", q: 0, t: "Declutter and pack one room a week", d: false },
      { id: "p3", q: 0, t: "Set up a shared budget", d: false },
      { id: "p4", q: 0, t: "Write and release my letter", d: false },
      { id: "p5", q: 1, t: "Book a full check-up and set a fitness routine", d: false },
      { id: "p6", q: 1, t: "Check my credit score and fix any errors", d: false },
      { id: "p7", q: 1, t: "Start the 12-week AI path", d: false },
      { id: "p8", q: 1, t: "Save for a car down payment every payday", d: false },
      { id: "p9", q: 2, t: "Get pre-approved for a car loan and buy my car", d: false },
      { id: "p10", q: 2, t: "Rewrite my resume and LinkedIn with AI help", d: false },
      { id: "p11", q: 2, t: "Apply to 3 better-paying roles a week", d: false },
      { id: "p12", q: 2, t: "Show my team one AI workflow I built", d: false },
      { id: "p13", q: 3, t: "Negotiate my new offer or a raise", d: false },
      { id: "p14", q: 3, t: "Refresh my wardrobe around my signature style", d: false },
      { id: "p15", q: 3, t: "Plan a getaway for two", d: false },
      { id: "p16", q: 4, t: "Celebrate everything I did this year", d: false },
      { id: "p17", q: 4, t: "Make my 2028 vision board", d: false },
    ],
    rel: [
      { id: "r1", t: "Believing I have to settle", x: false },
      { id: "r2", t: "Shrinking myself to keep the peace", x: false },
    ],
    keeps: ["The love. It was real, and it shaped me.", "Every tear taught me what I deserve.", "I survived all of it, and I'm still soft."],
    letters: 0,
    days: {},
    journal: [],
    dates: { fav: [], done: [] },
    learn: [],
  };
}

export function emptyDay(): Day {
  return { mood: "", int: [...DEFAULT_INTENTIONS], id: [false, false, false], h: [] };
}

// ─────────────────────────────────────────────────────────────────────────────
// Sanitizers: unknown in, valid out, never throw
// ─────────────────────────────────────────────────────────────────────────────

const MAX_TEXT = 20_000;
const MAX_SHORT = 500;
/** A resized photo is ~60–150 KB; anything far bigger is not one of ours. */
const MAX_IMAGE_CHARS = 3_000_000;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const IMAGE_DATA_URL = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback: string, max = MAX_SHORT) => (typeof v === "string" ? v.slice(0, max) : fallback);
const bool = (v: unknown) => v === true;
const int = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
const id = (v: unknown, i: number, prefix: string) => (typeof v === "string" && v.length > 0 && v.length <= 64 ? v : `${prefix}${i + 1}`);

/** Map an unknown list, dropping entries the mapper rejects. Missing list → fallback. */
function list<T>(v: unknown, fallback: T[], map: (x: unknown, i: number) => T | null): T[] {
  if (!Array.isArray(v)) return fallback;
  const out: T[] = [];
  v.forEach((x, i) => {
    const m = map(x, i);
    if (m !== null) out.push(m);
  });
  return out;
}

/** Unique integer indexes in [0, size). */
function indexes(v: unknown, size: number): number[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < size))].sort((a, b) => a - b);
}

/** Ids must be unique for React keys and for edits to hit one item. */
function dedupeIds<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.map((it) => {
    let next = it.id;
    for (let n = 2; seen.has(next); n++) next = `${it.id}-${n}`;
    seen.add(next);
    return next === it.id ? it : { ...it, id: next };
  });
}

function sanitizeTile(v: unknown, i: number): Tile | null {
  if (!isObj(v)) return null;
  const k = TILE_KINDS.includes(v.k as TileKind) ? (v.k as TileKind) : TILE_KINDS[i % TILE_KINDS.length];
  const tile: Tile = {
    id: id(v.id, i, "t"),
    k,
    title: str(v.title, "My dream"),
    why: str(v.why, "", 2000),
    step: str(v.step, "", 2000),
    pct: int(v.pct, 0, 0, 100),
  };
  if (typeof v.img === "string" && v.img.length <= MAX_IMAGE_CHARS && IMAGE_DATA_URL.test(v.img)) tile.img = v.img;
  return tile;
}

function sanitizeDay(v: unknown): Day | null {
  if (!isObj(v)) return null;
  const base = emptyDay();
  const intentions = Array.isArray(v.int) ? v.int : base.int;
  const done = Array.isArray(v.id) ? v.id : base.id;
  return {
    mood: str(v.mood, ""),
    int: [0, 1, 2].map((i) => str(intentions[i], base.int[i])),
    id: [0, 1, 2].map((i) => bool(done[i])),
    h: indexes(v.h, HABITS.length),
  };
}

export function sanitizeState(input: unknown): AppState {
  const seed = seedState();
  if (!isObj(input)) return seed;
  const s = input;

  const days: Record<string, Day> = {};
  if (isObj(s.days)) {
    for (const [k, d] of Object.entries(s.days)) {
      const day = DAY_KEY.test(k) ? sanitizeDay(d) : null;
      if (day) days[k] = day;
    }
  }
  const dates = isObj(s.dates) ? s.dates : {};

  return {
    word: str(s.word, seed.word, 60),
    iam: str(s.iam, seed.iam),
    tiles: dedupeIds(list(s.tiles, seed.tiles, sanitizeTile)),
    plan: dedupeIds(
      list(s.plan, seed.plan, (v, i) =>
        isObj(v) && typeof v.t === "string" ? { id: id(v.id, i, "p"), q: int(v.q, 0, 0, SEASON_COUNT - 1), t: str(v.t, ""), d: bool(v.d) } : null,
      ),
    ),
    rel: dedupeIds(list(s.rel, seed.rel, (v, i) => (isObj(v) && typeof v.t === "string" ? { id: id(v.id, i, "r"), t: str(v.t, ""), x: bool(v.x) } : null))),
    keeps: list(s.keeps, seed.keeps, (v) => (typeof v === "string" ? v.slice(0, MAX_SHORT) : null)),
    letters: int(s.letters, 0, 0, 1_000_000),
    days,
    journal: dedupeIds(
      list(s.journal, [], (v, i) =>
        isObj(v) && typeof v.t === "string"
          ? { id: id(v.id, i, "j"), at: int(v.at, 0, 0, 8.64e15), p: str(v.p, ""), t: str(v.t, "", MAX_TEXT), g: str(v.g, "", 2000) }
          : null,
      ),
    ).sort((a, b) => b.at - a.at),
    dates: { fav: indexes(dates.fav, DATES.length), done: indexes(dates.done, DATES.length) },
    learn: indexes(s.learn, WEEKS.length),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Versioning
// ─────────────────────────────────────────────────────────────────────────────

export class FutureVersionError extends Error {
  constructor(readonly version: number) {
    super(`Saved by a newer version of the app (schema v${version}).`);
    this.name = "FutureVersionError";
  }
}

export class BackupFormatError extends Error {
  constructor(message = "That doesn't look like a backup from this app.") {
    super(message);
    this.name = "BackupFormatError";
  }
}

/**
 * Steps that turn version N-1 data into version N, applied in order.
 * v1 → v2 moved the state into a versioned envelope; the state itself is unchanged.
 */
const MIGRATIONS: Record<number, (data: unknown) => unknown> = {
  2: (data) => data,
};

const isEnvelope = (v: unknown): v is Obj & { v: number; data: unknown } =>
  isObj(v) && v.app === APP_ID && typeof v.v === "number" && Number.isInteger(v.v) && "data" in v;

/** A bare v1 state object: what the first release stored, and what the artifact exports. */
const looksLikeV1 = (v: unknown) => isObj(v) && Array.isArray(v.tiles) && Array.isArray(v.plan);

/** Detect the version of a stored payload, run every migration up to now, then validate. */
export function migrate(payload: unknown): AppState {
  let version: number;
  let data: unknown;
  if (isEnvelope(payload)) {
    version = payload.v;
    data = payload.data;
  } else if (looksLikeV1(payload)) {
    version = 1;
    data = payload;
  } else {
    throw new BackupFormatError();
  }
  if (version > SCHEMA_VERSION) throw new FutureVersionError(version);
  for (let v = version + 1; v <= SCHEMA_VERSION; v++) data = MIGRATIONS[v](data);
  return sanitizeState(data);
}

export function toEnvelope(data: AppState, now = new Date()): Envelope {
  return { app: APP_ID, v: SCHEMA_VERSION, savedAt: now.toISOString(), data };
}

/** Parse backup text (a v2 envelope or a v1/artifact object). Throws BackupFormatError or FutureVersionError. */
export function parseBackup(text: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.trim());
  } catch {
    throw new BackupFormatError();
  }
  return migrate(parsed);
}

export function serializeBackup(data: AppState, now = new Date()): string {
  return JSON.stringify(toEnvelope(data, now), null, 2);
}
