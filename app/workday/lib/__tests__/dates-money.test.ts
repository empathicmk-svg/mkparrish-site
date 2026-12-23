import { describe, expect, it } from "vitest";
import { addDays, addMonths, daysInMonth, formatDuration, formatTime, formatWeekRange, isDayKey, parseTime, startOfWeek, toTimeInput, weekOf } from "../dates";
import { formatMoney, mileageValue, parseMoney, payFor, percent } from "../money";

describe("dates", () => {
  it("validates real calendar dates only", () => {
    expect(isDayKey("2026-12-23")).toBe(true);
    expect(isDayKey("2028-02-29")).toBe(true);
    expect(isDayKey("2026-02-29")).toBe(false);
    expect(isDayKey("2026-13-01")).toBe(false);
    expect(isDayKey("2026-1-01")).toBe(false);
    expect(isDayKey(20261223)).toBe(false);
  });

  it("adds days across month, year and daylight-saving boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-03-07", 1)).toBe("2026-03-08"); // US DST starts 2026-03-08
    expect(addDays("2026-03-08", 1)).toBe("2026-03-09");
    expect(addDays("2026-11-01", 1)).toBe("2026-11-02"); // DST ends
  });

  it("finds the week for Monday- and Sunday-start calendars", () => {
    // 2026-12-23 is a Wednesday.
    expect(startOfWeek("2026-12-23", 1)).toBe("2026-12-21");
    expect(startOfWeek("2026-12-23", 0)).toBe("2026-12-20");
    expect(startOfWeek("2026-12-21", 1)).toBe("2026-12-21");
    expect(startOfWeek("2026-12-20", 1)).toBe("2026-12-14");
    expect(weekOf("2026-12-31", 1)).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
    expect(formatWeekRange(weekOf("2026-12-31", 1))).toBe("Dec 28 – Jan 3, 2027");
  });

  it("does month arithmetic", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(daysInMonth("2028-02")).toBe(29);
    expect(daysInMonth("2026-02")).toBe(28);
  });

  it("parses and formats times of day", () => {
    expect(parseTime("09:30")).toBe(570);
    expect(parseTime("9:05")).toBe(545);
    expect(parseTime("24:00")).toBeNull();
    expect(parseTime("nine")).toBeNull();
    expect(toTimeInput(570)).toBe("09:30");
    expect(toTimeInput(1440)).toBe("23:59");
    expect(formatTime(0)).toBe("12:00 AM");
    expect(formatTime(12 * 60)).toBe("12:00 PM");
    expect(formatTime(13 * 60 + 5)).toBe("1:05 PM");
    expect(formatDuration(150)).toBe("2h 30m");
    expect(formatDuration(45)).toBe("45m");
    expect(formatDuration(120)).toBe("2h");
    expect(formatDuration(0)).toBe("0h");
  });
});

describe("money", () => {
  it("parses what people type into whole cents", () => {
    expect(parseMoney("12")).toBe(1200);
    expect(parseMoney("12.5")).toBe(1250);
    expect(parseMoney("$1,234.56")).toBe(123456);
    expect(parseMoney(".99")).toBe(99);
    expect(parseMoney(" 7.00 ")).toBe(700);
    expect(parseMoney("-5")).toBeNull();
    expect(parseMoney("1.234")).toBeNull();
    expect(parseMoney("abc")).toBeNull();
    expect(parseMoney("")).toBeNull();
  });

  it("adds money exactly (no floating-point drift)", () => {
    const cents = Array.from({ length: 10 }, () => parseMoney("0.10") as number);
    expect(cents.reduce((a, b) => a + b, 0)).toBe(100);
  });

  it("formats cents as dollars", () => {
    expect(formatMoney(123456)).toBe("$1,234.56");
    expect(formatMoney(123456, { whole: true })).toBe("$1,235");
    expect(formatMoney(-1200)).toBe("-$12.00");
  });

  it("works out pay, mileage and percentages", () => {
    expect(payFor(150, 3000)).toBe(7500); // 2.5h at $30
    expect(payFor(20, 2500)).toBe(833); // a third of $25, rounded to the cent
    expect(mileageValue(18.5, 70)).toBe(1295);
    expect(mileageValue(10, 72.5)).toBe(725);
    expect(percent(150, 100)).toBe(150);
    expect(percent(5, 0)).toBe(0);
  });
});
