// CD-031 (owner, 2026-12-02): every human decision is acknowledged in the
// thread and logged, with who decided and when, before the agent acts on it.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  answeredCard,
  decisionLine,
  decisionLogMarker,
  decisionRecord,
  decisionsFromComments,
  ensureDecisionLog,
  gateDecisionRecord,
  logDecision,
  renderDecisionComment,
  threadDecisionContext,
} from "../lib/decision-log.mjs";
import { workingNotice } from "../lib/thread-work.mjs";

const AT = "2026-12-02T16:53:12.000Z";
const OWNER = "U0CFRUV378D";

function button() {
  return decisionRecord({
    projectId: "demo",
    step: "tester",
    question: "Two open items must be settled before the test gate.\nPlease confirm or change each one.",
    answer: "Confirm both",
    userId: OWNER,
    teamId: "T0TEAM",
    at: AT,
    source: "button",
    ref: "int-1",
  });
}

test("a decision record names the project, the question, the answer, who decided, when, and how", () => {
  const record = button();
  assert.equal(record.kind, "factory-decision");
  assert.equal(record.projectId, "demo");
  assert.equal(record.question, "Two open items must be settled before the test gate. Please confirm or change each one.");
  assert.equal(record.answer, "Confirm both");
  assert.equal(record.decidedBy, `slack:T0TEAM:${OWNER}`);
  assert.equal(record.decidedAt, AT);
  assert.equal(record.source, "button");
  assert.throws(() => decisionRecord({ answer: "x", userId: "bot", at: AT, source: "button" }), /Slack user id/);
  assert.throws(() => decisionRecord({ answer: "x", userId: OWNER, at: AT, source: "email" }), /unknown decision source/);
  assert.equal(decisionRecord({ projectId: "../x", answer: "x", userId: OWNER, at: AT, source: "reply" }).projectId, null);
});

test("the thread shows what was answered, by whom, and when, before the agent works", () => {
  const record = button();
  assert.equal(decisionLine(record), `*Confirm both* · Answered by <@${OWNER}> · 2026-12-02 16:53 UTC\nQuestion: ${record.question}`);
  const card = answeredCard(record);
  assert.equal(card.blocks.some((block) => block.type === "actions"), false, "the answered card has no buttons left to click");
  assert.match(JSON.stringify(card.blocks), /Answered: \*Confirm both\* · by <@U0CFRUV378D> · 2026-12-02 16:53 UTC/);
  const reply = decisionRecord({ projectId: "demo", answer: "continue testing", userId: OWNER, at: AT, source: "reply" });
  assert.equal(decisionLine(reply), `Message from <@${OWNER}> · 2026-12-02 16:53 UTC: "continue testing"`);
  const notice = workingNotice("m:1", decisionLine(reply));
  assert.match(notice.text, /^Message from <@U0CFRUV378D> · 2026-12-02 16:53 UTC: "continue testing"\nWorking on it\./);
  assert.match(JSON.stringify(notice.blocks), /Message from/);
  assert.equal(workingNotice("m:1").text, "Working on it. This can take a few minutes. (ref m:1)");
});

test("a gate decision is logged from the signed record on the pull request", () => {
  const record = gateDecisionRecord(
    { projectId: "demo", stage: "implementation", pr: 281, headSha: "8eb7fe77fe9d", action: "approve", decidedBy: `slack:T0TEAM:${OWNER}`, decidedAt: AT, idempotencyKey: "k" },
    { repo: "o/r" },
  );
  assert.equal(record.source, "gate");
  assert.equal(record.step, "implementation");
  assert.equal(record.answer, "approve");
  assert.equal(record.question, "Gate for pull request #281 at commit 8eb7fe7");
  assert.equal(record.link, "https://github.com/o/r/pull/281");
  assert.equal(gateDecisionRecord({ decidedBy: "bot" }), null);
  assert.equal(gateDecisionRecord({ projectId: "demo", pr: 1, action: "revise", reason: "npm ci fails", decidedBy: `slack:${OWNER}`, decidedAt: AT }).answer, "revise: npm ci fails");
});

