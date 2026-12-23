// A persistent, local-first store for MK Parrish's private web apps.
//
// One immutable state object lives in memory and is saved to localStorage.
// React reads it through useSyncExternalStore, so the server render (the seed)
// and the client render (saved data) never disagree in a way React can't
// reconcile. Nothing is ever sent to a server.
//
// Each app supplies a codec (see ./codec.ts) and gets these guarantees, all
// covered by __tests__/persist.test.ts:
//   • Writes are debounced (typing doesn't serialise the whole state per key)
//     and flushed when the tab is hidden or closed, so nothing is lost.
//   • A failed write (storage full, private mode) becomes a save status the UI
//     shows; the app keeps working in memory.
//   • Data under a legacy key is migrated on first load; the legacy key is
//     removed only after the new write succeeds.
//   • Unreadable data is copied aside under `<key>.corrupt-<time>` before the
//     app falls back to the seed, never silently discarded.
//   • Data from a newer schema (a deploy rolled back) puts the store in
//     read-only mode instead of being overwritten.
//   • Another tab's saves are picked up live.
//   • The last destructive change can be undone.

import { useSyncExternalStore } from "react";
import { FutureVersionError } from "./codec";

export type SaveStatus =
  { kind: "idle" } | { kind: "pending" } | { kind: "saved"; at: number } | { kind: "error"; message: string } | { kind: "readonly"; message: string };

export type Undo<T> = { label: string; prev: T };
export type UpdateOptions = { /** Offer an undo for this change, with this message. */ undo?: string };

export const SAVE_DELAY_MS = 400;

export type StoreConfig<T> = {
  /** localStorage key for the current format. */
  key: string;
  /** Older keys to read from, newest first. Removed after the first successful save. */
  legacyKeys?: readonly string[];
  /** Draft name → the key a previous release stored that draft under. */
  legacyDrafts?: Readonly<Record<string, string>>;
  seed: () => T;
  /** Parse stored JSON into state. Throws FutureVersionError for newer data, anything else for garbage. */
  decode: (raw: unknown) => T;
  /** State to the JSON value that is stored. */
  encode: (state: T) => unknown;
  messages?: Partial<Record<"readonly" | "unavailable" | "full" | "failed", string>>;
};

const DEFAULT_MESSAGES = {
  readonly: "Your data was saved by a newer version of this app. Refresh the page to load it. Changes here won't be saved.",
  unavailable: "This browser isn't letting the app save. Download a backup so you don't lose your changes.",
  full: "Storage is full, so your last changes aren't saved. Download a backup, then clear out something you don't need.",
  failed: "Couldn't save your last changes. Download a backup to keep them safe.",
};

const IDLE: SaveStatus = { kind: "idle" };

export type PersistentStore<T> = ReturnType<typeof createPersistentStore<T>>;

