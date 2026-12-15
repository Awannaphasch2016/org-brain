// One status message per run, edited in place, that says what is true:
// running (with what the agent is doing and for how long), waiting for a
// person, done, or failed (F-038). A failed turn is never shown as working.
import assert from "node:assert/strict";
import test from "node:test";
import { activityLabel } from "../lib/activity.mjs";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { readPhaseReply } from "../lib/phase-hop.mjs";
import { watchThread } from "../lib/phase-watch.mjs";
import { renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { elapsedText, finalNotice, runPhaseWork, unfinishedNotice } from "../lib/thread-work.mjs";

const env = { VERCEL_URL: "factory.example" };
const auth = { authorization: "Bearer test" };

function stream(...rows) {
  const text = rows.map((facts) => `${JSON.stringify({ at: "2026-11-30T00:00:00.000Z", facts })}\n`).join("");
  return async () => ({ ok: true, text: async () => text });
}

function fakeStatus(startedAt = Date.now() - 3 * 60_000) {
  const updates = [];
  return { updates, status: { ts: "5.5", ref: "m:5.5", startedAt, update: async (payload) => updates.push(payload) } };
}

const call = (name, extra = {}) => ({ type: "call.requested", data: { capability: { kind: "tool", name, ...extra } } });

test("the stream reader reports the latest visible activity", async () => {
  const turn = await readPhaseReply({
    agent: "specification", sessionId: "s", startIndex: 0, env, auth, budgetMs: 0,
    fetchImpl: stream([call("load_project"), call("run_srs_unit"), call("no_reply"), call("eve__task_wait", { kind: "control" })]),
  });
  assert.deepEqual(turn.activity, { tool: "run_srs_unit", label: null });
  assert.equal(turn.failed, null);
});

test("a failed or cancelled turn is reported as failed, with its message", async () => {
  const failed = await readPhaseReply({
    agent: "tester", sessionId: "s", startIndex: 0, env, auth, budgetMs: 0,
    fetchImpl: stream([call("run_tests"), { type: "turn.settled", data: { outcome: "failed", error: { message: "model call failed" } } }]),
  });
  assert.equal(failed.ended, true);
  assert.deepEqual(failed.failed, { outcome: "failed", message: "model call failed" });
  const cancelled = await readPhaseReply({
    agent: "tester", sessionId: "s", startIndex: 0, env, auth, budgetMs: 0,
    fetchImpl: stream([{ type: "turn.settled", data: { outcome: "cancelled" } }]),
  });
  assert.equal(cancelled.failed.outcome, "cancelled");
  const settled = await readPhaseReply({
    agent: "tester", sessionId: "s", startIndex: 0, env, auth, budgetMs: 0,
    fetchImpl: stream([{ type: "turn.settled", data: { outcome: "completed" } }]),
  });
  assert.equal(settled.failed, null);
});

test("a turn the harness stopped says why, and that nothing was changed (owner, 2026-12-10)", async () => {
  // The harness hook stops a turn whose session does not know its project's
  // workflow; the turn names the hook that cancelled it.
  const stopped = await readPhaseReply({
    agent: "specification", sessionId: "s", startIndex: 0, env, auth, budgetMs: 0,
    fetchImpl: stream([{ type: "turn.settled", data: { outcome: "cancelled", cause: { hook: "harness" } } }]),
  });
  assert.deepEqual(stopped.failed, { outcome: "cancelled", message: null, hook: "harness" });
  const posted = [];
  await deliverPhaseOutput({ ended: true, failed: stopped.failed, agent: "specification", sessionId: "s", post: async (payload) => posted.push(payload) });
  assert.match(posted[0].text, /^Requirements \(SRS\) stopped before doing any work: its session could not tell which project and workflow it is for, and karant\.ai does not guess/);
  assert.match(posted[0].text, /Nothing was changed\. Press Try again, or reply "continue" in this thread/);
  assert.ok(posted[0].blocks?.length, "with the Try again button");
  // Another hook's cancel keeps the plain notice.
  const other = finalNotice({ agent: "specification", state: "failed", failed: { outcome: "cancelled", message: null, hook: "audit" } });
  assert.match(other.text, /^Requirements \(SRS\) stopped with an error: the run was cancelled\./);
});

test("activities read as words", () => {
  assert.equal(activityLabel({ tool: "run_srs_unit" }), "drafting and reviewing the document");
  assert.equal(activityLabel({ tool: "run_tests" }), "running the tests");
  assert.equal(activityLabel({ tool: "create_uat_pull_request" }), "opening the pull request");
  assert.equal(activityLabel({ tool: "load_build_workspace" }), "reading the project documents");
  assert.equal(activityLabel({ tool: "something_new" }), "working");
  assert.equal(activityLabel({ tool: "x", label: "Checking the SRS against the rubric" }), "Checking the SRS against the rubric");
  assert.equal(activityLabel(null), "working");
});

test("a run that is still going edits its status message and posts nothing", async () => {
  const posts = [];
  const { updates, status } = fakeStatus();
  await deliverPhaseOutput({ ended: false, nextIndex: 40, agent: "architecture", sessionId: "s", activity: { tool: "run_architecture_unit", label: null }, post: async (payload) => posts.push(payload), status });
  assert.equal(posts.length, 0);
  assert.equal(updates.length, 1);
  assert.match(updates[0].text, /^Architecture is still working: drafting and reviewing the document\. 3 min so far\./);
  assert.match(updates[0].text, /\(ref m:5\.5\) \(resume architecture s 40\)$/, "keeps the dedupe ref and the resume point");
});

test("finished work turns the status message into done, or waiting when there is a question", async () => {
  const done = fakeStatus();
  const posts = [];
  await deliverPhaseOutput({ reply: "PR opened.", ended: true, agent: "planning", sessionId: "s", post: async (payload) => posts.push(payload), status: done.status, review: null });
  assert.deepEqual(posts.map((post) => post.text), ["PR opened.", "Next step for you: nothing is waiting for you. karant.ai posts here when something needs you. To give the agent an instruction, reply in this thread."]);
  assert.match(done.updates[0].text, /^Feature-issue plan: replied \(3 min\)\. The reply is below; no approval card was posted\./);

  const waiting = fakeStatus();
  await deliverPhaseOutput({ ended: true, question: { interactionId: "i", prompt: "Which?", options: [{ id: "a", label: "A" }] }, agent: "tester", sessionId: "s", post: async () => undefined, status: waiting.status });
  assert.match(waiting.updates[0].text, /^Testing: waiting for your answer below/);
});

test("a failed turn says it stopped, never that it is still working", async () => {
  const { updates, status } = fakeStatus();
  const posts = [];
  await deliverPhaseOutput({ ended: true, failed: { outcome: "failed", message: "model call failed" }, agent: "implementation", sessionId: "s", post: async (payload) => posts.push(payload), status });
  assert.equal(posts.length, 0);
  assert.match(updates[0].text, /^Build stopped with an error: model call failed\./);
  assert.doesNotMatch(updates[0].text, /still working/);

  // Without a status message (a gate handoff), the failure is posted.
  const posted = [];
  await deliverPhaseOutput({ ended: true, failed: { outcome: "cancelled", message: null }, agent: "release", sessionId: "s", post: async (payload) => posted.push(payload) });
  assert.match(posted[0].text, /^Release stopped with an error: the run was cancelled\./);
  assert.ok(posted[0].blocks?.length);
});

test("output posted mid-run leaves one status: the run's own, updated where it is", async () => {
  // Owner, 2026-12-04 (option A): no second "still working" notice below the
  // early reply; the status keeps the run's position.
  const { updates, status } = fakeStatus();
  const posts = [];
  await deliverPhaseOutput({ reply: "Halfway there.", ended: false, nextIndex: 77, agent: "specification", sessionId: "s", post: async (payload) => posts.push(payload), status });
  assert.deepEqual(posts.map((post) => post.text), ["Halfway there."]);
  assert.equal(updates.length, 1);
  assert.match(updates[0].text, /^Requirements \(SRS\) is still working\..*\(v 2\) \(ref m:5\.5\) \(resume specification s 77\)$/);
});

test("runPhaseWork turns its working notice into the run's status message", async () => {
  const calls = [];
  const slack = { request: async (method, body) => { calls.push({ method, body }); return method === "conversations.replies" ? { ok: true, messages: [] } : { ok: true, ts: "1796050000.000100" }; } };
  const post = async (payload) => slack.request("chat.postMessage", { text: payload.text, blocks: payload.blocks });
  let seen = null;
  await runPhaseWork({ slack, channelId: "C1", threadTs: "1.0", ref: "m:1.0", post, work: async (status) => { seen = status; await status.update(finalNotice({ agent: "tor", state: "done", ref: status.ref })); } });
  assert.equal(seen.ts, "1796050000.000100");
  assert.equal(Math.round(seen.startedAt), 1796050000000);
  assert.equal(calls.filter((entry) => entry.method === "chat.postMessage").length, 1);
  const update = calls.find((entry) => entry.method === "chat.update");
  assert.equal(update.body.ts, "1796050000.000100");
  assert.match(update.body.text, /^TOR: replied.*\(ref m:1\.0\)$/);
});

test("the watch reports a failed run on its status message", async () => {
  const sessionId = "wrun_9";
  const notice = unfinishedNotice({ agent: "tester", sessionId, nextIndex: 10, ref: "m:1.1" });
  const binding = renderThreadProjectBinding({ projectId: "p", threadTs: "1.0", agent: "tester", sessionId });
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "conversations.replies") return { ok: true, messages: [{ bot_id: "B", ts: "1.05", text: binding }, { bot_id: "B", ts: "1796050000.000000", text: notice.text }] };
    return { ok: true };
  };
  const result = await watchThread({
    slack, channelId: "C", teamId: "T", threadTs: "1.0", now: 1_796_050_600_000,
    readReply: async () => ({ reply: "", cards: [], question: null, ended: true, nextIndex: 12, failed: { outcome: "failed", message: "boom" } }),
  });
  assert.equal(result.status, "failed");
  const updates = calls.filter((entry) => entry.method === "chat.update");
  assert.equal(updates.length, 1);
  assert.match(updates[0].body.text, /^Testing stopped with an error: boom\..*\(ref m:1\.1\)$/);
  assert.equal(calls.some((entry) => entry.method === "chat.postMessage"), false);
});

test("elapsed time is shown only when it is plausible", () => {
  assert.equal(elapsedText(30_000), "under a minute");
  assert.equal(elapsedText(5 * 60_000), "5 min");
  assert.equal(elapsedText(75 * 60_000), "1 h 15 min");
  assert.equal(elapsedText(3 * 24 * 60 * 60_000), "");
  assert.equal(elapsedText(-1), "");
});
