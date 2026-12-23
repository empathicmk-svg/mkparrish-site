"use client";

import { AlertTriangle } from "lucide-react";
import { kindShort } from "../lib/content";
import { formatDuration, formatTime } from "../lib/dates";
import type { AppState, CalEvent } from "../lib/schema";
import { durationOf } from "../lib/selectors";

/** One calendar entry as a button that opens it for editing. */
export function EventCard({
  e,
  s,
  overlaps,
  onOpen,
  compact = false,
}: {
  e: CalEvent;
  s: AppState;
  overlaps: boolean;
  onOpen: (e: CalEvent) => void;
  compact?: boolean;
}) {
  const client = e.projectId ? s.projects.find((p) => p.id === e.projectId)?.client : undefined;
  return (
    <button type="button" className={`wd-event wd-kind-${e.kind} ${e.done ? "is-done" : ""} ${compact ? "is-compact" : ""}`} onClick={() => onOpen(e)}>
      <span className="wd-event-time">
        {formatTime(e.start)}
        {!compact && <span className="wd-event-dur"> · {formatDuration(durationOf(e))}</span>}
      </span>
      <span className="wd-event-title">
        <span className="sr-only">Edit: </span>
        {e.title}
      </span>
      <span className="wd-event-meta">
        {kindShort(e.kind)}
        {client ? ` · ${client}` : ""}
        {e.done ? " · Done" : ""}
      </span>
      {overlaps && (
        <span className="wd-event-warn">
          <AlertTriangle size={12} strokeWidth={2} aria-hidden /> Overlaps
        </span>
      )}
    </button>
  );
}
