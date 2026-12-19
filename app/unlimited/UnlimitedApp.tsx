"use client";

import { useRef, useState, type ReactNode } from "react";
import TileArt from "./TileArt";
import "./unlimited.css";
import {
  AFFIRMATIONS,
  APPS,
  DATES,
  DEFAULT_INTENTIONS,
  HABITS,
  LOOKS,
  MOODS,
  PROMPTS,
  SEASONS,
  SHOP_NAME,
  STORES,
  TABS,
  TILE_KINDS,
  TRENDS,
  WEEKS,
  seedState,
  shopUrl,
  type AppState,
  type Day,
  type LinkRow,
  type TabKey,
  type Tile,
} from "./data";
import {
  dayKey,
  readDraft,
  replaceAppState,
  setAppState,
  uid,
  useAppState,
  useHash,
  useIsClient,
  writeDraft,
} from "./store";

// ─────────────────────────────────────────────────────────────────────────────
// Shared bits, in the site's language
// ─────────────────────────────────────────────────────────────────────────────

const inputCls =
  "w-full border border-graphite bg-void px-4 py-3 font-body text-base text-pearl placeholder:text-iron focus:border-petal focus:outline-none";
const chipCls = (on: boolean) =>
  `min-h-11 border px-4 font-body text-[0.72rem] font-semibold uppercase tracking-[0.18em] transition-colors ${
    on ? "border-petal bg-petal text-void" : "border-graphite text-smoke hover:border-petal hover:text-petal"
  }`;
const btnPrimary = "btn-primary min-h-11 justify-center px-6 py-3 text-[0.72rem]";
const btnGhost = "btn-ghost min-h-11 justify-center px-5 py-3 text-[0.72rem]";

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow mb-3">{children}</p>;
}
function Title({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-display uppercase tracking-[0.02em] text-white" style={{ fontSize: "clamp(2.6rem, 6vw, 5rem)", lineHeight: 0.92 }}>
      {children}
    </h2>
  );
}
function Script({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={`font-serif text-2xl italic text-pearl ${className}`} style={{ fontWeight: 700, lineHeight: 1.15 }}>
      {children}
    </h3>
  );
}
function Lede({ children }: { children: ReactNode }) {
  return <div className="mb-8 mt-4 font-body text-base font-light text-smoke md:text-lg">{children}</div>;
}
function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`relative border border-graphite bg-carbon p-5 md:p-7 ${className}`}>{children}</div>;
}
function Bar({ pct, gold = false }: { pct: number; gold?: boolean }) {
  return (
    <div className="h-1.5 w-full bg-graphite">
      <div className={`h-full transition-[width] duration-500 ${gold ? "bg-carmine" : "bg-petal"}`} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </div>
  );
}
function Check({ checked, onChange, children, done }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; done?: boolean }) {
  return (
    <label className={`unl-row flex cursor-pointer items-start gap-3 border-b border-graphite py-3 last:border-0 ${done ?? checked ? "text-ash line-through" : "text-pearl"}`}>
      <input type="checkbox" className="mt-1" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="min-w-0 flex-1 font-body text-[0.95rem]">{children}</span>
    </label>
  );
}
function Links({ rows }: { rows: LinkRow[] }) {
  return (
    <div>
      {rows.map(([n, u, w]) => (
        <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="group flex items-baseline justify-between gap-4 border-b border-graphite py-3 last:border-0">
          <span className="font-body font-semibold text-pearl group-hover:text-petal">{n}</span>
          <span className="text-right font-body text-[0.82rem] text-ash">{w}</span>
        </a>
      ))}
    </div>
  );
}
function AddRow({ placeholder, label, onAdd, button = "Add" }: { placeholder: string; label: string; onAdd: (v: string) => void; button?: string }) {
  const [v, setV] = useState("");
  const add = () => {
    if (v.trim()) {
      onAdd(v.trim());
      setV("");
    }
  };
  return (
    <div className="mt-4 flex gap-2">
      <input className={inputCls} value={v} placeholder={placeholder} aria-label={label} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
      <button type="button" className={btnPrimary} onClick={add}>
        <span>{button}</span>
      </button>
    </div>
  );
}

const toggle = (a: number[], i: number, on: boolean) => (on ? [...new Set([...a, i])] : a.filter((x) => x !== i));
const update = (fn: (s: AppState) => Partial<AppState>) => setAppState((s) => ({ ...s, ...fn(s) }));

// ─────────────────────────────────────────────────────────────────────────────
// Me
// ─────────────────────────────────────────────────────────────────────────────

function useToday(s: AppState): [Day, (d: Partial<Day>) => void] {
  const k = dayKey();
  const d = s.days[k] ?? { mood: "", int: DEFAULT_INTENTIONS, id: [false, false, false], h: [] };
  return [d, (p) => update((st) => ({ days: { ...st.days, [k]: { ...d, ...p } } }))];
}

