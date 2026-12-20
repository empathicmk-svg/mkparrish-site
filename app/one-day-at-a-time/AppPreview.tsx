"use client";

import { useEffect, useState } from "react";
import { CHECKS, DAILY_LINES } from "./content";

const STORAGE_KEY = "odt:v1";

type Saved = { days: Record<string, string[]> };

function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function dayOfYear(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86_400_000);
}

function load(): Saved {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Saved) : null;
    if (parsed && typeof parsed.days === "object" && parsed.days) return parsed;
  } catch {
    /* storage blocked or corrupt: start fresh */
  }
  return { days: {} };
}

/**
 * A working preview of the companion app, inside a phone frame. The check-in is
 * real: it is saved in this browser, and the sun rises as the day is done.
 */
export default function AppPreview() {
  const [saved, setSaved] = useState<Saved>({ days: {} });
  const [ready, setReady] = useState(false);
  const [key, setKey] = useState("");
  const [lineIndex, setLineIndex] = useState(0);
  const [dateLabel, setDateLabel] = useState("Today");

  useEffect(() => {
    const now = new Date();
    // Reading storage and the clock has to wait for the browser.
    /* eslint-disable react-hooks/set-state-in-effect */
    setSaved(load());
    setKey(todayKey(now));
    setLineIndex(dayOfYear(now) % DAILY_LINES.length);
    setDateLabel(now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const done = (key && saved.days[key]) || [];
  const progress = done.length / CHECKS.length;
  const daysShown = Object.values(saved.days).filter((d) => d.length > 0).length;

  function toggle(id: string) {
    if (!key) return;
    setSaved((prev) => {
      const current = prev.days[key] ?? [];
      const nextDay = current.includes(id) ? current.filter((c) => c !== id) : [...current, id];
      const next = { days: { ...prev.days, [key]: nextDay } };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* private mode: keep it in memory */
      }
      return next;
    });
  }

  // The sun sits below the horizon at 0% and clears it at 100%.
  const sunY = 78 - progress * 46;

  return (
    <div className="odt-phone" aria-label="One Day at a Time app preview">
      <div className="odt-phone-notch" aria-hidden="true" />
      <div className="odt-phone-screen">
        <div className="odt-sky" aria-hidden="true" style={{ ["--odt-progress" as string]: progress }}>
          <svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMax slice">
            <defs>
              <radialGradient id="odt-sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF4F8" />
                <stop offset="45%" stopColor="#FFB5D0" />
                <stop offset="100%" stopColor="#D94F7C" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="odt-sun" style={{ transform: `translateY(${sunY - 78}px)`, opacity: 0.55 + progress * 0.45 }}>
              <circle cx="50" cy="78" r="30" fill="url(#odt-sun)" />
              <circle cx="50" cy="78" r="11" fill="#FFB5D0" />
            </g>
            <rect x="0" y="62" width="100" height="18" fill="#080808" />
            <line x1="0" y1="62" x2="100" y2="62" stroke="#FFB5D0" strokeOpacity="0.6" strokeWidth="0.4" />
          </svg>
          <div className="odt-sky-text">
            <p className="odt-app-kicker">{dateLabel}</p>
            <p className="odt-app-day">
              {ready ? `Day ${Math.max(daysShown, 1)}` : "Day 1"}
            </p>
          </div>
        </div>

        <p className="odt-app-line">&ldquo;{DAILY_LINES[lineIndex]}&rdquo;</p>

        <ul className="odt-checks">
          {CHECKS.map((c) => {
            const on = done.includes(c.id);
            return (
              <li key={c.id}>
                <button type="button" aria-pressed={on} onClick={() => toggle(c.id)} className="odt-check" disabled={!ready}>
                  <span className="odt-check-box" aria-hidden="true">
                    {on ? "✓" : ""}
                  </span>
                  <span>
                    <span className="odt-check-label">{c.label}</span>
                    <span className="odt-check-hint">{c.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="odt-app-status" aria-live="polite">
          {progress === 1
            ? "That's the whole day. Tomorrow can wait."
            : `${done.length} of ${CHECKS.length} kindnesses today`}
        </p>
      </div>
    </div>
  );
}
