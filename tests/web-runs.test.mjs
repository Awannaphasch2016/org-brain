// Owner, 2026-12-10 (org-brain-ui #21, #39): the web replies to the agent,
// presses Check now and Try again, and reads the run's state, the same way as
// the project's Slack thread does.
import assert from "node:assert/strict";
import test from "node:test";
import { recordRunStatus } from "../lib/run-log.mjs";
import { statusHandle } from "../lib/thread-messages.mjs";
import { getProject, postRunAction } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
async function setup() {
  const fixture = await platformFixture();
  const { store, anak, internal } = fixture;
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C1" });
  await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  await store.recordGateCard({ projectKey: "acme", stage: "tor", pr: 1, headSha: "a".repeat(40), channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  await store.decideGateCard({ channelId: "C1", messageTs: "2.0", decision: "approved" });
  return { ...fixture, person: { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } } };
}

test("a reply goes to the project's Slack thread as the person's Slack account, with its files", async () => {
  const { store, internal, person } = await setup();
  const calls = [];
  const act = async (kind, at) => { calls.push({ kind, at }); return { said: [], started: true, work: Promise.resolve() }; };
  const sent = await postRunAction(store, person, { orgId: internal.id, projectKey: "acme", kind: "reply", body: { text: "Add the export screen.", files: [{ name: "notes.md", text: "# Notes" }] }, act });
  assert.equal(sent.answer.status, 202);
  assert.equal(calls[0].at.channelId, "C1");
  assert.equal(calls[0].at.threadTs, "1.0");
  assert.equal(calls[0].at.slackUserId, "U0CFRUV378D");
  assert.deepEqual(calls[0].at.files, [{ name: "notes.md", text: "# Notes" }]);
  assert.ok(sent.follow, "the run goes on after the answer");

  const refused = await postRunAction(store, person, { orgId: internal.id, projectKey: "acme", kind: "reply", body: { text: "see file", files: [{ name: "plan.pdf", text: "x" }] }, act });
  assert.equal(refused.answer.status, 400);
  assert.match(refused.answer.body.error.files[0].reason, /only \.md, \.txt, \.csv and \.json/);
  assert.equal((await postRunAction(store, person, { orgId: internal.id, projectKey: "acme", kind: "reply", body: { text: "  " }, act })).answer.status, 400);
});

test("while a card waits, a reply is refused with the card, as in Slack", async () => {
  const { store, internal, person } = await setup();
  const act = async () => ({ said: ["A decision is waiting on the card for pull request #3."], started: false, cardWaiting: { stage: "srs", pr: 3 } });
  const answer = (await postRunAction(store, person, { orgId: internal.id, projectKey: "acme", kind: "reply", body: { text: "hello" }, act })).answer;
  assert.equal(answer.status, 409);
  assert.equal(answer.body.error.reason, "card_waiting");
  assert.equal(answer.body.error.pullRequest, 3);
});

test("Try again that starts nothing says why; Check now answers what it found", async () => {
  const { store, internal, person } = await setup();
  const nothing = await postRunAction(store, person, { orgId: internal.id, projectKey: "acme", kind: "retry", act: async () => ({ said: ["There is nothing to try again in this thread."], started: false }) });
  assert.equal(nothing.answer.body.error.reason, "not_started");
  assert.match(nothing.answer.body.error.message, /nothing to try again/);
  const checked = await postRunAction(store, person, { orgId: internal.id, projectKey: "acme", kind: "check", act: async () => ({ said: ["The run is still working."], started: false }) });
  assert.equal(checked.answer.status, 200);
  assert.equal(checked.answer.body.message, "The run is still working.");
});

test("someone without a Slack account acts under their web id; someone outside the project is refused", async () => {
  const { store, internal } = await setup();
  const user = await store.createUser({ displayName: "Web Only" });
  await store.linkIdentity({ userId: user.id, provider: "clerk", tenant: ISSUER, externalId: "user_web" });
  await store.addMember({ orgId: internal.id, userId: user.id });
  await store.assignRole({ userId: user.id, role: "org_admin", orgId: internal.id });
  const calls = [];
  const act = async (kind, at) => { calls.push(at); return { said: [], started: true, work: Promise.resolve() }; };
  const webOnly = await postRunAction(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_web" } }, { orgId: internal.id, projectKey: "acme", kind: "retry", act });
  assert.equal(webOnly.answer.status, 202);
  assert.equal(calls[0].slackUserId, `web:${internal.id}:${user.id}`);
  const stranger = await postRunAction(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_nobody" } }, { orgId: internal.id, projectKey: "acme", kind: "retry", act });
  assert.equal(stranger.answer.status, 403);
  assert.equal(calls.length, 1);
});

test("the run's state is kept from its Slack status, once per change, and shown on the project", async () => {
  const { store, internal, person } = await setup();
  const kept = [];
  const handle = statusHandle({ slack: async () => ({ ok: true }), channelId: "C1", ts: "5.0", threadTs: "1.0", record: async (entry) => { kept.push(entry); return true; } });
  await handle.update({ text: "working", line: { agent: "project-planner", state: "running" } });
  await handle.update({ text: "still working", line: { agent: "project-planner", state: "running" } });
  await handle.update({ text: "may have stopped", line: { agent: "project-planner", state: "stalled" } });
  assert.deepEqual(kept.map((entry) => entry.line.state), ["running", "stalled"], "the same state is kept once");

  assert.equal(await recordRunStatus({ channelId: "C1", threadTs: "1.0", line: { agent: "project-planner", state: "failed" }, final: true }, { store }), true);
  assert.equal(await recordRunStatus({ channelId: "C9", threadTs: "9.9", line: { state: "running" } }, { store }), false, "a thread of no project is not kept");
  const view = (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister: async () => ({ sha: "s", register: null }) })).body;
  assert.equal(view.run.state, "failed");
  assert.equal(view.run.step, "plan");
  assert.equal(view.run.canRetry, true);
  assert.equal(view.run.canCheck, false);
});

test("the run shows its session, stage, last activity, error and why it stopped (org-brain-ui #21)", async () => {
  const { unfinishedNotice, finalNotice } = await import("../lib/thread-messages.mjs");
  const { HARNESS_HOOK } = await import("../lib/harness.mjs");
  const running = unfinishedNotice({ agent: "project-planner", sessionId: "s-1", nextIndex: 3, lastActivity: Date.parse("2026-12-11T10:00:00Z"), stage: 2 });
  assert.equal(running.run.sessionId, "s-1");
  assert.equal(running.run.lastActivityAt, "2026-12-11T10:00:00.000Z");
  assert.ok(running.run.progress === null || (Number.isInteger(running.run.progress.current) && running.run.progress.total >= running.run.progress.current));
  const failed = finalNotice({ agent: "project-planner", state: "failed", failed: { message: "the model refused" } });
  assert.deepEqual(failed.run, { error: "the model refused", reason: null });
  assert.equal(finalNotice({ agent: "project-planner", state: "decision" }).run, null, "only a failed run carries an error");
  assert.deepEqual(finalNotice({ agent: "project-planner", state: "failed", failed: { outcome: "cancelled", hook: HARNESS_HOOK } }).run, { error: null, reason: "workflow_unknown" });

  // A new stage of the same state is kept; the same stage is not.
  const kept = [];
  const handle = statusHandle({ slack: async () => ({ ok: true }), channelId: "C1", ts: "5.0", threadTs: "1.0", record: async (entry) => { kept.push(entry); return true; } });
  const line = { agent: "project-planner", state: "running" };
  await handle.update({ text: "a", line, run: { sessionId: "s-1", progress: { current: 1, total: 4, label: "Reading" } } });
  await handle.update({ text: "b", line, run: { sessionId: "s-1", progress: { current: 1, total: 4, label: "Reading" } } });
  await handle.update({ text: "c", line, run: { sessionId: "s-1", progress: { current: 2, total: 4, label: "Drafting" } } });
  assert.deepEqual(kept.map((entry) => entry.run.progress.current), [1, 2]);
  assert.equal(kept[0].run.startedAt, new Date(5000).toISOString(), "the run's start is the status message's");

  const { store, internal, person } = await setup();
  const view = async () => (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister: async () => ({ sha: "s", register: null }) })).body.run;
  await recordRunStatus({ channelId: "C1", threadTs: "1.0", line, run: { sessionId: "s-1", startedAt: "2026-12-11T09:00:00.000Z", progress: { current: 2, total: 4, label: "Drafting" }, lastActivityAt: "2026-12-11T10:00:00.000Z" } }, { store });
  const live = await view();
  assert.equal(live.sessionId, "s-1");
  assert.deepEqual(live.progress, { current: 2, total: 4, label: "Drafting" });
  assert.equal(live.startedAt, "2026-12-11T09:00:00.000Z");
  assert.equal(live.lastActivityAt, "2026-12-11T10:00:00.000Z");
  assert.equal(live.error, null);
  await recordRunStatus({ channelId: "C1", threadTs: "1.0", line: { agent: "project-planner", state: "failed" }, final: true, run: { error: null, reason: "workflow_unknown" } }, { store });
  const stopped = await view();
  assert.equal(stopped.reason, "workflow_unknown");
  assert.equal(stopped.canRetry, true, "Try again stays offered");
  assert.equal(stopped.progress, null, "an ended run shows no stage");
  assert.equal(stopped.lastActivityAt, null);
});

