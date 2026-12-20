import { describe, expect, it } from "vitest";
import * as A from "../actions";
import { emptyDay, seedState } from "../schema";

const K = "2026-12-20";

describe("setIndex", () => {
  it("adds sorted, removes, and is a no-op when nothing changes", () => {
    expect(A.setIndex([1, 4], 2, true)).toEqual([1, 2, 4]);
    expect(A.setIndex([1, 2, 4], 2, false)).toEqual([1, 4]);
    const same = [1];
    expect(A.setIndex(same, 1, true)).toBe(same);
    expect(A.setIndex(same, 3, false)).toBe(same);
  });
});

describe("daily check-in", () => {
  it("starts from an empty day and never mutates the input", () => {
    const s = seedState();
    const next = A.setHabit(s, K, 2, true);
    expect(s.days).toEqual({});
    expect(next.days[K]).toEqual({ ...emptyDay(), h: [2] });
  });

  it("toggles mood off when the same mood is picked again", () => {
    const once = A.setMood(seedState(), K, "Calm");
    expect(once.days[K].mood).toBe("Calm");
    expect(A.setMood(once, K, "Calm").days[K].mood).toBe("");
  });

  it("edits one intention at a time", () => {
    const s = A.setIntentionDone(A.setIntention(seedState(), K, 1, "Call Mom"), K, 1, true);
    expect(s.days[K].int[1]).toBe("Call Mom");
    expect(s.days[K].id).toEqual([false, true, false]);
  });
});

describe("plan", () => {
  it("adds trimmed steps to a valid season only", () => {
    const s = seedState();
    expect(A.addStep(s, 2, "   ")).toBe(s);
    expect(A.addStep(s, 9, "x")).toBe(s);
    const next = A.addStep(s, 2, "  Buy plants ");
    expect(next.plan.at(-1)).toMatchObject({ q: 2, t: "Buy plants", d: false });
  });

  it("reports progress", () => {
    let s = { ...seedState(), plan: seedState().plan.slice(0, 4) };
    s = A.setStepDone(s, s.plan[0].id, true);
    expect(A.planProgress(s)).toEqual({ done: 1, total: 4, pct: 25 });
    expect(A.planProgress({ ...s, plan: [] }).pct).toBe(0);
  });
});

describe("vision board", () => {
  it("saves with a fallback title and a clamped percentage", () => {
    const s = seedState();
    const tile = { ...s.tiles[0], title: "   ", pct: 140 };
    expect(A.saveTile(s, tile).tiles[0]).toMatchObject({ title: "My dream", pct: 100 });
  });

  it("cycles illustration kinds for new tiles", () => {
    const s = seedState();
    expect(A.newTile(s).k).toBe(["home", "heart", "body", "style", "career", "grow", "car", "money"][s.tiles.length % 8]);
  });
});

describe("journal", () => {
  it("ignores empty entries and puts new ones first", () => {
    const s = seedState();
    expect(A.addEntry(s, { p: "", t: "  ", g: "" })).toBe(s);
    const one = A.addEntry(s, { p: "P", t: " first ", g: " tea " }, 1);
    const two = A.addEntry(one, { p: "P", t: "second", g: "" }, 2);
    expect(two.journal.map((j) => j.t)).toEqual(["second", "first"]);
    expect(two.journal[1].g).toBe("tea");
  });

  it("searches text, gratitude and prompt, case-insensitively", () => {
    const s = A.addEntry(A.addEntry(seedState(), { p: "What am I ready to stop carrying?", t: "Peace", g: "" }), { p: "", t: "x", g: "Coffee" });
    expect(A.searchJournal(s.journal, "coffee")).toHaveLength(1);
    expect(A.searchJournal(s.journal, "CARRYING")).toHaveLength(1);
    expect(A.searchJournal(s.journal, " ")).toHaveLength(2);
  });
});

describe("newId", () => {
  it("is unique enough for one person's data", () => {
    const ids = new Set(Array.from({ length: 2000 }, () => A.newId("x")));
    expect(ids.size).toBe(2000);
  });
});
