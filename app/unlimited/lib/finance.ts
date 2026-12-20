// Car affordability maths for the Plan section. Pure and unit-tested.

export type CarInputs = {
  price: number;
  down: number;
  /** Annual percentage rate, e.g. 8.5 for 8.5%. */
  apr: number;
  months: number;
  insurance: number;
  takeHome: number;
};

export type CarResult = {
  /** Monthly loan payment. */
  payment: number;
  /** Payment plus insurance. */
  monthlyTotal: number;
  /** Interest paid over the whole loan. */
  totalInterest: number;
  /** monthlyTotal as a % of take-home pay, or null without a take-home figure. */
  shareOfPay: number | null;
  /** Within the 15%-of-take-home rule of thumb. */
  fits: boolean | null;
};

/** The rule of thumb: car payment plus insurance under ~15% of take-home pay. */
export const AFFORDABLE_SHARE = 15;

const nonNeg = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** Standard amortised loan payment. 0% APR divides evenly. */
export function monthlyPayment(principal: number, aprPercent: number, months: number): number {
  const p = nonNeg(principal);
  const n = Math.max(1, Math.round(nonNeg(months)));
  const r = nonNeg(aprPercent) / 1200;
  if (p === 0) return 0;
  if (r === 0) return p / n;
  return (p * r) / (1 - Math.pow(1 + r, -n));
}

export function carAffordability(i: CarInputs): CarResult {
  const principal = Math.max(0, nonNeg(i.price) - nonNeg(i.down));
  const months = Math.max(1, Math.round(nonNeg(i.months)));
  const payment = monthlyPayment(principal, i.apr, months);
  const monthlyTotal = payment + nonNeg(i.insurance);
  const takeHome = nonNeg(i.takeHome);
  const shareOfPay = takeHome ? (monthlyTotal / takeHome) * 100 : null;
  return {
    payment,
    monthlyTotal,
    totalInterest: Math.max(0, payment * months - principal),
    shareOfPay,
    fits: shareOfPay === null ? null : shareOfPay <= AFFORDABLE_SHARE,
  };
}

export const formatMoney = (n: number) =>
  Number.isFinite(n) ? n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : "—";
