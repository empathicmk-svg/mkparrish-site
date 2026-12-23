"use client";

import { useState } from "react";
import { parseMoney, toMoneyInput } from "../lib/money";

/**
 * A dollar amount field that commits whole cents when it loses focus (or on
 * Enter). Invalid text is flagged and never committed. The field shows what
 * the person typed while they type, and the stored value otherwise.
 */
export function MoneyInput({
  id,
  cents,
  onCommit,
  label,
  className = "",
  placeholder = "0.00",
}: {
  id?: string;
  cents: number;
  onCommit: (cents: number) => void;
  /** Accessible name when there is no visible <label for>. */
  label?: string;
  className?: string;
  placeholder?: string;
}) {
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (cents ? toMoneyInput(cents) : "");
  const invalid = text !== null && text.trim() !== "" && parseMoney(text) === null;

  const commit = () => {
    if (text === null) return;
    const parsed = text.trim() === "" ? 0 : parseMoney(text);
    if (parsed !== null && parsed !== cents) onCommit(parsed);
    if (parsed !== null) setText(null);
  };

  return (
    <span className={`wd-money ${className}`}>
      <span aria-hidden className="wd-money-sign">
        $
      </span>
      <input
        id={id}
        className="mk-input"
        inputMode="decimal"
        autoComplete="off"
        aria-label={label}
        aria-invalid={invalid || undefined}
        value={shown}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
      />
    </span>
  );
}
