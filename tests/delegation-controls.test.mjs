// Owner, 19 Dec 2026: two controls that only take authority away from
// delegate agents (lib/delegation-controls.mjs). The organisation's stop
// switch refuses every delegate agent action before it has any effect; a
// step marked "decided by a person only" refuses a delegate agent's gate
// decision on it. And a delegate agent says why for every decision.
import assert from "node:assert/strict";
import test from "node:test";
import { createAgent, grantDecisions } from "../lib/agent-delegation.mjs";
import { getAgentMe, listAgents, postAgentDecision, postAgentGrant, postAgentRestart, postAgentRunAction, postAgentSetup } from "../lib/agent-api.mjs";
import { CONTROL_AUDIT, getDelegation, getPersonOnlySteps, putDelegation, putPersonOnlyStep } from "../lib/delegation-controls.mjs";
import { recordDecision } from "../lib/gate-decision-audit.mjs";
import { parseDecisionComment } from "../lib/gate-decision.mjs";
import { handleWebDecision } from "../lib/slack-gate.mjs";
import { postDecision } from "../lib/web-api.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";
import { platformFixture } from "./platform-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const BASE = "c".repeat(40);
const PROJECT = "task-tracker-lite-1675";
const human = (user) => ({ provider: "orgbrain", tenant: "", externalId: user.id });
const person = (user) => ({ identity: human(user) });
const REASON = "The ToR is complete, its checks pass and it matches the brief.";

// The owner (anak) is admin of the client organisation and the named approver
// of every phase of its projects; member is an ordinary member.
async function world() {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const member = await store.createUser({ displayName: "Member" });
  await store.addMember({ orgId: client.id, userId: member.id });
  await store.assignRole({ userId: member.id, role: "org_member", orgId: client.id });
  await store.setJobRole({ orgId: client.id, userId: member.id, role: "ae" });
  const project = await store.projectByKey(client.id, PROJECT);
  return { ...fixture, member, project };
}

// A delegate agent of the owner with every action on every step of PROJECT,
// and a standing grant to finish setups.
async function delegate(w) {
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Reviewer bot" });
  assert.equal(made.ok, true, made.reason);
  const actions = ["phase.approve", "phase.reject", "phase.request_revision", "run.answer", "run.check", "run.retry", "design.restart"];
  const granted = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["*"], actions });
  assert.equal(granted.ok, true, granted.reason);
  const standing = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, newProjects: true, phases: ["*"], actions: ["project.create"] });
  assert.equal(standing.ok, true, standing.reason);
  return { agent: made.agent, key: made.key, grant: granted.grant };
}

async function withCard(w, stage = "tor") {
  const card = await w.store.recordGateCard({ projectKey: PROJECT, stage, pr: 12, headSha: HEAD, repo: "o/r", channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  const gh = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
  });
  const calls = [];
  // As lib/slack-gate.ts onWebDecision: the gate, with the record of who decided.
  const decide = async (input) => {
    calls.push(input);
    const decider = { via: input.agent ? "agent" : "web", orgId: input.person.orgId, userId: input.person.userId, agent: input.agent ?? null, reason: input.agent ? input.reason ?? null : null };
    const audit = ({ status, card: at }) => recordDecision({ status, card: at, decider }, { store: w.store, required: true, log: () => undefined });
    const result = await handleWebDecision({ ...input, client: gh.client, env: { SLACK_SIGNING_SECRET: SECRET }, now: Date.parse("2026-12-19T12:00:00Z"), ciWait: { timeoutMs: 0 }, audit });
    return { result, follow: Promise.resolve() };
  };
  return { card, gh, decide, calls };
}

