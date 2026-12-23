"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { AddRow, Button, Chip, Field, IconButton, Panel, ProgressBar, RemoveButton, Script, SectionHeader, Stat, TextButton } from "@/app/_kit/ui";
import * as A from "../lib/actions";
import { addMonths, formatDayShort, formatDuration, formatMonth, inMonth, monthOf } from "../lib/dates";
import { formatMoney, parseMoney, percent } from "../lib/money";
import type { AppState } from "../lib/schema";
import { monthSummary } from "../lib/selectors";
import { update } from "../lib/store";
import { MoneyInput } from "../components/MoneyInput";

export default function BudgetView({ s, today }: { s: AppState; today: string }) {
  const [month, setMonth] = useState(monthOf(today));
  const m = monthSummary(s, month);
  const txns = s.txns.filter((t) => inMonth(t.date, month)).sort((a, b) => b.date.localeCompare(a.date));
  const catName = (id: string | null) => s.categories.find((c) => c.id === id)?.name ?? "Uncategorized";

  return (
    <section aria-labelledby="section-title">
      <SectionHeader
        id="section-title"
        eyebrow="Budget"
        title="Money"
        lede="Your pay comes straight from the calendar: sessions you mark done count as earned. Add what you spend, set a plan per category, and watch the car fund grow."
      />

      <div className="wd-weekbar">
        <div className="flex items-center gap-1">
          <IconButton label="Previous month" onClick={() => setMonth(addMonths(month, -1))}>
            <ChevronLeft size={18} strokeWidth={1.75} aria-hidden />
          </IconButton>
          <IconButton label="Next month" onClick={() => setMonth(addMonths(month, 1))}>
            <ChevronRight size={18} strokeWidth={1.75} aria-hidden />
          </IconButton>
          <p className="wd-weekbar-range font-display" aria-live="polite">
            {formatMonth(month)}
          </p>
          {month !== monthOf(today) && (
            <TextButton className="ml-3" onClick={() => setMonth(monthOf(today))}>
              This month
            </TextButton>
          )}
        </div>
      </div>

      <Panel tone="feature" className="mt-5">
        <div className="wd-kpis">
          <Stat label="Earned from work" value={formatMoney(m.earnedCents, { whole: true })} />
          <Stat label="Other income" value={formatMoney(m.otherIncomeCents, { whole: true })} />
          <Stat label="Spent" value={formatMoney(m.spentCents, { whole: true })} />
          <Stat label="Net" value={formatMoney(m.netCents, { whole: true })} accent />
        </div>
        <p className="mk-hint mt-5">
          {m.scheduledCents > 0 && `${formatMoney(m.scheduledCents)} more is booked this month and counts once those sessions are marked done. `}
          {s.settings.hourlyCents === 0 && (
            <>
              Add your hourly rate in <a href="#settings">Settings</a> so work pay shows up here.
            </>
          )}
        </p>
      </Panel>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-5">
          <AddMoney s={s} month={month} today={today} />

          <Panel>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Script>Plan by category</Script>
              <span className="mk-hint" aria-live="polite">
                {formatMoney(m.leftToSpendCents)} left of {formatMoney(m.plannedCents)} planned
              </span>
            </div>
            <ul className="mt-4">
              {m.lines.map((l) => (
                <li key={l.id ?? "none"} className="wd-line">
                  <div className="wd-line-top">
                    <span className="wd-line-name">{l.name}</span>
                    <span className="wd-amount">{formatMoney(l.spentCents)}</span>
                    {l.id ? (
                      <span className="wd-line-edit">
                        <MoneyInput
                          cents={l.plannedCents}
                          label={`Planned for ${l.name}`}
                          placeholder="Plan"
                          onCommit={(c) => update((st) => A.saveCategory(st, l.id!, { plannedCents: c }))}
                        />
                        <RemoveButton
                          label={`Remove category ${l.name}`}
                          onClick={() => update((st) => A.removeCategory(st, l.id!), { undo: `Removed ${l.name}.` })}
                        />
                      </span>
                    ) : (
                      <span className="wd-line-edit mk-hint">Not in a category</span>
                    )}
                  </div>
                  {l.plannedCents > 0 && <ProgressBar value={l.pct} label={`${l.name}: spent against plan`} tone={l.pct > 100 ? "warn" : "brand"} />}
                </li>
              ))}
            </ul>
            <AddRow label="New category" placeholder="Gym, pets, gifts…" onAdd={(name) => update((st) => A.addCategory(st, name))} />
          </Panel>

          <Panel>
            <Script>Transactions</Script>
            {txns.length ? (
              <ul className="mt-3">
                {txns.map((t) => (
                  <li key={t.id} className="mk-row">
                    <span className="mk-count w-16 flex-none">{formatDayShort(t.date).replace(/^\w+, /, "")}</span>
                    <span className="min-w-0 flex-1">
                      {t.note || (t.type === "income" ? "Income" : catName(t.categoryId))}
                      {t.type === "expense" && t.note && <span className="mk-hint"> · {catName(t.categoryId)}</span>}
                    </span>
                    <span className={`wd-amount ${t.type === "income" ? "is-positive" : ""}`}>
                      {t.type === "income" ? "+" : "−"}
                      {formatMoney(t.cents)}
                    </span>
                    <RemoveButton
                      label={`Remove ${t.note || "transaction"}`}
                      onClick={() => update((st) => A.removeTxn(st, t.id), { undo: "Transaction removed." })}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mk-hint mt-3">Nothing added for {formatMonth(month)} yet.</p>
            )}
          </Panel>
        </div>

        <div className="grid content-start gap-5">
          <Panel>
            <Script>Work this month</Script>
            <dl className="wd-figures mt-4">
              <div>
                <dt>Paid hours booked</dt>
                <dd>{formatDuration(m.workMinutes)}</dd>
              </div>
              <div>
                <dt>Miles driven</dt>
                <dd>{m.miles}</dd>
              </div>
              <div>
                <dt>Mileage value</dt>
                <dd>{formatMoney(m.mileageCents)}</dd>
              </div>
              <div>
                <dt>Owed to me</dt>
                <dd className={m.owedCents ? "is-positive" : ""}>{formatMoney(m.owedCents)}</dd>
              </div>
            </dl>
            <p className="mk-hint mt-4">
              Mileage at {s.settings.mileageRate}¢ a mile; check the current IRS rate and your own situation before claiming it. &ldquo;Owed to me&rdquo; is
              product you paid for on client projects and haven&rsquo;t been paid back for yet (all months).
            </p>
          </Panel>

          <Goals s={s} />
        </div>
      </div>
    </section>
  );
}

function AddMoney({ s, month, today }: { s: AppState; month: string; today: string }) {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState(s.categories[0]?.id ?? "");
  const [note, setNote] = useState("");
  const defaultDate = inMonth(today, month) ? today : `${month}-01`;
  const [date, setDate] = useState(defaultDate);
  const [error, setError] = useState("");
  const shownDate = inMonth(date, month) ? date : defaultDate;

  return (
    <Panel>
      <Script>Add money in or out</Script>
      <form
        className="mt-4 grid gap-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const cents = parseMoney(amount);
          if (cents === null || cents === 0) return setError("Add an amount, like 42.50.");
          update((st) =>
            A.addTxn(st, { date: shownDate, type, cents, categoryId: type === "expense" ? categoryId || null : null, note: note.trim().slice(0, 200) }),
          );
          setAmount("");
          setNote("");
          setError("");
        }}
      >
        <div className="flex gap-2" role="group" aria-label="Money in or out">
          <Chip on={type === "expense"} onClick={() => setType("expense")}>
            Spent
          </Chip>
          <Chip on={type === "income"} onClick={() => setType("income")}>
            Income
          </Chip>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Amount">
            {(id) => (
              <span className="wd-money">
                <span aria-hidden className="wd-money-sign">
                  $
                </span>
                <input id={id} className="mk-input" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </span>
            )}
          </Field>
          <Field label="Date">
            {(id) => (
              <input
                id={id}
                type="date"
                className="mk-input"
                value={shownDate}
                min={`${month}-01`}
                max={`${month}-31`}
                onChange={(e) => setDate(e.target.value)}
              />
            )}
          </Field>
          {type === "expense" && (
            <Field label="Category">
              {(id) => (
                <select id={id} className="mk-input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  {s.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  <option value="">Uncategorized</option>
                </select>
              )}
            </Field>
          )}
          <Field label="Note">
            {(id) => (
              <input
                id={id}
                className="mk-input"
                value={note}
                maxLength={200}
                placeholder={type === "income" ? "Bonus, side job…" : "Gas, groceries…"}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
          </Field>
        </div>
        <p className="mk-error-text min-h-5 text-sm" role="alert">
          {error}
        </p>
        <div>
          <Button type="submit" icon={<Plus size={16} strokeWidth={1.75} aria-hidden />}>
            {type === "income" ? "Add income" : "Add spending"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

function Goals({ s }: { s: AppState }) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [amounts, setAmounts] = useState<Record<string, string>>({});

  return (
    <Panel>
      <Script>Savings goals</Script>
      <ul className="mt-4 grid gap-5">
        {s.goals.map((g) => {
          const pct = percent(g.savedCents, g.targetCents);
          const add = (sign: 1 | -1) => {
            const cents = parseMoney(amounts[g.id] ?? "");
            if (!cents) return;
            update((st) => A.contributeToGoal(st, g.id, sign * cents));
            setAmounts({ ...amounts, [g.id]: "" });
          };
          return (
            <li key={g.id}>
              <div className="wd-line-top">
                <span className="wd-line-name">{g.name}</span>
                <span className="wd-amount">
                  {formatMoney(g.savedCents, { whole: true })}
                  {g.targetCents > 0 && <span className="mk-hint"> / {formatMoney(g.targetCents, { whole: true })}</span>}
                </span>
              </div>
              <ProgressBar value={pct} label={`${g.name}: saved toward goal`} />
              <div className="mt-2 flex items-center gap-2">
                <span className="wd-money flex-1">
                  <span aria-hidden className="wd-money-sign">
                    $
                  </span>
                  <input
                    className="mk-input"
                    inputMode="decimal"
                    placeholder="Amount"
                    aria-label={`Amount for ${g.name}`}
                    value={amounts[g.id] ?? ""}
                    onChange={(e) => setAmounts({ ...amounts, [g.id]: e.target.value })}
                  />
                </span>
                <TextButton onClick={() => add(1)}>Add</TextButton>
                <TextButton onClick={() => add(-1)}>Take out</TextButton>
                <IconButton label={`Remove goal ${g.name}`} onClick={() => update((st) => A.removeGoal(st, g.id), { undo: `Removed ${g.name}.` })}>
                  <Trash2 size={15} strokeWidth={1.75} aria-hidden />
                </IconButton>
              </div>
            </li>
          );
        })}
      </ul>
      <form
        className="mt-5 grid gap-3 sm:grid-cols-[1fr_8rem_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          const cents = parseMoney(target);
          if (!name.trim() || !cents) return;
          update((st) => A.addGoal(st, name.trim(), cents));
          setName("");
          setTarget("");
        }}
      >
        <input className="mk-input" aria-label="Goal name" placeholder="New goal" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
        <span className="wd-money">
          <span aria-hidden className="wd-money-sign">
            $
          </span>
          <input
            className="mk-input"
            aria-label="Goal target"
            inputMode="decimal"
            placeholder="Target"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
        </span>
        <button type="submit" className="mk-add-btn min-h-12" aria-label="Add goal" title="Add goal">
          <Plus size={18} strokeWidth={1.75} aria-hidden />
        </button>
      </form>
    </Panel>
  );
}
