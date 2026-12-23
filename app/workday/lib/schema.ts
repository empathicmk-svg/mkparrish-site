// The planner's data model, its validation, and its storage format.
//
// Everything stays in the person's browser (see app/_kit/persist.ts), so this
// module is what stands between a corrupt, hand-edited or newer-format payload
// and a broken app: `sanitizeState` never throws, and the codec refuses to
// downgrade data written by a newer version (see app/_kit/codec.ts).
//
// Money is whole cents and times are minutes after midnight (see money.ts and
// dates.ts). To change the shape: bump SCHEMA_VERSION, add a migration, update
// the sanitizer, and add a test with a fixture of the old shape.

import { bool, createCodec, dedupeIds, idOr, int, isObj, list, oneOf, str, type Obj } from "@/app/_kit/codec";
import { DEFAULT_CATEGORIES, DEFAULT_PAID_KINDS, EVENT_KIND_KEYS, STAGE_KEYS, type EventKind, type Stage } from "./content";
import { isDayKey, MINUTES_PER_DAY, type WeekStart } from "./dates";
import { MAX_CENTS } from "./money";

export const APP_ID = "mk-workday";
export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = "mkWorkday";

export type CalEvent = {
  id: string;
  date: string;
  /** Minutes after midnight. */
  start: number;
  end: number;
  title: string;
  kind: EventKind;
  projectId: string | null;
  notes: string;
  miles: number;
  tipsCents: number;
  done: boolean;
};

export type Purchase = { id: string; date: string; item: string; store: string; cents: number; reimbursable: boolean; reimbursed: boolean };

export type Project = {
  id: string;
  client: string;
  space: string;
  stage: Stage;
  quotedMinutes: number;
  productBudgetCents: number;
  purchases: Purchase[];
  notes: string;
  createdAt: number;
};

export type Category = { id: string; name: string; plannedCents: number };
export type Txn = { id: string; date: string; type: "expense" | "income"; cents: number; categoryId: string | null; note: string };
export type Goal = { id: string; name: string; targetCents: number; savedCents: number };
export type Task = { id: string; date: string; text: string; done: boolean };

export type Settings = {
  workplace: string;
  hourlyCents: number;
  /** Cents per mile; may be fractional (e.g. 72.5). */
  mileageRate: number;
  weekStart: WeekStart;
  paidKinds: EventKind[];
};

export type AppState = {
  settings: Settings;
  events: CalEvent[];
  projects: Project[];
  categories: Category[];
  txns: Txn[];
  goals: Goal[];
  tasks: Task[];
};

export function defaultSettings(): Settings {
  return { workplace: "Organized Therapy", hourlyCents: 0, mileageRate: 70, weekStart: 1, paidKinds: [...DEFAULT_PAID_KINDS] };
}

