"use client";

import { useState } from "react";
import { Check, Heart, Shuffle } from "lucide-react";
import * as A from "../lib/actions";
import { DATES } from "../lib/content";
import type { AppState } from "../lib/schema";
import { update } from "../lib/store";
import { Button, Chip, Grid, Panel, SectionHeader, Tag } from "../components/ui";

const FILTERS = ["All", "Home", "Out", "Away", "Favorites", "Not done yet"] as const;
type Filter = (typeof FILTERS)[number];

export default function DatesView({ s }: { s: AppState }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [spotlight, setSpotlight] = useState(0);
  const shown = DATES.map((d, i) => ({ d, i })).filter(
    ({ d, i }) =>
      filter === "All" || d.where === filter || (filter === "Favorites" && s.dates.fav.includes(i)) || (filter === "Not done yet" && !s.dates.done.includes(i)),
  );
  const pick = DATES[spotlight];
  const surprise = () => {
    const pool = DATES.map((_, i) => i).filter((i) => i !== spotlight && !s.dates.done.includes(i));
    const from = pool.length ? pool : DATES.map((_, i) => i).filter((i) => i !== spotlight);
    setSpotlight(from[Math.floor(Math.random() * from.length)]);
  };

  return (
    <>
      <SectionHeader
        id="section-title"
        eyebrow="Date nights"
        title="Romance on purpose"
        lede="Heart the ones you love, mark them done, or let the app choose for you."
      />
      <div className="unl-hero-card mb-10 grid gap-5 p-6 md:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <Tag accent>Tonight&rsquo;s pick</Tag>
          <Tag>
            {pick.where} · {pick.cost}
          </Tag>
        </div>
        <div className="unl-spotlight font-display" aria-live="polite">
          {pick.t}
        </div>
        <p className="unl-lede">{pick.d}</p>
        <div>
          <Button onClick={surprise} icon={<Shuffle size={16} strokeWidth={1.75} aria-hidden />}>
            Surprise me
          </Button>
        </div>
      </div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter date ideas">
        {FILTERS.map((f) => (
          <Chip key={f} on={f === filter} onClick={() => setFilter(f)}>
            {f}
          </Chip>
        ))}
      </div>
      <Grid min={270}>
        {shown.map(({ d, i }) => {
          const fav = s.dates.fav.includes(i);
          const done = s.dates.done.includes(i);
          return (
            <Panel key={d.t} className={`flex flex-col gap-3 ${fav ? "is-favorite" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <Tag>
                  {d.where} · {d.cost}
                </Tag>
                {done && (
                  <span className="unl-done-badge">
                    <Check size={13} strokeWidth={2} aria-hidden /> Done
                  </span>
                )}
              </div>
              <h3 className="unl-script font-serif text-xl">{d.t}</h3>
              <p className="unl-body-sm">{d.d}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Chip on={fav} onClick={() => update((st) => A.setDateFav(st, i, !fav))}>
                  <Heart size={14} strokeWidth={1.75} fill={fav ? "currentColor" : "none"} aria-hidden /> {fav ? "Loved" : "Love it"}
                  <span className="sr-only">: {d.t}</span>
                </Chip>
                <Chip on={done} onClick={() => update((st) => A.setDateDone(st, i, !done))}>
                  {done ? "Undo" : "We did it"}
                  <span className="sr-only">: {d.t}</span>
                </Chip>
              </div>
            </Panel>
          );
        })}
      </Grid>
      {!shown.length && <p className="unl-body-sm mt-4">Nothing here yet.</p>}
    </>
  );
}
