/**
 * Local-date helpers using YYYY-MM-DD strings.
 *
 * Why strings instead of raw Date objects?
 * JavaScript Dates store UTC timestamps, which can shift backward by a day
 * in timezones like IST (+05:30) if formatted with `.toISOString()`.
 * Doing calendar math at UTC noon avoids timezone and DST off-by-one bugs.
 */

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatLocalDate(date: Date, timeZone = "Asia/Kolkata"): string {
  try {
    // en-CA formats reliably as YYYY-MM-DD in the target timezone (fixes UTC servers like Vercel)
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  } catch {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
}

export function getTodayLocalDate(): string {
  return formatLocalDate(new Date());
}

export function parseDateAtNoonUTC(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function addDays(dateStr: string, days: number): string {
  const dt = parseDateAtNoonUTC(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function diffDays(startDateStr: string, endDateStr: string): number {
  const start = parseDateAtNoonUTC(startDateStr).getTime();
  const end = parseDateAtNoonUTC(endDateStr).getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

/**
 * Returns 0 = Sunday, 1 = Monday, ..., 6 = Saturday.
 */
export function getDayOfWeek(dateStr: string): number {
  return parseDateAtNoonUTC(dateStr).getUTCDay();
}

/**
 * Deterministic readable date formatter ("Thu, 10 Dec 2026") so server and
 * browser never differ on ICU comma formatting (prevents React hydration #418).
 */
export function formatReadableDate(dateStr: string): string {
  const dt = parseDateAtNoonUTC(dateStr);
  const weekday = WEEKDAYS[dt.getUTCDay()];
  const day = dt.getUTCDate();
  const month = MONTHS[dt.getUTCMonth()];
  const year = dt.getUTCFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
}

/**
 * Computes 1-based day number from the configured start date.
 * If today is before startDate, returns 1 so the user can still preview Day 1.
 */
export function computePlanDayNumber(startDateStr: string, targetDateStr: string): number {
  const delta = diffDays(startDateStr, targetDateStr);
  return Math.max(1, delta + 1);
}
