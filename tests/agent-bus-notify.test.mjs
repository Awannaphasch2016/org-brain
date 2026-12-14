import assert from "node:assert/strict";
import test from "node:test";

import { publishWaiting, threadUrl, underTest, waitingEvent, waitingFromLine } from "../lib/agent-bus-notify.mjs";
import { nextStepLine } from "../lib/next-step.mjs";

const now = () => new Date("2026-12-12T16:00:00.000Z");

test("waitingFromLine: a question, a card above, a pending card, or nothing", () => {
  assert.equal(waitingFromLine(nextStepLine({ question: "Which one?" })), "question");
  assert.equal(waitingFromLine("*Next step for you:* decide on the Requirements (SRS) card above (pull request #6): Approve, Reject, or Request revision."), "card");
  assert.equal(waitingFromLine("*Next step:* <@U1> decides on the Project plan card above (pull request #4): Approve, Reject, or Request revision."), "card");
  assert.equal(waitingFromLine("*Next step for you:* the SRS card for pull request #6, earlier in this thread, is waiting for your decision: Approve."), "pending");
  assert.equal(waitingFromLine(nextStepLine({})), null);
  assert.equal(waitingFromLine("*Next step for you:* nothing yet. A mandatory check failed on the SRS card above (pull request #6), and the work went back to the agent automatically; a new card follows when it pushes a fix. You can still decide now: Reject or Request revision."), null);
  assert.equal(waitingFromLine(null), null);
  assert.equal(waitingFromLine("Something else"), null);
});

test("waitingEvent: Slack topic, plain text, stable delivery id", () => {
  const line = "*Next step:* <@U0CFRUV378D> decides on the Requirements (SRS) card above (<https://github.com/o/r/pull/6|pull request #6>): Approve.";
  const row = waitingEvent({ line, channelId: "C1", threadTs: "1797060763.700659", messageTs: "1797090033.350949", projectId: "lunch-poll-runner-3", waitingFor: ["U0CFRUV378D", "U0CFRUV378D", null], now });
  assert.equal(row.source, "slack");
  assert.equal(row.repo, "C1");
  assert.equal(row.kind, "karant_waiting");
  assert.equal(row.action, "card");
  assert.deepEqual(row.labels, ["karant-waiting", "project:lunch-poll-runner-3"]);
  assert.equal(row.deliveryId, "slack:C1:1797060763.700659:1797090033.350949:card");
  assert.equal(row.summary, "@U0CFRUV378D decides on the Requirements (SRS) card above (pull request #6): Approve.");
  assert.deepEqual(row.payload.waitingFor, ["U0CFRUV378D"]);
  assert.equal(row.url, "https://slack.com/archives/C1/p1797090033350949?thread_ts=1797060763.700659&cid=C1");
  assert.equal(row.occurredAt, "2026-12-12T16:00:00.000Z");
  assert.equal(waitingEvent({ line, channelId: null, now }), null);
  assert.equal(waitingEvent({ line: nextStepLine({}), channelId: "C1", now }), null);
});

test("threadUrl needs a channel and a message", () => {
  assert.equal(threadUrl(null, "1.2"), null);
  assert.equal(threadUrl("C1", "1.2"), "https://slack.com/archives/C1/p12");
});

test("publishWaiting: off without a database, never throws", async () => {
  const line = nextStepLine({ question: "Which one?" });
  assert.deepEqual(await publishWaiting({ line, channelId: "C1", now }, { env: {} }), { status: "off" });
  const calls = [];
  const sql = { query: async (text, params) => { calls.push({ text, params }); return [{ event_id: 7, work_items_created: 1 }]; } };
  assert.deepEqual(await publishWaiting({ line, channelId: "C1", threadTs: "1.1", messageTs: "2.2", now }, { env: {}, sql }), { status: "published", workItems: 1 });
  assert.equal(calls.length, 1);
  assert.match(calls[0].text, /ingest_event/);
  assert.equal(calls[0].params[0], "slack");
  assert.equal(calls[0].params[4], "question");
  assert.deepEqual(await publishWaiting({ line: nextStepLine({}), channelId: "C1", now }, { env: {}, sql }), { status: "skipped" });
  const broken = { query: async () => { throw new Error("bus down"); } };
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.deepEqual(await publishWaiting({ line, channelId: "C1", now }, { env: {}, sql: broken }), { status: "failed" });
  } finally {
    console.warn = warn;
  }
});

test("publishWaiting: a test run never publishes to the real bus", async () => {
  const line = nextStepLine({ question: true });
  // The address is set, as in an agent's cloud session, but this is Node's test runner.
  assert.deepEqual(await publishWaiting({ line, channelId: "C1", now }, { env: { AGENT_BUS_DATABASE_URL: "postgres://unreachable.invalid/db", NODE_TEST_CONTEXT: "child-v8" } }), { status: "off" });
  // Without the runner's variable, as with --test-isolation=none or a test file run directly: this file's own name is enough.
  assert.deepEqual(await publishWaiting({ line, channelId: "C1", now }, { env: { AGENT_BUS_DATABASE_URL: "postgres://unreachable.invalid/db" } }), { status: "off" });
  assert.equal(underTest({}, { execArgv: [], script: "/app/lib/server.mjs" }), false, "a real run is not a test run");
  assert.equal(underTest({ NODE_TEST_CONTEXT: "child-v8" }, { execArgv: [], script: "/app/lib/server.mjs" }), true);
  assert.equal(underTest({}, { execArgv: ["--test", "--test-isolation=none"], script: undefined }), true);
  assert.equal(underTest({}, { execArgv: [], script: "/repo/tests/orchestrator.test.mjs" }), true);
  assert.equal(underTest({}, { execArgv: ["--test-reporter=spec"], script: undefined }), true);
});
