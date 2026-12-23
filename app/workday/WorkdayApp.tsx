"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "@/app/_kit/kit.css";
import "./workday.css";
import { downloadText } from "@/app/_kit/download";
import { useHash, useIsClient } from "@/app/_kit/hooks";
import { ErrorBoundary, SaveIndicator, StatusToast } from "@/app/_kit/status";
import { TABS, type TabKey } from "./lib/content";
import { backupFileName, serializeBackup } from "./lib/schema";
import { getState, store, useAppState } from "./lib/store";
import { useToday } from "./lib/useToday";
import EventDialog, { type Editing } from "./components/EventDialog";
import BudgetView from "./views/BudgetView";
import CalendarView from "./views/CalendarView";
import ClientsView from "./views/ClientsView";
import SettingsView from "./views/SettingsView";
import TodayView from "./views/TodayView";

const isTab = (v: string): v is TabKey => TABS.some(([k]) => k === v);
const APP_TITLE = "Workday";

export default function WorkdayApp() {
  const s = useAppState();
  const hash = useHash();
  const today = useToday();
  const ready = useIsClient();
  const tab: TabKey = isTab(hash) ? hash : "today";
  const label = TABS.find(([k]) => k === tab)?.[1] ?? "Today";
  const [editing, setEditing] = useState<Editing | null>(null);
  // A new key per opening, so the dialog's form always starts from the entry it was opened for.
  const [dialogKey, setDialogKey] = useState(0);
  const edit = (e: Editing) => {
    setDialogKey((k) => k + 1);
    setEditing(e);
  };

  // On a section change (not the first paint): name the page for the tab
  // strip and history, and move focus to the new section's heading so
  // keyboard and screen-reader users land on the content they asked for.
  const previous = useRef<TabKey | null>(null);
  useEffect(() => {
    document.title = tab === "today" ? `${APP_TITLE} | MK Parrish` : `${label} · ${APP_TITLE}`;
    if (previous.current !== null && previous.current !== tab) {
      document.getElementById("section-title")?.focus({ preventScroll: true });
      document.getElementById("mk-main")?.scrollIntoView({ block: "start" });
    }
    previous.current = tab;
  }, [tab, label]);

  const views: Record<TabKey, ReactNode> = {
    today: <TodayView s={s} today={today} onEdit={edit} />,
    calendar: <CalendarView s={s} today={today} onEdit={edit} />,
    clients: <ClientsView s={s} today={today} onEdit={edit} />,
    budget: <BudgetView s={s} today={today} />,
    settings: <SettingsView s={s} today={today} />,
  };

  return (
    <div className="mk-app">
      {/* The site layout already provides the page's <main>; this app's content area is a plain region inside it. */}
      <a href="#mk-main" className="mk-skip">
        Skip to content
      </a>
      <div className="mk-aura" aria-hidden />

      <header className="mk-container relative pb-8 pt-12 md:pb-12 md:pt-16">
        <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <p className="eyebrow !mb-0">MK Parrish · {s.settings.workplace || "Workday"}</p>
          <SaveIndicator store={store} />
        </div>
        <h1 className="mk-hero-title font-display">
          My <span className="mk-gradient-text">Workday</span>
        </h1>
        <p className="mk-lede mt-5" style={{ maxWidth: "52ch" }}>
          Calendar, clients and money in one place, so the day runs itself and the paycheck has a plan.
        </p>
      </header>

      <nav aria-label="Sections" className="mk-nav">
        <div className="mk-container flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {TABS.map(([k, name]) => (
            <a key={k} href={`#${k}`} aria-current={tab === k ? "page" : undefined} className={`mk-tab ${tab === k ? "is-on" : ""}`}>
              {name}
            </a>
          ))}
        </div>
      </nav>

      <div id="mk-main" className="mk-container relative scroll-mt-16 py-[clamp(2rem,5vw,4rem)]">
        {/* Dates and "now" only exist in the browser, so the planner renders after hydration. */}
        {ready ? (
          <ErrorBoundary resetKey={tab} store={store} rescueName="workday">
            {views[tab]}
          </ErrorBoundary>
        ) : (
          <p className="mk-hint" aria-live="polite">
            Opening your planner…
          </p>
        )}
      </div>

      <footer className="mk-footer">
        <div className="mk-container flex flex-wrap items-center justify-between gap-3 py-8">
          <span className="font-display text-2xl tracking-[0.05em]">MK Parrish</span>
          <span className="mk-body-sm">Private to this device. Nothing you enter is sent anywhere.</span>
        </div>
      </footer>

      <StatusToast store={store} onBackup={() => downloadText(backupFileName(), serializeBackup(getState()), "application/json")} />
      {editing && ready && <EventDialog key={dialogKey} editing={editing} s={s} onClose={() => setEditing(null)} />}
    </div>
  );
}
