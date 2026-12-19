"use client";

import { useSyncExternalStore } from "react";
import { STORAGE_KEY, seedState, type AppState } from "./data";

// A tiny localStorage-backed store for /unlimited. Using useSyncExternalStore
// keeps the server render (the seed) and the client render (saved data) in
// step without a setState-in-effect dance.

const SERVER_STATE = seedState();
let cache: AppState | null = null;
const listeners = new Set<() => void>();

function load(): AppState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cache = raw ? { ...seedState(), ...(JSON.parse(raw) as Partial<AppState>) } : seedState();
  } catch {
    cache = seedState();
  }
  return cache;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function setAppState(update: (s: AppState) => AppState) {
  cache = update(load());
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Storage full or blocked (private mode): keep working in memory.
  }
  listeners.forEach((fn) => fn());
}

export function replaceAppState(next: AppState) {
  setAppState(() => next);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, load, () => SERVER_STATE);
}

// Draft text (the unsent letter, an unsaved journal entry) kept under its own key.
export function readDraft(name: string) {
  try {
    return window.localStorage.getItem(`${STORAGE_KEY}.${name}`) ?? "";
  } catch {
    return "";
  }
}
export function writeDraft(name: string, value: string) {
  try {
    if (value) window.localStorage.setItem(`${STORAGE_KEY}.${name}`, value);
    else window.localStorage.removeItem(`${STORAGE_KEY}.${name}`);
  } catch {
    // ignore
  }
}

const noop = () => () => {};
/** True once running in the browser, false during the server render. */
export function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}

function subscribeHash(fn: () => void) {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
}
export function useHash() {
  return useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
}

export const uid = () => Math.random().toString(36).slice(2, 9);
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
