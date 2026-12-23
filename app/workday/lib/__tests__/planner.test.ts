import { describe, expect, it } from "vitest";
import { BackupFormatError, FutureVersionError } from "@/app/_kit/codec";
import * as A from "../actions";
import { buildIcs, escapeText, foldLine, localDateTime } from "../ics";
import { codec, parseBackup, sanitizeState, SCHEMA_VERSION, seedState, serializeBackup, type AppState, type CalEvent } from "../schema";
import { earningsOf, monthSummary, nextUp, overlapping, projectStats, summarize } from "../selectors";

const ev = (over: Partial<CalEvent> = {}): CalEvent => ({
  id: "e1",
  date: "2026-12-23",
  start: 9 * 60,
  end: 12 * 60,
  title: "Closet session",
  kind: "session",
  projectId: null,
  notes: "",
  miles: 0,
  tipsCents: 0,
  done: false,
  ...over,
});

const withRate = (s: AppState, hourlyCents = 3000): AppState => A.setSettings(s, { hourlyCents });

describe("schema", () => {
  it("round-trips a backup", () => {
    let s = withRate(seedState());
    s = A.addProject(s, "Jordan", "Closet");
    s = A.addEvent(s, { ...A.blankEvent("2026-12-23", 540), title: "Session", projectId: s.projects[0].id });
    expect(parseBackup(serializeBackup(s))).toEqual(s);
  });

  it("never throws on garbage and keeps what it can", () => {
    expect(sanitizeState(null)).toEqual(seedState());
    expect(sanitizeState("nope")).toEqual(seedState());
    const s = sanitizeState({
      events: [ev(), { date: "2026-02-30", start: 60 }, { date: "2026-12-24", start: 600, end: 500, kind: "party" }, "junk"],
      settings: { hourlyCents: -5, mileageRate: 72.54, weekStart: 0, paidKinds: ["session", "nope"] },
    });
    expect(s.events).toHaveLength(2);
    expect(s.events[1]).toMatchObject({ kind: "session", start: 600, end: 605 }); // end clamped after start
    expect(s.settings).toMatchObject({ hourlyCents: 0, mileageRate: 72.5, weekStart: 0, paidKinds: ["session"] });
  });

  it("unlinks references to deleted projects and categories", () => {
    const s = sanitizeState({ events: [ev({ projectId: "gone" })], txns: [{ id: "x", date: "2026-12-01", cents: 500, categoryId: "gone" }], categories: [] });
    expect(s.events[0].projectId).toBeNull();
    expect(s.txns[0].categoryId).toBeNull();
  });

  it("de-duplicates ids", () => {
    const s = sanitizeState({ events: [ev(), ev()] });
    expect(new Set(s.events.map((e) => e.id)).size).toBe(2);
  });

  it("refuses backups from other apps and from newer versions", () => {
    expect(() => parseBackup("{}")).toThrow(BackupFormatError);
    expect(() => parseBackup('{"app":"me-unlimited","v":2,"data":{}}')).toThrow(BackupFormatError);
    expect(() => codec.decode({ app: "mk-workday", v: SCHEMA_VERSION + 1, data: {} })).toThrow(FutureVersionError);
  });
});

