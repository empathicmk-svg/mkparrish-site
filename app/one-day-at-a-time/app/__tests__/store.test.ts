import { describe, expect, it } from "vitest";
import {
  EMPTY,
  addDays,
  addNote,
  answer,
  answeredTogether,
  calendar,
  currentHour,
  daysBetween,
  daysTogether,
  load,
  minutesOf,
  normalize,
  openNote,
  questionIndex,
  setMood,
  skipQuestion,
  start,
  toggleCheck,
} from "../store";

const K = "2026-12-21";

describe("couples app store", () => {
  it("keeps check-ins made in the book-page preview", () => {
    const old = { names: { a: "Jo", b: "Sam" }, days: { [K]: { a: ["water"], b: [] } } };
    const s = normalize(old);
    expect(s.names).toEqual({ a: "Jo", b: "Sam" });
    expect(s.days[K].a).toEqual(["water"]);
    expect(s.onboarded).toBe(false);
    expect(s.notes).toEqual([]);
  });

  it("survives junk in storage", () => {
    expect(normalize("nope")).toEqual(EMPTY);
    expect(load({ getItem: () => "{bad json" })).toEqual(EMPTY);
    expect(normalize({ notes: [{ id: 1 }], days: { x: 5 } }).notes).toEqual([]);
  });

  it("counts a day together only when both checked in, and never resets", () => {
    let s = start(EMPTY, " Jo ", "Sam", "");
    expect(s.names.a).toBe("Jo");
    s = toggleCheck(s, K, "a", "water");
    expect(daysTogether(s)).toBe(0);
    s = toggleCheck(s, K, "b", "kiss");
    s = toggleCheck(s, addDays(K, -3), "a", "move");
    s = toggleCheck(s, addDays(K, -3), "b", "move");
    expect(daysTogether(s)).toBe(2);
    expect(calendar(s, K, 7).map((c) => c.level)).toEqual([0, 0, 0, 2, 0, 0, 2]);
    s = toggleCheck(s, K, "a", "water");
    expect(s.days[K].a).toEqual([]);
  });

  it("toggles a mood off when tapped twice", () => {
    let s = setMood(EMPTY, K, "a", "sunny");
    expect(s.moods[K].a).toBe("sunny");
    s = setMood(s, K, "a", "sunny");
    expect(s.moods[K].a).toBeUndefined();
  });

  it("only lets you skip a question before anyone answers", () => {
    const n = 24;
    const q = questionIndex(EMPTY, K, n);
    let s = skipQuestion(EMPTY, K, n);
    expect(questionIndex(s, K, n)).toBe((q + 1) % n);
    s = answer(s, K, "a", "  The coffee.  ", n);
    expect(s.answers[K].a).toBe("The coffee.");
    expect(skipQuestion(s, K, n)).toBe(s);
    expect(answeredTogether(s)).toEqual([]);
    s = answer(s, K, "b", "The walk.", n);
    expect(answeredTogether(s)).toEqual([K]);
    expect(answer(s, K, "b", "   ", n)).toBe(s);
  });

  it("seals and opens notes", () => {
    let s = addNote(EMPTY, "a", "You're my favourite.", 1, "n1");
    expect(s.notes[0]).toMatchObject({ from: "a", opened: false });
    s = openNote(s, "n1");
    expect(s.notes[0].opened).toBe(true);
    expect(addNote(s, "a", "  ", 2, "n2")).toBe(s);
  });

  it("knows which chapter of the day it is", () => {
    const times = ["6:10 AM", "12:30 PM", "11:59 PM"];
    expect(minutesOf("12:30 PM")).toBe(750);
    expect(minutesOf("12:05 AM")).toBe(5);
    expect(currentHour(times, 7 * 60)).toBe(0);
    expect(currentHour(times, 13 * 60)).toBe(1);
    expect(currentHour(times, 2 * 60)).toBe(2);
  });

  it("counts days across daylight saving", () => {
    expect(daysBetween("2026-03-01", "2026-04-01")).toBe(31);
  });
});
