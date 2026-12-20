"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { readRawStorage } from "../lib/store";

type Props = { children: ReactNode; resetKey: string };
type State = { error: Error | null; resetKey: string };

/**
 * If a section crashes, show a calm message with an escape hatch that saves
 * the person's raw data to a file, instead of a blank page. Switching sections
 * (a new resetKey) clears the error.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    return props.resetKey !== state.resetKey ? { error: null, resetKey: props.resetKey } : null;
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[unlimited] section crashed", error, info.componentStack);
  }

  private download = () => {
    const raw = readRawStorage() ?? "{}";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
    a.download = `me-unlimited-rescue-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="unl-panel p-8" role="alert">
        <p className="eyebrow mb-3">Something went wrong</p>
        <h2 className="unl-title font-display">This section hit a snag</h2>
        <p className="unl-lede mt-4">Your data is safe on this device. Try again, or download a copy of everything first.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-primary unl-btn" onClick={() => this.setState({ error: null })}>
            <span>Try again</span>
          </button>
          <button type="button" className="btn-ghost unl-btn" onClick={this.download}>
            <span>Download my data</span>
          </button>
        </div>
      </div>
    );
  }
}
