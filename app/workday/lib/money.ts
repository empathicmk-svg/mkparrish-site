// Money is stored and added up in whole cents (integers), never as floating
// point dollars, so a month of $12.10 coffees adds up to exactly what it says.
// Only formatting turns cents back into "$1,234.56".

export const MAX_CENTS = 100_000_000_00; // $100M: far past anything real, small enough to stay exact.

/**
 * What a person types into a money field ("12", "12.5", "$1,234.56") to cents.
 * Null when it isn't an amount of money. Negative amounts are rejected: the
 * form says whether money comes in or goes out.
 */
export function parseMoney(input: string): number | null {
  const s = input.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{0,2})?$|^\.\d{1,2}$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const cents = Number(whole || "0") * 100 + Number(frac.padEnd(2, "0"));
  return cents <= MAX_CENTS ? cents : null;
}

const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const USD_WHOLE = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** 123456 to "$1,234.56". With `whole`, rounds to dollars: "$1,235". Negative amounts read "-$12.00". */
export function formatMoney(cents: number, { whole = false } = {}): string {
  return (whole ? USD_WHOLE : USD).format(cents / 100);
}

/** Cents to the plain text an input field shows: 1250 to "12.50". */
export const toMoneyInput = (cents: number) => (cents / 100).toFixed(2);

/** Pay for `minutes` of work at an hourly rate, rounded to the cent. */
export const payFor = (minutes: number, hourlyCents: number) => Math.round((minutes * hourlyCents) / 60);

/** The mileage deduction for `miles` at a rate in cents per mile (which can be fractional, e.g. 72.5). */
export const mileageValue = (miles: number, centsPerMile: number) => Math.round(miles * centsPerMile);

/** Whole-number percentage of part in whole; 0 when there is no whole. Not capped, so overspending shows. */
export const percent = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
