import { describe, expect, it } from "vitest";
import { dayKey, habitStreak } from "../dates";
import { emptyDay, type Day } from "../schema";

const done: Day = { ...emptyDay(), h: [0] };
const none: Day = emptyDay();

describe("dayKey", () => {
  it("uses the local calendar date, zero-padded", () => {
    expect(dayKey(new Date(2027, 0, 5, 23, 59))).toBe("2027-01-05");
  });
});

describe("habitStreak", () => {
  const today = new Date(2027, 2, 1, 9); // 1 March, so the run crosses February's end

  it("counts back across a month boundary", () => {
    const days = { "2027-03-01": done, "2027-02-28": done, "2027-02-27": done, "2027-02-25": done };
    expect(habitStreak(days, today)).toBe(3);
  });

  it("keeps yesterday's streak alive until today is done", () => {
    expect(habitStreak({ "2027-02-28": done, "2027-02-27": done }, today)).toBe(2);
  });

  it("is zero when the chain is broken or days have no habits", () => {
    expect(habitStreak({}, today)).toBe(0);
    expect(habitStreak({ "2027-03-01": none, "2027-02-28": none }, today)).toBe(0);
    expect(habitStreak({ "2027-02-26": done }, today)).toBe(0);
  });
});
