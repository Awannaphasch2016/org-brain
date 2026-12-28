// What a trace line and a kept interaction may hold (lib/trace.mjs,
// lib/interaction-log.mjs): ids and outcomes, never a token of any kind.
import assert from "node:assert/strict";
import test from "node:test";
import { interactionDetail, pressFields, pressTarget, recordInteraction } from "../lib/interaction-log.mjs";
import { holdsSecret, traceLine } from "../lib/trace.mjs";

// Made-up values with the shape of each token; none was ever issued.
const TOKENS = {
  "GitHub app token": `ghs_${"a1".repeat(18)}`,
  "GitHub personal token": `ghp_${"a1".repeat(18)}`,
  "GitHub sign-in token": `gho_${"a1".repeat(18)}`,
  "GitHub user token": `ghu_${"a1".repeat(18)}`,
  "fine-grained GitHub token": `github_pat_${"a1".repeat(18)}`,
  "Slack token": `xoxb-${"1".repeat(12)}-abc`,
  "start key": `sk-ant-oat01-${"a1".repeat(18)}`,
  "account key": `kob_00000000-0000-4000-8000-000000000001_${"A".repeat(43)}`,
  "delegate agent's key": `kag_00000000-0000-4000-8000-000000000001_${"A".repeat(43)}`,
};

for (const [name, token] of Object.entries(TOKENS)) {
  test(`no ${name} reaches a trace line or a kept interaction`, () => {
    assert.equal(holdsSecret(token), true);
    assert.equal(traceLine({ id: token }), "[trace] id=[redacted]");
    assert.equal(traceLine({ error: token }), "[trace] error=[redacted]", "a reason that is only a token");
    assert.equal(traceLine({ error: `key ${token} was refused` }), '[trace] error="key [redacted] was refused"');
    assert.deepEqual(JSON.parse(interactionDetail({ reason: `key ${token} was refused` })), { reason: "[redacted]" });
  });
}

test("a start key or an account key is found with a letter or a digit directly before it", () => {
  for (const name of ["start key", "account key", "delegate agent's key"]) {
    for (const before of ["x", "7"]) {
      const text = `${before}${TOKENS[name]}`;
      assert.equal(traceLine({ id: text }), "[trace] id=[redacted]", name);
      assert.equal(traceLine({ error: `key=${text} refused` }), `[trace] error="key=${before}[redacted] refused"`, name);
    }
  }
});

test("a key of another provider is found, with - and _ anywhere in it or no digit at all", () => {
  for (const key of ["sk-Ab3dEf6hIj9_mN-pQr5tUv8xYz", "sk-abcdefghijklmnopqrstuvwx", `sk-${"a1".repeat(24)}`, `sk-proj-ab_${"a1".repeat(24)}-cd`, `sk-or-v1-${"0f".repeat(32)}`]) {
    assert.equal(traceLine({ id: key }), "[trace] id=[redacted]");
    assert.equal(traceLine({ error: `key ${key} was refused` }), '[trace] error="key [redacted] was refused"');
  }
});

test("an ordinary id or name that only looks like the start of a key is no token", () => {
  for (const id of ["task-tracker-lite-for-clinics-1675", "jakob_smith", "jakob_2026-12-08"]) {
    assert.equal(holdsSecret(id), false, id);
    assert.equal(traceLine({ project: id, reason: `${id} has no brief` }), `[trace] project=${id} reason="${id} has no brief"`);
    assert.deepEqual(JSON.parse(interactionDetail({ project: id })), { project: id });
  }
});

test("values are cut at their limit and not before", () => {
  assert.equal(traceLine({ id: "a".repeat(80) }), `[trace] id=${"a".repeat(80)}`);
  assert.equal(traceLine({ id: "a".repeat(81) }), `[trace] id=${"a".repeat(80)}…`);
  const reason = `x ${"y".repeat(298)}`;
  assert.equal(traceLine({ reason }), `[trace] reason=${JSON.stringify(reason)}`);
  assert.equal(traceLine({ reason: `${reason}z` }), `[trace] reason=${JSON.stringify(`${reason.slice(0, 299)}…`)}`);
  assert.equal(JSON.parse(interactionDetail({ id: "a".repeat(160) })).id, "a".repeat(160));
});

test("a reason with line breaks stays one line, and an empty trace has no fields", () => {
  assert.equal(traceLine({ why: "first\nsecond\t third " }), '[trace] why="first second third"');
  assert.equal(traceLine(null), "[trace] ");
});

test("a press without a control, a card or a place is still described", () => {
  const nothing = { projectId: null, stage: null, pr: null, head: null, button: null, typed: false };
  assert.deepEqual(pressTarget(undefined), nothing);
  assert.deepEqual(pressTarget({ value: "[1,2]" }), nothing, "a list names no card");
  assert.deepEqual(pressFields(undefined, undefined), {
    target: null,
    fields: { user: null, team: null, channel: null, thread: null, message: null, control: null, stage: null, pr: null, head: null, button: null, typed: false },
  });
  // A field left empty sends no value, so nothing was typed.
  assert.equal(pressTarget({ blockId: JSON.stringify({ projectId: "p-1" }) }).typed, false);
});

test("the trace line leaves out nested values, and a target that is missing is kept as an empty text", async () => {
  const written = [];
  const lines = [];
  const kept = await recordInteraction("slack.press", null, { pr: 0, more: { secret: "words" }, gone: null }, { store: { audit: async (row) => written.push(row) }, log: (line) => lines.push(line) });
  assert.equal(kept, true);
  assert.deepEqual(lines, ["[trace] step=slack.press project=- pr=0 gone=-"]);
  assert.deepEqual(written, [{ orgId: null, actorUserId: null, action: "slack.press", target: "", detail: JSON.stringify({ pr: 0, more: "[unsafe]" }) }]);
});