function VisionTile({ t, onOpen, small }: { t: Tile; onOpen: (id: string) => void; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(t.id)}
      aria-label={`Edit ${t.title}`}
      className={`group relative flex flex-col justify-end overflow-hidden border border-graphite p-4 text-left transition-colors hover:border-petal ${small ? "min-h-[170px]" : "min-h-[260px]"}`}
    >
      {t.img ? (
        // eslint-disable-next-line @next/next/no-img-element -- user photo stored as a data: URL
        <img src={t.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <TileArt k={t.k} />
      )}
      <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(8,8,8,0.88))]" />
      <span className="relative block">
        <span className={`block font-display uppercase tracking-[0.03em] text-white ${small ? "text-2xl" : "text-3xl"}`} style={{ lineHeight: 0.95 }}>
          {t.title}
        </span>
        {!small && <span className="mt-1 block font-body text-[0.85rem] text-blush/90">{t.step}</span>}
        <span className="mt-3 block">
          <Bar pct={t.pct} />
        </span>
      </span>
    </button>
  );
}

function MeView({ s, onOpen }: { s: AppState; onOpen: (id: string) => void }) {
  const [d, setDay] = useToday(s);
  const isClient = useIsClient();
  const [offset, setOffset] = useState(0);
  // Rotate daily by the viewer's own date; the server render always shows the first.
  const aff = ((isClient ? new Date().getDate() : 0) + offset) % AFFIRMATIONS.length;
  const setAff = () => setOffset(offset + 1);
  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="pink-surface relative flex min-h-[300px] flex-col justify-between gap-6 p-6 md:p-10 lg:sticky lg:top-20 lg:self-start lg:min-h-[480px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="tag tag-pink">{isClient ? new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "Today"}</span>
            <button type="button" className="btn-text min-h-11" onClick={setAff}>
              Another one &rarr;
            </button>
          </div>
          <blockquote className="font-serif italic text-white pink-glow" style={{ fontWeight: 700, fontSize: "clamp(1.9rem, 3.6vw, 3rem)", lineHeight: 1.1 }}>
            {AFFIRMATIONS[aff]}
          </blockquote>
          <div>
            <label htmlFor="iam" className="eyebrow mb-2 block">
              Who I am becoming
            </label>
            <input id="iam" className={inputCls} value={s.iam} onChange={(e) => update(() => ({ iam: e.target.value }))} />
          </div>
        </div>
        <Panel>
          <Script>How am I, really?</Script>
          <div className="mt-4 flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button key={m} type="button" aria-pressed={d.mood === m} className={chipCls(d.mood === m)} onClick={() => setDay({ mood: m })}>
                {m}
              </button>
            ))}
          </div>
          <Script className="mt-8">Three things I&rsquo;ll do for me today</Script>
          <div className="mt-2">
            {d.int.map((t, i) => (
              <label key={i} className="unl-row flex items-center gap-3 border-b border-graphite py-2 last:border-0">
                <input
                  type="checkbox"
                  aria-label="Done"
                 
                  checked={d.id[i]}
                  onChange={(e) => setDay({ id: d.id.map((x, j) => (j === i ? e.target.checked : x)) })}
                />
                <input
                  aria-label={`Intention ${i + 1}`}
                  value={t}
                  onChange={(e) => setDay({ int: d.int.map((x, j) => (j === i ? e.target.value : x)) })}
                  className={`unl-bare min-w-0 flex-1 font-body text-base focus:outline-none ${d.id[i] ? "text-ash line-through" : "text-pearl"}`}
                />
              </label>
            ))}
          </div>
          <Script className="mt-8">Body and soul</Script>
          <div className="mt-2">
            {HABITS.map((h, i) => (
              <Check key={h} checked={d.h.includes(i)} onChange={(on) => setDay({ h: toggle(d.h, i, on) })}>
                {h}
              </Check>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <Bar pct={(d.h.length / HABITS.length) * 100} />
            <span className="flex-none font-mono text-xs text-ash">
              {d.h.length}/{HABITS.length}
            </span>
          </div>
        </Panel>
      </div>
      <div className="mb-5 mt-14 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>At a glance</Eyebrow>
          <Title>My 2027</Title>
        </div>
        <a href="#vision" className={btnGhost}>
          Open my vision board &rarr;
        </a>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,210px),1fr))] gap-3">
        {s.tiles.map((t) => (
          <VisionTile key={t.id} t={t} onOpen={onOpen} small />
        ))}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Vision board (with edit dialog)
// ─────────────────────────────────────────────────────────────────────────────