// The other actions' doubles: each counts what it was asked to do.
function doubles(w) {
  const pressed = [];
  const store = Object.assign(Object.create(w.store), {
    projectThread: async () => ({ workspace_id: "T1", channel_id: "C1", thread_ts: "1.0" }),
    placesOf: async () => [{ kind: "slack", workspace_id: "T1" }],
    organizationForPlace: async ({ channelId }) => (channelId === "C0CG6SG8PNW" ? w.client : null),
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

const auditOf = async (w, action) => (await w.store.auditTrail(w.client.id, { limit: 200 })).filter((row) => row.action === action);

test("the stop switch: while paused every delegate agent action is refused and nothing happens; resumed, it works again", async () => {
  const w = await world();
  const { agent, key } = await delegate(w);
  const { card, gh, decide, calls } = await withCard(w);
  const { store, act, restart, complete, pressed } = doubles(w);
  const run = await w.store.createDesignRun({ projectKey: PROJECT, threadTs: "1.0", channelId: "C1", workspaceId: "T1", kind: "first", keyHash: "h" });
  await w.store.moveDesignRun(run.id, { from: ["started"], to: "disconnected", error: "no word from the designer" });
  const link = "https://acme.slack.com/archives/C0CG6SG8PNW/p1797292236790249";
  const actions = {
    decision: async () => (await postAgentDecision(store, agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: REASON, idempotencyKey: "agent-pause-1", expect: { headSha: HEAD } }, key, decide })).answer,
    answer: async () => (await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "answer", body: { phase: "architecture", choice: "Yes" }, act, key })).answer,
    check: async () => (await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "check", body: { phase: "architecture" }, act, key, currentStep: async () => "architecture" })).answer,
    retry: async () => (await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "retry", body: { phase: "architecture" }, act, key, currentStep: async () => "architecture" })).answer,
    restart: async () => postAgentRestart(store, agent, { projectKey: PROJECT, runId: run.id, restart, key }),
    setup: async () => (await postAgentSetup(store, agent, { body: { thread: link, workflow: "uiux" }, complete, key })).answer,
  };

  // Not paused by default: an organisation with no settings row.
  assert.equal((await w.db.query("select count(*)::int as n from organization_settings where org_id = $1", [w.client.id])).rows[0].n, 0);
  assert.equal((await getAgentMe(store, agent)).body.paused, false);

  const paused = await putDelegation(w.store, person(w.anak), { orgId: w.client.id, body: { paused: true } });
  assert.equal(paused.status, 200, JSON.stringify(paused.body));
  assert.equal(paused.body.paused, true);
  assert.equal(paused.body.by.id, w.anak.id);

  // me says paused, names who, and offers nothing to do.
  const me = await getAgentMe(store, agent);
  assert.equal(me.body.paused, true);
  assert.equal(me.body.pausedBy.id, w.anak.id);
  assert.ok(me.body.pausedAt);
  assert.deepEqual([me.body.cards, me.body.designRuns], [[], []]);
  assert.ok(me.body.grants.length >= 1, "the grants are still there, only paused");

  for (const [name, call] of Object.entries(actions)) {
    const answer = await call();
    assert.equal(answer.status, 423, `${name}: ${JSON.stringify(answer.body)}`);
    assert.equal(answer.body.error.reason, "delegation_paused", name);
    assert.match(answer.body.error.message, new RegExp(`${w.anak.display_name} paused them at \\d{4}-`), name);
  }
  // Nothing happened: no press, no decision written, no merge.
  assert.equal(pressed.length, 0);
  assert.equal(calls.length, 0);
  assert.equal((gh.state.comments[12] ?? []).length, 0);
  assert.equal(gh.state.merges.length, 0);
  assert.equal((await auditOf(w, "gate.decision")).length, 0);
  const refused = await auditOf(w, "agent.decision.refused");
  assert.equal(refused.filter((row) => JSON.parse(row.detail).reason === "delegation_paused").length, Object.keys(actions).length);

  // Resumed: every action goes through again.
  const resumed = await putDelegation(w.store, person(w.anak), { orgId: w.client.id, body: { paused: false } });
  assert.equal(resumed.body.paused, false);
  assert.equal((await getAgentMe(store, agent)).body.paused, false);
  assert.equal((await getAgentMe(store, agent)).body.cards.length, 1);
  assert.equal((await actions.check()).status, 200);
  assert.equal((await actions.answer()).status, 202);
  assert.equal((await actions.retry()).status, 202);
  assert.equal((await actions.restart()).status, 200);
  assert.equal((await actions.setup()).status, 202);
  const decided = await actions.decision();
  assert.equal(decided.status, 200, JSON.stringify(decided.body));
  assert.equal(gh.state.merges.length, 1);
  assert.deepEqual(pressed.map((entry) => entry.kind), ["check", "answer", "retry", "restart", "setup"]);

  // Each change is in the audit trail, by the person who made it.
  assert.deepEqual((await auditOf(w, CONTROL_AUDIT.pause)).map((row) => row.actor_user_id), [w.anak.id]);
  assert.deepEqual((await auditOf(w, CONTROL_AUDIT.resume)).map((row) => row.actor_user_id), [w.anak.id]);
  // The same state again writes nothing.
  await putDelegation(w.store, person(w.anak), { orgId: w.client.id, body: { paused: false } });
  assert.equal((await auditOf(w, CONTROL_AUDIT.resume)).length, 1);
});

