"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw, X } from "lucide-react";
import { dismissUndo, undoLast, useSaveStatus, useUndo } from "../lib/store";

const UNDO_MS = 8000;

/**
 * Bottom-of-screen notices: an Undo offer after a destructive change, and any
 * save problem. Errors stay until fixed; the undo offer times out.
 */
export default function StatusToast({ onBackup }: { onBackup: () => void }) {
  const undo = useUndo();
  const status = useSaveStatus();

  useEffect(() => {
    if (!undo) return;
    const t = window.setTimeout(dismissUndo, UNDO_MS);
    return () => window.clearTimeout(t);
  }, [undo]);

  const problem = status.kind === "error" || status.kind === "readonly" ? status.message : "";

  return (
    <div className="unl-toasts" aria-live="polite">
      {problem && (
        <div className="unl-toast is-error" role="alert">
          <AlertTriangle size={18} strokeWidth={1.75} aria-hidden className="flex-none" />
          <span className="flex-1">{problem}</span>
          {status.kind === "error" && (
            <button type="button" className="unl-toast-action" onClick={onBackup}>
              Download backup
            </button>
          )}
        </div>
      )}
      {undo && (
        <div className="unl-toast">
          <span className="flex-1">{undo.label}</span>
          <button type="button" className="unl-toast-action" onClick={undoLast}>
            <RotateCcw size={15} strokeWidth={1.75} aria-hidden /> Undo
          </button>
          <button type="button" className="unl-icon-btn" aria-label="Dismiss" onClick={dismissUndo}>
            <X size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