test("while the Tester waits for browser verification, the run's label says so (ST-TST-08)", async () => {
  const { unfinishedNotice } = await import("../lib/thread-messages.mjs");
  const now = Date.parse("2026-12-11T10:05:30Z");
  const waiting = unfinishedNotice({ agent: "tester", sessionId: "s-2", nextIndex: 1, stage: 1, lastActivity: now - 3 * 60_000, now, activity: { tool: "open_verified_test_pull_request" } });
  if (waiting.run.progress) assert.equal(waiting.run.progress.label, "Waiting for browser verification, minute 3 of up to 30");
  const working = unfinishedNotice({ agent: "tester", sessionId: "s-2", nextIndex: 1, stage: 1, lastActivity: now - 10_000, now, activity: { tool: "open_verified_test_pull_request" } });
  if (working.run.progress) assert.notEqual(working.run.progress.label, waiting.run.progress.label);
  assert.ok(waiting.run.progress, "the Tester's stage is known");
});

test("a question or card after a failed run status says where the step is now (org-brain-ui #107)", async () => {
  const { store, internal, person } = await setup();
  const view = async () => (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister: async () => ({ sha: "s", register: null }) })).body.run;
  await recordRunStatus({ channelId: "C1", threadTs: "1.0", line: { agent: "tor", state: "failed" }, final: true, run: { error: "the run was cancelled" } }, { store });
  assert.equal((await view()).state, "failed");
  await store.addRunMessage({ projectKey: "acme", channel: "slack", kind: "question", agent: "tor", body: "TOR: question 1 of 2", structured: { interactionId: "q1", options: [] } });
  const asking = await view();
  assert.deepEqual([asking.state, asking.step, asking.canRetry, asking.error], ["waiting", "tor", false, null]);
});

