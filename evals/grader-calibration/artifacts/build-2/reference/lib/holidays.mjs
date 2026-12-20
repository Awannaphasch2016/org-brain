// C-002 Holiday list: holidays.json, a JSON array of YYYY-MM-DD dates.
import { readFileSync } from "node:fs";
import { parseDate } from "./days.mjs";

export const HOLIDAYS_MESSAGE = "holidays.json must be a list of dates in the form YYYY-MM-DD.";

export function loadHolidays(path) {
  let list;
  try {
    list = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return { ok: false, message: HOLIDAYS_MESSAGE };
  }
  if (!Array.isArray(list)) return { ok: false, message: HOLIDAYS_MESSAGE };
  const holidays = new Set();
  for (const entry of list) {
    const day = parseDate(entry);
    if (day === null) return { ok: false, message: HOLIDAYS_MESSAGE };
    holidays.add(day);
  }
  return { ok: true, holidays };
}
