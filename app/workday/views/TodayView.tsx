"use client";

import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { AddRow, Button, CheckRow, Eyebrow, Panel, ProgressBar, RemoveButton, Script, Stat, TextButton } from "@/app/_kit/ui";
import * as A from "../lib/actions";
import { WORKDAY_START } from "../lib/content";
import { formatDayLong, formatDayNumber, formatDuration, formatTime, formatWeekday, monthOf, startOfWeek, weekOf } from "../lib/dates";
import { formatMoney } from "../lib/money";
import type { AppState, CalEvent } from "../lib/schema";
import { eventsOn, monthSummary, nextUp, overlapping, summarize } from "../lib/selectors";
import { update } from "../lib/store";
import { useMinutesNow } from "../lib/useToday";
import { EventCard } from "../components/EventCard";
import type { Editing } from "../components/EventDialog";

function greeting(minutes: number) {
  if (minutes < 12 * 60) return "Good morning";
  if (minutes < 17 * 60) return "Good afternoon";
  return "Good evening";
}

export default function TodayView({ s, today, onEdit }: { s: AppState; today: string; onEdit: (e: Editing) => void }) {
  const now = useMinutesNow();
  const agenda = eventsOn(s, today);
  const clash = overlapping(agenda);
  const day = summarize(agenda, s.settings);
  const month = monthSummary(s, monthOf(today));
  const next = nextUp(s, today, now);
  const tasks = s.tasks.filter((t) => t.date === today);
  const earlier = s.tasks.filter((t) => !t.done && t.date < today);
  const week = weekOf(today, s.settings.weekStart).map((d) => ({ d, ...summarize(eventsOn(s, d), s.settings) }));
  const busiest = Math.max(60, ...week.map((w) => w.paidMinutes));
  const open = (e: CalEvent) => onEdit({ mode: "edit", event: e });
  const addToday = () => onEdit({ mode: "new", draft: A.blankEvent(today, Math.max(WORKDAY_START, Math.ceil(now / 30) * 30) % (23 * 60)) });
  const noRate = s.settings.hourlyCents === 0;

  return (
    <div className="grid gap-5">
      <section className="mk-hero-card p-6 md:p-9" aria-labelledby="section-title">
        <Eyebrow>{formatDayLong(today)}</Eyebrow>
        <h2 id="section-title" tabIndex={-1} className="mk-title font-display">
          {greeting(now)}
        </h2>
        <p className="mk-lede mt-3">
          {next && next.date === today && next.start <= now ? (
            <>
              Now: <strong className="text-[var(--mk-white)]">{next.title}</strong>, until {formatTime(next.end)}.
            </>
          ) : next ? (
            <>
              Next up: <strong className="text-[var(--mk-white)]">{next.title}</strong>
              {next.date === today ? ` at ${formatTime(next.start)}` : `, ${formatWeekday(next.date)} at ${formatTime(next.start)}`}.
            </>
          ) : (
            "Nothing else on the calendar. Plan something, or rest."
          )}
        </p>
        <div className="wd-kpis mt-8">
          <Stat label="Booked today" value={formatDuration(day.paidMinutes)} />
          <Stat label="Pay today" value={noRate ? "—" : formatMoney(day.earnedCents, { whole: true })} accent />
          <Stat label="Miles today" value={day.miles} />
          <Stat label="Left to spend" value={month.plannedCents ? formatMoney(month.leftToSpendCents, { whole: true }) : "—"} />
        </div>
        {noRate && (
          <p className="mk-hint mt-5">
            Add your hourly rate in <a href="#settings">Settings</a> to see what each day pays.
          </p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Script>Today&rsquo;s schedule</Script>
            <Button onClick={addToday} icon={<Plus size={16} strokeWidth={1.75} aria-hidden />}>
              Add entry
            </Button>
          </div>
          {agenda.length ? (
            <ul className="mt-5 grid gap-2">
              {agenda.map((e) => (
                <li key={e.id} className="wd-agenda-row">
                  <input
                    type="checkbox"
                    className="wd-done-box"
                    checked={e.done}
                    aria-label={`Mark "${e.title}" done`}
                    onChange={(ev) => update((st) => A.setEventDone(st, e.id, ev.target.checked))}
                  />
                  <EventCard e={e} s={s} overlaps={clash.has(e.id)} onOpen={open} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="wd-empty mt-5">
              <p>Nothing booked today.</p>
              {s.events.length === 0 && (
                <TextButton onClick={() => update((st) => A.addExampleWeek(st, startOfWeek(today, 1)), { undo: "Added an example week." })}>
                  <Sparkles size={14} strokeWidth={1.75} aria-hidden /> Show me an example week
                </TextButton>
              )}
            </div>
          )}
        </Panel>

        <Panel>
          <Script>To do</Script>
          {earlier.length > 0 && (
            <div className="wd-carry mt-4">
              <span>{earlier.length} unfinished from earlier</span>
              <TextButton onClick={() => update((st) => A.carryTasksForward(st, today))}>Bring to today</TextButton>
            </div>
          )}
          <AddRow label="New task for today" placeholder="Order labels, confirm Friday…" onAdd={(t) => update((st) => A.addTask(st, today, t))} />
          <div className="mt-3">
            {tasks.map((t) => (
              <div key={t.id} className="flex items-center gap-1">
                <div className="min-w-0 flex-1">
                  <CheckRow checked={t.done} onChange={(v) => update((st) => A.setTaskDone(st, t.id, v))}>
                    {t.text}
                  </CheckRow>
                </div>
                <RemoveButton label={`Remove "${t.text}"`} onClick={() => update((st) => A.removeTask(st, t.id), { undo: "Task removed." })} />
              </div>
            ))}
            {!tasks.length && <p className="mk-hint mt-2">Nothing yet. Add the little things so your head doesn&rsquo;t have to hold them.</p>}
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <Script>This week</Script>
            <a className="mk-text-btn" href="#calendar">
              Calendar <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
            </a>
          </div>
          <ol className="wd-weekstrip mt-5">
            {week.map((w) => (
              <li key={w.d} className={w.d === today ? "is-today" : ""} aria-current={w.d === today ? "date" : undefined}>
                <span className="wd-weekstrip-day">{formatWeekday(w.d)}</span>
                <span className="wd-weekstrip-num font-display">{formatDayNumber(w.d)}</span>
                <span className="wd-weekstrip-bar" aria-hidden>
                  <span style={{ height: `${Math.round((w.paidMinutes / busiest) * 100)}%` }} />
                </span>
                <span className="wd-weekstrip-hours">{w.paidMinutes ? formatDuration(w.paidMinutes) : "—"}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between gap-3">
            <Script>This month&rsquo;s money</Script>
            <a className="mk-text-btn" href="#budget">
              Budget <ArrowRight size={14} strokeWidth={1.75} aria-hidden />
            </a>
          </div>
          <dl className="wd-figures mt-5">
            <div>
              <dt>Earned from work</dt>
              <dd>{formatMoney(month.earnedCents)}</dd>
            </div>
            <div>
              <dt>Still to come</dt>
              <dd>{formatMoney(month.scheduledCents)}</dd>
            </div>
            <div>
              <dt>Spent</dt>
              <dd>{formatMoney(month.spentCents)}</dd>
            </div>
            <div>
              <dt>Net so far</dt>
              <dd className={month.netCents < 0 ? "is-negative" : "is-positive"}>{formatMoney(month.netCents)}</dd>
            </div>
          </dl>
          {month.plannedCents > 0 && (
            <div className="mt-5">
              <p className="mk-hint mb-2">
                {formatMoney(month.spentCents, { whole: true })} of {formatMoney(month.plannedCents, { whole: true })} planned
              </p>
              <ProgressBar
                value={(month.spentCents / month.plannedCents) * 100}
                label="Spending against plan"
                tone={month.spentCents > month.plannedCents ? "warn" : "brand"}
              />
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
