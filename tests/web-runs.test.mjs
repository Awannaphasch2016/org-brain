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
