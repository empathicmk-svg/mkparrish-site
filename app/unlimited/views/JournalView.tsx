"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import * as A from "../lib/actions";
import { PROMPTS } from "../lib/content";
import { BackupPanel } from "@/app/_kit/BackupPanel";
import { Button, Eyebrow, Panel, RemoveButton, Script } from "@/app/_kit/ui";
import { backupFileName } from "../lib/backup";
import { parseBackup, serializeBackup, type AppState } from "../lib/schema";
import { readDraft, replaceState, update, writeDraft } from "../lib/store";

const formatDate = (at: number) => new Date(at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });

export default function JournalView({ s }: { s: AppState }) {
  const [prompt, setPrompt] = useState(() => new Date().getDate() % PROMPTS.length);
  const [text, setText] = useState(() => (typeof window === "undefined" ? "" : readDraft("journal")));
  const [grateful, setGrateful] = useState("");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState("");
  const entries = A.searchJournal(s.journal, query);

  const save = () => {
    if (!text.trim()) return;
    update((st) => A.addEntry(st, { p: PROMPTS[prompt], t: text, g: grateful }));
    setText("");
    setGrateful("");
    writeDraft("journal", "");
    setSaved("Entry saved.");
  };

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel tone="feature">
          <Eyebrow>Journal · tonight&rsquo;s prompt</Eyebrow>
          <h2 id="section-title" tabIndex={-1} className="mk-prompt font-serif">
            {PROMPTS[prompt]}
          </h2>
          <form
            className="mt-6 grid gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <div className="mk-field">
              <label htmlFor="journal-text">Write freely</label>
              <textarea
                id="journal-text"
                className="mk-input min-h-52"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setSaved("");
                  writeDraft("journal", e.target.value);
                }}
              />
            </div>
            <div className="mk-field">
              <label htmlFor="journal-grateful">Three things I&rsquo;m grateful for</label>
              <input
                id="journal-grateful"
                className="mk-input"
                value={grateful}
                maxLength={500}
                placeholder="A laugh, my coffee, a quiet morning"
                onChange={(e) => setGrateful(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={!text.trim()}>
                Save entry
              </Button>
              <Button variant="ghost" onClick={() => setPrompt((prompt + 1) % PROMPTS.length)} icon={<RefreshCw size={15} strokeWidth={1.75} aria-hidden />}>
                New prompt
              </Button>
              <span className="mk-body-sm" aria-live="polite">
                {saved}
              </span>
            </div>
          </form>
        </Panel>
        <Panel>
          <div className="flex items-baseline justify-between gap-3">
            <Script>Past entries</Script>
            <span className="mk-count">{s.journal.length}</span>
          </div>
          <input
            className="mk-input mt-4"
            type="search"
            placeholder="Search my journal"
            aria-label="Search my journal"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="mt-2">
            {entries.map((j) => (
              <article key={j.id} className="mk-entry">
                <div className="flex items-center justify-between gap-3">
                  <time dateTime={new Date(j.at).toISOString()} className="mk-entry-date">
                    {formatDate(j.at)}
                  </time>
                  <RemoveButton
                    label={`Delete entry from ${formatDate(j.at)}`}
                    onClick={() => update((st) => A.removeEntry(st, j.id), { undo: "Journal entry deleted." })}
                  />
                </div>
                {j.p && <p className="mk-entry-prompt font-serif">{j.p}</p>}
                <p className="mk-body mt-2 whitespace-pre-wrap">{j.t}</p>
                {j.g && <p className="mk-entry-grateful mt-2">Grateful for: {j.g}</p>}
              </article>
            ))}
            {!entries.length && (
              <p className="mk-body-sm mt-5">
                {query ? "No entries match that search." : "Your entries will appear here. The first one is the hardest. Just start."}
              </p>
            )}
          </div>
        </Panel>
      </div>
      <BackupPanel state={s} serialize={serializeBackup} parse={parseBackup} replace={replaceState} fileName={backupFileName} />
    </>
  );
}
