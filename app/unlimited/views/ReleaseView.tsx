"use client";

import { useState } from "react";
import { Feather } from "lucide-react";
import * as A from "../lib/actions";
import { usePrefersReducedMotion } from "../lib/hooks";
import type { AppState } from "../lib/schema";
import { readDraft, update, writeDraft } from "../lib/store";
import { AddRow, Button, Eyebrow, Panel, RemoveButton, Script, Tag, TextButton } from "../components/ui";

export default function ReleaseView({ s }: { s: AppState }) {
  const [letter, setLetter] = useState(() => (typeof window === "undefined" ? "" : readDraft("letter")));
  const [flying, setFlying] = useState(false);
  const [message, setMessage] = useState("");
  const reduceMotion = usePrefersReducedMotion();

  const release = () => {
    if (!letter.trim() || flying) return;
    setFlying(true);
    window.setTimeout(
      () => {
        setLetter("");
        writeDraft("letter", "");
        setFlying(false);
        update(A.countLetter);
        setMessage("Released. You don't have to carry that anymore.");
      },
      reduceMotion ? 0 : 1200,
    );
  };

  return (
    <div className="unl-release p-6 md:p-12">
      <Eyebrow>Let go</Eyebrow>
      <h2 id="section-title" tabIndex={-1} className="unl-release-title font-serif">
        The tears, the fights, the love that will always remain.
      </h2>
      <div className="unl-lede mb-10 mt-5">
        Name what you&rsquo;re leaving. Write what you&rsquo;re keeping. Then let it go. Released things stay here, softly crossed out, as proof of how far
        you&rsquo;ve come.
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel>
          <Script>What I&rsquo;m leaving behind</Script>
          <ul className="mt-3">
            {s.rel.map((r) => (
              <li key={r.id} className="unl-row">
                <span className={`min-w-0 flex-1 ${r.x ? "unl-struck" : ""}`}>{r.t}</span>
                {r.x ? <Tag accent>Released</Tag> : <TextButton onClick={() => update((st) => A.releaseItem(st, r.id))}>Let go</TextButton>}
                <RemoveButton label={`Delete: ${r.t}`} onClick={() => update((st) => A.removeRelease(st, r.id), { undo: `Deleted "${r.t}".` })} />
              </li>
            ))}
          </ul>
          <AddRow placeholder="A place, a person, a habit, a fear" label="Something I'm leaving behind" onAdd={(t) => update((st) => A.addRelease(st, t))} />
        </Panel>
        <Panel>
          <Script>A letter I&rsquo;ll never send</Script>
          <div className="unl-field mt-4">
            <label htmlFor="letter">Say everything. Nobody reads this but you.</label>
            <textarea
              id="letter"
              value={letter}
              onChange={(e) => {
                setLetter(e.target.value);
                writeDraft("letter", e.target.value);
              }}
              className={`unl-input unl-letter min-h-56 ${flying ? "is-flying" : ""}`}
            />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Button onClick={release} disabled={!letter.trim() || flying} icon={<Feather size={16} strokeWidth={1.75} aria-hidden />}>
              Release it
            </Button>
            <span className="unl-body-sm" aria-live="polite">
              {message || (s.letters ? `${s.letters} letter${s.letters === 1 ? "" : "s"} released so far.` : "")}
            </span>
          </div>
        </Panel>
      </div>
      <div className="mt-12">
        <Eyebrow>What I keep forever</Eyebrow>
        <ul>
          {s.keeps.map((k, i) => (
            <li key={`${i}-${k}`} className="unl-keep">
              <span className="flex-1 font-serif">{k}</span>
              <RemoveButton label={`Delete: ${k}`} onClick={() => update((st) => A.removeKeep(st, i), { undo: "Deleted a keepsake." })} />
            </li>
          ))}
        </ul>
        <AddRow placeholder="Something beautiful I carry forward" label="Something I keep" button="Keep" onAdd={(t) => update((st) => A.addKeep(st, t))} />
      </div>
    </div>
  );
}
