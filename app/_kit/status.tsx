"use client";

// Status UI for any app built on ./persist: the header's save indicator, the
// undo / save-problem toasts, and the per-section error boundary with its
// "download my data" escape hatch.

import { Component, useEffect, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw, X } from "lucide-react";
import { downloadText } from "./download";
import type { PersistentStore } from "./persist";

type AnyStore = Pick<PersistentStore<unknown>, "useSaveStatus" | "useUndo" | "undoLast" | "dismissUndo" | "readRawStorage">;

/** Quiet "Saved on this device" line in the header, so people trust the app with their words. */
export function SaveIndicator({ store }: { store: AnyStore }) {
  const s = store.useSaveStatus();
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
    <span className={`mk-save ${s.kind === "error" || s.kind === "readonly" ? "is-error" : ""}`} aria-live="off">
      <span className="mk-save-dot" aria-hidden />
      {text}
    </span>
  );
}

const UNDO_MS = 8000;

/**
 * Bottom-of-screen notices: an Undo offer after a destructive change, and any
 * save problem. Errors stay until fixed; the undo offer times out.
 */
export function StatusToast({ store, onBackup }: { store: AnyStore; onBackup: () => void }) {
  const undo = store.useUndo();
  const status = store.useSaveStatus();
  const { dismissUndo, undoLast } = store;

  useEffect(() => {
    if (!undo) return;
    const t = window.setTimeout(dismissUndo, UNDO_MS);
    return () => window.clearTimeout(t);
  }, [undo, dismissUndo]);

  const problem = status.kind === "error" || status.kind === "readonly" ? status.message : "";

  return (
    <div className="mk-toasts" aria-live="polite">
      {problem && (
        <div className="mk-toast is-error" role="alert">
          <AlertTriangle size={18} strokeWidth={1.75} aria-hidden className="flex-none" />
          <span className="flex-1">{problem}</span>
          {status.kind === "error" && (
            <button type="button" className="mk-toast-action" onClick={onBackup}>
              Download backup
            </button>
          )}
        </div>
      )}
      {undo && (
        <div className="mk-toast">
          <span className="flex-1">{undo.label}</span>
          <button type="button" className="mk-toast-action" onClick={undoLast}>
            <RotateCcw size={15} strokeWidth={1.75} aria-hidden /> Undo
          </button>
          <button type="button" className="mk-icon-btn" aria-label="Dismiss" onClick={dismissUndo}>
            <X size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

type BoundaryProps = { children: ReactNode; resetKey: string; store: AnyStore; rescueName: string };
type BoundaryState = { error: Error | null; resetKey: string };

/**
 * If a section crashes, show a calm message with an escape hatch that saves
 * the person's raw data to a file, instead of a blank page. Switching sections
 * (a new resetKey) clears the error.
 */
export class ErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<BoundaryState> {
    return { error };
  }

  static getDerivedStateFromProps(props: BoundaryProps, state: BoundaryState): Partial<BoundaryState> | null {
    return props.resetKey !== state.resetKey ? { error: null, resetKey: props.resetKey } : null;
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.rescueName}] section crashed`, error, info.componentStack);
  }

  private download = () => {
    const raw = this.props.store.readRawStorage() ?? "{}";
    downloadText(`${this.props.rescueName}-rescue-${new Date().toISOString().slice(0, 10)}.json`, raw, "application/json");
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mk-panel p-8" role="alert">
        <p className="eyebrow mb-3">Something went wrong</p>
        <h2 className="mk-title font-display">This section hit a snag</h2>
        <p className="mk-lede mt-4">Your data is safe on this device. Try again, or download a copy of everything first.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-primary mk-btn" onClick={() => this.setState({ error: null })}>
            <span>Try again</span>
          </button>
          <button type="button" className="btn-ghost mk-btn" onClick={this.download}>
            <span>Download my data</span>
          </button>
        </div>
      </div>
    );
  }
}
