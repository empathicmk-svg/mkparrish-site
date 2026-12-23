"use client";

import type { Tile } from "../lib/schema";
import TileArt from "./TileArt";
import { ProgressBar } from "@/app/_kit/ui";

export default function VisionTile({ tile, onOpen, compact = false }: { tile: Tile; onOpen: (id: string) => void; compact?: boolean }) {
  return (
    <button type="button" onClick={() => onOpen(tile.id)} className={`mk-tile group ${compact ? "is-compact" : ""}`}>
      {tile.img ? (
        // eslint-disable-next-line @next/next/no-img-element -- the person's own photo, stored as a data: URL
        <img src={tile.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <TileArt k={tile.k} />
      )}
      <span className="mk-tile-shade" aria-hidden />
      <span className="relative block">
        <span className="mk-tile-title font-display">
          <span className="sr-only">Edit: </span>
          {tile.title}
        </span>
        {!compact && tile.step && <span className="mk-tile-step">{tile.step}</span>}
        <span className="mt-3 flex items-center gap-3">
          <span className="flex-1">
            <ProgressBar value={tile.pct} label={`${tile.title} progress`} decorative />
          </span>
          <span className="mk-tile-pct">{tile.pct}%</span>
        </span>
      </span>
    </button>
  );
}
