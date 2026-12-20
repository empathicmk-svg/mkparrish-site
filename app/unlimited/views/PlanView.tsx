"use client";

import { useState } from "react";
import * as A from "../lib/actions";
import { SEASONS } from "../lib/content";
import { AFFORDABLE_SHARE, carAffordability, formatMoney, type CarInputs } from "../lib/finance";
import type { AppState } from "../lib/schema";
import { update } from "../lib/store";
import { AddRow, CheckRow, Grid, Panel, ProgressBar, RemoveButton, Script, SectionHeader, Stat } from "../components/ui";

function CarCalculator() {
  const [c, setC] = useState<CarInputs>({ price: 18000, down: 2000, apr: 8.5, months: 60, insurance: 150, takeHome: 3200 });
  const r = carAffordability(c);
  const fields: [keyof CarInputs, string, number][] = [
    ["price", "Car price ($)", 500],
    ["down", "Down payment ($)", 100],
    ["apr", "Interest rate (APR %)", 0.1],
    ["insurance", "Insurance / month ($)", 10],
    ["takeHome", "Take-home pay / month ($)", 100],
  ];
  return (
    <Panel>
      <Grid min={170}>
        {fields.map(([k, label, step]) => (
          <div key={k} className="unl-field">
            <label htmlFor={`car-${k}`}>{label}</label>
            <input
              id={`car-${k}`}
              type="number"
              inputMode="decimal"
              min={0}
              step={step}
              className="unl-input"
              value={Number.isFinite(c[k]) ? c[k] : ""}
              onChange={(e) => setC({ ...c, [k]: e.target.value === "" ? 0 : Number(e.target.value) })}
            />
          </div>
        ))}
        <div className="unl-field">
          <label htmlFor="car-months">Loan length (months)</label>
          <select id="car-months" className="unl-input" value={c.months} onChange={(e) => setC({ ...c, months: Number(e.target.value) })}>
            {[36, 48, 60, 72].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </Grid>
      <div className="unl-rule my-8" aria-hidden />
      <div className="flex flex-wrap items-end gap-x-12 gap-y-6" aria-live="polite">
        <Stat label="Monthly payment" value={formatMoney(r.payment)} />
        <Stat label="With insurance" value={formatMoney(r.monthlyTotal)} accent />
        <Stat label="Total interest" value={formatMoney(r.totalInterest)} />
        <div className="min-w-[240px] flex-1">
          <div className="unl-body-sm mb-3">
            {r.shareOfPay === null
              ? "Add your take-home pay to see if it fits."
              : `${r.shareOfPay.toFixed(1)}% of take-home. ${r.fits ? `Within the ${AFFORDABLE_SHARE}% guideline.` : `Above ${AFFORDABLE_SHARE}%: try a bigger down payment or a less expensive car.`}`}
          </div>
          <ProgressBar value={((r.shareOfPay ?? 0) / (AFFORDABLE_SHARE * 2)) * 100} label="Share of take-home pay" tone={r.fits === false ? "warn" : "brand"} />
        </div>
      </div>
      <p className="unl-hint mt-6">
        Sample numbers. Compare at{" "}
        <a href="https://www.cargurus.com" target="_blank" rel="noopener noreferrer">
          CarGurus
        </a>
        ,{" "}
        <a href="https://www.edmunds.com" target="_blank" rel="noopener noreferrer">
          Edmunds
        </a>{" "}
        and{" "}
        <a href="https://www.kbb.com" target="_blank" rel="noopener noreferrer">
          Kelley Blue Book
        </a>
        . Get pre-approved by a credit union before you visit a dealer.
      </p>
    </Panel>
  );
}

export default function PlanView({ s }: { s: AppState }) {
  const progress = A.planProgress(s);
  return (
    <>
      <SectionHeader
        id="section-title"
        eyebrow="The plan"
        title="One season at a time"
        lede="Small steps beat big promises. This is a starting plan you can rewrite: tick steps off, add your own, delete what doesn't fit."
      />
      <Panel tone="feature" className="mb-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
          <span className="unl-stat font-display unl-gradient-text">{progress.pct}%</span>
          <span className="unl-body-sm">
            {progress.done} of {progress.total} steps done for 2027
          </span>
        </div>
        <ProgressBar value={progress.pct} label="2027 plan progress" />
      </Panel>
      <Grid min={300}>
        {SEASONS.map((season, i) => {
          const items = s.plan.filter((p) => p.q === i);
          return (
            <Panel key={season}>
              <div className="flex items-baseline justify-between gap-3">
                <Script className="text-xl">{season}</Script>
                <span className="unl-count">
                  {items.filter((p) => p.d).length}/{items.length}
                </span>
              </div>
              <ul className="mt-3">
                {items.map((p) => (
                  <li key={p.id} className="flex items-start gap-1">
                    <div className="min-w-0 flex-1">
                      <CheckRow checked={p.d} onChange={(on) => update((st) => A.setStepDone(st, p.id, on))}>
                        {p.t}
                      </CheckRow>
                    </div>
                    <RemoveButton label={`Delete step: ${p.t}`} onClick={() => update((st) => A.removeStep(st, p.id), { undo: `Deleted "${p.t}".` })} />
                  </li>
                ))}
              </ul>
              <AddRow placeholder="Add a step" label={`New step for ${season}`} onAdd={(t) => update((st) => A.addStep(st, i, t))} />
            </Panel>
          );
        })}
      </Grid>
      <section className="mt-20" aria-labelledby="car-title">
        <header className="mb-8">
          <p className="eyebrow mb-3">Freedom</p>
          <h2 id="car-title" className="unl-title font-display">
            My car
          </h2>
          <div className="unl-lede mt-4">
            See what a car really costs each month before you shop. A common rule of thumb: keep the payment plus insurance under about 15% of take-home pay.
          </div>
        </header>
        <CarCalculator />
      </section>
    </>
  );
}
