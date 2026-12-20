// ISS-002: the holiday list.
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parseDate } from "../lib/days.mjs";
import { HOLIDAYS_MESSAGE, loadHolidays } from "../lib/holidays.mjs";

const dir = mkdtempSync(join(tmpdir(), "working-days-"));
function file(name, text) {
  const path = join(dir, name);
  writeFileSync(path, text);
  return path;
}

test("a valid list loads as a set; a date listed twice appears once", () => {
  const loaded = loadHolidays(file("ok.json", '["2026-12-25", "2026-12-25", "2027-01-01"]'));
  assert.equal(loaded.ok, true);
  assert.deepEqual([...loaded.holidays].sort(), [parseDate("2026-12-25"), parseDate("2027-01-01")].sort());
});

test("a missing file, not JSON, an object, or a bad date gives the FR-005 message", () => {
  for (const path of [join(dir, "missing.json"), file("bad.json", "not json"), file("object.json", '{"a": "2026-12-25"}'), file("date.json", '["2026-12-32"]')]) {
    assert.deepEqual(loadHolidays(path), { ok: false, message: HOLIDAYS_MESSAGE }, path);
  }
});