function fakeGithub(issues = []) {
  const calls = [];
  const client = {
    owner: "o",
    repo: "r",
    async request(method, path, options = {}) {
      calls.push({ method, path, body: options.body });
      if (method === "GET" && path.startsWith("/repos/o/r/issues?")) return path.includes("page=1") ? issues : [];
      if (method === "POST" && path === "/repos/o/r/issues") {
        const issue = { number: 900 + issues.length, html_url: `https://github.com/o/r/issues/${900 + issues.length}`, body: options.body.body };
        issues.push(issue);
        return issue;
      }
      if (method === "POST" && /\/issues\/\d+\/comments$/.test(path)) return { html_url: `https://github.com/o/r${path.replace("/repos/o/r", "")}#c1` };
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  return { client, calls, issues };
}

test("each project has one decision log issue, created once, and each decision is a comment on it", async () => {
  const { client, calls, issues } = fakeGithub([{ number: 5, pull_request: {}, body: decisionLogMarker("demo") }]);
  const first = await logDecision(client, button());
  assert.equal(first.issue, issues.at(-1).number, "a pull request with the marker is not the log");
  assert.notEqual(first.issue, 5);
  assert.equal(issues.at(-1).body.includes(decisionLogMarker("demo")), true);
  const second = await logDecision(client, button());
  assert.equal(second.issue, first.issue);
  assert.equal(calls.filter((call) => call.method === "POST" && call.path === "/repos/o/r/issues").length, 1);
  const comments = calls.filter((call) => call.path.endsWith("/comments")).map((call) => ({ body: call.body.body }));
  assert.equal(comments.length, 2);
  assert.deepEqual(decisionsFromComments(comments)[0], button());
  assert.match(renderDecisionComment(button()), /^\*\*Answer\*\* by `slack:T0TEAM:U0CFRUV378D` at 2026-12-02T16:53:12.000Z/);
  assert.equal(await logDecision(client, { ...button(), projectId: null }), null);
  await assert.rejects(ensureDecisionLog(client, "../x"), /invalid project id/);
});

test("the clicked question and the thread's project are read from Slack", async () => {
  const slack = {
    async request(method, body) {
      assert.equal(method, "conversations.replies");
      assert.equal(body.ts, "100.1");
      return { ok: true, messages: [{ ts: "100.1", text: "root" }, { ts: "100.5", text: "Which option?" }] };
    },
  };
  const context = await threadDecisionContext({ slack, channelId: "C1", threadTs: "100.1", messageTs: "100.5", projectIdFrom: (messages) => (messages.length === 2 ? "demo" : null) });
  assert.deepEqual(context, { projectId: "demo", question: "Which option?", logIssue: null });
  const failing = await threadDecisionContext({ slack: { request: async () => { throw new Error("down"); } }, channelId: "C1", threadTs: "1", messageTs: "2", projectIdFrom: () => null });
  assert.deepEqual(failing, { projectId: null, question: null, logIssue: null });
});

test("the Slack channel acknowledges and logs answers and replies, and the gate logs its decisions", async () => {
  const channel = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(channel, /await reviseRecord\(.*, \{ channelId: ctx\.slack\.channelId \}, action\.messageTs, answeredCard\(record\)\);/);
  assert.match(channel, /ack: record \? decisionLine\(record\) : null/);
  assert.match(channel, /ack: replyRecord \? decisionLine\(replyRecord\) : null/);
  assert.match(channel, /logDecisions: true/);
  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.equal((gate.match(/await logGateDecision\(options, result\.decision/g) ?? []).length, 2);
});

test("an open item is resolved only by the person whose decision this turn acts on", async () => {
  const tool = await readFile(new URL("../lib/tools/open_items.ts", import.meta.url), "utf8");
  assert.match(tool, /const decider = slackUserIdFromAuth\(/);
  assert.match(tool, /if \(decider !== input\.decidedBy\) \{\n\s+throw new Error/);
});

test("the thread remembers the log issue, so a stale issue list does not create another log", async () => {
  const { decisionLogFromMessages, decisionLogRecord } = await import("../lib/decision-log.mjs");
  const remembered = decisionLogRecord("demo", 292);
  assert.match(remembered.text, /^Decision log for `demo`: issue #292\./);
  assert.equal(decisionLogFromMessages([{ text: "hello" }, { text: remembered.text }], "demo"), 292);
  assert.equal(decisionLogFromMessages([{ text: remembered.text }], "other"), null);

  // The issue list is stale (it does not show #292), but the thread knows it.
  const calls = [];
  const client = {
    owner: "o",
    repo: "r",
    async request(method, path, options = {}) {
      calls.push({ method, path });
      if (method === "GET" && path === "/repos/o/r/issues/292") return { number: 292, html_url: "https://github.com/o/r/issues/292", body: decisionLogMarker("demo") };
      if (method === "GET" && path.startsWith("/repos/o/r/issues?")) return [];
      if (method === "POST" && path.endsWith("/comments")) return { html_url: "c" };
      throw new Error(`unexpected ${method} ${path} ${JSON.stringify(options.body ?? {})}`);
    },
  };
  const logged = await logDecision(client, button(), { knownIssue: 292 });
  assert.deepEqual(logged, { issue: 292, url: "c", created: false });
  assert.equal(calls.some((call) => call.method === "POST" && call.path === "/repos/o/r/issues"), false);

  // Without a remembered issue, the oldest of several matching issues is the log.
  const listed = { owner: "o", repo: "r", async request(method, path) {
    if (method === "GET" && path.startsWith("/repos/o/r/issues?")) return [
      { number: 293, html_url: "u293", body: decisionLogMarker("demo") },
      { number: 292, html_url: "u292", body: decisionLogMarker("demo") },
    ];
    throw new Error(`unexpected ${method} ${path}`);
  } };
  assert.deepEqual(await ensureDecisionLog(listed, "demo"), { number: 292, url: "u292", created: false });
});

test("a newly created log issue is remembered in the thread, for answers, replies, and gate decisions", async () => {
  const channel = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(channel, /if \(logged\?\.created && remember\) await remember\(decisionLogRecord\(record\.projectId, logged\.issue\)\)/);
  assert.match(channel, /logInBackground\(record, knownLog, post\)/);
  assert.match(channel, /logInBackground\(replyRecord, projectId \? decisionLogFromMessages\(threadMessages, projectId\) : null, postInThread\)/);
  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.match(gate, /if \(logged\?\.created && record\.projectId\) await post\(ctx, decisionLogRecord\(record\.projectId, logged\.issue\)\)/);
});