describe("calendar", () => {
  it("repeats an entry weekly", () => {
    const s = A.addEvent(seedState(), { ...A.blankEvent("2026-12-23", 540), title: "Pantry" }, 4);
    expect(s.events.map((e) => e.date)).toEqual(["2026-12-23", "2026-12-30", "2027-01-06", "2027-01-13"]);
    expect(new Set(s.events.map((e) => e.id)).size).toBe(4);
  });

  it("flags overlapping entries on the same day only", () => {
    const events = [
      ev({ id: "a", start: 540, end: 720 }),
      ev({ id: "b", start: 700, end: 760 }),
      ev({ id: "c", start: 760, end: 800 }), // starts exactly when b ends: fine
      ev({ id: "d", date: "2026-12-24", start: 540, end: 720 }),
      ev({ id: "e", start: 400, end: 900, date: "2026-12-25" }),
      ev({ id: "f", start: 500, end: 520, date: "2026-12-25" }), // inside e
    ];
    expect([...overlapping(events)].sort()).toEqual(["a", "b", "e", "f"]);
  });

  it("pays only paid kinds, plus tips", () => {
    const settings = withRate(seedState()).settings;
    expect(earningsOf(ev({ tipsCents: 2000 }), settings)).toBe(9000 + 2000);
    expect(earningsOf(ev({ kind: "personal" }), settings)).toBe(0);
    const day = summarize([ev(), ev({ id: "p", kind: "personal", miles: 3.3 }), ev({ id: "m", miles: 12.4 })], settings);
    expect(day).toEqual({ paidMinutes: 360, earnedCents: 18000, miles: 15.7, count: 3 });
  });

  it("finds what's next", () => {
    const s = { ...seedState(), events: [ev({ id: "past", end: 600 }), ev({ id: "now", start: 600, end: 700 }), ev({ id: "tomorrow", date: "2026-12-24" })] };
    expect(nextUp(s, "2026-12-23", 650)?.id).toBe("now");
    expect(nextUp(s, "2026-12-23", 700)?.id).toBe("tomorrow");
    expect(nextUp(s, "2026-12-25", 0)).toBeNull();
  });

  it("carries unfinished tasks forward", () => {
    let s = A.addTask(seedState(), "2026-12-20", "Order labels");
    s = A.addTask(s, "2026-12-20", "Done already");
    s = A.setTaskDone(s, s.tasks[1].id, true);
    s = A.carryTasksForward(s, "2026-12-23");
    expect(s.tasks.map((t) => t.date)).toEqual(["2026-12-23", "2026-12-20"]);
    expect(A.carryTasksForward(s, "2026-12-23")).toBe(s);
  });
});

describe("projects", () => {
  it("tracks hours against the quote and product spend against the budget", () => {
    let s = withRate(seedState());
    s = A.addProject(s, "Jordan", "Closet");
    const id = s.projects[0].id;
    s = A.saveProject(s, id, { quotedMinutes: 600, productBudgetCents: 50_000 });
    s = A.addEvent(s, { ...A.blankEvent("2026-12-21", 540), projectId: id, end: 540 + 240, done: true });
    s = A.addEvent(s, { ...A.blankEvent("2026-12-23", 540), projectId: id, end: 540 + 180 });
    s = A.addPurchase(s, id, { date: "2026-12-21", item: "Hangers", store: "", cents: 30_000, reimbursable: true });
    s = A.addPurchase(s, id, { date: "2026-12-22", item: "Bins", store: "", cents: 30_000, reimbursable: false });
    const st = projectStats(s, s.projects[0]);
    expect(st).toMatchObject({ doneMinutes: 240, bookedMinutes: 420, hoursPct: 40, spentCents: 60_000, budgetPct: 120, owedCents: 30_000 });

    const purchaseId = s.projects[0].purchases[0].id;
    s = A.patchPurchase(s, id, purchaseId, { reimbursed: true });
    expect(projectStats(s, s.projects[0]).owedCents).toBe(0);
  });

  it("keeps calendar entries when a project is removed, unlinked", () => {
    let s = A.addProject(seedState(), "Sam", "Pantry");
    const id = s.projects[0].id;
    s = A.addEvent(s, { ...A.blankEvent("2026-12-23", 540), projectId: id });
    s = A.removeProject(s, id);
    expect(s.projects).toHaveLength(0);
    expect(s.events[0].projectId).toBeNull();
  });
});