export function createPersistentStore<T>(config: StoreConfig<T>) {
  const { key, legacyKeys = [], legacyDrafts = {}, seed, decode, encode } = config;
  const messages = { ...DEFAULT_MESSAGES, ...config.messages };
  const serverState = seed();

  let state: T | null = null;
  let status: SaveStatus = IDLE;
  let undo: Undo<T> | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let legacyToRemove: string | null = null;
  let lifecycleBound = false;

  const stateListeners = new Set<() => void>();
  const statusListeners = new Set<() => void>();
  const undoListeners = new Set<() => void>();
  const emit = (set: Set<() => void>) => set.forEach((fn) => fn());

  function setStatus(next: SaveStatus) {
    status = next;
    emit(statusListeners);
  }

  function storage(): Storage | null {
    try {
      return typeof window === "undefined" ? null : window.localStorage;
    } catch {
      return null; // Access throws when storage is disabled.
    }
  }

  function quarantine(ls: Storage, raw: string) {
    try {
      ls.setItem(`${key}.corrupt-${Date.now()}`, raw);
    } catch {
      // Nowhere to put it; the raw text stays under its own key until the next save.
    }
  }

  /** Read and decode whatever is stored. Never throws. */
  function read(): T {
    const ls = storage();
    if (!ls) return seed();
    for (const k of [key, ...legacyKeys]) {
      let raw: string | null = null;
      try {
        raw = ls.getItem(k);
        if (raw === null) continue;
        const data = decode(JSON.parse(raw));
        if (k !== key) {
          legacyToRemove = k;
          queueMicrotask(schedule); // Rewrite in the current format, outside React's render.
        }
        return data;
      } catch (e) {
        if (e instanceof FutureVersionError) {
          // Set quietly and announce after render: read() runs inside getSnapshot.
          status = { kind: "readonly", message: messages.readonly };
          queueMicrotask(() => emit(statusListeners));
          return seed();
        }
        if (raw !== null) quarantine(ls, raw);
      }
    }
    return seed();
  }

  function write(): void {
    timer = null;
    if (!state || status.kind === "readonly") return;
    const ls = storage();
    if (!ls) {
      setStatus({ kind: "error", message: messages.unavailable });
      return;
    }
    try {
      ls.setItem(key, JSON.stringify(encode(state)));
      if (legacyToRemove) {
        ls.removeItem(legacyToRemove);
        legacyToRemove = null;
      }
      setStatus({ kind: "saved", at: Date.now() });
    } catch (e) {
      const full = e instanceof DOMException && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED");
      setStatus({ kind: "error", message: full ? messages.full : messages.failed });
    }
  }

  function schedule() {
    if (status.kind === "readonly") return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(write, SAVE_DELAY_MS);
    if (status.kind !== "error") setStatus({ kind: "pending" });
  }

  /** Write any pending change now. */
  function flush() {
    if (!timer) return;
    clearTimeout(timer);
    write();
  }

  function bindLifecycle() {
    if (lifecycleBound || typeof window === "undefined") return;
    lifecycleBound = true;
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
    window.addEventListener("storage", (e) => {
      // Another tab saved. Take its version unless we have unsaved edits of our own.
      if ((e.key === key || e.key === null) && !timer) {
        state = null;
        emit(stateListeners);
      }
    });
  }

  function getState(): T {
    if (!state) {
      bindLifecycle();
      state = read();
    }
    return state;
  }

  function update(fn: (s: T) => T, opts: UpdateOptions = {}) {
    const prev = getState();
    const next = fn(prev);
    if (next === prev) return;
    state = next;
    if (opts.undo) {
      undo = { label: opts.undo, prev };
      emit(undoListeners);
    }
    emit(stateListeners);
    schedule();
  }

  /** Replace everything (restoring a backup). Undoable. */
  function replaceState(next: T, label = "Backup restored.") {
    update(() => next, { undo: label });
  }

  function undoLast() {
    if (!undo) return;
    const { prev } = undo;
    undo = null;
    state = prev;
    emit(undoListeners);
    emit(stateListeners);
    schedule();
  }

  function dismissUndo() {
    if (!undo) return;
    undo = null;
    emit(undoListeners);
  }

  /** The raw stored text, for the error screen's "download my data" escape hatch. */
  function readRawStorage(): string | null {
    const ls = storage();
    try {
      if (!ls) return null;
      for (const k of [key, ...legacyKeys]) {
        const raw = ls.getItem(k);
        if (raw !== null) return raw;
      }
      return null;
    } catch {
      return null;
    }
  }

  // Drafts (a half-written letter or note) live under their own keys, so they
  // survive a reload without touching the main state.
  function readDraft(name: string): string {
    try {
      const ls = storage();
      const legacy = legacyDrafts[name] ? ls?.getItem(legacyDrafts[name]) : null;
      return ls?.getItem(`${key}.draft.${name}`) ?? legacy ?? "";
    } catch {
      return "";
    }
  }

  function writeDraft(name: string, value: string) {
    try {
      const ls = storage();
      if (!ls) return;
      if (value) ls.setItem(`${key}.draft.${name}`, value);
      else ls.removeItem(`${key}.draft.${name}`);
      if (legacyDrafts[name]) ls.removeItem(legacyDrafts[name]);
    } catch {
      // A lost draft isn't worth an error; the main state has its own status.
    }
  }

  const subscribe = (set: Set<() => void>) => (fn: () => void) => {
    set.add(fn);
    return () => {
      set.delete(fn);
    };
  };
  const subscribeState = subscribe(stateListeners);
  const subscribeStatus = subscribe(statusListeners);
  const subscribeUndo = subscribe(undoListeners);
  const getStatus = () => status;
  const getUndo = () => undo;
  const getServerState = () => serverState;
  const getIdle = () => IDLE;
  const getNull = () => null;

  return {
    key,
    getState,
    update,
    replaceState,
    undoLast,
    dismissUndo,
    flush,
    readRawStorage,
    readDraft,
    writeDraft,
    useState: () => useSyncExternalStore(subscribeState, getState, getServerState),
    useSaveStatus: () => useSyncExternalStore(subscribeStatus, getStatus, getIdle),
    useUndo: () => useSyncExternalStore(subscribeUndo, getUndo, getNull),
    /** Test hook: forget everything in memory so the next read starts from storage. */
    __resetForTests() {
      if (timer) clearTimeout(timer);
      state = null;
      status = IDLE;
      undo = null;
      timer = null;
      legacyToRemove = null;
    },
  };
}