test("a pause made while a delegate agent's decision is on its way stops it before it is written or merged", async () => {
  const w = await world();
  const { agent, key } = await delegate(w);
  const { card, gh } = await withCard(w);
  const decide = async (input) => {
    await putDelegation(w.store, person(w.anak), { orgId: w.client.id, body: { paused: true } });
    const result = await handleWebDecision({ ...input, client: gh.client, env: { SLACK_SIGNING_SECRET: SECRET }, now: Date.parse("2026-12-19T12:00:00Z"), ciWait: { timeoutMs: 0 } });
    return { result, follow: Promise.resolve() };
  };
  const { answer } = await postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: REASON, idempotencyKey: "agent-pause-2" }, key, decide });
  assert.equal(answer.status, 409, JSON.stringify(answer.body));
  assert.equal(gh.state.merges.length, 0);
  assert.equal((gh.state.comments[12] ?? []).length, 0, "nothing recorded");
});

test("while paused a person's own decision still goes through", async () => {
  const w = await world();
  await delegate(w);
  const { card, gh, decide } = await withCard(w);
  await putDelegation(w.store, person(w.anak), { orgId: w.client.id, body: { paused: true } });
  const { answer } = await postDecision(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, cardId: card.id, body: { action: "approve", idempotencyKey: "person-0001" }, decide });
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  assert.equal(answer.body.status, "approved");
  assert.equal(gh.state.merges.length, 1);
  const row = (await auditOf(w, "gate.decision")).at(-1);
  assert.equal(JSON.parse(row.detail).by, "person");
  assert.equal("reason" in JSON.parse(row.detail), false, "a person's typed reason is not kept in the record");
});

test("only an organisation admin or the platform owner pauses; anyone else, or nobody known, is refused", async () => {
  const w = await world();
  const outsider = await w.store.createUser({ displayName: "Outsider" });
  for (const who of [person(w.member), person(outsider), { identity: { provider: "orgbrain", tenant: "", externalId: "00000000-0000-0000-0000-000000000000" } }, {}]) {
    const answer = await putDelegation(w.store, who, { orgId: w.client.id, body: { paused: true } });
    assert.equal(answer.status, 403, JSON.stringify(answer.body));
  }
  assert.equal((await w.store.delegationPause(w.client.id)).paused, false);
  assert.equal((await auditOf(w, CONTROL_AUDIT.pause)).length, 0);
  // A member may see whether it is paused, but not change it; an outsider sees nothing.
  const seen = await getDelegation(w.store, person(w.member), { orgId: w.client.id });
  assert.equal(seen.status, 200);
  assert.deepEqual([seen.body.paused, seen.body.mayChange], [false, false]);
  assert.equal((await getDelegation(w.store, person(outsider), { orgId: w.client.id })).status, 403);
  assert.equal((await putDelegation(w.store, person(w.anak), { orgId: w.client.id, body: { paused: "yes" } })).status, 400);
  assert.equal((await putDelegation(w.store, person(w.anak), { orgId: "00000000-0000-0000-0000-000000000000", body: { paused: true } })).status, 404);

  // The platform owner, who is not a member of the other organisation, may pause it.
  const owner = await w.store.createUser({ displayName: "Platform owner" });
  await w.store.assignRole({ userId: owner.id, role: "platform_owner" });
  const byOwner = await putDelegation(w.store, person(owner), { orgId: w.internal.id, body: { paused: true } });
  assert.equal(byOwner.status, 200, JSON.stringify(byOwner.body));
  assert.equal((await w.store.delegationPause(w.internal.id)).paused, true);
  assert.equal((await w.store.delegationPause(w.client.id)).paused, false, "one organisation's switch is its own");
  const trail = (await w.store.auditTrail(w.internal.id, { limit: 50 })).filter((row) => row.action === CONTROL_AUDIT.pause);
  assert.deepEqual(trail.map((row) => row.actor_user_id), [owner.id]);
});

