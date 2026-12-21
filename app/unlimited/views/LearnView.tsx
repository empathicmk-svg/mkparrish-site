"use client";

import { ArrowUpRight } from "lucide-react";
import * as A from "../lib/actions";
import { TRENDS, WEEKS } from "../lib/content";
import type { AppState } from "../lib/schema";
import { update } from "../lib/store";
import { Grid, Panel, ProgressBar, SectionHeader } from "../components/ui";

export default function LearnView({ s }: { s: AppState }) {
  const pct = Math.round((s.learn.length / WEEKS.length) * 100);
  return (
    <>
      <SectionHeader
        id="section-title"
        eyebrow="Learn AI"
        title="AI and code in 12 weeks"
        lede="About 3 hours a week. You'll go from using AI tools to building with them, and use every step at work and in your job search. Most resources are free."
      />
      <Panel tone="feature" className="mb-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
          <span className="unl-stat font-display unl-gradient-text">
            {s.learn.length}/{WEEKS.length}
          </span>
          <span className="unl-body-sm">weeks completed</span>
        </div>
        <ProgressBar value={pct} label="Learning path progress" />
      </Panel>
      <Panel>
        <ol>
          {WEEKS.map((w, i) => {
            const done = s.learn.includes(i);
            return (
              <li key={w.t} className="unl-week">
                <span className="unl-week-num font-display" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <label className={`unl-check !border-0 !py-0 ${done ? "is-done" : ""}`}>
                    <input type="checkbox" checked={done} onChange={(e) => update((st) => A.setWeekDone(st, i, e.target.checked))} />
                    <span className="font-semibold">
                      <span className="sr-only">Week {i + 1}: </span>
                      {w.t}
                    </span>
                  </label>
                  <p className="unl-body mt-1">{w.d}</p>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                    {w.links.map(([name, url]) => (
                      <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="unl-shop-link">
                        {name}
                        <ArrowUpRight size={12} strokeWidth={2} aria-hidden />
                      </a>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </Panel>
      <section className="mt-20" aria-labelledby="trends-title">
        <p className="eyebrow mb-3">Where AI is heading</p>
        <h2 id="trends-title" className="unl-title font-display mb-8">
          2027 trends
        </h2>
        <Grid min={260}>
          {TRENDS.map(([t, d]) => (
            <Panel key={t}>
              <h3 className="unl-card-title font-display">{t}</h3>
              <p className="unl-body mt-2">{d}</p>
            </Panel>
          ))}
        </Grid>
        <p className="unl-hint mt-5">Broad directions, not predictions about specific products.</p>
      </section>
    </>
  );
}
