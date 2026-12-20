"use client";

import { useEffect, useState } from "react";
import { CHECKS, DAILY_LINES } from "./content";

const STORAGE_KEY = "odt-couples:v1";

type Partner = "a" | "b";
type Saved = { names: Record<Partner, string>; days: Record<string, Record<Partner, string[]>> };

const EMPTY: Saved = { names: { a: "Me", b: "My love" }, days: {} };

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
    if (parsed && parsed.days && parsed.names) return parsed;
  } catch {
    /* storage blocked or corrupt: start fresh */
  }
  return EMPTY;
}

function persist(next: Saved) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* private mode: keep it in memory */
  }
}

/**
 * A working preview of the couples app, inside a phone frame. Each partner checks
 * their own five kindnesses; it is saved in this browser, and two suns rise
 * together as the day is done.
 */
export default function AppPreview() {
  const [saved, setSaved] = useState<Saved>(EMPTY);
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

  const today = (key && saved.days[key]) || { a: [], b: [] };
  const progressA = today.a.length / CHECKS.length;
  const progressB = today.b.length / CHECKS.length;
  const progress = (progressA + progressB) / 2;
  const daysTogether = Object.values(saved.days).filter((d) => d.a.length > 0 && d.b.length > 0).length;

  function toggle(who: Partner, id: string) {
    if (!key) return;
    setSaved((prev) => {
      const day = prev.days[key] ?? { a: [], b: [] };
      const mine = day[who].includes(id) ? day[who].filter((c) => c !== id) : [...day[who], id];
      const next = { ...prev, days: { ...prev.days, [key]: { ...day, [who]: mine } } };
      persist(next);
      return next;
    });
  }

  function rename(who: Partner, value: string) {
    setSaved((prev) => {
      const next = { ...prev, names: { ...prev.names, [who]: value.slice(0, 16) } };
      persist(next);
      return next;
    });
  }

  // Each sun sits below the horizon at 0% and clears it at 100%.
  const rise = (p: number) => -p * 46;

  return (
    <div className="odt-phone" aria-label="One Day at a Time couples app preview">
      <div className="odt-phone-notch" aria-hidden="true" />
      <div className="odt-phone-screen">
        <div className="odt-sky" aria-hidden="true" style={{ ["--odt-progress" as string]: progress }}>
          <svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMax slice">
            <defs>
              <radialGradient id="odt-sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--odt-sun-core)" />
                <stop offset="45%" stopColor="var(--odt-sun-mid)" />
                <stop offset="100%" stopColor="var(--odt-sun-edge)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="odt-sun" style={{ transform: `translateY(${rise(progressA)}px)`, opacity: 0.55 + progressA * 0.45 }}>
              <circle cx="42" cy="78" r="26" fill="url(#odt-sun)" />
              <circle cx="42" cy="78" r="9" className="odt-sun-disc" />
            </g>
            <g className="odt-sun" style={{ transform: `translateY(${rise(progressB)}px)`, opacity: 0.55 + progressB * 0.45 }}>
              <circle cx="58" cy="78" r="26" fill="url(#odt-sun)" />
              <circle cx="58" cy="78" r="9" className="odt-sun-disc" />
            </g>
            <rect x="0" y="62" width="100" height="18" className="odt-sky-ground" />
            <line x1="0" y1="62" x2="100" y2="62" className="odt-sky-horizon" strokeWidth="0.4" />
          </svg>
          <div className="odt-sky-text">
            <p className="odt-app-kicker">{dateLabel}</p>
            <p className="odt-app-day">{ready ? `Day ${Math.max(daysTogether, 1)} together` : "Day 1 together"}</p>
          </div>
        </div>

        <p className="odt-app-line">&ldquo;{DAILY_LINES[lineIndex]}&rdquo;</p>

        <div className="odt-pair-head">
          <span />
          {(["a", "b"] as Partner[]).map((who) => (
            <input
              key={who}
              className="odt-pair-name"
              value={saved.names[who]}
              onChange={(e) => rename(who, e.target.value)}
              aria-label={who === "a" ? "First partner's name" : "Second partner's name"}
              disabled={!ready}
            />
          ))}
        </div>

        <ul className="odt-checks">
          {CHECKS.map((c) => (
            <li key={c.id} className="odt-pair-row">
              <span>
                <span className="odt-check-label">{c.label}</span>
                <span className="odt-check-hint">{c.hint}</span>
              </span>
              {(["a", "b"] as Partner[]).map((who) => {
                const on = today[who].includes(c.id);
                return (
                  <button
                    key={who}
                    type="button"
                    className="odt-check-box odt-pair-toggle"
                    aria-pressed={on}
                    aria-label={`${c.label}: ${saved.names[who] || (who === "a" ? "first partner" : "second partner")}`}
                    onClick={() => toggle(who, c.id)}
                    disabled={!ready}
                  >
                    {on ? "✓" : ""}
                  </button>
                );
              })}
            </li>
          ))}
        </ul>

        <p className="odt-app-status" aria-live="polite">
          {progress === 1
            ? "That's the whole day, together. Tomorrow can wait."
            : `${today.a.length + today.b.length} of ${CHECKS.length * 2} kindnesses today`}
        </p>
      </div>
    </div>
  );
}
