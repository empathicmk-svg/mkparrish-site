"use client";

// Building blocks for /unlimited, in the MK Parrish design language: Bebas
// display type, Playfair italics, DM Sans text, square corners, obsidian
// surfaces and the petal-to-carmine signature gradient. Styling lives in
// unlimited.css; these components only choose the right classes and the right
// semantics (labels, roles, live regions).

import { useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ArrowUpRight, Plus, X } from "lucide-react";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`eyebrow mb-3 ${className}`}>{children}</p>;
}

export function SectionHeader({ eyebrow, title, lede, id }: { eyebrow: string; title: ReactNode; lede?: ReactNode; id?: string }) {
  return (
    <header className="mb-8 md:mb-10">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={id} tabIndex={-1} className="unl-title font-display">
        {title}
      </h2>
      {lede && <div className="unl-lede mt-4">{lede}</div>}
    </header>
  );
}

export function Script({ children, as: Tag = "h3", className = "" }: { children: ReactNode; as?: "h3" | "h4" | "div"; className?: string }) {
  return <Tag className={`unl-script font-serif ${className}`}>{children}</Tag>;
}

export function Panel({ children, className = "", tone = "default" }: { children: ReactNode; className?: string; tone?: "default" | "feature" }) {
  return <div className={`unl-panel ${tone === "feature" ? "unl-panel-feature" : ""} p-5 md:p-7 ${className}`}>{children}</div>;
}

/** Pass `decorative` when the percentage is already written next to the bar. */
export function ProgressBar({
  value,
  label,
  tone = "brand",
  decorative = false,
}: {
  value: number;
  label: string;
  tone?: "brand" | "warn";
  decorative?: boolean;
}) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  const a11y = decorative
    ? ({ "aria-hidden": true } as const)
    : ({ role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct } as const);
  return (
    <div className="unl-bar" {...a11y}>
      <div className={`unl-bar-fill ${tone === "warn" ? "is-warn" : ""}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Stat({ value, label, accent = false }: { value: ReactNode; label: string; accent?: boolean }) {
  return (
    <div>
      <p className="eyebrow mb-1">{label}</p>
      <div className={`unl-stat font-display ${accent ? "unl-gradient-text" : ""}`}>{value}</div>
    </div>
  );
}

export function CheckRow({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className={`unl-check ${checked ? "is-done" : ""}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost"; icon?: ReactNode };

export function Button({ variant = "primary", icon, children, className = "", type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={`${variant === "primary" ? "btn-primary" : "btn-ghost"} unl-btn ${className}`} {...rest}>
      {icon}
      <span>{children}</span>
    </button>
  );
}

export function TextButton({ children, className = "", type = "button", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`unl-text-btn ${className}`} {...rest}>
      {children}
    </button>
  );
}

/** Square icon button with a required accessible name. */
export function IconButton({ label, children, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={`unl-icon-btn ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <IconButton label={label} onClick={onClick}>
      <X size={16} strokeWidth={1.75} aria-hidden />
    </IconButton>
  );
}

export function Chip({ on, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { on: boolean }) {
  return (
    <button type="button" aria-pressed={on} className={`unl-chip ${on ? "is-on" : ""}`} {...rest}>
      {children}
    </button>
  );
}

export function Tag({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return <span className={`tag ${accent ? "tag-pink" : ""}`}>{children}</span>;
}

export type LinkRow = readonly [name: string, url: string, note: string];

export function LinkList({ rows }: { rows: readonly LinkRow[] }) {
  return (
    <ul className="unl-links">
      {rows.map(([name, url, note]) => (
        <li key={name}>
          <a href={url} target="_blank" rel="noopener noreferrer" className="group">
            <span className="unl-links-name">
              {name}
              <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden className="unl-links-icon" />
            </span>
            <span className="unl-links-note">{note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Field({ label, children, hint }: { label: string; hint?: ReactNode; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="unl-field">
      <label htmlFor={id}>{label}</label>
      {children(id)}
      {hint && <div className="unl-hint mt-2">{hint}</div>}
    </div>
  );
}

export function AddRow({ placeholder, label, onAdd, button = "Add" }: { placeholder: string; label: string; onAdd: (v: string) => void; button?: string }) {
  const [v, setV] = useState("");
  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.trim()) return;
        onAdd(v.trim());
        setV("");
      }}
    >
      <input className="unl-input" value={v} placeholder={placeholder} aria-label={label} maxLength={500} onChange={(e) => setV(e.target.value)} />
      <button type="submit" className="unl-add-btn" aria-label={`${button}: ${label}`} title={button}>
        <Plus size={18} strokeWidth={1.75} aria-hidden />
      </button>
    </form>
  );
}

export function Grid({ min, children, className = "" }: { min: number; children: ReactNode; className?: string }) {
  return (
    <div className={`grid gap-4 ${className}`} style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))` }}>
      {children}
    </div>
  );
}
