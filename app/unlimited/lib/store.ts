// The /unlimited store: one AppState, kept in memory and persisted to
// localStorage. React reads it through useSyncExternalStore, so the server
// render (the seed) and the client render (saved data) never disagree in a
// way React can't reconcile.
//
// Operational guarantees, each covered by __tests__/store.test.ts:
//   • Writes are debounced (typing doesn't serialise the whole state per key)
//     and flushed when the tab is hidden or closed, so nothing is lost.
//   • A failed write (storage full, private mode) is surfaced as a save status
//     the UI shows; the app keeps working in memory.
//   • v1 data is migrated in place on first load; the legacy key is removed
//     only after the v2 write succeeds.
//   • Unreadable data is copied aside under a `.corrupt-<time>` key before the
//     app falls back to the seed, never silently discarded.
//   • Data from a newer schema (a deploy rolled back) puts the store in
//     read-only mode instead of being overwritten.
//   • Another tab's saves are picked up live.
//   • The last destructive change can be undone.

import { useSyncExternalStore } from "react";
import { FutureVersionError, LEGACY_STORAGE_KEY, migrate, seedState, STORAGE_KEY, toEnvelope, type AppState } from "./schema";

export type SaveStatus =
  { kind: "idle" } | { kind: "pending" } | { kind: "saved"; at: number } | { kind: "error"; message: string } | { kind: "readonly"; message: string };

export type Undo = { label: string; prev: AppState };

export const SAVE_DELAY_MS = 400;

const SERVER_STATE = seedState();

let state: AppState | null = null;
let status: SaveStatus = { kind: "idle" };
let undo: Undo | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let removeLegacyAfterWrite = false;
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
    return null; // Access can throw when storage is disabled.
  }
}

function quarantine(ls: Storage, raw: string) {
  try {
    ls.setItem(`${STORAGE_KEY}.corrupt-${Date.now()}`, raw);
  } catch {
    // Nowhere to put it; the raw text is still under its original key until the next save.
  }
}

/** Read and migrate whatever is stored. Never throws. */
function read(): AppState {
  const ls = storage();
  if (!ls) return seedState();
  for (const key of [STORAGE_KEY, LEGACY_STORAGE_KEY]) {
    let raw: string | null = null;
    try {
      raw = ls.getItem(key);
      if (raw === null) continue;
      const data = migrate(JSON.parse(raw));
      if (key === LEGACY_STORAGE_KEY) {
        removeLegacyAfterWrite = true;
        queueMicrotask(schedule); // Rewrite in the v2 envelope, outside React's render.
      }
      return data;
    } catch (e) {
      if (e instanceof FutureVersionError) {
        // Set quietly and announce after render: read() runs inside getSnapshot.
        status = { kind: "readonly", message: "Your data was saved by a newer version of this app. Refresh the page to load it. Changes here won't be saved." };
        queueMicrotask(() => emit(statusListeners));
        return seedState();
      }
      if (raw !== null) quarantine(ls, raw);
    }
  }
  return seedState();
}

function write(): void {
  timer = null;
  if (!state || status.kind === "readonly") return;
  const ls = storage();
  if (!ls) {
    setStatus({ kind: "error", message: "This browser isn't letting the app save. Download a backup so you don't lose your changes." });
    return;
  }
  try {
    ls.setItem(STORAGE_KEY, JSON.stringify(toEnvelope(state)));
    if (removeLegacyAfterWrite) {
      ls.removeItem(LEGACY_STORAGE_KEY);
      removeLegacyAfterWrite = false;
    }
    setStatus({ kind: "saved", at: Date.now() });
  } catch (e) {
    const full = e instanceof DOMException && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED");
    setStatus({
      kind: "error",
      message: full
        ? "Storage is full, so your last changes aren't saved. Download a backup, then remove a photo or two."
        : "Couldn't save your last changes. Download a backup to keep them safe.",
    });
  }
}

function schedule() {
  if (status.kind === "readonly") return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(write, SAVE_DELAY_MS);
  if (status.kind !== "error") setStatus({ kind: "pending" });
}

/** Write any pending change now. */
export function flush() {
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
    if ((e.key === STORAGE_KEY || e.key === null) && !timer) {
      state = null;
      emit(stateListeners);
    }
  });
}

export function getState(): AppState {
  if (!state) {
    bindLifecycle();
    state = read();
  }
  return state;
}

export type UpdateOptions = { /** Offer an undo for this change, with this message. */ undo?: string };

export function update(fn: (s: AppState) => AppState, opts: UpdateOptions = {}) {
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
export function replaceState(next: AppState, label = "Backup restored.") {
  update(() => next, { undo: label });
}

export function undoLast() {
  if (!undo) return;
  const { prev } = undo;
  undo = null;
  state = prev;
  emit(undoListeners);
  emit(stateListeners);
  schedule();
}

export function dismissUndo() {
  if (!undo) return;
  undo = null;
  emit(undoListeners);
}

/** The raw stored text, for the error screen's "download my data" escape hatch. */
export function readRawStorage(): string | null {
  const ls = storage();
  try {
    return ls?.getItem(STORAGE_KEY) ?? ls?.getItem(LEGACY_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

// Drafts (the unsent letter, an unsaved journal entry) live under their own
// keys so a half-written page survives a reload without touching AppState.
const LEGACY_DRAFT: Record<string, string> = { letter: "letter", journal: "draft" };

export function readDraft(name: string): string {
  try {
    const ls = storage();
    const legacy = LEGACY_DRAFT[name] ? ls?.getItem(`${LEGACY_STORAGE_KEY}.${LEGACY_DRAFT[name]}`) : null;
    return ls?.getItem(`${STORAGE_KEY}.draft.${name}`) ?? legacy ?? "";
  } catch {
    return "";
  }
}
export function writeDraft(name: string, value: string) {
  try {
    const ls = storage();
    if (!ls) return;
    if (value) ls.setItem(`${STORAGE_KEY}.draft.${name}`, value);
    else ls.removeItem(`${STORAGE_KEY}.draft.${name}`);
    if (LEGACY_DRAFT[name]) ls.removeItem(`${LEGACY_STORAGE_KEY}.${LEGACY_DRAFT[name]}`);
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
const IDLE: SaveStatus = { kind: "idle" };

export const useAppState = () => useSyncExternalStore(subscribeState, getState, () => SERVER_STATE);
export const useSaveStatus = () =>
  useSyncExternalStore(
    subscribeStatus,
    () => status,
    () => IDLE,
  );
export const useUndo = () =>
  useSyncExternalStore(
    subscribeUndo,
    () => undo,
    () => null,
  );

/** Test hook: forget everything in memory so the next read starts from storage. */
export function __resetForTests() {
  if (timer) clearTimeout(timer);
  state = null;
  status = { kind: "idle" };
  undo = null;
  timer = null;
  removeLegacyAfterWrite = false;
}
