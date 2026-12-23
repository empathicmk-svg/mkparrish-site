// Versioned storage format shared by the private apps, and the small
// validation toolkit their sanitizers are built from.
//
// What is stored (and what a backup file holds) is an envelope:
//   { app: "<app id>", v: <schema version>, savedAt: "<ISO time>", data: <state> }
//
// Two rules keep people's data safe:
//   1. `sanitize` never throws. Whatever it is given, it returns valid state,
//      keeping every field it recognises and falling back for the rest.
//   2. Data written by a NEWER schema is never silently downgraded: decode
//      throws FutureVersionError and the store goes read-only rather than
//      overwrite it. This is what makes a deploy rollback safe.
//
// To change an app's state shape: bump its version, add a migration that turns
// version N-1 data into version N, update the sanitizer, and add a test with a
// fixture of the old shape.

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

export type Envelope<T> = { app: string; v: number; savedAt: string; data: T };

export type CodecConfig<T> = {
  app: string;
  version: number;
  /** migrations[n] turns version n-1 data into version n. */
  migrations?: Readonly<Record<number, (data: unknown) => unknown>>;
  sanitize: (data: unknown) => T;
};

export function createCodec<T>({ app, version, migrations = {}, sanitize }: CodecConfig<T>) {
  for (let n = 2; n <= version; n++) {
    if (!migrations[n]) throw new Error(`${app}: missing migration to v${n}`);
  }

  const isEnvelope = (x: unknown): x is Envelope<unknown> => isObj(x) && x.app === app && Number.isInteger(x.v) && (x.v as number) >= 1 && "data" in x;

  /** Detect the version of a stored payload, run every migration up to now, then validate. */
  function decode(payload: unknown): T {
    if (!isEnvelope(payload)) throw new BackupFormatError();
    if (payload.v > version) throw new FutureVersionError(payload.v);
    let data = payload.data;
    for (let n = payload.v + 1; n <= version; n++) data = migrations[n](data);
    return sanitize(data);
  }

  function encode(data: T, now = new Date()): Envelope<T> {
    return { app, v: version, savedAt: now.toISOString(), data };
  }

  function parseBackup(text: string): T {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text.trim());
    } catch {
      throw new BackupFormatError();
    }
    return decode(parsed);
  }

  function serializeBackup(data: T, now = new Date()): string {
    return JSON.stringify(encode(data, now), null, 2);
  }

  return { app, version, decode, encode, parseBackup, serializeBackup };
}

// ── Validation toolkit: unknown in, valid out, never throws ─────────────────

export type Obj = Record<string, unknown>;

export const isObj = (x: unknown): x is Obj => typeof x === "object" && x !== null && !Array.isArray(x);

export const str = (x: unknown, fallback: string, max = 500): string => (typeof x === "string" ? x.slice(0, max) : fallback);

export const bool = (x: unknown): boolean => x === true;

export const int = (x: unknown, fallback: number, min: number, max: number): number =>
  typeof x === "number" && Number.isFinite(x) ? Math.min(max, Math.max(min, Math.round(x))) : fallback;

export const oneOf = <K extends string>(x: unknown, options: readonly K[], fallback: K): K => (options.includes(x as K) ? (x as K) : fallback);

export const idOr = (x: unknown, i: number, prefix: string): string => (typeof x === "string" && x.length > 0 && x.length <= 64 ? x : `${prefix}${i + 1}`);

/** Map an unknown list, dropping entries the mapper rejects. A missing list gives the fallback. */
export function list<T>(x: unknown, fallback: T[], map: (item: unknown, i: number) => T | null, max = 5000): T[] {
  if (!Array.isArray(x)) return fallback;
  const out: T[] = [];
  for (let i = 0; i < x.length && out.length < max; i++) {
    const m = map(x[i], i);
    if (m !== null) out.push(m);
  }
  return out;
}

/** Ids must be unique for React keys and for edits to hit one item. */
export function dedupeIds<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.map((it) => {
    let next = it.id;
    for (let n = 2; seen.has(next); n++) next = `${it.id}-${n}`;
    seen.add(next);
    return next === it.id ? it : { ...it, id: next };
  });
}
