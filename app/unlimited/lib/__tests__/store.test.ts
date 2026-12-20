// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as A from "../actions";
import { APP_ID, LEGACY_STORAGE_KEY, SCHEMA_VERSION, STORAGE_KEY, seedState } from "../schema";
import { __resetForTests, flush, getState, readDraft, replaceState, SAVE_DELAY_MS, undoLast, update, writeDraft } from "../store";

const stored = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
const tick = () => new Promise((r) => queueMicrotask(() => r(null)));

beforeEach(() => {
  localStorage.clear();
  __resetForTests();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("store", () => {
  it("starts from the seed when nothing is stored", () => {
    expect(getState()).toEqual(seedState());
  });

  it("debounces writes and stores a versioned envelope", () => {
    update((s) => A.setWord(s, "P"));
    update((s) => A.setWord(s, "Pe"));
    update((s) => A.setWord(s, "Peace"));
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    vi.advanceTimersByTime(SAVE_DELAY_MS);
    expect(stored()).toMatchObject({ app: APP_ID, v: SCHEMA_VERSION, data: { word: "Peace" } });
  });

  it("flushes pending changes immediately when asked (tab hidden or closing)", () => {
    update((s) => A.setWord(s, "Now"));
    flush();
    expect(stored().data.word).toBe("Now");
  });

  it("migrates v1 data, then removes the legacy key only after the new write", async () => {
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify({ ...seedState(), word: "Legacy" }));
    expect(getState().word).toBe("Legacy");
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).not.toBeNull();
    await tick();
    vi.advanceTimersByTime(SAVE_DELAY_MS);
    expect(stored().data.word).toBe("Legacy");
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).toBeNull();
  });

  it("copies unreadable data aside instead of discarding it", () => {
    localStorage.setItem(STORAGE_KEY, "{broken json");
    expect(getState()).toEqual(seedState());
    const aside = Object.keys(localStorage).find((k) => k.startsWith(`${STORAGE_KEY}.corrupt-`));
    expect(aside && localStorage.getItem(aside)).toBe("{broken json");
  });

  it("never overwrites data from a newer schema (deploy rollback)", () => {
    const future = JSON.stringify({ app: APP_ID, v: SCHEMA_VERSION + 1, savedAt: "", data: {} });
    localStorage.setItem(STORAGE_KEY, future);
    getState();
    update((s) => A.setWord(s, "Older app"));
    vi.advanceTimersByTime(SAVE_DELAY_MS * 2);
    flush();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(future);
  });

  it("keeps working in memory when storage is full", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    update((s) => A.setWord(s, "Still here"));
    vi.advanceTimersByTime(SAVE_DELAY_MS);
    expect(getState().word).toBe("Still here");
    spy.mockRestore();
  });

  it("undoes the last destructive change", () => {
    const first = getState().tiles[0];
    update((s) => A.removeTile(s, first.id), { undo: "Removed" });
    expect(getState().tiles.find((t) => t.id === first.id)).toBeUndefined();
    undoLast();
    expect(getState().tiles[0]).toEqual(first);
  });

  it("makes a restored backup undoable", () => {
    const before = getState();
    replaceState({ ...seedState(), word: "Restored" });
    expect(getState().word).toBe("Restored");
    undoLast();
    expect(getState()).toEqual(before);
  });

  it("skips no-op updates", () => {
    const s = getState();
    update((x) => x);
    expect(getState()).toBe(s);
    vi.advanceTimersByTime(SAVE_DELAY_MS);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe("drafts", () => {
  it("reads drafts saved by the first release, then moves them to the new key", () => {
    localStorage.setItem(`${LEGACY_STORAGE_KEY}.draft`, "half-written");
    expect(readDraft("journal")).toBe("half-written");
    writeDraft("journal", "updated");
    expect(readDraft("journal")).toBe("updated");
    expect(localStorage.getItem(`${LEGACY_STORAGE_KEY}.draft`)).toBeNull();
    writeDraft("journal", "");
    expect(readDraft("journal")).toBe("");
  });
});
