// The /unlimited store: one AppState, kept in memory and persisted to
// localStorage by the shared engine in app/_kit/persist.ts, which documents
// (and tests) the guarantees: debounced writes flushed on close, a visible
// save status, legacy migration, corrupt-data quarantine, read-only mode for
// newer data, cross-tab sync and undo.
//
// This module only configures it for this app: the v2 key, the v1 key and
// draft keys the first release used, and the copy for a full disk (photos
// are what fills it here).

import { createPersistentStore, SAVE_DELAY_MS, type SaveStatus, type Undo as KitUndo } from "@/app/_kit/persist";
import { LEGACY_STORAGE_KEY, migrate, seedState, STORAGE_KEY, toEnvelope, type AppState } from "./schema";

export { SAVE_DELAY_MS, type SaveStatus };
export type Undo = KitUndo<AppState>;

export const store = createPersistentStore<AppState>({
  key: STORAGE_KEY,
  legacyKeys: [LEGACY_STORAGE_KEY],
  legacyDrafts: { letter: `${LEGACY_STORAGE_KEY}.letter`, journal: `${LEGACY_STORAGE_KEY}.draft` },
  seed: seedState,
  decode: migrate,
  encode: (s) => toEnvelope(s),
  messages: { full: "Storage is full, so your last changes aren't saved. Download a backup, then remove a photo or two." },
});

export const {
  getState,
  update,
  replaceState,
  undoLast,
  dismissUndo,
  flush,
  readRawStorage,
  readDraft,
  writeDraft,
  useState: useAppState,
  useSaveStatus,
  useUndo,
  __resetForTests,
} = store;

export type { UpdateOptions } from "@/app/_kit/persist";
