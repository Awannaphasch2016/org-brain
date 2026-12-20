// C-001 Calendar rules. Plain module, no imports. A date is a day number:
// whole days since 1970-01-01, in UTC, so no time zone can move it.

export const MESSAGES = Object.freeze({
  usage: "Usage: node cli.mjs <start> <end>",
  date: "Dates must be real dates in the form YYYY-MM-DD, like 2026-12-01.",
  order: "The end date must not be before the start date.",
  range: "The range can be at most 366 days.",
});

const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_DAYS = 366;

// A real calendar date in the form YYYY-MM-DD, as a day number, or null.
export function parseDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text ?? ""));
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.getTime() / DAY_MS;
}

// Monday to Friday that are not holidays, from start to end, both included.
export function countWorkingDays(start, end, holidays = new Set()) {
  if (end < start) return { ok: false, message: MESSAGES.order };
  if (end - start + 1 > MAX_DAYS) return { ok: false, message: MESSAGES.range };
  let count = 0;
  for (let day = start; day <= end; day += 1) {
    const weekday = new Date(day * DAY_MS).getUTCDay();
    if (weekday !== 0 && weekday !== 6 && !holidays.has(day)) count += 1;
  }
  return { ok: true, count };
}
