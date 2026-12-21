"use client";

import { useSaveStatus } from "../lib/store";

/** Quiet "Saved on this device" line in the header, so people trust the app with their words. */
export default function SaveIndicator() {
  const s = useSaveStatus();
  const text =
    s.kind === "pending"
      ? "Saving…"
      : s.kind === "saved"
        ? "Saved on this device"
        : s.kind === "error"
          ? "Not saved"
          : s.kind === "readonly"
            ? "Read-only"
            : "Private to this device";
  return (
    <span className={`unl-save ${s.kind === "error" || s.kind === "readonly" ? "is-error" : ""}`} aria-live="off">
      <span className="unl-save-dot" aria-hidden />
      {text}
    </span>
  );
}
