"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import * as A from "../lib/actions";
import { photoToDataUrl, ImageError } from "../lib/image";
import type { Tile } from "../lib/schema";
import { update } from "../lib/store";
import { Button, Eyebrow, Field, Script, TextButton } from "@/app/_kit/ui";

/**
 * Edit one vision board tile in a native modal <dialog>: the browser handles
 * the focus trap, Escape to close and returning focus to the opener.
 */
export default function TileDialog({ tile, onClose }: { tile: Tile; onClose: () => void }) {
  const [draft, setDraft] = useState(tile);
  const [photoError, setPhotoError] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement | null>(null);
  const attach = (el: HTMLDialogElement | null) => {
    ref.current = el;
    if (el && !el.open) el.showModal();
  };
  const close = () => ref.current?.close();

  const save = () => {
    update((s) => A.saveTile(s, draft));
    close();
  };
  const remove = () => {
    update((s) => A.removeTile(s, tile.id), { undo: `Removed "${tile.title}".` });
    close();
  };

  return (
    <dialog ref={attach} onClose={onClose} aria-labelledby="tile-dialog-title" className="mk-dialog">
      <form
        className="p-6 md:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <Eyebrow>Make it mine</Eyebrow>
        <Script as="h3" className="text-3xl">
          <span id="tile-dialog-title">Edit this dream</span>
        </Script>
        <div className="mt-6 grid gap-5">
          <Field label="Dream">
            {(id) => (
              <input
                id={id}
                className="mk-input"
                value={draft.title}
                maxLength={120}
                required
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            )}
          </Field>
          <Field label="My very next step">
            {(id) => <input id={id} className="mk-input" value={draft.step} maxLength={300} onChange={(e) => setDraft({ ...draft, step: e.target.value })} />}
          </Field>
          <Field label="Why it matters to me">
            {(id) => (
              <textarea
                id={id}
                className="mk-input min-h-24"
                value={draft.why}
                maxLength={2000}
                onChange={(e) => setDraft({ ...draft, why: e.target.value })}
              />
            )}
          </Field>
          <Field label={`How close am I? ${draft.pct}%`}>
            {(id) => (
              <input
                id={id}
                type="range"
                min={0}
                max={100}
                step={5}
                value={draft.pct}
                className="mk-range"
                onChange={(e) => setDraft({ ...draft, pct: Number(e.target.value) })}
              />
            )}
          </Field>
          <Field
            label="My photo for this dream"
            hint={
              photoError ? (
                <span role="alert" className="mk-error-text">
                  {photoError}
                </span>
              ) : (
                "Stays on this device. Resized to keep your storage light."
              )
            }
          >
            {(id) => (
              <div className="flex flex-wrap items-center gap-4">
                <label htmlFor={id} className="mk-file-btn">
                  <ImagePlus size={16} strokeWidth={1.75} aria-hidden />
                  {busy ? "Processing…" : draft.img ? "Change photo" : "Add a photo"}
                </label>
                <input
                  id={id}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    setBusy(true);
                    setPhotoError("");
                    try {
                      const img = await photoToDataUrl(file);
                      setDraft((d) => ({ ...d, img }));
                    } catch (err) {
                      setPhotoError(err instanceof ImageError ? err.message : "Couldn't use that photo.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
                {draft.img && <TextButton onClick={() => setDraft({ ...draft, img: undefined })}>Use the illustration</TextButton>}
              </div>
            )}
          </Field>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <TextButton onClick={remove} className="mk-danger">
            <Trash2 size={15} strokeWidth={1.75} aria-hidden /> Remove
          </TextButton>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              Save
            </Button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
