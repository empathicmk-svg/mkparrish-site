// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCodec, str } from "../codec";
import { createPersistentStore, SAVE_DELAY_MS } from "../persist";

type S = { note: string };
const codec = createCodec<S>({ app: "kit-persist", version: 1, sanitize: (d) => ({ note: str((d as Partial<S>)?.note, "") }) });
const tick = () => new Promise((r) => queueMicrotask(() => r(null)));

let n = 0;
function makeStore(extra: { legacyKeys?: string[] } = {}) {
  n += 1;
  return createPersistentStore<S>({ key: `kitTest${n}`, seed: () => ({ note: "" }), decode: codec.decode, encode: (s) => codec.encode(s), ...extra });
}
const envelope = (note: string) => JSON.stringify(codec.encode({ note }));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("createPersistentStore", () => {
  it("reads legacy keys newest first, and only when the current key is empty", async () => {
    localStorage.setItem("older", envelope("older"));
    localStorage.setItem("newer", envelope("newer"));
    const store = makeStore({ legacyKeys: ["newer", "older"] });
    expect(store.getState().note).toBe("newer");
    await tick();
    vi.advanceTimersByTime(SAVE_DELAY_MS);
    expect(JSON.parse(localStorage.getItem(store.key)!).data.note).toBe("newer");
    expect(localStorage.getItem("newer")).toBeNull();
    expect(localStorage.getItem("older")).not.toBeNull(); // Only the key it actually read is retired.
  });

  it("skips no-op updates entirely", () => {
    const store = makeStore();
    const before = store.getState();
    store.update((s) => s);
    vi.advanceTimersByTime(SAVE_DELAY_MS);
    expect(store.getState()).toBe(before);
    expect(localStorage.getItem(store.key)).toBeNull();
  });

  it("offers the raw stored text for the error screen's rescue download", () => {
    const store = makeStore({ legacyKeys: ["legacy"] });
    expect(store.readRawStorage()).toBeNull();
    localStorage.setItem("legacy", "{half a backup");
    expect(store.readRawStorage()).toBe("{half a backup");
    localStorage.setItem(store.key, envelope("current"));
    expect(store.readRawStorage()).toBe(envelope("current"));
  });

  it("picks up another tab's save, unless it has unsaved edits of its own", () => {
    const store = makeStore();
    store.getState();
    localStorage.setItem(store.key, envelope("from the other tab"));
    window.dispatchEvent(new StorageEvent("storage", { key: store.key }));
    expect(store.getState().note).toBe("from the other tab");

    store.update(() => ({ note: "mine, unsaved" }));
    localStorage.setItem(store.key, envelope("other tab again"));
    window.dispatchEvent(new StorageEvent("storage", { key: store.key }));
    expect(store.getState().note).toBe("mine, unsaved");
  });

  it("keeps drafts under their own keys", () => {
    const store = makeStore();
    store.writeDraft("letter", "Dear me");
    expect(localStorage.getItem(`${store.key}.draft.letter`)).toBe("Dear me");
    expect(store.readDraft("letter")).toBe("Dear me");
    store.writeDraft("letter", "");
    expect(localStorage.getItem(`${store.key}.draft.letter`)).toBeNull();
  });

  it("undoes the last labelled change and saves the restored state", () => {
    const store = makeStore();
    store.update(() => ({ note: "first" }));
    store.update(() => ({ note: "oops" }), { undo: "Changed." });
    store.undoLast();
    expect(store.getState().note).toBe("first");
    vi.advanceTimersByTime(SAVE_DELAY_MS);
    expect(JSON.parse(localStorage.getItem(store.key)!).data.note).toBe("first");
  });
});
