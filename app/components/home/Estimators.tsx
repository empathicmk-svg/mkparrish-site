"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const SERVICES = [
  { id: "audit", name: "48-Hour Positioning Audit", once: 97, monthly: 0, note: "Async teardown and your top three fixes" },
  { id: "build", name: "The Build", once: 6000, monthly: 0, note: "Full custom site, launch-ready in 3–4 weeks" },
  { id: "upkeep", name: "The Upkeep", once: 0, monthly: 300, note: "Hosting, maintenance, updates and small changes" },
  { id: "outbound", name: "The Outbound Engine", once: 0, monthly: 2500, note: "Cold email and LinkedIn built to book calls" },
  { id: "funnel", name: "Full-Funnel Growth", once: 0, monthly: 6500, note: "Acquisition through activation, weekly experiments" },
  { id: "social", name: "The Social Suite", once: 0, monthly: 2000, note: "Content, graphics and scheduling, managed" },
] as const;

function ProjectBuilder() {
  const [picked, setPicked] = useState<Set<string>>(new Set(["build"]));

  const totals = useMemo(() => {
    let once = 0;
    let monthly = 0;
    for (const s of SERVICES) {
      if (picked.has(s.id)) {
        once += s.once;
        monthly += s.monthly;
      }
    }
    return { once, monthly };
  }, [picked]);

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="grid gap-px bg-graphite lg:grid-cols-[1.1fr_0.9fr]">
      <ul className="bg-void">
        {SERVICES.map((s) => {
          const on = picked.has(s.id);
          return (
            <li key={s.id} className="border-b border-graphite last:border-b-0">
              <button
                onClick={() => toggle(s.id)}
                aria-pressed={on}
                className={`flex w-full items-center gap-4 p-5 text-left transition md:p-6 ${on ? "bg-petal/[0.06]" : "hover:bg-carbon"}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center border text-xs ${
                    on ? "border-petal bg-petal text-void" : "border-iron text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
                <span className="flex-1">
                  <span className="block font-display text-2xl uppercase tracking-[0.02em] text-pearl">{s.name}</span>
                  <span className="block font-body text-xs font-light leading-6 text-smoke">{s.note}</span>
                </span>
                <span className="font-display text-xl text-petal">
                  {s.once ? `${usd.format(s.once)}` : `${usd.format(s.monthly)}/mo`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-col justify-between bg-obsidian p-7 md:p-10">
        <div aria-live="polite">
          <p className="font-body text-[0.65rem] font-bold uppercase tracking-[0.3em] text-petal">Your starting point</p>
          <dl className="mt-5 space-y-5">
            <div>
              <dt className="font-body text-xs font-light uppercase tracking-[0.2em] text-smoke">One-time, from</dt>
              <dd className="font-display text-6xl leading-none text-pearl">
                <span className="mk-grad-text">{usd.format(totals.once)}</span>
              </dd>
            </div>
            <div>
              <dt className="font-body text-xs font-light uppercase tracking-[0.2em] text-smoke">Monthly, from</dt>
              <dd className="font-display text-6xl leading-none text-pearl">
                <span className="mk-grad-text">{usd.format(totals.monthly)}</span>
                <span className="text-2xl text-ash">/mo</span>
              </dd>
            </div>
          </dl>
        </div>
        <div className="mt-8">
          <Link href="#concierge" className="btn-primary inline-flex w-full justify-center px-6 py-4 font-body text-[0.72rem] font-bold uppercase tracking-[0.18em] text-void">
            Talk this through with MK →
          </Link>
          <p className="mt-4 font-body text-[0.65rem] leading-5 text-iron">
            Starting prices from this site. Final scope and price are set on a call.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Estimators() {
  return <ProjectBuilder />;
}
