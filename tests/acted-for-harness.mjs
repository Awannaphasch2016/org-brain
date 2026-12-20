// W1-3 (owner, 19 Dec 2026): drives each controlled action through its entry
// point, by a person and by a delegate agent, so the tests can read the
// acted-for record it wrote (lib/acted-for.mjs).
//
// The entry points: a gate decision through the web API and the gate
// (postDecision / postAgentDecision -> handleWebDecision, with the hooks
// lib/slack-gate.ts gives it: gateAuditHooks); Check now and Try again through
// the web API (postRunAction / postAgentRunAction); a delegate agent's answer,
// design restart and setup through the agent API. A person's answer, design
// restart and Create are Slack presses (agents/specification/agent/channels/
// slack.ts), which call recordPersonAct; the tests call that, as the press does.
import assert from "node:assert/strict";
import { recordPersonAct } from "../lib/acted-for.mjs";
import { createAgent, grantDecisions } from "../lib/agent-delegation.mjs";
import { postAgentDecision, postAgentRestart, postAgentRunAction, postAgentSetup } from "../lib/agent-api.mjs";
import { gateAuditHooks } from "../lib/gate-decision-audit.mjs";
import { handleWebDecision } from "../lib/slack-gate.mjs";
import { postDecision, postRunAction } from "../lib/web-api.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";
import { platformFixture } from "./platform-harness.mjs";

export const SECRET = "test-signing-secret";
export const HEAD = "a".repeat(40);
const BASE = "c".repeat(40);
export const PROJECT = "task-tracker-lite-1675";
export const REASON = "The ToR is complete, its checks pass and it matches the brief.";
const human = (user) => ({ provider: "orgbrain", tenant: "", externalId: user.id });
export const person = (user) => ({ identity: human(user) });
const quiet = () => undefined;

// The owner (anak) is admin of the client organisation and the named approver
// of every phase of its projects; member is an ordinary member. The client
// organisation's Slack channel C_ACTED is connected, so a Slack press names it.
export async function world() {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const member = await store.createUser({ displayName: "Member" });
  await store.addMember({ orgId: client.id, userId: member.id });
  await store.assignRole({ userId: member.id, role: "org_member", orgId: client.id });
  await store.setJobRole({ orgId: client.id, userId: member.id, role: "ae" });
  await store.connectPlace({ orgId: client.id, kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C_ACTED" });
  const project = await store.projectByKey(client.id, PROJECT);
  return { ...fixture, member, project };
}

// A delegate agent of the owner with every action on every step of PROJECT,
// and a standing grant to finish setups.
export async function delegate(w) {
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Reviewer bot" });
  assert.equal(made.ok, true, made.reason);
  const actions = ["phase.approve", "phase.reject", "phase.request_revision", "run.answer", "run.check", "run.retry", "design.restart"];
  const granted = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["*"], actions });
  assert.equal(granted.ok, true, granted.reason);
  const standing = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, newProjects: true, phases: ["*"], actions: ["project.create"] });
  assert.equal(standing.ok, true, standing.reason);
  return { agent: made.agent, key: made.key, grant: granted.grant, standing: standing.grant };
}

