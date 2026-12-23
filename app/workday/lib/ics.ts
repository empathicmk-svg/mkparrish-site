// iCalendar (RFC 5545) export, so planner entries can be added to the phone's
// own calendar (Apple, Google, Outlook) with alerts, with no account linking.
//
// Times are "floating" (no time zone): 9:00 AM stays 9:00 AM wherever the
// file is opened, which is what a local workday means. Lines end in CRLF and
// are folded at 75 octets, as the spec requires.

import { kindLabel } from "./content";
import { addDays } from "./dates";
import type { CalEvent } from "./schema";

const pad = (n: number) => String(n).padStart(2, "0");

/** Escape a TEXT value: backslash, semicolon, comma and newlines. */
export function escapeText(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/** Fold a content line at 75 octets (UTF-8), continuing with CRLF + space. Never splits a character. */
export function foldLine(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out: string[] = [];
  let cur = "";
  let curBytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (curBytes + b > limit) {
      out.push(cur);
      cur = "";
      curBytes = 0;
      limit = 74; // Continuation lines start with a space.
    }
    cur += ch;
    curBytes += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/** "2026-12-23" + 570 → "20261223T093000". 1440 rolls over to the next day's 00:00. */
export function localDateTime(date: string, minutes: number): string {
  const d = minutes >= 1440 ? addDays(date, 1) : date;
  const m = minutes % 1440;
  return `${d.replace(/-/g, "")}T${pad(Math.floor(m / 60))}${pad(m % 60)}00`;
}

function utcStamp(now: Date): string {
  return now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

export type IcsOptions = { calendarName: string; workplace: string; clientFor: (e: CalEvent) => string | null; now?: Date; alarmMinutes?: number };

export function buildIcs(events: readonly CalEvent[], { calendarName, workplace, clientFor, now = new Date(), alarmMinutes = 30 }: IcsOptions): string {
  const stamp = utcStamp(now);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MK Parrish//Workday//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(calendarName)}`,
  ];
  for (const e of events) {
    const client = clientFor(e);
    const summary = client ? `${e.title} · ${client}` : e.title;
    const description = [kindLabel(e.kind), workplace && e.kind !== "personal" ? workplace : "", e.notes].filter(Boolean).join("\n");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}@workday.mkparrish.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${localDateTime(e.date, e.start)}`,
      `DTEND:${localDateTime(e.date, e.end)}`,
      `SUMMARY:${escapeText(summary)}`,
    );
    if (description) lines.push(`DESCRIPTION:${escapeText(description)}`);
    lines.push(`CATEGORIES:${escapeText(kindLabel(e.kind))}`);
    if (alarmMinutes > 0) lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escapeText(summary)}`, `TRIGGER:-PT${alarmMinutes}M`, "END:VALARM");
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
