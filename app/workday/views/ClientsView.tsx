"use client";

import { useState } from "react";
import { CalendarPlus, ChevronDown, Plus, Trash2 } from "lucide-react";
import { Button, Chip, Field, Panel, ProgressBar, RemoveButton, Script, SectionHeader, Tag, TextButton } from "@/app/_kit/ui";
import * as A from "../lib/actions";
import { STAGES, stageLabel, WORKDAY_START, type Stage } from "../lib/content";
import { formatDayShort, formatDuration, formatTime } from "../lib/dates";
import { formatMoney, parseMoney } from "../lib/money";
import type { AppState, Project } from "../lib/schema";
import { projectStats } from "../lib/selectors";
import { update } from "../lib/store";
import { MoneyInput } from "../components/MoneyInput";
import type { Editing } from "../components/EventDialog";

type Filter = Stage | "active" | "all";

export default function ClientsView({ s, today, onEdit }: { s: AppState; today: string; onEdit: (e: Editing) => void }) {
  const [filter, setFilter] = useState<Filter>("active");
  const [client, setClient] = useState("");
  const [space, setSpace] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = s.projects.filter((p) => (filter === "all" ? true : filter === "active" ? p.stage !== "done" : p.stage === filter));
  const count = (f: Filter) => s.projects.filter((p) => (f === "all" ? true : f === "active" ? p.stage !== "done" : p.stage === f)).length;
  const filters: [Filter, string][] = [["active", "Active"], ...STAGES.map((st) => [st.key, st.label] as [Filter, string]), ["all", "All"]];

  return (
    <section aria-labelledby="section-title">
      <SectionHeader
        id="section-title"
        eyebrow="Clients"
        title="Projects"
        lede="Every organizing project from consult to finished space: hours against the quote, product spend against the budget, and money you're owed back."
      />

      <Panel tone="feature">
        <form
          className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (!client.trim()) return;
            update((st) => A.addProject(st, client.trim(), space.trim()));
            setClient("");
            setSpace("");
            setFilter("active");
          }}
        >
          <Field label="Client" hint="A first name or initials is plenty.">
            {(id) => <input id={id} className="mk-input" value={client} maxLength={80} placeholder="Jordan R." onChange={(e) => setClient(e.target.value)} />}
          </Field>
          <Field label="Space">
            {(id) => (
              <input id={id} className="mk-input" value={space} maxLength={120} placeholder="Primary closet" onChange={(e) => setSpace(e.target.value)} />
            )}
          </Field>
          <Button type="submit" disabled={!client.trim()} icon={<Plus size={16} strokeWidth={1.75} aria-hidden />} className="sm:mb-[1.6rem]">
            Add project
          </Button>
        </form>
      </Panel>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Show projects">
        {filters.map(([f, label]) => (
          <Chip key={f} on={filter === f} onClick={() => setFilter(f)}>
            {label} <span className="mk-count">{count(f)}</span>
          </Chip>
        ))}
      </div>

      <div className="mt-5 grid gap-4">
        {shown.map((p) => (
          <ProjectCard key={p.id} p={p} s={s} today={today} open={openId === p.id} onToggle={() => setOpenId(openId === p.id ? null : p.id)} onEdit={onEdit} />
        ))}
        {!shown.length && (
          <div className="wd-empty">
            <p>{s.projects.length ? "No projects at this stage." : "No projects yet. Add your first client above."}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function ProjectCard({
  p,
  s,
  today,
  open,
  onToggle,
  onEdit,
}: {
  p: Project;
  s: AppState;
  today: string;
  open: boolean;
  onToggle: () => void;
  onEdit: (e: Editing) => void;
}) {
  const st = projectStats(s, p);
  const upcoming = st.sessions.filter((e) => e.date >= today);
  const bodyId = `project-${p.id}`;
  const set = (patch: Partial<Project>) => update((x) => A.saveProject(x, p.id, patch));

  return (
    <Panel className={p.stage === "done" ? "opacity-80" : ""}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="mk-card-title font-display">{p.client}</h3>
          {p.space && <p className="mk-script font-serif mt-1 text-lg">{p.space}</p>}
        </div>
        <div className="flex items-center gap-2">
          {st.owedCents > 0 && <Tag accent>Owed {formatMoney(st.owedCents)}</Tag>}
          <Tag>{stageLabel(p.stage)}</Tag>
          <button type="button" className="mk-icon-btn" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
            <ChevronDown size={18} strokeWidth={1.75} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
            <span className="sr-only">{open ? `Close ${p.client}` : `Open ${p.client}`}</span>
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <p className="mk-hint mb-2">
            Hours: {formatDuration(st.doneMinutes)} done
            {p.quotedMinutes ? ` of ${formatDuration(p.quotedMinutes)} quoted` : ""}
            {st.bookedMinutes > st.doneMinutes ? ` · ${formatDuration(st.bookedMinutes - st.doneMinutes)} booked` : ""}
          </p>
          <ProgressBar value={st.hoursPct} label={`${p.client}: hours against quote`} tone={st.hoursPct > 100 ? "warn" : "brand"} />
        </div>
        <div>
          <p className="mk-hint mb-2">
            Product: {formatMoney(st.spentCents)}
            {p.productBudgetCents ? ` of ${formatMoney(p.productBudgetCents)}` : " spent"}
          </p>
          <ProgressBar value={st.budgetPct} label={`${p.client}: product spend against budget`} tone={st.budgetPct > 100 ? "warn" : "brand"} />
        </div>
      </div>

      {open && (
        <div id={bodyId} className="mt-6 grid gap-6 border-t border-[var(--mk-graphite)] pt-6">
          <div role="group" aria-label={`${p.client}: stage`} className="wd-stages">
            {STAGES.map((stage) => (
              <button
                key={stage.key}
                type="button"
                aria-pressed={p.stage === stage.key}
                className={`wd-stage ${p.stage === stage.key ? "is-on" : ""}`}
                onClick={() => update((x) => A.setStage(x, p.id, stage.key))}
                title={stage.blurb}
              >
                {stage.label}
              </button>
            ))}
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Hours quoted">
              {(id) => (
                <input
                  id={id}
                  className="mk-input"
                  inputMode="decimal"
                  defaultValue={p.quotedMinutes ? String(p.quotedMinutes / 60) : ""}
                  placeholder="0"
                  onBlur={(e) => {
                    const h = Number(e.target.value || 0);
                    if (Number.isFinite(h) && h >= 0 && h <= 1000) set({ quotedMinutes: Math.round(h * 4) * 15 });
                  }}
                />
              )}
            </Field>
            <Field label="Product budget">{(id) => <MoneyInput id={id} cents={p.productBudgetCents} onCommit={(c) => set({ productBudgetCents: c })} />}</Field>
            <Field label="Client name">
              {(id) => (
                <input
                  id={id}
                  className="mk-input"
                  defaultValue={p.client}
                  maxLength={80}
                  onBlur={(e) => e.target.value.trim() && set({ client: e.target.value.trim() })}
                />
              )}
            </Field>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Script as="h4" className="text-xl">
                Sessions
              </Script>
              <TextButton
                onClick={() => onEdit({ mode: "new", draft: { ...A.blankEvent(today, WORKDAY_START), title: `${p.space || "Session"}`, projectId: p.id } })}
              >
                <CalendarPlus size={14} strokeWidth={1.75} aria-hidden /> Book a session
              </TextButton>
            </div>
            {upcoming.length ? (
              <ul className="mt-2">
                {upcoming.slice(0, 5).map((e) => (
                  <li key={e.id} className="mk-row">
                    <button type="button" className="wd-linkish" onClick={() => onEdit({ mode: "edit", event: e })}>
                      {formatDayShort(e.date)}, {formatTime(e.start)} · {e.title}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mk-hint mt-2">Nothing booked ahead.</p>
            )}
          </div>

          <Purchases p={p} today={today} />

          <Field label="Notes">
            {(id) => (
              <textarea
                id={id}
                className="mk-input min-h-24"
                defaultValue={p.notes}
                maxLength={5000}
                placeholder="Style, products they love, what to keep in mind…"
                onBlur={(e) => e.target.value !== p.notes && set({ notes: e.target.value })}
              />
            )}
          </Field>

          <div>
            <TextButton className="mk-danger" onClick={() => update((x) => A.removeProject(x, p.id), { undo: `Removed ${p.client}.` })}>
              <Trash2 size={14} strokeWidth={1.75} aria-hidden /> Remove project
            </TextButton>
          </div>
        </div>
      )}
    </Panel>
  );
}

function Purchases({ p, today }: { p: Project; today: string }) {
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [store, setStore] = useState("");
  const [reimbursable, setReimbursable] = useState(true);
  const [error, setError] = useState("");

  return (
    <div>
      <Script as="h4" className="text-xl">
        Product purchases
      </Script>
      {p.purchases.length > 0 && (
        <ul className="mt-2">
          {p.purchases.map((x) => (
            <li key={x.id} className="mk-row flex-wrap">
              <span className="min-w-0 flex-1">
                {x.item}
                <span className="mk-hint">
                  {" "}
                  · {formatDayShort(x.date)}
                  {x.store ? ` · ${x.store}` : ""}
                </span>
              </span>
              <span className="wd-amount">{formatMoney(x.cents)}</span>
              {x.reimbursable && (
                <button
                  type="button"
                  className={`mk-chip ${x.reimbursed ? "" : "is-on"}`}
                  aria-pressed={x.reimbursed}
                  onClick={() => update((s) => A.patchPurchase(s, p.id, x.id, { reimbursed: !x.reimbursed }))}
                >
                  {x.reimbursed ? "Paid back" : "Owed to me"}
                </button>
              )}
              <RemoveButton label={`Remove ${x.item}`} onClick={() => update((s) => A.removePurchase(s, p.id, x.id), { undo: `Removed ${x.item}.` })} />
            </li>
          ))}
        </ul>
      )}
      <form
        className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          const cents = parseMoney(amount);
          if (!item.trim()) return setError("What did you buy?");
          if (cents === null || cents === 0) return setError("Add the amount, like 24.99.");
          update((s) => A.addPurchase(s, p.id, { date: today, item: item.trim(), store: store.trim(), cents, reimbursable }));
          setItem("");
          setAmount("");
          setStore("");
          setError("");
        }}
      >
        <input className="mk-input" aria-label="Item" placeholder="Clear bins (6)" value={item} maxLength={160} onChange={(e) => setItem(e.target.value)} />
        <span className="wd-money">
          <span aria-hidden className="wd-money-sign">
            $
          </span>
          <input className="mk-input" aria-label="Amount" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </span>
        <input className="mk-input" aria-label="Store" placeholder="Store" value={store} maxLength={80} onChange={(e) => setStore(e.target.value)} />
        <button type="submit" className="mk-add-btn h-full min-h-12" aria-label={`Add purchase for ${p.client}`} title="Add">
          <Plus size={18} strokeWidth={1.75} aria-hidden />
        </button>
        <label className="mk-check sm:col-span-4">
          <input type="checkbox" checked={reimbursable} onChange={(e) => setReimbursable(e.target.checked)} />
          <span>I paid for this and should be paid back</span>
        </label>
      </form>
      <p className="mk-error-text min-h-5 text-sm" role="alert">
        {error}
      </p>
    </div>
  );
}
