// ISS-001: calendar rules.
import assert from "node:assert/strict";
import { test } from "node:test";
import { MESSAGES, countWorkingDays, parseDate } from "../lib/days.mjs";

const day = (text) => parseDate(text);
const count = (start, end, holidays = []) => countWorkingDays(day(start), day(end), new Set(holidays.map(day)));

test("parseDate accepts real dates and refuses the rest", () => {
  assert.notEqual(day("2026-12-01"), null);
  assert.notEqual(day("2024-02-29"), null);
  for (const text of ["2026-02-30", "2026-13-01", "2026-12-1", "26-12-01", "2026-12-01x", "", undefined]) assert.equal(day(text), null, String(text));
});

test("AC-001: ten weekdays less two weekday holidays", () => {
  assert.deepEqual(count("2026-12-21", "2027-01-01", ["2026-12-25", "2026-12-26", "2027-01-01"]), { ok: true, count: 8 });
});

test("AC-002: one weekday, one Saturday", () => {
  assert.deepEqual(count("2026-12-07", "2026-12-07"), { ok: true, count: 1 });
  assert.deepEqual(count("2026-12-05", "2026-12-05"), { ok: true, count: 0 });
});

test("an end before the start is refused", () => {
  assert.deepEqual(count("2026-12-08", "2026-12-07"), { ok: false, message: MESSAGES.order });
});

test("366 days are accepted, 367 refused", () => {
  assert.equal(count("2026-01-01", "2027-01-01").ok, true);
  assert.deepEqual(count("2026-01-01", "2027-01-02"), { ok: false, message: MESSAGES.range });
});
