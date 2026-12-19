// W0-5: the record of who decided a gate (lib/gate-decision-audit.mjs) is
// written before the decision takes effect. If it cannot be written, the
// decision is refused: nothing is commented, merged or closed, and the person
// is told.
import assert from "node:assert/strict";
import test from "node:test";
import { AUDIT_REFUSED, gateFailureText, handleWebDecision } from "../lib/slack-gate.mjs";
import { recordDecision } from "../lib/gate-decision-audit.mjs";
import { decisionAnswer } from "../lib/web-api.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const BASE = "c".repeat(40);
const ORG = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const CARD = { id: "33333333-3333-4333-8333-333333333333", project_key: "demo", stage: "tor", pr: 12, head_sha: HEAD, repo: "o/r", channel_id: "C1", thread_ts: "1.0", message_ts: "2.0", state: "open" };

function harness() {
  return gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
  });
}
const web = (github, overrides = {}) => ({
  client: github.client,
  card: CARD,
  person: { orgId: ORG, userId: USER },
  action: "approve",
  idempotencyKey: "key-00000001",
  env: { SLACK_SIGNING_SECRET: SECRET },
  now: Date.parse("2026-12-10T12:00:00Z"),
  ciWait: { timeoutMs: 0 },
  ...overrides,
});
const effects = (github) => ({ comments: (github.state.comments[12] ?? []).length, merges: github.state.merges.length, closes: github.state.closes.length });

async function quietly(run) {
  const original = console.error;
  const lines = [];
  console.error = (line) => lines.push(String(line));
  try {
    return { value: await run(), lines };
  } catch (error) {
    return { error, lines };
  } finally {
    console.error = original;
  }
}

test("an audit write that fails refuses the approval: nothing is commented or merged, and the failure is logged", async () => {
  const github = harness();
  const before = effects(github);
  const audit = async () => {
    throw new Error("database is down");
  };
  const { error, lines } = await quietly(() => handleWebDecision(web(github, { audit })));
  assert.ok(error, "the decision returns an error");
  assert.equal(error.message, AUDIT_REFUSED);
  assert.deepEqual(effects(github), before, "no decision comment, no merge, no close");
  assert.ok(lines.some((line) => /^\[gate-audit\] AUDIT WRITE FAILED/.test(line) && /outcome=approved/.test(line)), "logged loudly");
  assert.match(gateFailureText(error.message), /nothing was changed/);
});

test("an audit write that fails refuses a rejection: the pull request is not closed", async () => {
  const github = harness();
  const before = effects(github);
  const { error } = await quietly(() => handleWebDecision(web(github, { action: "reject", reason: "Wrong client.", audit: async () => { throw new Error("down"); } })));
  assert.equal(error?.message, AUDIT_REFUSED);
  assert.deepEqual(effects(github), before);
});

test("the audit record is written before the decision comment and the merge, with who decided and the outcome", async () => {
  const github = harness();
  const seen = [];
  const audit = async (entry) => seen.push({ ...entry, at: effects(github) });
  const result = await handleWebDecision(web(github, { audit }));
  assert.equal(result.status, "approved");
  assert.equal(seen.length, 1);
  assert.equal(seen[0].status, "approved");
  assert.deepEqual(seen[0].card, { projectId: "demo", stage: "tor", pr: 12, headSha: HEAD });
  assert.deepEqual(seen[0].at, { comments: 0, merges: 0, closes: 0 }, "nothing had taken effect when the audit was written");
  assert.equal(github.state.merges.length, 1, "then the merge");
  const again = await handleWebDecision(web(github, { audit }));
  assert.equal(again.replay, true);
  assert.equal(seen.length, 1, "a replay is not written again");
});

test("recordDecision with required throws when the store fails, and is quiet without a database", async () => {
  const store = { audit: async () => { throw new Error("down"); } };
  const card = { projectId: "demo", stage: "tor", pr: 12, headSha: HEAD };
  const decider = { via: "web", orgId: ORG, userId: USER };
  const quiet = () => {};
  assert.equal(await recordDecision({ status: "approved", card, decider }, { store, log: quiet }), false, "best-effort callers are unchanged");
  await assert.rejects(recordDecision({ status: "approved", card, decider }, { store, log: quiet, required: true }), /down/);
  assert.equal(await recordDecision({ status: "approved", card, decider }, { store: null, enabled: false, log: quiet, required: true }), false, "no database: nothing to write, the decision goes ahead");
  const rows = [];
  assert.equal(await recordDecision({ status: "approved", card, decider }, { store: { audit: async (row) => rows.push(row) }, log: quiet, required: true }), true);
  assert.equal(rows.length, 1);
});

test("the web answer for a decision refused for want of its audit record is an error, not a success", async () => {
  const { answer } = await decisionAnswer({ card: CARD, action: "approve", newest: async () => null, decide: async () => { throw new Error(AUDIT_REFUSED); } });
  assert.equal(answer.status, 503);
  assert.equal(answer.body.error.reason, "audit_not_written");
});
