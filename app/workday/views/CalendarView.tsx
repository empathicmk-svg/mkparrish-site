"use client";

import { useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { downloadText } from "@/app/_kit/download";
import { Button, IconButton, Panel, SectionHeader, Stat, TextButton } from "@/app/_kit/ui";
import * as A from "../lib/actions";
import { WORKDAY_START } from "../lib/content";
import { addDays, formatDayNumber, formatDuration, formatWeekday, formatWeekRange, weekOf } from "../lib/dates";
import { buildIcs } from "../lib/ics";
import { formatMoney } from "../lib/money";
import type { AppState, CalEvent } from "../lib/schema";
import { eventsOn, overlapping, summarize } from "../lib/selectors";
import { EventCard } from "../components/EventCard";
import type { Editing } from "../components/EventDialog";

export default function CalendarView({ s, today, onEdit }: { s: AppState; today: string; onEdit: (e: Editing) => void }) {
  const [anchor, setAnchor] = useState(today);
  const days = weekOf(anchor, s.settings.weekStart);
  const weekEvents = s.events.filter((e) => e.date >= days[0] && e.date <= days[6]);
  const clash = overlapping(weekEvents);
  const totals = summarize(weekEvents, s.settings);
  const isThisWeek = days.includes(today);
  const open = (e: CalEvent) => onEdit({ mode: "edit", event: e });
  const addOn = (date: string) => onEdit({ mode: "new", draft: A.blankEvent(date, WORKDAY_START) });

  const exportWeek = () => {
    const ics = buildIcs(
      [...weekEvents].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start),
      { calendarName: "Workday", workplace: s.settings.workplace, clientFor: (x) => s.projects.find((p) => p.id === x.projectId)?.client ?? null },
    );
    downloadText(`workday-week-${days[0]}.ics`, ics, "text/calendar");
  };

  return (
    <section aria-labelledby="section-title">
      <SectionHeader
        id="section-title"
        eyebrow="Calendar"
        title="The week"
        lede="Client sessions, consults, move days and your own plans, side by side. Tap an entry to edit it, or send the week to your phone's calendar for reminders."
      />

      <div className="wd-weekbar">
        <div className="flex items-center gap-1">
          <IconButton label="Previous week" onClick={() => setAnchor(addDays(anchor, -7))}>
            <ChevronLeft size={18} strokeWidth={1.75} aria-hidden />
          </IconButton>
          <IconButton label="Next week" onClick={() => setAnchor(addDays(anchor, 7))}>
            <ChevronRight size={18} strokeWidth={1.75} aria-hidden />
          </IconButton>
          <p className="wd-weekbar-range font-display" aria-live="polite">
            {formatWeekRange(days)}
          </p>
          {!isThisWeek && (
            <TextButton className="ml-3" onClick={() => setAnchor(today)}>
              This week
            </TextButton>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <TextButton onClick={exportWeek} disabled={!weekEvents.length}>
            <CalendarPlus size={14} strokeWidth={1.75} aria-hidden /> Add week to my phone calendar
          </TextButton>
          <Button onClick={() => addOn(isThisWeek ? today : days[0])} icon={<Plus size={16} strokeWidth={1.75} aria-hidden />}>
            Add entry
          </Button>
        </div>
      </div>

      <ol className="wd-week mt-5">
        {days.map((d) => {
          const list = eventsOn(s, d);
          const sum = summarize(list, s.settings);
          return (
            <li key={d} className={`wd-day ${d === today ? "is-today" : ""}`} aria-labelledby={`day-${d}`}>
              <div className="wd-day-head">
                <h3 id={`day-${d}`} className="wd-day-name">
                  <span>{formatWeekday(d)}</span>
                  <span className="wd-day-num font-display">{formatDayNumber(d)}</span>
                  {d === today && <span className="sr-only"> (today)</span>}
                </h3>
                <span className="mk-count">{sum.paidMinutes ? formatDuration(sum.paidMinutes) : ""}</span>
              </div>
              <ul className="grid gap-2">
                {list.map((e) => (
                  <li key={e.id}>
                    <EventCard e={e} s={s} overlaps={clash.has(e.id)} onOpen={open} compact />
                  </li>
                ))}
              </ul>
              <button type="button" className="wd-day-add" onClick={() => addOn(d)}>
                <Plus size={14} strokeWidth={1.75} aria-hidden />
                <span className="sr-only">
                  Add an entry on {formatWeekday(d)} {formatDayNumber(d)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <Panel className="mt-5">
        <div className="wd-kpis">
          <Stat label="Paid hours this week" value={formatDuration(totals.paidMinutes)} />
          <Stat label="Pay this week" value={s.settings.hourlyCents ? formatMoney(totals.earnedCents, { whole: true }) : "—"} accent />
          <Stat label="Miles this week" value={totals.miles} />
          <Stat label="Entries" value={totals.count} />
        </div>
      </Panel>
    </section>
  );
}
