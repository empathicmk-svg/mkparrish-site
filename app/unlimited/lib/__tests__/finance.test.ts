import { describe, expect, it } from "vitest";
import { carAffordability, formatMoney, monthlyPayment } from "../finance";

describe("monthlyPayment", () => {
  it("matches the standard amortisation formula", () => {
    // $16,000 at 8.5% APR over 60 months ≈ $328.26
    expect(monthlyPayment(16000, 8.5, 60)).toBeCloseTo(328.26, 2);
  });

  it("divides evenly at 0% APR", () => {
    expect(monthlyPayment(12000, 0, 48)).toBe(250);
  });

  it("is zero, not NaN, for nonsense input", () => {
    expect(monthlyPayment(0, 8, 60)).toBe(0);
    expect(monthlyPayment(-5000, 8, 60)).toBe(0);
    expect(Number.isFinite(monthlyPayment(10000, NaN, 0))).toBe(true);
  });
});

describe("carAffordability", () => {
  const base = { price: 18000, down: 2000, apr: 8.5, months: 60, insurance: 150, takeHome: 3200 };

  it("adds insurance and judges against the 15% rule", () => {
    const r = carAffordability(base);
    expect(r.monthlyTotal).toBeCloseTo(478.26, 2);
    expect(r.shareOfPay).toBeCloseTo(14.95, 2);
    expect(r.fits).toBe(true);
    expect(r.totalInterest).toBeCloseTo(328.2645 * 60 - 16000, 0);
  });

  it("flags payments above the guideline", () => {
    expect(carAffordability({ ...base, takeHome: 2000 }).fits).toBe(false);
  });

  it("has no verdict without a take-home figure", () => {
    expect(carAffordability({ ...base, takeHome: 0 })).toMatchObject({ shareOfPay: null, fits: null });
  });

  it("treats a down payment bigger than the price as paid off", () => {
    expect(carAffordability({ ...base, down: 30000 })).toMatchObject({ payment: 0, totalInterest: 0 });
  });
});

it("formats money for display", () => {
  expect(formatMoney(1234.6)).toBe("$1,235");
  expect(formatMoney(NaN)).toBe("—");
});