test("an approved card after the last run status ends the run (org-brain-ui #182)", async () => {
  const { store, internal, person } = await setup();
  const view = async (register) => (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister: async () => ({ sha: "s", register }) })).body.run;
  await recordRunStatus({ channelId: "C1", threadTs: "1.0", line: { agent: "tor", state: "failed" }, final: true, run: { error: "the run was cancelled" } }, { store });
  await store.addRunMessage({ projectKey: "acme", channel: "slack", kind: "card", agent: "", body: "TOR: ready for your decision (pull request #2)", structured: { stage: "tor" } });
  const approved = await view({ tor: { status: "approved" } });
  assert.deepEqual([approved.state, approved.step, approved.final], ["done", "tor", true]);
  // A card sent back for revision is not the end: the step waits.
  await store.recordGateCard({ projectKey: "acme", stage: "tor", pr: 2, headSha: "b".repeat(40), channelId: "C1", threadTs: "1.0", messageTs: "3.0" });
  await store.decideGateCard({ channelId: "C1", messageTs: "3.0", decision: "revise" });
  const sentBack = await view(null);
  assert.deepEqual([sentBack.state, sentBack.final], ["waiting", false]);
});

test("a step-runner question with no run status at all still says the step is waiting (nrct-ecert, 17 Dec)", async () => {
  const { store, internal, person } = await setup();
  const view = async () => (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister: async () => ({ sha: "s", register: null }) })).body;
  assert.equal((await view()).run, null);
  await store.addRunMessage({ projectKey: "acme", channel: "slack", kind: "question", agent: "project-planner", body: "Project plan: question 1 of 5", structured: { interactionId: "q1", options: [] } });
  const shown = await view();
  assert.deepEqual([shown.run.state, shown.run.step, shown.run.final], ["waiting", "plan", false]);
  assert.equal(shown.steps.find((step) => step.key === "plan").state, "active");
});

test("a step whose agent asks a question is active, though its session was not recorded (org-brain-ui #113)", async () => {
  const { store, internal, person } = await setup();
  const view = async () => (await getProject(store, person, { orgId: internal.id, projectKey: "acme", readRegister: async () => ({ sha: "s", register: { tor: { status: "approved" } } }) })).body;
  await recordRunStatus({ channelId: "C1", threadTs: "1.0", line: { agent: "tor", state: "done" }, final: true }, { store });
  await store.addRunMessage({ projectKey: "acme", channel: "slack", kind: "question", agent: "project-planner", body: "Project plan: question 1 of 3", structured: { interactionId: "q1", options: [] } });
  const shown = await view();
  assert.equal(shown.run.state, "waiting");
  assert.equal(shown.steps.find((step) => step.key === "plan").state, "active");
});

test("a web reply that picks the open question's option passes the gate lock; any other reply is held (org-brain-ui #125)", async () => {
  // Live 12 Dec 2026: the Architecture agent asked a question while its card
  // waited, and the web's answer got 409 card_waiting. Slack's question
  // button was never held by the lock; a web reply is the web's button.
  const { readFile } = await import("node:fs/promises");
  const channel = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(channel, /if \(pending && !\(await passesGateLock\(at\)\)\) return \{ said: \[gateLockNotice\(pending\)\], started: false, cardWaiting: pending \}/);
  const passes = channel.slice(channel.indexOf("async function passesGateLock"), channel.indexOf("// The project's current step, when the step runner does it"));
  assert.match(passes, /if \(at\.files\.length\) return false;/, "a reply with files is a typed message");
  assert.match(passes, /openAgentQuestion\(at\.projectId, at\.text\)/, "only an option of the agent's open question");
  // That question must be newer than the card: an older one is not open.
  // (openQuestionRow reads it; openAgentQuestion and a typed answer use it, owner 17 Dec 2026.)
  const open = channel.slice(channel.indexOf("async function openQuestionRow"), channel.indexOf("async function passesGateLock"));
  assert.match(open, /async function openAgentQuestion[^]*const open = await openQuestionRow\(projectId\);/);
  assert.match(open, /if \(card && Number\(card\.seq\) > Number\(question\.seq\)\) return null;/);
  assert.match(open, /if \(!option\?\.id\) return null;/);
});
