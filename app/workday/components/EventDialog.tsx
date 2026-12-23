"use client";

import { useRef, useState } from "react";
import { CalendarPlus, Trash2 } from "lucide-react";
import { downloadText } from "@/app/_kit/download";
import { Button, Eyebrow, Field, Script, TextButton } from "@/app/_kit/ui";
import * as A from "../lib/actions";
import { EVENT_KINDS, type EventKind } from "../lib/content";
import { formatDayLong, isDayKey, parseTime, toTimeInput } from "../lib/dates";
import { buildIcs } from "../lib/ics";
import { parseMoney, toMoneyInput } from "../lib/money";
import type { AppState, CalEvent } from "../lib/schema";
import { update } from "../lib/store";

export type Editing = { mode: "new"; draft: A.EventDraft } | { mode: "edit"; event: CalEvent };

const REPEAT = [
  [1, "Doesn't repeat"],
  [2, "Weekly, 2 weeks"],
  [4, "Weekly, 4 weeks"],
  [8, "Weekly, 8 weeks"],
  [12, "Weekly, 12 weeks"],
] as const;

/**
 * Add or edit one calendar entry in a native modal <dialog>: the browser
 * handles the focus trap, Escape to close and returning focus to the opener.
 */
export default function EventDialog({ editing, s, onClose }: { editing: Editing; s: AppState; onClose: () => void }) {
  const initial = editing.mode === "edit" ? editing.event : editing.draft;
  const [title, setTitle] = useState(initial.title);
  const [kind, setKind] = useState<EventKind>(initial.kind);
  const [projectId, setProjectId] = useState(initial.projectId ?? "");
  const [date, setDate] = useState(initial.date);
  const [start, setStart] = useState(toTimeInput(initial.start));
  const [end, setEnd] = useState(toTimeInput(initial.end));
  const [miles, setMiles] = useState(initial.miles ? String(initial.miles) : "");
  const [tips, setTips] = useState(initial.tipsCents ? toMoneyInput(initial.tipsCents) : "");
  const [notes, setNotes] = useState(initial.notes);
  const [done, setDone] = useState(initial.done);
  const [weeks, setWeeks] = useState(1);
  const [error, setError] = useState("");

  const ref = useRef<HTMLDialogElement | null>(null);
  const attach = (el: HTMLDialogElement | null) => {
    ref.current = el;
    if (el && !el.open) el.showModal();
  };
  const close = () => ref.current?.close();
  const projects = s.projects.filter((p) => p.stage !== "done" || p.id === initial.projectId);

  /** Validate the form into an entry, or explain what's wrong. */
  const read = (): A.EventDraft | null => {
    const startMin = parseTime(start);
    const endMin = end === "00:00" ? 1440 : parseTime(end);
    const milesNum = miles.trim() === "" ? 0 : Number(miles);
    const tipsCents = tips.trim() === "" ? 0 : parseMoney(tips);
    if (!title.trim()) return fail("Give it a name.");
    if (!isDayKey(date)) return fail("Pick a date.");
    if (startMin === null || endMin === null) return fail("Pick a start and end time.");
    if (endMin <= startMin) return fail("The end time has to be after the start time.");
    if (!Number.isFinite(milesNum) || milesNum < 0 || milesNum > 2000) return fail("Miles should be a number, like 12.5.");
    if (tipsCents === null) return fail("Tips should be an amount, like 20 or 20.00.");
    return {
      title: title.trim().slice(0, 160),
      kind,
      projectId: projectId || null,
      date,
      start: startMin,
      end: endMin,
      miles: Math.round(milesNum * 10) / 10,
      tipsCents,
      notes: notes.slice(0, 5000),
      done,
    };
  };
  const fail = (msg: string) => {
    setError(msg);
    return null;
  };

  const save = () => {
    const draft = read();
    if (!draft) return;
    if (editing.mode === "edit") update((st) => A.saveEvent(st, { ...draft, id: editing.event.id }));
    else update((st) => A.addEvent(st, draft, weeks));
    close();
  };

  const remove = () => {
    if (editing.mode !== "edit") return;
    update((st) => A.removeEvent(st, editing.event.id), { undo: `Removed "${editing.event.title}".` });
    close();
  };

  const exportOne = () => {
    if (editing.mode !== "edit") return;
    const e = editing.event;
    const ics = buildIcs([e], {
      calendarName: "Workday",
      workplace: s.settings.workplace,
      clientFor: (x) => s.projects.find((p) => p.id === x.projectId)?.client ?? null,
    });
    downloadText(`${e.date}-${e.title.replace(/[^\w]+/g, "-").toLowerCase()}.ics`, ics, "text/calendar");
  };

  return (
    <dialog ref={attach} onClose={onClose} aria-labelledby="event-dialog-title" className="mk-dialog">
      <form
        className="p-6 md:p-8"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <Eyebrow>{isDayKey(date) ? formatDayLong(date) : "Calendar"}</Eyebrow>
        <Script as="h3" className="text-3xl">
          <span id="event-dialog-title">{editing.mode === "edit" ? "Edit entry" : "New entry"}</span>
        </Script>

        <div className="mt-6 grid gap-5">
          <Field label="What is it?">
            {(id) => (
              <input
                id={id}
                className="mk-input"
                value={title}
                maxLength={160}
                placeholder="Closet session, consult, gym…"
                autoFocus={editing.mode === "new"}
                onChange={(e) => setTitle(e.target.value)}
              />
            )}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Kind">
              {(id) => (
                <select id={id} className="mk-input" value={kind} onChange={(e) => setKind(e.target.value as EventKind)}>
                  {EVENT_KINDS.map((k) => (
                    <option key={k.key} value={k.key}>
                      {k.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Client project">
              {(id) => (
                <select id={id} className="mk-input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                  <option value="">None</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.client}
                      {p.space ? ` · ${p.space}` : ""}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Date">{(id) => <input id={id} type="date" className="mk-input" value={date} onChange={(e) => setDate(e.target.value)} />}</Field>
            <Field label="Starts">
              {(id) => <input id={id} type="time" step={300} className="mk-input" value={start} onChange={(e) => setStart(e.target.value)} />}
            </Field>
            <Field label="Ends">
              {(id) => <input id={id} type="time" step={300} className="mk-input" value={end} onChange={(e) => setEnd(e.target.value)} />}
            </Field>
          </div>

          {editing.mode === "new" && (
            <Field label="Repeat">
              {(id) => (
                <select id={id} className="mk-input" value={weeks} onChange={(e) => setWeeks(Number(e.target.value))}>
                  {REPEAT.map(([n, label]) => (
                    <option key={n} value={n}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Miles driven">
              {(id) => <input id={id} className="mk-input" inputMode="decimal" value={miles} placeholder="0" onChange={(e) => setMiles(e.target.value)} />}
            </Field>
            <Field label="Tips">
              {(id) => (
                <span className="wd-money">
                  <span aria-hidden className="wd-money-sign">
                    $
                  </span>
                  <input id={id} className="mk-input" inputMode="decimal" value={tips} placeholder="0.00" onChange={(e) => setTips(e.target.value)} />
                </span>
              )}
            </Field>
          </div>

          <Field label="Notes">
            {(id) => (
              <textarea
                id={id}
                className="mk-input min-h-20"
                value={notes}
                maxLength={5000}
                placeholder="Address, gate code, what to bring…"
                onChange={(e) => setNotes(e.target.value)}
              />
            )}
          </Field>

          <label className={`mk-check ${done ? "is-done" : ""}`}>
            <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
            <span>Done (counts toward pay earned)</span>
          </label>
        </div>

        <p className="mk-error-text mt-4 min-h-6 text-sm" role="alert">
          {error}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit">{editing.mode === "edit" ? "Save" : "Add to calendar"}</Button>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          {editing.mode === "edit" && (
            <>
              <TextButton onClick={exportOne}>
                <CalendarPlus size={14} strokeWidth={1.75} aria-hidden /> Add to my phone calendar
              </TextButton>
              <TextButton className="mk-danger ml-auto" onClick={remove}>
                <Trash2 size={14} strokeWidth={1.75} aria-hidden /> Delete
              </TextButton>
            </>
          )}
        </div>
      </form>
    </dialog>
  );
}
