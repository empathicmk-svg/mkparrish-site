"use client";

import { useSyncExternalStore } from "react";
import { dayKey, minutesNow } from "./dates";

// "Today" and the current minute, live: they update every minute and when the
// app comes back to the foreground, so a planner left open overnight rolls
// over to the new day by itself. Only read these after hydration (the app
// renders its content client-side), since the server can't know the time.

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
const tick = () => listeners.forEach((fn) => fn());

function subscribe(fn: () => void) {
  listeners.add(fn);
  if (!timer) {
    timer = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
  }
  return () => {
    listeners.delete(fn);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
      document.removeEventListener("visibilitychange", tick);
    }
  };
}

const SERVER_DAY = "1970-01-01";

export const useToday = () =>
  useSyncExternalStore(
    subscribe,
    () => dayKey(new Date()),
    () => SERVER_DAY,
  );

export const useMinutesNow = () =>
  useSyncExternalStore(
    subscribe,
    () => minutesNow(),
    () => 0,
  );