function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 700 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function TileDialog({ tile, onClose }: { tile: Tile; onClose: () => void }) {
  const [f, setF] = useState(tile);
  const ref = useRef<HTMLDialogElement>(null);
  const setRef = (el: HTMLDialogElement | null) => {
    ref.current = el;
    if (el && !el.open) el.showModal();
  };
  const save = (patch?: Partial<Tile>) => {
    update((s) => ({ tiles: s.tiles.map((t) => (t.id === tile.id ? { ...f, ...patch, title: f.title || "My dream" } : t)) }));
    onClose();
  };
  return (
    <dialog
      ref={setRef}
      onClose={onClose}
      className="m-auto w-[min(560px,94vw)] border border-petal/30 bg-carbon p-0 text-pearl backdrop:bg-black/75"
    >
      <form
        method="dialog"
        className="p-6"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <Eyebrow>Make it mine</Eyebrow>
        <Script>Edit this dream</Script>
        {(
          [
            ["tTitle", "Dream", "title"],
            ["tStep", "My very next step", "step"],
          ] as const
        ).map(([id, label, key]) => (
          <div key={id} className="mt-4">
            <label htmlFor={id} className="mb-1 block font-body text-sm text-ash">
              {label}
            </label>
            <input id={id} className={inputCls} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
          </div>
        ))}
        <label htmlFor="tWhy" className="mb-1 mt-4 block font-body text-sm text-ash">
          Why it matters to me
        </label>
        <textarea id="tWhy" className={`${inputCls} min-h-20`} value={f.why} onChange={(e) => setF({ ...f, why: e.target.value })} />
        <label htmlFor="tPct" className="mb-1 mt-4 block font-body text-sm text-ash">
          How close am I? <b className="text-petal">{f.pct}%</b>
        </label>
        <input id="tPct" type="range" min={0} max={100} step={5} value={f.pct} className="w-full" onChange={(e) => setF({ ...f, pct: +e.target.value })} />
        <label htmlFor="tImg" className="mb-1 mt-4 block font-body text-sm text-ash">
          My photo for this dream
        </label>
        <input
          id="tImg"
          type="file"
          accept="image/*"
          className="w-full font-body text-sm text-smoke file:mr-3 file:cursor-pointer file:border file:border-graphite file:bg-void file:px-4 file:py-2 file:text-pearl"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) setF({ ...f, img: await resizeImage(file) });
          }}
        />
        {f.img && (
          <button type="button" className="btn-text mt-2" onClick={() => setF({ ...f, img: undefined })}>
            Use the drawing instead
          </button>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="btn-text min-h-11 text-ash"
            onClick={() => {
              update((s) => ({ tiles: s.tiles.filter((t) => t.id !== tile.id) }));
              onClose();
            }}
          >
            Remove
          </button>
          <div className="flex gap-2">
            <button type="button" className={btnGhost} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary}>
              <span>Save</span>
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}

function VisionView({ s, onOpen }: { s: AppState; onOpen: (id: string) => void }) {
  return (
    <>
      <Eyebrow>Vision board</Eyebrow>
      <Title>The life I&rsquo;m stepping into</Title>
      <Lede>Tap a tile to make it yours: add your own photo, why it matters and your very next step. Move the slider as you get closer.</Lede>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-3">
        {s.tiles.map((t) => (
          <VisionTile key={t.id} t={t} onOpen={onOpen} />
        ))}
      </div>
      <button
        type="button"
        className={`${btnPrimary} mt-6`}
        onClick={() => {
          const t: Tile = { id: uid(), k: TILE_KINDS[s.tiles.length % TILE_KINDS.length], title: "A new dream", why: "", step: "My first step", pct: 0 };
          update((st) => ({ tiles: [...st.tiles, t] }));
          onOpen(t.id);
        }}
      >
        <span>Add a dream</span>
      </button>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Plan + car calculator
// ─────────────────────────────────────────────────────────────────────────────

const money = (n: number) => (Number.isFinite(n) ? `$${Math.round(n).toLocaleString()}` : "—");

function CarCalc() {
  const [c, setC] = useState({ price: 18000, down: 2000, apr: 8.5, months: 60, ins: 150, pay: 3200 });
  const P = c.price - c.down;
  const r = c.apr / 1200;
  const m = P <= 0 ? 0 : r ? (P * r) / (1 - Math.pow(1 + r, -c.months)) : P / c.months;
  const all = m + c.ins;
  const share = c.pay ? (all / c.pay) * 100 : 0;
  const fields: [keyof typeof c, string][] = [
    ["price", "Car price ($)"],
    ["down", "Down payment ($)"],
    ["apr", "Interest rate (APR %)"],
    ["ins", "Insurance / month ($)"],
    ["pay", "Take-home / month ($)"],
  ];
  return (
    <Panel>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,160px),1fr))] gap-4">
        {fields.map(([k, l]) => (
          <div key={k}>
            <label htmlFor={`car-${k}`} className="mb-1 block font-body text-sm text-ash">
              {l}
            </label>
            <input id={`car-${k}`} type="number" inputMode="decimal" step={k === "apr" ? 0.1 : 100} className={inputCls} value={c[k]} onChange={(e) => setC({ ...c, [k]: +e.target.value })} />
          </div>
        ))}
        <div>
          <label htmlFor="car-months" className="mb-1 block font-body text-sm text-ash">
            Months
          </label>
          <select id="car-months" className={inputCls} value={c.months} onChange={(e) => setC({ ...c, months: +e.target.value })}>
            {[36, 48, 60, 72].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-5">
        <div>
          <p className="eyebrow mb-1">Monthly payment</p>
          <div className="font-display text-5xl text-white md:text-6xl">{money(m)}</div>
        </div>
        <div>
          <p className="eyebrow mb-1">With insurance</p>
          <div className="font-display text-5xl text-petal md:text-6xl">{money(all)}</div>
        </div>
        <div className="min-w-[220px] flex-1">
          <div className="mb-2 font-body text-sm text-smoke">
            {c.pay ? `${share.toFixed(1)}% of take-home. ${share <= 15 ? "That fits the 15% guideline." : "Above 15%: try a bigger down payment or a less expensive car."}` : ""}
          </div>
          <Bar pct={(share / 30) * 100} gold={share > 15} />
        </div>
      </div>
      <div className="mt-6 font-body text-sm text-ash">
        Sample numbers. Compare at{" "}
        <a href="https://www.cargurus.com" target="_blank" rel="noopener noreferrer">CarGurus</a>,{" "}
        <a href="https://www.edmunds.com" target="_blank" rel="noopener noreferrer">Edmunds</a> and{" "}
        <a href="https://www.kbb.com" target="_blank" rel="noopener noreferrer">Kelley Blue Book</a>. Get pre-approved by a credit union before you visit a dealer.
      </div>
    </Panel>
  );
}

