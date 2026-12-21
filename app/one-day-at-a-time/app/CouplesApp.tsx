"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CHAPTERS, CHECKS, DAILY_LINES, MOODS, QUESTIONS } from "../content";
import {
  ANSWER_MAX,
  EMPTY,
  NAME_MAX,
  NOTE_MAX,
  PARTNERS,
  addNote,
  answer,
  answeredTogether,
  calendar,
  currentHour,
  dateKey,
  dayOfYear,
  daysBetween,
  daysTogether,
  deleteNote,
  kindnessCount,
  load,
  openNote,
  other,
  parseKey,
  questionIndex,
  save,
  setMood,
  setNames,
  skipQuestion,
  start,
  toggleCheck,
  type Partner,
  type Saved,
} from "./store";

type Tab = "today" | "ask" | "notes" | "hours" | "us";

const TABS: { id: Tab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "ask", label: "Ask" },
  { id: "notes", label: "Notes" },
  { id: "hours", label: "Hours" },
  { id: "us", label: "Us" },
];

const moodOf = (id?: string) => MOODS.find((m) => m.id === id);

function buzz() {
  try {
    navigator.vibrate?.(12);
  } catch {
    /* not supported */
  }
}

/**
 * One Day at a Time, the couples app. Made for one phone the two of you share:
 * whoever is holding it picks their name at the top, then checks in, answers
 * the day's question or leaves a sealed note for the other. Saved in this
 * browser only.
 */
