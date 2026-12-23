// Calendar maths in the person's local time. Days are "YYYY-MM-DD" keys and
// times are minutes after midnight, so nothing here depends on time zones or
// daylight saving: arithmetic goes through Date's local setters only.

export const DAY_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;
export const MONTH_KEY = /^(\d{4})-(\d{2})$/;

const pad = (n: number) => String(n).padStart(2, "0");

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Midnight, local time. Assumes a valid key (see isDayKey). */
export function parseDay(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** A real calendar date in YYYY-MM-DD form (rejects 2026-02-30). */
export function isDayKey(v: unknown): v is string {
  if (typeof v !== "string") return false;
  const m = DAY_KEY.exec(v);
  if (!m) return false;
  return dayKey(parseDay(v)) === v && Number(m[1]) >= 1970 && Number(m[1]) <= 2200;
}

export function addDays(key: string, n: number): string {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

export type WeekStart = 0 | 1; // Sunday | Monday

export function startOfWeek(key: string, weekStart: WeekStart): string {
  const dow = parseDay(key).getDay();
  return addDays(key, -((dow - weekStart + 7) % 7));
}

/** The seven day keys of the week containing `key`. */
export function weekOf(key: string, weekStart: WeekStart): string[] {
  const first = startOfWeek(key, weekStart);
  return Array.from({ length: 7 }, (_, i) => addDays(first, i));
}

export const monthOf = (key: string) => key.slice(0, 7);

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}

export const inMonth = (key: string, month: string) => key.startsWith(`${month}-`);

// ── Formatting (en-US, the person's locale for this app) ─────────────────────

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", opts);
const LONG = fmt({ weekday: "long", month: "long", day: "numeric" });
const SHORT = fmt({ weekday: "short", month: "short", day: "numeric" });
const WEEKDAY = fmt({ weekday: "short" });
const MONTH = fmt({ month: "long", year: "numeric" });
const RANGE_DAY = fmt({ month: "short", day: "numeric" });

export const formatDayLong = (key: string) => LONG.format(parseDay(key));
export const formatDayShort = (key: string) => SHORT.format(parseDay(key));
export const formatWeekday = (key: string) => WEEKDAY.format(parseDay(key));
export const formatMonth = (month: string) => MONTH.format(parseDay(`${month}-01`));
export const formatDayNumber = (key: string) => String(Number(key.slice(8)));

export function formatWeekRange(days: string[]): string {
  const a = parseDay(days[0]);
  const b = parseDay(days[days.length - 1]);
  return `${RANGE_DAY.format(a)} – ${RANGE_DAY.format(b)}, ${b.getFullYear()}`;
}

// ── Times of day, as minutes after midnight ──────────────────────────────────

export const MINUTES_PER_DAY = 24 * 60;

/** "09:30" (an <input type="time"> value) to 570. Null if it isn't a time. */
export function parseTime(v: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}

/** 570 to "09:30", for <input type="time">. 1440 (end of day) is shown as 23:59. */
export function toTimeInput(minutes: number): string {
  const m = Math.min(minutes, MINUTES_PER_DAY - 1);
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

/** 570 to "9:30 AM"; 1440 to "12:00 AM" (midnight, end of day). */
export function formatTime(minutes: number): string {
  const m = minutes % MINUTES_PER_DAY;
  const h = Math.floor(m / 60);
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(m % 60)} ${suffix}`;
}

/** 150 to "2h 30m", 45 to "45m", 120 to "2h", 0 to "0h". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h && m) return `${h}h ${m}m`;
  if (m) return `${m}m`;
  return `${h}h`;
}

export const minutesNow = (d = new Date()) => d.getHours() * 60 + d.getMinutes();