export function seedState(): AppState {
  return {
    settings: defaultSettings(),
    events: [],
    projects: [],
    categories: DEFAULT_CATEGORIES.map(([name, dollars], i) => ({ id: `c${i + 1}`, name, plannedCents: dollars * 100 })),
    txns: [],
    goals: [{ id: "g1", name: "Car fund", targetCents: 500_000, savedCents: 0 }],
    tasks: [],
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Sanitizers: unknown in, valid out, never throw
// ─────────────────────────────────────────────────────────────────────────────

const MAX_TEXT = 5000;
const cents = (v: unknown, fallback = 0) => int(v, fallback, 0, MAX_CENTS);
const day = (v: unknown): string | null => (isDayKey(v) ? v : null);

function sanitizeSettings(v: unknown): Settings {
  const d = defaultSettings();
  if (!isObj(v)) return d;
  const rate =
    typeof v.mileageRate === "number" && Number.isFinite(v.mileageRate) ? Math.min(1000, Math.max(0, Math.round(v.mileageRate * 10) / 10)) : d.mileageRate;
  const paid = Array.isArray(v.paidKinds) ? EVENT_KIND_KEYS.filter((k) => (v.paidKinds as unknown[]).includes(k)) : d.paidKinds;
  return {
    workplace: str(v.workplace, d.workplace, 80),
    hourlyCents: int(v.hourlyCents, d.hourlyCents, 0, 1_000_000),
    mileageRate: rate,
    weekStart: v.weekStart === 0 ? 0 : 1,
    paidKinds: paid,
  };
}

function sanitizeEvent(v: unknown, i: number): CalEvent | null {
  if (!isObj(v)) return null;
  const date = day(v.date);
  if (!date) return null;
  const start = int(v.start, -1, 0, MINUTES_PER_DAY - 5);
  if (start < 0) return null;
  const end = int(v.end, start + 60, start + 5, MINUTES_PER_DAY);
  const miles = typeof v.miles === "number" && Number.isFinite(v.miles) ? Math.min(2000, Math.max(0, Math.round(v.miles * 10) / 10)) : 0;
  return {
    id: idOr(v.id, i, "e"),
    date,
    start,
    end,
    title: str(v.title, "Untitled", 160),
    kind: oneOf(v.kind, EVENT_KIND_KEYS, "session"),
    projectId: typeof v.projectId === "string" && v.projectId ? v.projectId.slice(0, 64) : null,
    notes: str(v.notes, "", MAX_TEXT),
    miles,
    tipsCents: cents(v.tipsCents),
    done: bool(v.done),
  };
}

function sanitizePurchase(v: unknown, i: number): Purchase | null {
  if (!isObj(v)) return null;
  const date = day(v.date);
  if (!date) return null;
  return {
    id: idOr(v.id, i, "pp"),
    date,
    item: str(v.item, "Product", 160),
    store: str(v.store, "", 80),
    cents: cents(v.cents),
    reimbursable: bool(v.reimbursable),
    reimbursed: bool(v.reimbursed),
  };
}

function sanitizeProject(v: unknown, i: number): Project | null {
  if (!isObj(v) || typeof v.client !== "string") return null;
  return {
    id: idOr(v.id, i, "p"),
    client: str(v.client, "Client", 80),
    space: str(v.space, "", 120),
    stage: oneOf(v.stage, STAGE_KEYS, "consult"),
    quotedMinutes: int(v.quotedMinutes, 0, 0, 100_000),
    productBudgetCents: cents(v.productBudgetCents),
    purchases: dedupeIds(list(v.purchases, [], sanitizePurchase)),
    notes: str(v.notes, "", MAX_TEXT),
    createdAt: int(v.createdAt, 0, 0, 8.64e15),
  };
}

function sanitizeTxn(v: unknown, i: number): Txn | null {
  if (!isObj(v)) return null;
  const date = day(v.date);
  if (!date) return null;
  return {
    id: idOr(v.id, i, "x"),
    date,
    type: v.type === "income" ? "income" : "expense",
    cents: cents(v.cents),
    categoryId: typeof v.categoryId === "string" && v.categoryId ? v.categoryId.slice(0, 64) : null,
    note: str(v.note, "", 200),
  };
}

export function sanitizeState(input: unknown): AppState {
  const seed = seedState();
  if (!isObj(input)) return seed;
  const s: Obj = input;

  const projects = dedupeIds(list(s.projects, [], sanitizeProject));
  const projectIds = new Set(projects.map((p) => p.id));
  const categories = dedupeIds(
    list(s.categories, seed.categories, (v, i) =>
      isObj(v) && typeof v.name === "string" ? { id: idOr(v.id, i, "c"), name: str(v.name, "", 60), plannedCents: cents(v.plannedCents) } : null,
    ),
  );
  const categoryIds = new Set(categories.map((c) => c.id));

  return {
    settings: sanitizeSettings(s.settings),
    // References to deleted projects or categories are dropped rather than left dangling.
    events: dedupeIds(list(s.events, [], sanitizeEvent)).map((e) => (e.projectId && !projectIds.has(e.projectId) ? { ...e, projectId: null } : e)),
    projects,
    categories,
    txns: dedupeIds(list(s.txns, [], sanitizeTxn)).map((t) => (t.categoryId && !categoryIds.has(t.categoryId) ? { ...t, categoryId: null } : t)),
    goals: dedupeIds(
      list(s.goals, seed.goals, (v, i) =>
        isObj(v) && typeof v.name === "string"
          ? { id: idOr(v.id, i, "g"), name: str(v.name, "", 80), targetCents: cents(v.targetCents), savedCents: cents(v.savedCents) }
          : null,
      ),
    ),
    tasks: dedupeIds(
      list(s.tasks, [], (v, i) => {
        if (!isObj(v) || typeof v.text !== "string") return null;
        const date = day(v.date);
        return date ? { id: idOr(v.id, i, "k"), date, text: str(v.text, "", 300), done: bool(v.done) } : null;
      }),
    ),
  };
}

export const codec = createCodec<AppState>({ app: APP_ID, version: SCHEMA_VERSION, sanitize: sanitizeState });
export const { parseBackup, serializeBackup } = codec;
export const backupFileName = (now = new Date()) => `workday-backup-${now.toISOString().slice(0, 10)}.json`;