export default function CouplesApp() {
  const [s, setS] = useState<Saved>(EMPTY);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [tab, setTab] = useState<Tab>("today");
  const [me, setMe] = useState<Partner>("a");

  useEffect(() => {
    // Storage and the clock only exist in the browser.
    /* eslint-disable react-hooks/set-state-in-effect */
    setS(load(window.localStorage));
    setNow(new Date());
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    const tick = window.setInterval(() => setNow(new Date()), 60_000);
    const wake = () => document.visibilityState === "visible" && setNow(new Date());
    document.addEventListener("visibilitychange", wake);
    return () => {
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  function update(fn: (prev: Saved) => Saved) {
    setS((prev) => {
      const next = fn(prev);
      if (next !== prev) save(window.localStorage, next);
      return next;
    });
  }

  function go(next: Tab) {
    setTab(next);
    window.scrollTo({ top: 0 });
  }

  if (!ready || !now) {
    return (
      <div className="oda">
        <div className="oda-splash" aria-label="Loading One Day at a Time">
          <Suns />
        </div>
      </div>
    );
  }

  if (!s.onboarded) {
    return (
      <div className="oda">
        <Welcome initial={s} onStart={(a, b, since) => update((p) => start(p, a, b, since))} />
      </div>
    );
  }

  const key = dateKey(now);
  const name = (p: Partner) => s.names[p] || (p === "a" ? "Partner one" : "Partner two");

  return (
    <div className="oda">
      <header className="oda-top">
        <Link href="/one-day-at-a-time" className="oda-brand" aria-label="One Day at a Time: back to the book">
          One Day
        </Link>
        <div className="oda-holder" role="group" aria-label="Who's holding the phone?">
          <span className="oda-holder-label">Holding the phone</span>
          <div className="oda-seg">
            {PARTNERS.map((p) => (
              <button key={p} type="button" aria-pressed={me === p} onClick={() => setMe(p)}>
                {name(p)}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="oda-main" id="oda-main">
        {tab === "today" && <Today s={s} k={key} now={now} me={me} name={name} update={update} />}
        {tab === "ask" && <Ask s={s} k={key} me={me} setMe={setMe} name={name} update={update} />}
        {tab === "notes" && <Notes s={s} me={me} setMe={setMe} name={name} update={update} />}
        {tab === "hours" && <Hours now={now} />}
        {tab === "us" && <Us s={s} k={key} name={name} update={update} />}
      </main>

      <nav className="oda-tabs" aria-label="App sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>
            <TabIcon id={t.id} />
            <span>{t.label}</span>
            {t.id === "notes" && s.notes.some((n) => n.from !== me && !n.opened) && <i className="oda-dot" aria-label="unopened note" />}
          </button>
        ))}
      </nav>
    </div>
  );
}

type Shared = {
  s: Saved;
  name: (p: Partner) => string;
  update: (fn: (prev: Saved) => Saved) => void;
};

// ── Welcome ─────────────────────────────────────────────────────────────────

function Welcome({ initial, onStart }: { initial: Saved; onStart: (a: string, b: string, since: string) => void }) {
  const fromPreview = (v: string, fallback: string) => (v === fallback ? "" : v);
  const [a, setA] = useState(fromPreview(initial.names.a, EMPTY.names.a));
  const [b, setB] = useState(fromPreview(initial.names.b, EMPTY.names.b));
  const okay = a.trim().length > 0 && b.trim().length > 0;

  return (
    <form
      className="oda-welcome"
      onSubmit={(e) => {
        e.preventDefault();
        if (okay) onStart(a, b, initial.since);
      }}
    >
      <Suns />
      <p className="oda-kicker">A love and health app for two</p>
      <h1 className="oda-welcome-title">
        One Day <span>at a Time</span>
      </h1>
      <p className="oda-welcome-line">You don&rsquo;t have to fix the whole relationship. You have to love each other today.</p>

      <label className="oda-field">
        <span>Your name</span>
        <input value={a} maxLength={NAME_MAX} onChange={(e) => setA(e.target.value)} autoComplete="given-name" placeholder="e.g. Jordan" />
      </label>
      <label className="oda-field">
        <span>Your person&rsquo;s name</span>
        <input value={b} maxLength={NAME_MAX} onChange={(e) => setB(e.target.value)} autoComplete="off" placeholder="e.g. Sam" />
      </label>

      <button type="submit" className="oda-btn" disabled={!okay}>
        Start today, together
      </button>
      <p className="oda-fine">One phone, two of you. Everything stays on this device.</p>
    </form>
  );
}

// ── Today ───────────────────────────────────────────────────────────────────

function Today({ s, k, now, me, name, update }: Shared & { k: string; now: Date; me: Partner }) {
  const day = s.days[k] ?? { a: [], b: [] };
  const mood = s.moods[k] ?? {};
  const pa = day.a.length / CHECKS.length;
  const pb = day.b.length / CHECKS.length;
  const together = daysTogether(s);
  const them = other(me);
  const whole = pa === 1 && pb === 1;
  const line = DAILY_LINES[dayOfYear(now) % DAILY_LINES.length];

  return (
    <>
      <section className="oda-sky" style={{ ["--p" as string]: (pa + pb) / 2 }} aria-label="Today">
        <Sky pa={pa} pb={pb} />
        <div className="oda-sky-text">
          <p className="oda-kicker">{now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="oda-day">Day {Math.max(together, 1)} together</h1>
        </div>
      </section>

      {whole && (
        <div className="oda-whole" role="status">
          <strong>That&rsquo;s the whole day, together.</strong>
          <span>Tomorrow can wait.</span>
        </div>
      )}

      <p className="oda-line">&ldquo;{line}&rdquo;</p>

      <section className="oda-card" aria-labelledby="oda-mood-h">
        <h2 id="oda-mood-h" className="oda-h">
          How&rsquo;s your weather, {name(me)}?
        </h2>
        <div className="oda-moods">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mood[me] === m.id}
              onClick={() => {
                buzz();
                update((p) => setMood(p, k, me, m.id));
              }}
            >
              <span aria-hidden="true">{m.glyph}</span>
              {m.label}
            </button>
          ))}
        </div>
        {moodOf(mood[me]) && <p className="oda-mood-line">&ldquo;{moodOf(mood[me])!.line}&rdquo;</p>}
      </section>

      <section className="oda-card" aria-labelledby="oda-kind-h">
        <h2 id="oda-kind-h" className="oda-h">
          {name(me)}&rsquo;s five kindnesses
        </h2>
        <ul className="oda-checks">
          {CHECKS.map((c) => {
            const on = day[me].includes(c.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  className="oda-check"
                  aria-pressed={on}
                  onClick={() => {
                    buzz();
                    update((p) => toggleCheck(p, k, me, c.id));
                  }}
                >
                  <span className="oda-box" aria-hidden="true">{on ? "✓" : ""}</span>
                  <span>
                    <span className="oda-check-label">{c.label}</span>
                    <span className="oda-check-hint">{c.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="oda-card oda-them" aria-labelledby="oda-them-h">
        <h2 id="oda-them-h" className="oda-h">
          {name(them)}&rsquo;s day
        </h2>
        <div className="oda-bar" role="progressbar" aria-valuemin={0} aria-valuemax={CHECKS.length} aria-valuenow={day[them].length} aria-label={`${name(them)}'s kindnesses`}>
          <span style={{ width: `${(day[them].length / CHECKS.length) * 100}%` }} />
        </div>
        <p className="oda-them-text">
          {day[them].length} of {CHECKS.length} kindnesses
          {moodOf(mood[them]) ? (
            <>
              {" · "}
              <span aria-hidden="true">{moodOf(mood[them])!.glyph}</span> {moodOf(mood[them])!.label}: {moodOf(mood[them])!.line}
            </>
          ) : (
            <> · No weather yet</>
          )}
        </p>
      </section>
    </>
  );
}

// ── Ask ─────────────────────────────────────────────────────────────────────

function Ask({ s, k, me, setMe, name, update }: Shared & { k: string; me: Partner; setMe: (p: Partner) => void }) {
  const qi = questionIndex(s, k, QUESTIONS.length);
  const cur = s.answers[k];
  const both = !!(cur?.a && cur?.b);
  const [draft, setDraft] = useState("");
  const past = answeredTogether(s).filter((d) => d !== k).slice(0, 10);

  return (
    <>
      <section className="oda-hero" aria-labelledby="oda-q">
        <p className="oda-kicker">Today&rsquo;s question for two</p>
        <h1 id="oda-q" className="oda-question">{QUESTIONS[qi]}</h1>
        <p className="oda-sub">Answers stay hidden until you&rsquo;ve both answered.</p>
        {!cur?.a && !cur?.b && (
          <button type="button" className="oda-link" onClick={() => update((p) => skipQuestion(p, k, QUESTIONS.length))}>
            Not this one, show another
          </button>
        )}
      </section>

      {PARTNERS.map((p) => {
        const said = cur?.[p];
        return (
          <section key={p} className="oda-card" aria-label={`${name(p)}'s answer`}>
            <h2 className="oda-h">{name(p)}</h2>
            {said && both && <p className="oda-answer">{said}</p>}
            {said && !both && (
              <p className="oda-sealed">
                <span aria-hidden="true">✓</span> Answered. Hidden until {name(other(p))} answers.
              </p>
            )}
            {!said && p === me && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  update((prev) => answer(prev, k, me, draft, QUESTIONS.length));
                  setDraft("");
                }}
              >
                <textarea
                  className="oda-input"
                  rows={4}
                  maxLength={ANSWER_MAX}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Be specific. Be kind."
                  aria-label={`Write ${name(me)}'s answer`}
                />
                <button type="submit" className="oda-btn" disabled={!draft.trim()}>
                  Lock in my answer
                </button>
              </form>
            )}
            {!said && p !== me && (
              <button type="button" className="oda-btn oda-btn-ghost" onClick={() => setMe(p)}>
                Pass the phone to {name(p)}
              </button>
            )}
          </section>
        );
      })}

      {past.length > 0 && (
        <section className="oda-card" aria-labelledby="oda-past-h">
          <h2 id="oda-past-h" className="oda-h">Your answers so far</h2>
          <ul className="oda-past">
            {past.map((d) => (
              <li key={d}>
                <p className="oda-past-date">{parseKey(d).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</p>
                <p className="oda-past-q">{QUESTIONS[s.answers[d].q % QUESTIONS.length]}</p>
                {PARTNERS.map((p) => (
                  <p key={p} className="oda-past-a">
                    <strong>{name(p)}:</strong> {s.answers[d][p]}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

// ── Notes ───────────────────────────────────────────────────────────────────

function Notes({ s, me, setMe, name, update }: Shared & { me: Partner; setMe: (p: Partner) => void }) {
  const [draft, setDraft] = useState("");
  const them = other(me);
  const forMe = s.notes.filter((n) => n.from === them);
  const fromMe = s.notes.filter((n) => n.from === me);
  const when = (at: number) => new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  return (
    <>
      <section className="oda-hero" aria-labelledby="oda-notes-h">
        <p className="oda-kicker">The note jar</p>
        <h1 id="oda-notes-h" className="oda-question">Leave a sealed note for {name(them)}.</h1>
        <p className="oda-sub">It stays sealed until they open it.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
            update((p) => addNote(p, me, draft, Date.now(), id));
            setDraft("");
            buzz();
          }}
        >
          <textarea
            className="oda-input"
            rows={3}
            maxLength={NOTE_MAX}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Something you love about ${name(them)}…`}
            aria-label={`A note for ${name(them)}`}
          />
          <div className="oda-row">
            <span className="oda-count">{NOTE_MAX - draft.length}</span>
            <button type="submit" className="oda-btn" disabled={!draft.trim()}>
              Seal it
            </button>
          </div>
        </form>
      </section>

      <section className="oda-card" aria-labelledby="oda-forme-h">
        <h2 id="oda-forme-h" className="oda-h">For {name(me)}</h2>
        {forMe.length === 0 ? (
          <p className="oda-empty">
            Nothing yet.{" "}
            <button type="button" className="oda-link" onClick={() => setMe(them)}>
              Pass the phone to {name(them)}
            </button>
          </p>
        ) : (
          <ul className="oda-notes">
            {forMe.map((n) =>
              n.opened ? (
                <li key={n.id} className="oda-note">
                  <p>{n.text}</p>
                  <span>From {name(n.from)}, {when(n.at)}</span>
                </li>
              ) : (
                <li key={n.id}>
                  <button
                    type="button"
                    className="oda-envelope"
                    onClick={() => {
                      buzz();
                      update((p) => openNote(p, n.id));
                    }}
                  >
                    <span aria-hidden="true">✉</span>
                    Open the note from {name(n.from)}
                    <em>{when(n.at)}</em>
                  </button>
                </li>
              ),
            )}
          </ul>
        )}
      </section>

      {fromMe.length > 0 && (
        <section className="oda-card" aria-labelledby="oda-sent-h">
          <h2 id="oda-sent-h" className="oda-h">You sent</h2>
          <ul className="oda-notes">
            {fromMe.map((n) => (
              <li key={n.id} className="oda-note oda-note-mine">
                <p>{n.text}</p>
                <span>
                  {n.opened ? "Opened" : "Still sealed"} · {when(n.at)}
                  <button type="button" className="oda-link" onClick={() => update((p) => deleteNote(p, n.id))} aria-label={`Delete the note "${n.text.slice(0, 30)}"`}>
                    Delete
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

// ── Hours ───────────────────────────────────────────────────────────────────

function Hours({ now }: { now: Date }) {
  const times = useMemo(() => CHAPTERS.map((c) => c.time), []);
  const live = currentHour(times, now.getHours() * 60 + now.getMinutes());
  const [open, setOpen] = useState(live);

  return (
    <>
      <section className="oda-hero" aria-labelledby="oda-hours-h">
        <p className="oda-kicker">From the book</p>
        <h1 id="oda-hours-h" className="oda-question">The day, by the hour.</h1>
        <p className="oda-sub">Twelve chapters, one day together. The one for right now is lit.</p>
      </section>
      <ol className="oda-hours">
        {CHAPTERS.map((c, i) => (
          <li key={c.time} className={i === live ? "is-now" : undefined}>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <span className="oda-hour-time">{c.time}</span>
              <span className="oda-hour-title">{c.title}</span>
              {i === live && <span className="oda-now">Now</span>}
            </button>
            {open === i && (
              <div className="oda-hour-body">
                <p>{c.text}</p>
                <p className="oda-try">
                  <strong>Try this together:</strong> {c.practice}
                </p>
              </div>
            )}
          </li>
        ))}
      </ol>
      <Link href="/one-day-at-a-time#odt-offers" className="oda-btn oda-btn-ghost oda-btn-block">
        Read the whole book
      </Link>
    </>
  );
}

// ── Us ──────────────────────────────────────────────────────────────────────

function Us({ s, k, name, update }: Shared & { k: string }) {
  const cells = calendar(s, k, 35);
  const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
  const stats: [number, string][] = [
    [daysTogether(s), plural(daysTogether(s), "day together", "days together")],
    [kindnessCount(s), plural(kindnessCount(s), "kindness", "kindnesses")],
    [answeredTogether(s).length, plural(answeredTogether(s).length, "question answered", "questions answered")],
    [s.notes.length, plural(s.notes.length, "note written", "notes written")],
  ];
  const since = s.since ? daysBetween(s.since, k) : null;

  return (
    <>
      <section className="oda-hero" aria-labelledby="oda-us-h">
        <p className="oda-kicker">Just the two of you</p>
        <h1 id="oda-us-h" className="oda-question">
          {name("a")} <span className="oda-amp">&amp;</span> {name("b")}
        </h1>
        {since !== null && since >= 0 && (
          <p className="oda-sub">
            {since.toLocaleString()} {since === 1 ? "day" : "days"} since {parseKey(s.since).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}.
          </p>
        )}
      </section>

      <ul className="oda-stats">
        {stats.map(([n, label]) => (
          <li key={label}>
            <strong>{n.toLocaleString()}</strong>
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <section className="oda-card" aria-labelledby="oda-cal-h">
        <h2 id="oda-cal-h" className="oda-h">The last five weeks</h2>
        <ol className="oda-cal">
          {cells.map((c) => (
            <li
              key={c.key}
              className={`lv${c.level}${c.key === k ? " is-today" : ""}`}
              title={`${parseKey(c.key).toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${["nobody yet", "one of you", "both of you"][c.level]}`}
              aria-label={`${parseKey(c.key).toLocaleDateString(undefined, { month: "long", day: "numeric" })}: ${["nobody checked in", "one of you checked in", "you both checked in"][c.level]}`}
            />
          ))}
        </ol>
        <p className="oda-legend">
          <span>
            <i className="lv1" /> one of you
          </span>
          <span>
            <i className="lv2" /> both of you
          </span>
        </p>
        <p className="oda-fine">Missing a day never resets anything.</p>
      </section>

      <section className="oda-card" aria-labelledby="oda-names-h">
        <h2 id="oda-names-h" className="oda-h">Your names</h2>
        {PARTNERS.map((p) => (
          <label key={p} className="oda-field">
            <span>{p === "a" ? "First" : "Second"}</span>
            <input value={s.names[p]} maxLength={NAME_MAX} onChange={(e) => update((prev) => setNames(prev, { [p]: e.target.value }))} />
          </label>
        ))}
        <label className="oda-field">
          <span>Together since</span>
          <input type="date" value={s.since} max={k} onChange={(e) => update((prev) => ({ ...prev, since: e.target.value }))} />
        </label>
      </section>

      <section className="oda-card" aria-labelledby="oda-keep-h">
        <h2 id="oda-keep-h" className="oda-h">Keep it close</h2>
        <p className="oda-fine">
          Add this app to your Home Screen: in Safari tap Share, then &ldquo;Add to Home Screen&rdquo;; in Chrome open the menu and tap
          &ldquo;Install app&rdquo;. Everything stays on this phone, with no account and no cloud.
        </p>
        <button
          type="button"
          className="oda-link oda-danger"
          onClick={() => {
            if (window.confirm("Erase everything in this app on this phone? Check-ins, answers and notes will be gone.")) update(() => EMPTY);
          }}
        >
          Start over and erase everything
        </button>
      </section>

      <p className="oda-care">
        Everyday care between partners, not medical treatment or therapy. If you don&rsquo;t feel safe at home, call the National Domestic
        Violence Hotline at <a href="tel:18007997233">1-800-799-7233</a> or text START to 88788. In crisis, call or text{" "}
        <a href="tel:988">988</a>.
      </p>
    </>
  );
}

// ── Pictures ────────────────────────────────────────────────────────────────

function Sky({ pa, pb }: { pa: number; pb: number }) {
  const rise = (p: number) => `translateY(${-p * 46}px)`;
  return (
    <svg className="oda-sky-art" viewBox="0 0 100 80" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="oda-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff4f8" />
          <stop offset="45%" stopColor="#ffb5d0" />
          <stop offset="100%" stopColor="#d94f7c" stopOpacity="0" />
        </radialGradient>
      </defs>
      {[
        [42, pa],
        [58, pb],
      ].map(([cx, p]) => (
        <g key={cx} className="oda-sun" style={{ transform: rise(p), opacity: 0.55 + p * 0.45 }}>
          <circle cx={cx} cy="90" r="26" fill="url(#oda-glow)" />
          <circle cx={cx} cy="90" r="9" fill="#ffb5d0" />
        </g>
      ))}
      <rect x="0" y="76" width="100" height="4" fill="#050505" />
      <line x1="0" y1="76" x2="100" y2="76" stroke="#ffb5d0" strokeOpacity="0.6" strokeWidth="0.4" />
    </svg>
  );
}

function Suns() {
  return (
    <div className="oda-suns" aria-hidden="true">
      <i />
      <i />
    </div>
  );
}

function TabIcon({ id }: { id: Tab }) {
  const paths: Record<Tab, ReactNode> = {
    today: (
      <>
        <circle cx="12" cy="14" r="4" />
        <path d="M3 18h18M12 5v2M5.6 8.6l1.4 1.4M18.4 8.6 17 10" />
      </>
    ),
    ask: <path d="M5 5h14v10H10l-4 4v-4H5z M10 9.2a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9 M12 13.4v.1" />,
    notes: <path d="M4 7h16v11H4z M4 7l8 6 8-6" />,
    hours: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    us: <path d="M12 19s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 7 2.5C19 14.6 12 19 12 19z" />,
  };
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[id]}
    </svg>
  );
}
