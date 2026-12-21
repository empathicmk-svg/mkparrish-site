import { describe, expect, it } from "vitest";
import {
  APP_ID,
  BackupFormatError,
  FutureVersionError,
  SCHEMA_VERSION,
  migrate,
  parseBackup,
  sanitizeState,
  seedState,
  serializeBackup,
  toEnvelope,
} from "../schema";

// The exact shape the first release (and the standalone artifact) stored.
const v1Fixture = {
  word: "Peace",
  iam: "Me",
  tiles: [{ id: "t1", k: "home", title: "Home", why: "", step: "Pack", pct: 40 }],
  plan: [{ id: "p1", q: 0, t: "Move", d: true }],
  rel: [{ id: "r1", t: "Old habit", x: true }],
  keeps: ["Love"],
  letters: 2,
  days: { "2026-12-19": { mood: "Calm", int: ["a", "b", "c"], id: [true, false, false], h: [0, 2] } },
  journal: [{ id: "j1", at: 1766100000000, p: "Prompt", t: "Entry", g: "Coffee" }],
  dates: { fav: [1], done: [2] },
  learn: [0, 3],
};

describe("sanitizeState", () => {
  it("returns the seed for anything that isn't an object", () => {
    for (const bad of [null, undefined, 42, "x", [], true]) expect(sanitizeState(bad)).toEqual(seedState());
  });

  it("keeps valid data exactly", () => {
    expect(sanitizeState(v1Fixture)).toEqual(v1Fixture);
  });

  it("keeps an emptied list empty instead of restoring the seed", () => {
    expect(sanitizeState({ ...v1Fixture, tiles: [], plan: [] })).toMatchObject({ tiles: [], plan: [] });
  });

  it("drops malformed items and clamps numbers", () => {
    const s = sanitizeState({
      tiles: [null, { id: "a", k: "spaceship", title: 5, pct: 900 }, "x"],
      plan: [{ id: "p", q: 99, t: "Far future", d: "yes" }, { nope: true }],
      letters: -3,
    });
    expect(s.tiles).toHaveLength(1);
    expect(s.tiles[0]).toMatchObject({ id: "a", title: "My dream", pct: 100 });
    expect(["home", "heart", "body", "style", "career", "grow", "car", "money"]).toContain(s.tiles[0].k);
    expect(s.plan).toEqual([{ id: "p", q: 4, t: "Far future", d: false }]);
    expect(s.letters).toBe(0);
  });

  it("only accepts image data URLs for photos", () => {
    const ok = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
    const tiles = [
      { id: "a", k: "home", title: "A", pct: 0, img: ok },
      { id: "b", k: "home", title: "B", pct: 0, img: "javascript:alert(1)" },
      { id: "c", k: "home", title: "C", pct: 0, img: "https://tracker.example/pixel.gif" },
    ];
    const s = sanitizeState({ tiles });
    expect(s.tiles.map((t) => t.img)).toEqual([ok, undefined, undefined]);
  });

  it("dedupes ids so React keys and edits stay unambiguous", () => {
    const s = sanitizeState({
      rel: [
        { id: "r", t: "a" },
        { id: "r", t: "b" },
        { id: "r", t: "c" },
      ],
    });
    expect(new Set(s.rel.map((r) => r.id)).size).toBe(3);
  });

  it("filters out-of-range indexes and bad day keys", () => {
    const s = sanitizeState({
      days: { "2026-12-19": { h: [0, 0, 99, -1, 1.5, 3] }, "not-a-date": { h: [0] } },
      dates: { fav: [0, 999, 0], done: "x" },
      learn: [11, 12],
    });
    expect(Object.keys(s.days)).toEqual(["2026-12-19"]);
    expect(s.days["2026-12-19"].h).toEqual([0, 3]);
    expect(s.days["2026-12-19"].int).toHaveLength(3);
    expect(s.dates).toEqual({ fav: [0], done: [] });
    expect(s.learn).toEqual([11]);
  });

  it("orders the journal newest first", () => {
    const s = sanitizeState({
      journal: [
        { id: "old", at: 1, t: "a" },
        { id: "new", at: 2, t: "b" },
      ],
    });
    expect(s.journal.map((j) => j.id)).toEqual(["new", "old"]);
  });
});

describe("migrate", () => {
  it("upgrades bare v1 data", () => {
    expect(migrate(v1Fixture)).toEqual(v1Fixture);
  });

  it("reads the current envelope", () => {
    expect(migrate(toEnvelope(sanitizeState(v1Fixture)))).toEqual(v1Fixture);
  });

  it("refuses data from a newer schema instead of downgrading it", () => {
    const future = { app: APP_ID, v: SCHEMA_VERSION + 1, savedAt: "", data: v1Fixture };
    expect(() => migrate(future)).toThrow(FutureVersionError);
  });

  it("rejects things that aren't app data", () => {
    expect(() => migrate({ hello: "world" })).toThrow(BackupFormatError);
    expect(() => migrate({ app: "something-else", v: 1, data: {} })).toThrow(BackupFormatError);
  });
});

describe("backups", () => {
  it("round-trips through serialize and parse", () => {
    const state = sanitizeState(v1Fixture);
    const text = serializeBackup(state, new Date("2026-12-20T10:00:00Z"));
    expect(JSON.parse(text)).toMatchObject({ app: APP_ID, v: SCHEMA_VERSION, savedAt: "2026-12-20T10:00:00.000Z" });
    expect(parseBackup(text)).toEqual(state);
  });

  it("restores a backup copied from the standalone artifact (v1 JSON)", () => {
    expect(parseBackup(`  ${JSON.stringify(v1Fixture)}\n`)).toEqual(v1Fixture);
  });

  it("explains bad input", () => {
    expect(() => parseBackup("not json")).toThrow(BackupFormatError);
    expect(() => parseBackup("[]")).toThrow(BackupFormatError);
  });
});
