"use client";

import { Plus } from "lucide-react";
import * as A from "../lib/actions";
import type { AppState } from "../lib/schema";
import { update } from "../lib/store";
import VisionTile from "../components/VisionTile";
import { Button, SectionHeader } from "../components/ui";

export default function VisionView({ s, onOpenTile }: { s: AppState; onOpenTile: (id: string) => void }) {
  const average = s.tiles.length ? Math.round(s.tiles.reduce((n, t) => n + t.pct, 0) / s.tiles.length) : 0;
  return (
    <>
      <SectionHeader
        id="section-title"
        eyebrow={`Vision board · ${average}% of the way there`}
        title="The life I'm stepping into"
        lede="Tap a tile to make it yours: add your own photo, why it matters and your very next step. Move the slider as you get closer."
      />
      <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 250px), 1fr))" }}>
        {s.tiles.map((t) => (
          <VisionTile key={t.id} tile={t} onOpen={onOpenTile} />
        ))}
      </div>
      <Button
        className="mt-8"
        icon={<Plus size={16} strokeWidth={1.75} aria-hidden />}
        onClick={() => {
          const tile = A.newTile(s);
          update((st) => A.addTile(st, tile));
          onOpenTile(tile.id);
        }}
      >
        Add a dream
      </Button>
    </>
  );
}
