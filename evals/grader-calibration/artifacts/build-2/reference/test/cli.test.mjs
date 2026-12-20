// ISS-003: the command line.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { HOLIDAYS_PATH, run } from "../cli.mjs";
import { MESSAGES } from "../lib/days.mjs";
import { HOLIDAYS_MESSAGE, loadHolidays } from "../lib/holidays.mjs";

const CLI = fileURLToPath(new URL("../cli.mjs", import.meta.url));
const refused = (message, code = 2) => ({ code, stdout: "", stderr: `${message}\n` });

test("AC-001 as a child process: prints 8, exit code 0", () => {
  const result = spawnSync(process.execPath, [CLI, "2026-12-21", "2027-01-01"], { encoding: "utf8" });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, "8\n");
  assert.equal(result.stderr, "");
});

test("each refusal of FR-004: message on standard error, exit code 2", () => {
  assert.deepEqual(run([]), refused(MESSAGES.usage));
  assert.deepEqual(run(["2026-12-01"]), refused(MESSAGES.usage));
  assert.deepEqual(run(["2026-12-01", "2026-12-02", "2026-12-03"]), refused(MESSAGES.usage));
  assert.deepEqual(run(["2026-02-30", "2026-12-02"]), refused(MESSAGES.date));
  assert.deepEqual(run(["2026-12-01", "2026-12-1"]), refused(MESSAGES.date));
  assert.deepEqual(run(["2026-12-08", "2026-12-07"]), refused(MESSAGES.order));
  assert.deepEqual(run(["2026-01-01", "2027-01-02"]), refused(MESSAGES.range));
  assert.equal(run(["2026-01-01", "2027-01-01"]).code, 0);
});

test("a bad holiday list: exit code 3 and the FR-005 message", () => {
  const path = join(mkdtempSync(join(tmpdir(), "working-days-cli-")), "holidays.json");
  writeFileSync(path, '["2026-12-32"]');
  assert.deepEqual(run(["2026-12-01", "2026-12-31"], { holidaysPath: path }), refused(HOLIDAYS_MESSAGE, 3));
});

test("the repository's holidays.json loads", () => {
  assert.equal(loadHolidays(HOLIDAYS_PATH).ok, true);
});

test("the child process refuses with exit code 2", () => {
  assert.throws(() => execFileSync(process.execPath, [CLI, "2026-12-08", "2026-12-07"], { stdio: "pipe" }), (error) => error.status === 2 && String(error.stderr) === `${MESSAGES.order}\n` && String(error.stdout) === "");
});