describe("budget", () => {
  it("combines work pay, other income and spending for the month", () => {
    let s = withRate(seedState(), 2500);
    const housing = s.categories[0].id;
    const fun = s.categories.find((c) => c.name.startsWith("Date"))!.id;
    s = A.saveCategory(s, housing, { plannedCents: 100_000 });
    s = A.saveCategory(s, fun, { plannedCents: 10_000 });
    s = A.addEvent(s, { ...A.blankEvent("2026-12-02", 540), end: 540 + 240, done: true, tipsCents: 2_000, miles: 10 }); // $100 + $20 tip
    s = A.addEvent(s, { ...A.blankEvent("2026-12-28", 540), end: 540 + 120 }); // $50 still to come
    s = A.addEvent(s, { ...A.blankEvent("2027-01-04", 540), done: true }); // next month
    s = A.addTxn(s, { date: "2026-12-05", type: "expense", cents: 100_000, categoryId: housing, note: "Rent" });
    s = A.addTxn(s, { date: "2026-12-12", type: "expense", cents: 15_000, categoryId: fun, note: "Dinner" });
    s = A.addTxn(s, { date: "2026-12-12", type: "expense", cents: 999, categoryId: null, note: "Coffee" });
    s = A.addTxn(s, { date: "2026-12-15", type: "income", cents: 5_000, categoryId: null, note: "Gift" });

    const m = monthSummary(s, "2026-12");
    expect(m).toMatchObject({
      earnedCents: 12_000,
      scheduledCents: 5_000,
      otherIncomeCents: 5_000,
      spentCents: 115_999,
      netCents: 12_000 + 5_000 - 115_999,
      plannedCents: 110_000,
      leftToSpendCents: 0, // housing exactly spent, fun over: neither has anything left
      workMinutes: 360,
      miles: 10,
      mileageCents: 700,
    });
    expect(m.lines.find((l) => l.id === fun)).toMatchObject({ spentCents: 15_000, leftCents: -5_000, pct: 150 });
    expect(m.lines.at(-1)).toMatchObject({ id: null, name: "Uncategorized", spentCents: 999 });
  });

  it("keeps transactions when their category is removed", () => {
    let s = seedState();
    const c = s.categories[0].id;
    s = A.addTxn(s, { date: "2026-12-05", type: "expense", cents: 100, categoryId: c, note: "" });
    s = A.removeCategory(s, c);
    expect(s.txns[0].categoryId).toBeNull();
  });

  it("never lets a goal go below zero", () => {
    let s = seedState();
    s = A.contributeToGoal(s, "g1", 10_000);
    s = A.contributeToGoal(s, "g1", -25_000);
    expect(s.goals[0].savedCents).toBe(0);
  });
});

describe("calendar export (.ics)", () => {
  it("escapes text and folds long lines at 75 octets without splitting characters", () => {
    expect(escapeText("Bins, labels; and\nhangers \\ more")).toBe("Bins\\, labels\\; and\\nhangers \\\\ more");
    const long = `SUMMARY:${"é".repeat(60)}`;
    const folded = foldLine(long);
    const enc = new TextEncoder();
    for (const part of folded.split("\r\n")) expect(enc.encode(part).length).toBeLessThanOrEqual(75);
    expect(folded.split("\r\n ").join("")).toBe(long);
  });

  it("writes floating local times, rolling midnight into the next day", () => {
    expect(localDateTime("2026-12-23", 570)).toBe("20261223T093000");
    expect(localDateTime("2026-12-31", 1440)).toBe("20270101T000000");
  });

  it("builds a valid calendar file", () => {
    const ics = buildIcs([ev({ notes: "Bring the label maker", projectId: "p1" })], {
      calendarName: "Workday",
      workplace: "Organized Therapy",
      clientFor: () => "Jordan",
      now: new Date("2026-12-20T12:00:00Z"),
    });
    expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART:20261223T090000\r\n");
    expect(ics).toContain("DTEND:20261223T120000\r\n");
    expect(ics).toContain("SUMMARY:Closet session · Jordan\r\n");
    expect(ics).toContain("DESCRIPTION:Client session\\nOrganized Therapy\\nBring the label maker\r\n");
    expect(ics).toContain("DTSTAMP:20261220T120000Z\r\n");
    expect(ics).toContain("TRIGGER:-PT30M");
    expect(ics.split("\r\n").filter((l) => l === "BEGIN:VEVENT")).toHaveLength(1);
  });
});