test("a step decided by a person only: a delegate agent's gate decision is refused there, its answers are not, and other steps are unaffected", async () => {
  const w = await world();
  const { agent, key } = await delegate(w);
  const { store, act, pressed } = doubles(w);
  const tor = await withCard(w, "tor");

  const marked = await putPersonOnlyStep(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, step: "tor", body: { personOnly: true } });
  assert.equal(marked.status, 200, JSON.stringify(marked.body));
  assert.deepEqual(marked.body.steps, ["tor"]);
  assert.deepEqual((await getPersonOnlySteps(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT })).body.steps, ["tor"]);

  // me no longer offers the card.
  assert.deepEqual((await getAgentMe(store, agent)).body.cards, []);
  for (const [n, action] of ["approve", "revise", "reject"].entries()) {
    const { answer } = await postAgentDecision(store, agent, { projectKey: PROJECT, cardId: tor.card.id, body: { action, reason: "Because.", idempotencyKey: `agent-po-${n}0001` }, key, decide: tor.decide });
    assert.equal(answer.status, 403, `${action}: ${JSON.stringify(answer.body)}`);
    assert.equal(answer.body.error.reason, "person_only");
    assert.match(answer.body.error.message, /A person must decide the tor step/);
  }
  assert.equal(tor.calls.length, 0);
  assert.equal((tor.gh.state.comments[12] ?? []).length, 0);
  // Answering the step's question, and Check now, stay allowed.
  assert.equal((await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "answer", body: { phase: "tor", choice: "Yes" }, act, key })).answer.status, 202);
  assert.equal((await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "check", body: { phase: "tor" }, act, key, currentStep: async () => "tor" })).answer.status, 200);
  assert.equal(pressed.length, 2);
  // The person's own decision on that step goes through.
  const own = await postDecision(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, cardId: tor.card.id, body: { action: "approve", idempotencyKey: "person-0002" }, decide: tor.decide });
  assert.equal(own.answer.status, 200, JSON.stringify(own.answer.body));

  // Another step of the same project is unaffected.
  const srs = await withCard(w, "srs");
  const other = await postAgentDecision(store, agent, { projectKey: PROJECT, cardId: srs.card.id, body: { action: "revise", reason: "Name each requirement's source.", idempotencyKey: "agent-po-srs1" }, key, decide: srs.decide });
  assert.equal(other.answer.status, 200, JSON.stringify(other.answer.body));

  // Unmarked: the delegate agent decides the step again.
  const unmarked = await putPersonOnlyStep(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, step: "tor", body: { personOnly: false } });
  assert.deepEqual(unmarked.body.steps, []);
  const again = await withCard(w, "tor");
  assert.equal((await getAgentMe(store, agent)).body.cards.some((card) => card.id === again.card.id), true);
  const after = await postAgentDecision(store, agent, { projectKey: PROJECT, cardId: again.card.id, body: { action: "revise", reason: "Add the budget.", idempotencyKey: "agent-po-tor2" }, key, decide: again.decide });
  assert.equal(after.answer.status, 200, JSON.stringify(after.answer.body));

  const trail = await auditOf(w, CONTROL_AUDIT.personOnly);
  assert.deepEqual(trail.map((row) => [row.actor_user_id, JSON.parse(row.detail).personOnly]).sort(), [[w.anak.id, false], [w.anak.id, true]]);
});

test("only someone who may change a project's approvers marks its steps", async () => {
  const w = await world();
  const outsider = await w.store.createUser({ displayName: "Outsider" });
  for (const who of [person(w.member), person(outsider), {}]) {
    assert.equal((await putPersonOnlyStep(w.store, who, { orgId: w.client.id, projectKey: PROJECT, step: "tor", body: { personOnly: true } })).status, 403);
  }
  assert.equal((await putPersonOnlyStep(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, step: "tor", body: {} })).status, 400);
  assert.equal((await putPersonOnlyStep(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, step: "Not a step!", body: { personOnly: true } })).status, 400);
  assert.equal((await putPersonOnlyStep(w.store, person(w.anak), { orgId: w.client.id, projectKey: "no-such-project", step: "tor", body: { personOnly: true } })).status, 404);
  assert.equal((await getPersonOnlySteps(w.store, person(outsider), { orgId: w.client.id, projectKey: PROJECT })).status, 403);
  // Nothing is marked by default.
  assert.deepEqual(await w.store.personOnlySteps(w.project.id), []);
  assert.equal(await w.store.isPersonOnly({ projectId: w.project.id, phase: "tor" }), false);
  assert.equal((await auditOf(w, CONTROL_AUDIT.personOnly)).length, 0);
});

