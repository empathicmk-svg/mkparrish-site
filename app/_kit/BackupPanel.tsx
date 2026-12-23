"use client";

import { useRef, useState } from "react";
import { ClipboardCopy, Download, Upload } from "lucide-react";
import { BackupFormatError, FutureVersionError } from "./codec";
import { downloadText, readTextFile } from "./download";
import { Button, Panel, Script, TextButton } from "./ui";

export type BackupPanelProps<T> = {
  state: T;
  serialize: (state: T) => string;
  /** Text to state; throws BackupFormatError or FutureVersionError. */
  parse: (text: string) => T;
  /** Replace the app's state (undoably). */
  replace: (state: T) => void;
  fileName: () => string;
};

/** Download, restore and copy backups: the one way data moves between devices. */
export function BackupPanel<T>({ state, serialize, parse, replace, fileName }: BackupPanelProps<T>) {
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [pasted, setPasted] = useState("");
  const [showPaste, setShowPaste] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const restore = (text: string) => {
    try {
      replace(parse(text));
      setPasted("");
      setShowPaste(false);
      setMessage({ text: "Backup restored. Changed your mind? Use Undo below." });
    } catch (e) {
      const text =
        e instanceof FutureVersionError
          ? "That backup came from a newer version of the app. Refresh the page and try again."
          : e instanceof BackupFormatError
            ? e.message
            : "Couldn't read that backup.";
      setMessage({ text, error: true });
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(serialize(state));
      setMessage({ text: "Copied. Paste it somewhere safe, like a note to yourself." });
    } catch {
      setMessage({ text: "This browser blocked copying. Use Download instead.", error: true });
    }
  };

  return (
    <Panel className="mt-5">
      <Script className="text-xl">Keep my data safe</Script>
      <p className="mk-body mt-2 max-w-[70ch]">
        Everything you write is saved only in this browser, on this device. Nothing is sent to the website. Download a backup now and then, and use it to move
        to a new phone or computer.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onClick={() => downloadText(fileName(), serialize(state), "application/json")} icon={<Download size={16} strokeWidth={1.75} aria-hidden />}>
          Download backup
        </Button>
        <Button variant="ghost" onClick={() => fileRef.current?.click()} icon={<Upload size={16} strokeWidth={1.75} aria-hidden />}>
          Restore from file
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              restore(await readTextFile(file));
            } catch (err) {
              setMessage({ text: err instanceof Error ? err.message : "Couldn't read that file.", error: true });
            }
          }}
        />
        <TextButton onClick={copy}>
          <ClipboardCopy size={14} strokeWidth={1.75} aria-hidden /> Copy as text
        </TextButton>
        <TextButton onClick={() => setShowPaste(!showPaste)} aria-expanded={showPaste} aria-controls="backup-paste">
          Paste a backup
        </TextButton>
      </div>
      <p className={`mt-3 text-sm ${message?.error ? "mk-error-text" : "mk-body-sm"}`} role={message?.error ? "alert" : "status"}>
        {message?.text}
      </p>
      {showPaste && (
        <div id="backup-paste" className="mk-field mt-3">
          <label htmlFor="backup-text">Backup text</label>
          <textarea id="backup-text" className="mk-input min-h-24 font-mono text-xs" value={pasted} onChange={(e) => setPasted(e.target.value)} />
          <Button variant="ghost" className="mt-3" onClick={() => restore(pasted)} disabled={!pasted.trim()}>
            Restore
          </Button>
        </div>
      )}
    </Panel>
  );
}
