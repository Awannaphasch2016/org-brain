import assert from "node:assert/strict";
import test from "node:test";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { readPhaseReply } from "../lib/phase-hop.mjs";
import { UNFINISHED_NOTICE, refsInThread, runPhaseWork, workRef, workingNotice } from "../lib/thread-work.mjs";

const env = { VERCEL_URL: "factory.example" };
const auth = { authorization: "Bearer test" };

function slackWith(messages) {
  const calls = [];
  return {
    calls,
    async request(method, body) {
      calls.push({ method, body });
      return { ok: true, messages };
    },
  };
}

function lineStream(facts) {
  const text = `${JSON.stringify({ at: "2026-11-29T00:00:00.000Z", facts })}\n`;
  return { ok: true, text: async () => text };
}

test("workRef keeps only safe characters", () => {
  assert.equal(workRef("m", "1732870000.123456"), "m:1732870000.123456");
  assert.equal(workRef("a", "int <1>"), "a:int1");
});

test("refsInThread reads refs from the app's own messages only", () => {
  const ref = workRef("m", "1.2");
  const refs = refsInThread([
    { bot_id: "B1", text: workingNotice(ref).text },
    { user: "U1", text: "(ref m:9.9)" },
  ]);
  assert.deepEqual([...refs], [ref]);
});

test("runPhaseWork posts a notice, then runs the work once", async () => {
  const posts = [];
  let runs = 0;
  const result = await runPhaseWork({
    slack: slackWith([]),
    channelId: "C1",
    threadTs: "1.0",
    ref: workRef("m", "1.2"),
    post: async (payload) => posts.push(payload),
    work: async () => { runs += 1; },
  });
  assert.equal(result.status, "done");
  assert.equal(runs, 1);
  assert.match(posts[0].text, /^Working on it\..*\(ref m:1\.2\)$/);
});

test("runPhaseWork skips a Slack message the thread already acknowledged", async () => {
  const ref = workRef("m", "1.2");
  const posts = [];
  const result = await runPhaseWork({
    slack: slackWith([{ bot_id: "B1", text: workingNotice(ref).text }]),
    channelId: "C1",
    threadTs: "1.0",
    ref,
    post: async (payload) => posts.push(payload),
    work: async () => assert.fail("a repeated delivery does not run again"),
  });
  assert.equal(result.status, "duplicate");
  assert.equal(posts.length, 0);
});

test("runPhaseWork tells the thread when the work fails", async () => {
  const posts = [];
  const result = await runPhaseWork({
    slack: slackWith([]),
    channelId: "C1",
    threadTs: "1.0",
    ref: workRef("a", "int-1"),
    post: async (payload) => posts.push(payload),
    work: async () => { throw new Error("boom"); },
    log: () => {},
  });
  assert.equal(result.status, "failed");
  assert.equal(posts.length, 2);
  assert.match(posts[1].text, /could not finish this step/);
});

test("readPhaseReply reports whether the turn ended in what was read", async () => {
  const reply = { type: "content.completed", data: { kind: "text", phase: "reply", value: "Partial." } };
  const unfinished = await readPhaseReply({ agent: "tor", sessionId: "s", env, auth, fetchImpl: async () => lineStream([reply]) });
  assert.equal(unfinished.ended, false);
  assert.equal(unfinished.reply, "Partial.");
  const finished = await readPhaseReply({
    agent: "tor",
    sessionId: "s",
    env,
    auth,
    fetchImpl: async () => lineStream([reply, { type: "turn.settled", data: { outcome: "completed" } }]),
  });
  assert.equal(finished.ended, true);
});

test("deliverPhaseOutput adds the unfinished notice when the turn did not end", async () => {
  const posts = [];
  await deliverPhaseOutput({ reply: "Partial.", ended: false, threadTs: "9.9", post: async (payload) => posts.push(payload) });
  assert.equal(posts.at(-1).text, UNFINISHED_NOTICE.text);
  const done = [];
  await deliverPhaseOutput({ reply: "Done.", threadTs: "9.9", post: async (payload) => done.push(payload) });
  assert.ok(!done.some((payload) => payload.text === UNFINISHED_NOTICE.text));
});
