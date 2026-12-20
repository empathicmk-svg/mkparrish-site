"use client";

import { useState } from "react";
import { ArrowRight, Flame, Shuffle } from "lucide-react";
import * as A from "../lib/actions";
import { AFFIRMATIONS, HABITS, MOODS } from "../lib/content";
import { dayKey, habitStreak } from "../lib/dates";
import { useIsClient } from "../lib/hooks";
import type { AppState } from "../lib/schema";
import { update } from "../lib/store";
import VisionTile from "../components/VisionTile";
import { CheckRow, Chip, Eyebrow, Panel, ProgressBar, Script, Tag, TextButton } from "../components/ui";

export default function MeView({ s, onOpenTile }: { s: AppState; onOpenTile: (id: string) => void }) {
  const isClient = useIsClient();
  const [offset, setOffset] = useState(0);
  // Days are the viewer's local date; during the server render "today" is a placeholder.
  const key = isClient ? dayKey() : "server";
  const day = A.getDay(s, key);
  const streak = isClient ? habitStreak(s.days) : 0;
  const affirmation = AFFIRMATIONS[((isClient ? new Date().getDate() : 0) + offset) % AFFIRMATIONS.length];
  const intentionsDone = day.id.filter(Boolean).length;

  return (
    <>
      <h2 id="section-title" tabIndex={-1} className="sr-only">
        Me, today
      </h2>
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        {/* Sticky lives on a wrapper: .unl-hero-card is position:relative for its gradient edge. */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="unl-hero-card flex min-h-[320px] flex-col justify-between gap-8 p-6 md:p-10 lg:min-h-[500px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tag accent>{isClient ? new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "Today"}</Tag>
              <TextButton onClick={() => setOffset(offset + 1)}>
                <Shuffle size={14} strokeWidth={1.75} aria-hidden /> Another affirmation
              </TextButton>
            </div>
            <blockquote className="unl-affirmation font-serif" aria-live="polite">
              &ldquo;{affirmation}&rdquo;
            </blockquote>
            <div className="unl-field">
              <label htmlFor="iam">Who I am becoming</label>
              <input
                id="iam"
                className="unl-input unl-input-quiet"
                value={s.iam}
                maxLength={500}
                onChange={(e) => update((st) => A.setIam(st, e.target.value))}
              />
            </div>
          </div>
        </div>

        <Panel>
          <Script>How am I, really?</Script>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Mood">
            {MOODS.map((m) => (
              <Chip key={m} on={day.mood === m} onClick={() => update((st) => A.setMood(st, key, m))}>
                {m}
              </Chip>
            ))}
          </div>

          <div className="mt-9 flex items-baseline justify-between gap-3">
            <Script>Three things for me today</Script>
            <span className="unl-count">{intentionsDone}/3</span>
          </div>
          <ul className="mt-2">
            {day.int.map((t, i) => (
              <li key={i} className={`unl-check ${day.id[i] ? "is-done" : ""}`}>
                <input
                  type="checkbox"
                  aria-label={`Done: ${t || `intention ${i + 1}`}`}
                  checked={day.id[i]}
                  onChange={(e) => update((st) => A.setIntentionDone(st, key, i, e.target.checked))}
                />
                <input
                  aria-label={`Intention ${i + 1}`}
                  value={t}
                  maxLength={200}
                  onChange={(e) => update((st) => A.setIntention(st, key, i, e.target.value))}
                  className="unl-input-bare min-w-0 flex-1"
                />
              </li>
            ))}
          </ul>

          <div className="mt-9 flex items-baseline justify-between gap-3">
            <Script>Body and soul</Script>
            {streak > 1 && (
              <span className="unl-streak">
                <Flame size={14} strokeWidth={1.75} aria-hidden /> {streak}-day streak
              </span>
            )}
          </div>
          <div className="mt-2">
            {HABITS.map((h, i) => (
              <CheckRow key={h} checked={day.h.includes(i)} onChange={(on) => update((st) => A.setHabit(st, key, i, on))}>
                {h}
              </CheckRow>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1">
              <ProgressBar value={(day.h.length / HABITS.length) * 100} label="Habits done today" />
            </div>
            <span className="unl-count">
              {day.h.length}/{HABITS.length}
            </span>
          </div>
        </Panel>
      </div>

      <div className="mb-6 mt-16 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>At a glance</Eyebrow>
          <p className="unl-title font-display" role="presentation">
            My 2027
          </p>
        </div>
        <a href="#vision" className="btn-ghost unl-btn">
          <span>Open my vision board</span>
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
        </a>
      </div>
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 210px), 1fr))" }}>
        {s.tiles.map((t) => (
          <VisionTile key={t.id} tile={t} onOpen={onOpenTile} compact />
        ))}
      </div>
    </>
  );
}