test("a delegate agent gives a reason for every decision, approve included, and the reason is kept", async () => {
  const w = await world();
  const { agent, key, grant } = await delegate(w);
  const { card, gh, decide, calls } = await withCard(w);
  for (const reason of [undefined, "", "   "]) {
    const { answer } = await postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", ...(reason === undefined ? {} : { reason }), idempotencyKey: "agent-why-01" }, key, decide });
    assert.equal(answer.status, 400, JSON.stringify(answer.body));
    assert.match(answer.body.error.message, /reason/);
  }
  assert.equal(calls.length, 0);
  const long = `${REASON} ${"x".repeat(800)}`;
  const { answer } = await postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: long, idempotencyKey: "agent-why-02" }, key, decide });
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  // In the signed record on the pull request.
  const record = parseDecisionComment(gh.state.comments[12].at(-1).body);
  assert.equal(record.ok, true, record.reason);
  assert.ok(record.decision.reason.startsWith(REASON));
  // In the gate.decision row: who authorised it, the delegate agent that took it, and why.
  const gate = JSON.parse((await auditOf(w, "gate.decision")).at(-1).detail);
  assert.deepEqual([gate.by, gate.agentId, gate.grant], ["delegate-agent", agent.id, grant.id]);
  assert.equal(gate.reason.length, 500);
  assert.ok(gate.reason.startsWith(REASON));
  assert.equal((await auditOf(w, "gate.decision")).at(-1).actor_user_id, w.anak.id);
  // And in the agent.decision row.
  const row = JSON.parse((await auditOf(w, "agent.decision")).at(-1).detail);
  assert.equal(row.reason.length, 500);
  assert.ok(row.reason.startsWith(REASON));
});

test("a step decided by a person only cannot be delegated: a grant naming it is refused; every step leaves it out", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Granted" });
  const grant = (body) => postAgentGrant(w.store, person(w.anak), { orgId: w.client.id, agentId: made.agent.id, body });
  await putPersonOnlyStep(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, step: "tor", body: { personOnly: true } });

  // Naming the marked step with a gate decision: refused, and nothing is given.
  const refused = await grant({ project: PROJECT, phases: ["srs", "tor"], actions: ["approve"] });
  assert.equal(refused.status, 400, JSON.stringify(refused.body));
  assert.match(refused.body.error.message, /a person must decide tor on task-tracker-lite-1675/);
  assert.equal((await w.store.agentGrantsOf(made.agent.id)).length, 0);
  // Answering the step's questions, Check now and Try again may still be given there.
  assert.equal((await grant({ project: PROJECT, phases: ["tor"], actions: ["run.answer", "run.check"] })).status, 200);

  // Other steps: given, and nothing is left out.
  const srs = await grant({ project: PROJECT, phases: ["srs"], actions: ["approve", "revise"] });
  assert.equal(srs.status, 200, JSON.stringify(srs.body));
  assert.deepEqual(srs.body.grant.excludedPersonOnly, []);
  // Every step: given, and the marked step is shown as left out.
  const every = await grant({ project: PROJECT, phases: ["*"], actions: ["approve", "reject", "revise"] });
  assert.equal(every.status, 200, JSON.stringify(every.body));
  assert.deepEqual(every.body.grant.excludedPersonOnly, ["tor"]);
  // Every new project: given; marks are per project, so it lists none.
  const standing = await grant({ newProjects: true, phases: ["*"], actions: ["approve"] });
  assert.equal(standing.status, 200, JSON.stringify(standing.body));
  assert.equal("excludedPersonOnly" in standing.body.grant, false);

  // The list says the same, and the grant still leaves the step out when deciding (checked at each use).
  const listed = (await listAgents(w.store, person(w.anak), { orgId: w.client.id })).body.agents.find((entry) => entry.id === made.agent.id);
  assert.deepEqual(listed.grants.find((entry) => entry.id === every.body.grant.id).excludedPersonOnly, ["tor"]);
  const { card, decide, calls } = await withCard(w, "tor");
  const { answer } = await postAgentDecision(w.store, made.agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: REASON, idempotencyKey: "agent-grant-tor1" }, decide });
  assert.equal(answer.body.error.reason, "person_only");
  assert.equal(calls.length, 0);

  // A step marked after a grant was given is excluded from then on.
  await putPersonOnlyStep(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, step: "srs", body: { personOnly: true } });
  const relisted = (await listAgents(w.store, person(w.anak), { orgId: w.client.id })).body.agents.find((entry) => entry.id === made.agent.id);
  assert.deepEqual(relisted.grants.find((entry) => entry.id === srs.body.grant.id).excludedPersonOnly, ["srs"]);
});