// An open card on a pull request, and the gate as lib/slack-gate.ts
// onWebDecision runs it: with the record of who decided and its acted-for
// record (audit), and the effect that follows (auditEffect).
export async function withCard(w, { stage = "tor", pr = 12, store = w.store, contents = {} } = {}) {
  const card = await w.store.recordGateCard({ projectKey: PROJECT, stage, pr, headSha: HEAD, repo: "o/r", channelId: "C1", threadTs: "1.0", messageTs: `${pr}.0` });
  const gh = gateGithub({
    pulls: { [pr]: pullFixture({ number: pr, headSha: HEAD, baseSha: BASE }) },
    commits: { [pr]: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
    contents,
  });
  const calls = [];
  const decide = async (input) => {
    calls.push(input);
    const hooks = gateAuditHooks({ via: input.agent ? "agent" : "web", orgId: input.person.orgId, userId: input.person.userId, slackUserId: input.person.slackUserId ?? null, cardId: input.card.id, agent: input.agent ?? null, reason: input.agent ? input.reason ?? null : null, requestTraceId: input.requestTraceId ?? null }, { store, log: quiet });
    const result = await handleWebDecision({ ...input, client: gh.client, env: { SLACK_SIGNING_SECRET: SECRET }, now: Date.parse("2026-12-19T12:00:00Z"), ciWait: { timeoutMs: 0 }, ...hooks });
    return { result, follow: Promise.resolve() };
  };
  return { card, gh, decide, calls };
}

// The other actions' doubles: each counts what it was asked to do.
export function doubles(w, base = w.store) {
  const pressed = [];
  const store = Object.assign(Object.create(base), {
    projectThread: async () => ({ workspace_id: "T1", channel_id: "C1", thread_ts: "1.0" }),
    placesOf: async () => [{ kind: "slack", workspace_id: "T1" }],
    organizationForPlace: async (place) => (place.channelId === "C0CG6SG8PNW" ? w.client : base.organizationForPlace(place)),
    identitiesOf: async (userId) => (userId === w.anak.id ? ["U_ANAK"] : []),
  });
  const act = async (kind, at) => {
    pressed.push({ kind, at });
    return kind === "check" ? { said: ["The run is still working."] } : { started: true, work: Promise.resolve() };
  };
  const restart = async (input) => {
    pressed.push({ kind: "restart", input });
    return { id: "new-run", status: "started" };
  };
  const complete = async (at) => {
    pressed.push({ kind: "setup", at });
    return { status: "creating", steps: ["workflow", "input", "team", "create"], project: "team-lunch-rsvp-page", work: Promise.resolve() };
  };
  return { store, act, restart, complete, pressed };
}

export const SETUP_LINK = "https://acme.slack.com/archives/C0CG6SG8PNW/p1797292236790249";
const GATE = Object.freeze({ "phase.approve": "approve", "phase.reject": "reject", "phase.request_revision": "revise" });
const RUN = Object.freeze({ "run.check": "check", "run.retry": "retry", "run.answer": "answer" });
let counter = 0;

// Takes one action by a person (the owner) or by their delegate agent and
// answers { answer, pressed }. ctx: { w, d (delegate(w)) }.
export async function take(ctx, action, by) {
  const { w } = ctx;
  counter += 1;
  if (GATE[action]) {
    const { card, decide } = await withCard(w, { pr: 100 + counter });
    const body = { action: GATE[action], idempotencyKey: `acted-for-${counter}-key`, reason: REASON };
    const { answer } = by === "person"
      ? await postDecision(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, cardId: card.id, body, decide })
      : await postAgentDecision(w.store, ctx.d.agent, { projectKey: PROJECT, cardId: card.id, body, key: ctx.d.key, decide });
    return { answer, card };
  }
  const { store, act, restart, complete, pressed } = doubles(w);
  if (RUN[action]) {
    const kind = RUN[action];
    if (by === "person" && kind !== "answer") return { answer: (await postRunAction(store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, kind, act, currentStep: async () => "architecture" })).answer, pressed };
    if (by === "person") return { answer: { status: 200, body: { row: await recordPersonAct(w.store, { action, channel: "slack", teamId: "T0CFZ4ZT20Z", channelId: "C_ACTED", userRef: "U0CFRUV378D", projectKey: PROJECT, subject: { question: "session-1-ask-1", askedBy: "architecture", choice: "0" } }) } }, pressed };
    const body = kind === "answer" ? { phase: "architecture", choice: "Yes" } : {};
    return { answer: (await postAgentRunAction(store, ctx.d.agent, { projectKey: PROJECT, kind, body, act, key: ctx.d.key, currentStep: async () => "architecture" })).answer, pressed };
  }
  if (action === "design.restart") {
    const run = await w.store.createDesignRun({ projectKey: PROJECT, threadTs: "1.0", channelId: "C1", workspaceId: "T1", kind: "first", keyHash: `h${counter}` });
    await w.store.moveDesignRun(run.id, { from: ["started"], to: "disconnected", error: "no word from the designer" });
    if (by === "person") return { answer: { status: 200, body: { row: await recordPersonAct(w.store, { action, channel: "slack", teamId: "T0CFZ4ZT20Z", channelId: "C_ACTED", userRef: "U0CFRUV378D", projectKey: PROJECT, subject: { designRun: run.id, step: "uiux" }, producedRun: run.id }) } }, pressed };
    return { answer: await postAgentRestart(store, ctx.d.agent, { projectKey: PROJECT, runId: run.id, restart, key: ctx.d.key }), pressed };
  }
  if (action === "project.create") {
    if (by === "person") return { answer: { status: 200, body: { row: await recordPersonAct(w.store, { action, channel: "slack", teamId: "T0CFZ4ZT20Z", channelId: "C_ACTED", userRef: "U0CFRUV378D", subject: { thread: "C_ACTED/1797292236.790249", name: "team-lunch-rsvp-page", workflow: "uiux" } }) } }, pressed };
    return { answer: (await postAgentSetup(store, ctx.d.agent, { body: { thread: SETUP_LINK, workflow: "uiux" }, complete, key: ctx.d.key })).answer, pressed };
  }
  throw new Error(`no entry point for ${action}`);
}

// The organisation's acted-for records, oldest first.
export async function records(w) {
  return (await w.db.query("select * from acted_for_records where org_id = $1 order by seq", [w.client.id])).rows;
}

// A row read back as recordActedFor's input, to check it against the control
// record's occurrence (lib/acted-for.mjs missingValues).
export function inputOfRow(row) {
  return {
    action: row.action,
    orgId: row.org_id,
    subject: typeof row.subject === "string" ? JSON.parse(row.subject) : row.subject,
    actor: row.actor_kind === "person" ? { kind: "person", userId: row.actor_user_id } : { kind: row.actor_kind, agentId: row.agent_id, agentKeyId: row.agent_key_id },
    channel: row.channel,
    forWhom: row.for_user_id,
    authority: { kind: row.authority, grantId: row.grant_id },
    reason: row.reason,
    execution: typeof row.execution === "string" ? JSON.parse(row.execution) : row.execution,
    outcome: row.outcome,
    refusalCode: row.refusal_code,
  };
}
