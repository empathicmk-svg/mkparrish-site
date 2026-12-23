// The planner's store: the shared local-first engine (app/_kit/persist.ts)
// configured with this app's key and codec. Nothing is sent to a server.

import { createPersistentStore } from "@/app/_kit/persist";
import { codec, seedState, STORAGE_KEY, type AppState } from "./schema";

export const store = createPersistentStore<AppState>({
  key: STORAGE_KEY,
  seed: seedState,
  decode: codec.decode,
  encode: (s) => codec.encode(s),
});

export const { getState, update, replaceState, useState: useAppState } = store;
