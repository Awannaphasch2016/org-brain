import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { bangkokNow, checkSignoff, lastSignoff } from "../scripts/signoff-check.mjs";

// 2026-12-14 21:17 UTC is 2026-12-15 04:17 in Bangkok.
const NOW = new Date("2026-12-14T21:17:30Z");

test("bangkokNow is UTC+7", () => {
  assert.equal(bangkokNow(NOW), "2026-12-15 04:17");
});

test("a sign-off with the current time passes", () => {
  assert.equal(checkSignoff("Status: ...\n\nYours, Zara, 2026-12-15 04:17 (Bangkok)", NOW), null);
  assert.equal(checkSignoff("— Zara, 2026-12-15 04:13 (Bangkok)", NOW), null);
});

test("text without a sign-off passes", () => {
  assert.equal(checkSignoff("Just a status line.", NOW), null);
  assert.equal(checkSignoff(undefined, NOW), null);
});

test("a guessed future time is refused", () => {
  assert.match(checkSignoff("Yours, Zara, 2026-12-15 04:20 (Bangkok)", NOW), /it is 2026-12-15 04:17 in Bangkok now/);
});

test("a stale time is refused", () => {
  assert.match(checkSignoff("Yours, Zara, 2026-12-15 04:02 (Bangkok)", NOW), /says 2026-12-15 04:02/);
});

test("a placeholder time is refused", () => {
  assert.match(checkSignoff("Zara, 2026-12-15 04:3x (Bangkok)", NOW), /not a real time/);
});

test("only the last Bangkok time counts, so quoted letters don't trip it", () => {
  const text = "Pia wrote at 2026-12-15 00:38 (Bangkok).\n\nYours, Zara, 2026-12-15 04:17 (Bangkok)";
  assert.equal(lastSignoff(text), "2026-12-15 04:17");
  assert.equal(checkSignoff(text, NOW), null);
});

test("a time computed in a shell command is not checked", () => {
  assert.equal(checkSignoff('B="— Zara, $T (Bangkok)"; gh api ... -f body="$B"', NOW), null);
});

test("as a Stop hook it blocks a wrong sign-off and lets a right one through", () => {
  const run = (input) => execFileSync("node", ["scripts/signoff-check.mjs", "stop"], { input: JSON.stringify(input) }).toString();
  const out = run({ last_assistant_message: "Yours, Zara, 2001-01-01 00:00 (Bangkok)" });
  assert.equal(JSON.parse(out).decision, "block");
  assert.equal(run({ last_assistant_message: `Yours, Zara, ${bangkokNow()} (Bangkok)` }), "");
  assert.equal(run({ stop_hook_active: true, last_assistant_message: "Yours, Zara, 2001-01-01 00:00 (Bangkok)" }), "");
});

test("as a PreToolUse hook it denies a Bash command with a wrong typed time", () => {
  const out = execFileSync("node", ["scripts/signoff-check.mjs", "bash"], {
    input: JSON.stringify({ tool_input: { command: 'gh api x -f body="— Zara, 2001-01-01 00:00 (Bangkok)"' } }),
  }).toString();
  assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, "deny");
});
