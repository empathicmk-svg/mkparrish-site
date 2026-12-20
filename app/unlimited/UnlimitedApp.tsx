"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./unlimited.css";
import * as A from "./lib/actions";
import { downloadBackup } from "./lib/backup";
import { TABS, type TabKey } from "./lib/content";
import { useHash } from "./lib/hooks";
import { getState, update, useAppState } from "./lib/store";
import ErrorBoundary from "./components/ErrorBoundary";
import SaveIndicator from "./components/SaveIndicator";
import StatusToast from "./components/StatusToast";
import TileDialog from "./components/TileDialog";
import AppsView from "./views/AppsView";
import DatesView from "./views/DatesView";
import GlowView from "./views/GlowView";
import JournalView from "./views/JournalView";
import LearnView from "./views/LearnView";
import MeView from "./views/MeView";
import PlanView from "./views/PlanView";
import ReleaseView from "./views/ReleaseView";
import VisionView from "./views/VisionView";

const isTab = (v: string): v is TabKey => TABS.some(([k]) => k === v);
const APP_TITLE = "Me, Unlimited";

export default function UnlimitedApp() {
  const s = useAppState();
  const hash = useHash();
  const tab: TabKey = isTab(hash) ? hash : "me";
  const label = TABS.find(([k]) => k === tab)?.[1] ?? "Me";
  const [editing, setEditing] = useState<string | null>(null);
  const tile = editing ? s.tiles.find((t) => t.id === editing) : undefined;

  // On a section change (not the first paint): name the page for the tab
  // strip and history, and move focus to the new section's heading so
  // keyboard and screen-reader users land on the content they asked for.
  const previous = useRef<TabKey | null>(null);
  useEffect(() => {
    document.title = tab === "me" ? `${APP_TITLE} | MK Parrish` : `${label} · ${APP_TITLE}`;
    if (previous.current !== null && previous.current !== tab) {
      document.getElementById("section-title")?.focus({ preventScroll: true });
      document.getElementById("unl-main")?.scrollIntoView({ block: "start" });
    }
    previous.current = tab;
  }, [tab, label]);

  const views: Record<TabKey, ReactNode> = {
    me: <MeView s={s} onOpenTile={setEditing} />,
    vision: <VisionView s={s} onOpenTile={setEditing} />,
    plan: <PlanView s={s} />,
    release: <ReleaseView s={s} />,
    glow: <GlowView />,
    dates: <DatesView s={s} />,
    learn: <LearnView s={s} />,
    apps: <AppsView />,
    journal: <JournalView s={s} />,
  };

  return (
    <div className="unl">
      {/* The site layout already provides the page's <main>; this app's content area is a plain region inside it. */}
      <a href="#unl-main" className="unl-skip">
        Skip to content
      </a>
      <div className="unl-aura" aria-hidden />

      <header className="unl-container relative pb-10 pt-12 md:pb-14 md:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <p className="eyebrow !mb-0">MK Parrish · 2027</p>
              <SaveIndicator />
            </div>
            <h1 className="unl-hero-title font-display">
              Me, <span className="unl-gradient-text">Unlimited</span>
            </h1>
            <p className="unl-lede mt-6" style={{ maxWidth: "46ch" }}>
              2027 is the year I finally live. I carry the love forward, leave the rest behind and choose myself every day.
            </p>
          </div>
          <div className="unl-word w-full max-w-xs">
            <label htmlFor="word">My word for 2027</label>
            <input
              id="word"
              value={s.word}
              maxLength={60}
              onChange={(e) => update((st) => A.setWord(st, e.target.value))}
              className="unl-word-input font-display"
            />
          </div>
        </div>
      </header>

      <nav aria-label="Sections" className="unl-nav">
        <div className="unl-container flex gap-1 overflow-x-auto [scrollbar-width:none]">
          {TABS.map(([k, name]) => (
            <a key={k} href={`#${k}`} aria-current={tab === k ? "page" : undefined} className={`unl-tab ${tab === k ? "is-on" : ""}`}>
              {name}
            </a>
          ))}
        </div>
      </nav>

      <div id="unl-main" className="unl-container relative scroll-mt-16 py-[clamp(2.5rem,6vw,5rem)]">
        <ErrorBoundary resetKey={tab}>{views[tab]}</ErrorBoundary>
      </div>

      <footer className="unl-footer">
        <div className="unl-container flex flex-wrap items-center justify-between gap-3 py-8">
          <span className="font-display text-2xl tracking-[0.05em]">MK Parrish</span>
          <span className="unl-body-sm">Private to this device. Every step counts, even the small ones.</span>
        </div>
      </footer>

      <StatusToast onBackup={() => downloadBackup(getState())} />
      {tile && <TileDialog key={tile.id} tile={tile} onClose={() => setEditing(null)} />}
    </div>
  );
}
