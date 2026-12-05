/** Local-time calendar helpers (the device's time zone). */

/** Local calendar day as "YYYY-MM-DD". */
export type DayKey = string;

const pad = (value: number): string => String(value).padStart(2, '0');

export function dayKeyOf(ms: number): DayKey {
  const date = new Date(ms);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Local midnight of the day `offsetDays` after the day of `ms` (DST-safe). */
export function startOfLocalDay(ms: number, offsetDays = 0): number {
  const date = new Date(ms);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offsetDays).getTime();
}

export type WeekBounds = {
  /** Monday 00:00, local time (inclusive). */
  start: number;
  /** Next Monday 00:00, local time (exclusive). */
  end: number;
};

/** Monday-to-Sunday week containing `now`, in local time. */
export function weekBounds(now: number): WeekBounds {
  const daysSinceMonday = (new Date(now).getDay() + 6) % 7;
  const start = startOfLocalDay(now, -daysSinceMonday);
  return { start, end: startOfLocalDay(start, 7) };
}
