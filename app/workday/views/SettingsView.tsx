"use client";

import { RotateCcw, Sparkles } from "lucide-react";
import { BackupPanel } from "@/app/_kit/BackupPanel";
import { Chip, Field, Panel, Script, SectionHeader, TextButton } from "@/app/_kit/ui";
import * as A from "../lib/actions";
import { EVENT_KINDS } from "../lib/content";
import { startOfWeek } from "../lib/dates";
import { backupFileName, parseBackup, seedState, serializeBackup, type AppState } from "../lib/schema";
import { replaceState, update } from "../lib/store";
import { MoneyInput } from "../components/MoneyInput";

export default function SettingsView({ s, today }: { s: AppState; today: string }) {
  return (
    <section aria-labelledby="section-title">
      <SectionHeader
        id="section-title"
        eyebrow="Settings"
        title="Make it yours"
        lede="Your rate and mileage drive every pay and budget figure in the app. Nothing here leaves this device."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <Script>Work</Script>
          <div className="mt-5 grid gap-5">
            <Field label="Where I work">
              {(id) => (
                <input
                  id={id}
                  className="mk-input"
                  defaultValue={s.settings.workplace}
                  maxLength={80}
                  onBlur={(e) => update((st) => A.setSettings(st, { workplace: e.target.value.trim() }))}
                />
              )}
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Hourly rate">
                {(id) => <MoneyInput id={id} cents={s.settings.hourlyCents} onCommit={(c) => update((st) => A.setSettings(st, { hourlyCents: c }))} />}
              </Field>
              <Field label="Mileage rate (cents a mile)" hint="Check the current IRS standard rate.">
                {(id) => (
                  <input
                    id={id}
                    className="mk-input"
                    inputMode="decimal"
                    defaultValue={String(s.settings.mileageRate)}
                    onBlur={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v) && v >= 0 && v <= 1000) update((st) => A.setSettings(st, { mileageRate: Math.round(v * 10) / 10 }));
                    }}
                  />
                )}
              </Field>
            </div>
          </div>
        </Panel>

        <Panel>
          <Script>Calendar</Script>
          <p className="mk-hint mt-4 mb-2">Week starts on</p>
          <div className="flex gap-2" role="group" aria-label="Week starts on">
            <Chip on={s.settings.weekStart === 1} onClick={() => update((st) => A.setSettings(st, { weekStart: 1 }))}>
              Monday
            </Chip>
            <Chip on={s.settings.weekStart === 0} onClick={() => update((st) => A.setSettings(st, { weekStart: 0 }))}>
              Sunday
            </Chip>
          </div>
          <p className="mk-hint mt-6 mb-2">Paid at my hourly rate</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Kinds of entry that are paid">
            {EVENT_KINDS.map((k) => (
              <Chip key={k.key} on={s.settings.paidKinds.includes(k.key)} onClick={() => update((st) => A.togglePaidKind(st, k.key))}>
                {k.label}
              </Chip>
            ))}
          </div>
        </Panel>
      </div>

      <BackupPanel state={s} serialize={serializeBackup} parse={parseBackup} replace={replaceState} fileName={backupFileName} />

      <Panel className="mt-5">
        <Script className="text-xl">Try it out, or start over</Script>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <TextButton onClick={() => update((st) => A.addExampleWeek(st, startOfWeek(today, 1)), { undo: "Added an example week." })}>
            <Sparkles size={14} strokeWidth={1.75} aria-hidden /> Add an example week
          </TextButton>
          <TextButton className="mk-danger" onClick={() => replaceState(seedState(), "Started fresh. Everything was cleared.")}>
            <RotateCcw size={14} strokeWidth={1.75} aria-hidden /> Start fresh
          </TextButton>
        </div>
        <p className="mk-hint mt-3">Starting fresh clears everything on this device. You can undo it for a few seconds; download a backup first to be safe.</p>
      </Panel>
    </section>
  );
}