function PlanView({ s }: { s: AppState }) {
  const done = s.plan.filter((p) => p.d).length;
  const pct = s.plan.length ? Math.round((done / s.plan.length) * 100) : 0;
  return (
    <>
      <Eyebrow>The plan</Eyebrow>
      <Title>One season at a time</Title>
      <Lede>Small steps beat big promises. This is a starting plan you can rewrite: tick steps off, add your own, delete what doesn&rsquo;t fit.</Lede>
      <Panel className="mb-5">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <span className="font-display text-5xl text-petal">{pct}%</span>
          <span className="font-body text-sm text-ash">of my 2027 steps done</span>
        </div>
        <Bar pct={pct} />
      </Panel>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-4">
        {SEASONS.map((q, i) => {
          const items = s.plan.filter((p) => p.q === i);
          return (
            <Panel key={q}>
              <div className="flex items-baseline justify-between gap-3">
                <Script className="text-xl">{q}</Script>
                <span className="font-mono text-xs text-ash">
                  {items.filter((p) => p.d).length}/{items.length}
                </span>
              </div>
              <div className="mt-2">
                {items.map((p) => (
                  <div key={p.id} className="flex items-start gap-1">
                    <div className="min-w-0 flex-1">
                      <Check checked={p.d} onChange={(on) => update((st) => ({ plan: st.plan.map((x) => (x.id === p.id ? { ...x, d: on } : x)) }))}>
                        {p.t}
                      </Check>
                    </div>
                    <button type="button" aria-label="Delete step" className="min-h-11 px-2 text-ash hover:text-petal" onClick={() => update((st) => ({ plan: st.plan.filter((x) => x.id !== p.id) }))}>
                      &times;
                    </button>
                  </div>
                ))}
              </div>
              <AddRow placeholder="Add a step" label={`Add a step to ${q}`} onAdd={(t) => update((st) => ({ plan: [...st.plan, { id: uid(), q: i, t, d: false }] }))} />
            </Panel>
          );
        })}
      </div>
      <div className="mt-16">
        <Eyebrow>Freedom</Eyebrow>
        <Title>My car</Title>
        <Lede>See what a car really costs each month before you shop. A common rule of thumb: keep the payment plus insurance under about 15% of your take-home pay.</Lede>
        <CarCalc />
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Let go
// ─────────────────────────────────────────────────────────────────────────────

function ReleaseView({ s }: { s: AppState }) {
  const [letter, setLetter] = useState(() => (typeof window === "undefined" ? "" : readDraft("letter")));
  const [flying, setFlying] = useState(false);
  const [msg, setMsg] = useState("");
  const release = () => {
    if (!letter.trim()) return;
    setFlying(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      setLetter("");
      writeDraft("letter", "");
      setFlying(false);
      update((st) => ({ letters: st.letters + 1 }));
      setMsg("Released. You don't have to carry that anymore.");
    }, reduce ? 0 : 1200);
  };
  return (
    <div className="pink-frame relative overflow-hidden border border-petal/20 bg-void p-6 md:p-12">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(242,175,198,0.14),transparent_70%)]" />
      <div className="relative">
        <Eyebrow>Let go</Eyebrow>
        <h2 className="font-serif italic text-white" style={{ fontWeight: 700, fontSize: "clamp(2rem, 4.5vw, 3.6rem)", lineHeight: 1.08 }}>
          The tears, the fights, the love that will always remain.
        </h2>
        <Lede>Name what you&rsquo;re leaving. Write what you&rsquo;re keeping. Then let it go. Released things stay here, softly crossed out, as proof of how far you&rsquo;ve come.</Lede>
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel>
            <Script>What I&rsquo;m leaving behind</Script>
            <div className="mt-3">
              {s.rel.map((r) => (
                <div key={r.id} className="flex items-center gap-3 border-b border-graphite py-2 last:border-0">
                  <span className={`min-w-0 flex-1 font-body ${r.x ? "text-iron line-through" : "text-pearl"}`}>{r.t}</span>
                  {r.x ? (
                    <span className="tag">Released</span>
                  ) : (
                    <button type="button" className="btn-text min-h-11" onClick={() => update((st) => ({ rel: st.rel.map((x) => (x.id === r.id ? { ...x, x: true } : x)) }))}>
                      Let go
                    </button>
                  )}
                  <button type="button" aria-label="Delete" className="min-h-11 px-2 text-ash hover:text-petal" onClick={() => update((st) => ({ rel: st.rel.filter((x) => x.id !== r.id) }))}>
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <AddRow placeholder="A place, a person, a habit, a fear" label="Something I'm leaving behind" onAdd={(t) => update((st) => ({ rel: [...st.rel, { id: uid(), t, x: false }] }))} />
          </Panel>
          <Panel>
            <Script>A letter I&rsquo;ll never send</Script>
            <label htmlFor="letter" className="mb-2 mt-3 block font-body text-sm text-ash">
              Say everything. Nobody reads this but you.
            </label>
            <textarea
              id="letter"
              value={letter}
              onChange={(e) => {
                setLetter(e.target.value);
                writeDraft("letter", e.target.value);
              }}
              className={`${inputCls} min-h-52 transition-all duration-1000 motion-reduce:transition-none ${flying ? "-translate-y-10 opacity-0" : ""}`}
            />
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button type="button" className={btnPrimary} onClick={release}>
                <span>Release it</span>
              </button>
              <span className="font-body text-sm text-smoke" aria-live="polite">
                {msg || (s.letters ? `${s.letters} letter${s.letters > 1 ? "s" : ""} released so far.` : "")}
              </span>
            </div>
          </Panel>
        </div>
        <div className="mt-10">
          <Eyebrow>What I keep forever</Eyebrow>
          {s.keeps.map((k, i) => (
            <div key={i} className="flex items-start gap-3 border-l-2 border-petal py-2 pl-5">
              <div className="flex-1 font-serif text-xl italic text-blush md:text-2xl" style={{ fontWeight: 600 }}>
                {k}
              </div>
              <button type="button" aria-label="Delete" className="min-h-11 px-2 text-ash hover:text-petal" onClick={() => update((st) => ({ keeps: st.keeps.filter((_, j) => j !== i) }))}>
                &times;
              </button>
            </div>
          ))}
          <AddRow placeholder="Something beautiful I carry forward" label="Something I keep" button="Keep" onAdd={(t) => update((st) => ({ keeps: [...st.keeps, t] }))} />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Glow-up, dates, learn, apps
// ─────────────────────────────────────────────────────────────────────────────

function GlowView() {
  return (
    <>
      <Eyebrow>Glow-up</Eyebrow>
      <Title>Makeup, clothes, shoes</Title>
      <Lede>Four looks for the woman I&rsquo;m becoming. Every piece links straight to a search so you can compare prices and sizes. Stores are sorted by what they do best.</Lede>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
        {LOOKS.map((l) => (
          <Panel key={l.title}>
            <h3 className="font-display text-3xl uppercase tracking-[0.03em] text-white">{l.title}</h3>
            <div className="mt-1 font-body text-sm text-ash">{l.note}</div>
            <ul className="mt-4">
              {l.items.map(([n, shop]) => (
                <li key={n} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-graphite py-2.5 last:border-0">
                  <span className="min-w-0 flex-[1_1_60%] font-body text-[0.95rem] text-pearl">{n}</span>
                  <a className="font-body text-[0.8rem] font-semibold" href={shopUrl(shop, n)} target="_blank" rel="noopener noreferrer">
                    {SHOP_NAME[shop]}
                  </a>
                  {shop !== "amazon" && (
                    <a className="font-body text-[0.8rem] font-semibold" href={shopUrl("amazon", n)} target="_blank" rel="noopener noreferrer">
                      Amazon
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
      <div className="mt-16">
        <Eyebrow>Where to shop</Eyebrow>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4">
          {STORES.map(([c, rows]) => (
            <Panel key={c}>
              <Script className="text-xl">{c}</Script>
              <div className="mt-2">
                <Links rows={rows} />
              </div>
            </Panel>
          ))}
        </div>
        <div className="mt-4 font-body text-sm text-ash">Links open each store&rsquo;s own site. Product names are popular, widely sold picks, not sponsored.</div>
      </div>
    </>
  );
}

const DATE_FILTERS = ["All", "Home", "Out", "Away", "Favorites", "Not done yet"] as const;

function DatesView({ s }: { s: AppState }) {
  const [filter, setFilter] = useState<(typeof DATE_FILTERS)[number]>("All");
  const [spot, setSpot] = useState(0);
  const list = DATES.map((d, i) => ({ d, i })).filter(
    ({ d, i }) => filter === "All" || d.where === filter || (filter === "Favorites" && s.dates.fav.includes(i)) || (filter === "Not done yet" && !s.dates.done.includes(i)),
  );
  const pick = DATES[spot];
  const surprise = () => {
    const pool = DATES.map((_, i) => i).filter((i) => !s.dates.done.includes(i) && i !== spot);
    setSpot(pool.length ? pool[Math.floor(Math.random() * pool.length)] : Math.floor(Math.random() * DATES.length));
  };
  return (
    <>
      <Eyebrow>Date nights</Eyebrow>
      <Title>Romance on purpose</Title>
      <Lede>Tap the heart on the ones you love, mark them done, or let the app choose for you.</Lede>
      <div className="pink-surface mb-8 grid gap-4 p-6 md:p-10">
        <span className="tag tag-pink justify-self-start">
          {pick.where} &middot; {pick.cost}
        </span>
        <div className="font-display uppercase text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)", lineHeight: 0.95 }} aria-live="polite">
          {pick.t}
        </div>
        <div className="font-body text-smoke">{pick.d}</div>
        <div>
          <button type="button" className={btnPrimary} onClick={surprise}>
            <span>Surprise me</span>
          </button>
        </div>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {DATE_FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={f === filter} className={chipCls(f === filter)} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4">
        {list.map(({ d, i }) => {
          const fav = s.dates.fav.includes(i);
          const done = s.dates.done.includes(i);
          return (
            <Panel key={i} className={`flex flex-col gap-2 ${fav ? "border-petal/60 shadow-[0_0_40px_rgba(255,181,208,0.12)]" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="tag">
                  {d.where} &middot; {d.cost}
                </span>
                {done && <span className="font-body text-xs text-petal">Done &#10003;</span>}
              </div>
              <h3 className="font-serif text-xl italic text-pearl" style={{ fontWeight: 700 }}>
                {d.t}
              </h3>
              <div className="font-body text-sm text-smoke">{d.d}</div>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <button type="button" aria-pressed={fav} className={chipCls(fav)} onClick={() => update((st) => ({ dates: { ...st.dates, fav: toggle(st.dates.fav, i, !fav) } }))}>
                  {fav ? "\u2665 Loved" : "\u2661 Love it"}
                </button>
                <button type="button" className={chipCls(false)} onClick={() => update((st) => ({ dates: { ...st.dates, done: toggle(st.dates.done, i, !done) } }))}>
                  {done ? "Undo" : "We did it"}
                </button>
              </div>
            </Panel>
          );
        })}
        {!list.length && <div className="font-body text-ash">Nothing here yet.</div>}
      </div>
    </>
  );
}

function LearnView({ s }: { s: AppState }) {
  const pct = Math.round((s.learn.length / WEEKS.length) * 100);
  return (
    <>
      <Eyebrow>Learn AI</Eyebrow>
      <Title>AI and code in 12 weeks</Title>
      <Lede>About 3 hours a week. You&rsquo;ll go from using AI tools to building with them, and use every step at work and in your job search. Most resources are free.</Lede>
      <Panel className="mb-5">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <span className="font-display text-5xl text-petal">
            {s.learn.length}/{WEEKS.length}
          </span>
          <span className="font-body text-sm text-ash">weeks completed</span>
        </div>
        <Bar pct={pct} />
      </Panel>
      <Panel>
        {WEEKS.map((w, i) => {
          const done = s.learn.includes(i);
          return (
            <div key={w.t} className="grid grid-cols-[3.2rem_minmax(0,1fr)] gap-4 border-b border-graphite py-5 last:border-0">
              <span className="font-display text-4xl text-petal">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <label className="unl-row flex cursor-pointer items-center gap-3">
                  <input type="checkbox" checked={done} onChange={(e) => update((st) => ({ learn: toggle(st.learn, i, e.target.checked) }))} />
                  <span className={`font-body font-semibold ${done ? "text-ash line-through" : "text-pearl"}`}>{w.t}</span>
                </label>
                <div className="mt-1 font-body text-[0.95rem] text-smoke">{w.d}</div>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                  {w.links.map(([n, u]) => (
                    <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="font-body text-sm font-semibold">
                      {n} &rarr;
                    </a>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </Panel>
      <div className="mt-16">
        <Eyebrow>Where AI is heading in 2027</Eyebrow>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4">
          {TRENDS.map(([t, d]) => (
            <Panel key={t}>
              <h3 className="font-display text-2xl uppercase tracking-[0.03em] text-white">{t}</h3>
              <div className="mt-2 font-body text-[0.95rem] text-smoke">{d}</div>
            </Panel>
          ))}
        </div>
        <div className="mt-4 font-body text-sm text-ash">Broad directions, not predictions about specific products.</div>
      </div>
    </>
  );
}

function AppsView() {
  return (
    <>
      <Eyebrow>Apps</Eyebrow>
      <Title>My apps, sorted</Title>
      <Lede>The short list. One or two for each part of life, so your phone works for you instead of distracting you.</Lede>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-4">
        {APPS.map(([c, rows]) => (
          <Panel key={c}>
            <Script className="text-xl">{c}</Script>
            <div className="mt-2">
              <Links rows={rows} />
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Journal + backup
// ─────────────────────────────────────────────────────────────────────────────

function JournalView({ s }: { s: AppState }) {
  const [p, setP] = useState(() => new Date().getDate() % PROMPTS.length);
  const [text, setText] = useState(() => (typeof window === "undefined" ? "" : readDraft("draft")));
  const [grat, setGrat] = useState("");
  const [q, setQ] = useState("");
  const [bk, setBk] = useState("");
  const [bkMsg, setBkMsg] = useState("");
  const entries = s.journal.filter((j) => !q || `${j.t} ${j.g}`.toLowerCase().includes(q.toLowerCase()));
  const save = () => {
    if (!text.trim()) return;
    update((st) => ({ journal: [{ id: uid(), at: Date.now(), p: PROMPTS[p], t: text.trim(), g: grat.trim() }, ...st.journal] }));
    setText("");
    setGrat("");
    writeDraft("draft", "");
  };
  const copy = async () => {
    const json = JSON.stringify(s);
    try {
      await navigator.clipboard.writeText(json);
      setBkMsg("Copied. Paste it somewhere safe.");
    } catch {
      setBk(json);
      setBkMsg("Select the text below and copy it.");
    }
  };
  const restore = () => {
    try {
      const d = JSON.parse(bk) as Partial<AppState>;
      if (!d.tiles || !d.plan) throw new Error("not a backup");
      replaceAppState({ ...seedState(), ...d });
      setBk("");
      setBkMsg("Restored.");
    } catch {
      setBkMsg("That doesn't look like a backup from this app.");
    }
  };
  return (
    <>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <Eyebrow>Journal</Eyebrow>
          <div className="font-serif text-2xl italic text-white md:text-3xl" style={{ fontWeight: 700, lineHeight: 1.15 }}>
            {PROMPTS[p]}
          </div>
          <label htmlFor="jText" className="mb-2 mt-5 block font-body text-sm text-ash">
            Write freely
          </label>
          <textarea
            id="jText"
            className={`${inputCls} min-h-48`}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              writeDraft("draft", e.target.value);
            }}
          />
          <label htmlFor="jGrat" className="mb-2 mt-4 block font-body text-sm text-ash">
            Three things I&rsquo;m grateful for
          </label>
          <input id="jGrat" className={inputCls} value={grat} placeholder="A laugh, my coffee, a quiet morning" onChange={(e) => setGrat(e.target.value)} />
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className={btnPrimary} onClick={save}>
              <span>Save entry</span>
            </button>
            <button type="button" className={btnGhost} onClick={() => setP((p + 1) % PROMPTS.length)}>
              New prompt
            </button>
          </div>
        </Panel>
        <Panel>
          <Script>Past entries</Script>
          <input className={`${inputCls} mt-4`} placeholder="Search my journal" aria-label="Search my journal" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="mt-2">
            {entries.map((j) => (
              <article key={j.id} className="border-b border-graphite py-4 last:border-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-body text-sm font-semibold text-pearl">
                    {new Date(j.at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
                  </span>
                  <button type="button" aria-label="Delete entry" className="min-h-11 px-2 text-ash hover:text-petal" onClick={() => update((st) => ({ journal: st.journal.filter((x) => x.id !== j.id) }))}>
                    &times;
                  </button>
                </div>
                <div className="font-body text-xs uppercase tracking-[0.15em] text-iron">{j.p}</div>
                <div className="mt-2 whitespace-pre-wrap font-body text-[0.95rem] text-smoke">{j.t}</div>
                {j.g && <div className="mt-2 font-body text-sm text-petal">Grateful for: {j.g}</div>}
              </article>
            ))}
            {!entries.length && <div className="mt-4 font-body text-sm text-ash">Your entries will appear here. The first one is the hardest. Just start.</div>}
          </div>
        </Panel>
      </div>
      <Panel className="mt-5">
        <Script className="text-xl">Keep my data safe</Script>
        <div className="mt-2 font-body text-sm text-smoke">
          Everything you type is saved only in this browser, on this device. Nothing is sent to the site. Copy a backup now and then and keep it somewhere safe; paste it here to restore, on this device or another.
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={btnPrimary} onClick={copy}>
            <span>Copy backup</span>
          </button>
          <button type="button" className={btnGhost} onClick={restore}>
            Restore from pasted backup
          </button>
          <span className="font-body text-sm text-petal" aria-live="polite">
            {bkMsg}
          </span>
        </div>
        <textarea className={`${inputCls} mt-4 min-h-20`} placeholder="Paste a backup here to restore" aria-label="Backup text" value={bk} onChange={(e) => setBk(e.target.value)} />
      </Panel>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shell
// ─────────────────────────────────────────────────────────────────────────────

export default function UnlimitedApp() {
  const s = useAppState();
  const hash = useHash();
  const tab: TabKey = (TABS.find(([k]) => k === hash)?.[0] ?? "me") as TabKey;
  const [editing, setEditing] = useState<string | null>(null);
  const tile = editing ? s.tiles.find((t) => t.id === editing) : undefined;

  const views: Record<TabKey, ReactNode> = {
    me: <MeView s={s} onOpen={setEditing} />,
    vision: <VisionView s={s} onOpen={setEditing} />,
    plan: <PlanView s={s} />,
    release: <ReleaseView s={s} />,
    glow: <GlowView />,
    dates: <DatesView s={s} />,
    learn: <LearnView s={s} />,
    apps: <AppsView />,
    journal: <JournalView s={s} />,
  };

  return (
    <div className="unl relative min-h-screen bg-void">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] bg-[radial-gradient(ellipse_90%_70%_at_50%_-15%,rgba(242,175,198,0.16),transparent_65%)]" />

      <header className="relative mx-auto max-w-[1400px] px-[clamp(1.25rem,5vw,3rem)] pb-10 pt-12 md:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="eyebrow mb-4">Private &middot; 2027 &middot; Just for me</p>
            <h1 className="font-display uppercase tracking-[0.02em] text-white" style={{ fontSize: "clamp(3.8rem, 11vw, 9rem)", lineHeight: 0.86 }}>
              Me, <span className="text-petal pink-glow">Unlimited</span>
            </h1>
            <p className="lead mt-5 max-w-[52ch]">2027 is the year I finally live. I carry the love forward, leave the rest behind and choose myself every day.</p>
          </div>
          <div className="w-full max-w-xs">
            <label htmlFor="word" className="eyebrow mb-2 block">
              My word for 2027
            </label>
            <input
              id="word"
              value={s.word}
              onChange={(e) => update(() => ({ word: e.target.value }))}
              className="unl-word w-full focus:outline-none"
            />
          </div>
        </div>
      </header>

      <nav aria-label="Sections" className="sticky top-0 z-40 border-y border-graphite bg-void/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-[clamp(1.25rem,5vw,3rem)] [scrollbar-width:none]">
          {TABS.map(([k, label]) => (
            <a
              key={k}
              href={`#${k}`}
              aria-current={tab === k ? "page" : undefined}
              className={`relative flex min-h-12 flex-none items-center px-3 font-body text-[0.7rem] font-semibold uppercase tracking-[0.18em] transition-colors ${
                tab === k ? "text-white after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-petal" : "text-ash hover:text-pearl"
              }`}
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      <main className="relative mx-auto max-w-[1400px] px-[clamp(1.25rem,5vw,3rem)] py-[clamp(2.5rem,6vw,5rem)]">{views[tab]}</main>

      <footer className="relative border-t border-graphite">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-[clamp(1.25rem,5vw,3rem)] py-8">
          <span className="font-display text-xl uppercase tracking-[0.08em] text-pearl">MK Parrish</span>
          <span className="font-body text-sm text-ash">Made for me, by me. Every step counts, even the small ones.</span>
        </div>
      </footer>

      {tile && <TileDialog key={tile.id} tile={tile} onClose={() => setEditing(null)} />}
    </div>
  );
}
