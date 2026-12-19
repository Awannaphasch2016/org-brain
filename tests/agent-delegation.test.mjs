// Owner, 2026-12-13: an organisation admin registers an AI agent and
// delegates some of their own gate decisions to it. Only a person who may
// manage agents can do that; the agent can take only what was delegated, and
// only while the person who delegated it may still take it themselves.
import assert from "node:assert/strict";
import test from "node:test";
import { DELEGABLE_ACTIONS, agentFromKey, agentIdentity, createAgent, delegableOptions, disableAgent, grantDecisions, hashAgentKey, issueAgentKey, revokeGrant } from "../lib/agent-delegation.mjs";
import { agentOf, getAgentMe, getDelegable, listAgents, postAgentDecision, postAgentGrant, postAgentRestart, postAgentRunAction, postAgentSetup, runScopeOf, outOfScope, setupThreadOf } from "../lib/agent-api.mjs";
import { approvalPlanner, authorizer } from "../lib/authorize.mjs";
import { buildDecision, parseDecisionComment, renderDecisionComment, verifyGateDecision } from "../lib/gate-decision.mjs";
import { handleWebDecision } from "../lib/slack-gate.mjs";
import { IDENTITY, gateGithub, pullFixture } from "./gate-harness.mjs";
import { platformFixture } from "./platform-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const BASE = "c".repeat(40);
const PROJECT = "task-tracker-lite-1675";
const human = (user) => ({ provider: "orgbrain", tenant: "", externalId: user.id });

// The starting data (the owner is admin of the client organisation and the
// named approver of every phase of its projects), plus a member who is not
// an admin and a person in no organisation.
async function world() {
  const fixture = await platformFixture();
  const { store, client, internal } = fixture;
  const member = await store.createUser({ displayName: "Member" });
  await store.addMember({ orgId: client.id, userId: member.id });
  await store.assignRole({ userId: member.id, role: "org_member", orgId: client.id });
  await store.setJobRole({ orgId: client.id, userId: member.id, role: "ae" });
  const project = await store.projectByKey(client.id, PROJECT);
  const authorize = authorizer(store);
  const asAgent = (agent, action, phase = "tor", projectKey = PROJECT, orgId = client.id) => authorize({ place: { kind: "web", orgId }, identity: agentIdentity(agent.id), action, projectKey, phase });
  return { ...fixture, member, project, authorize, asAgent, other: internal };
}

async function registered(w, { phases = ["tor"], actions = ["phase.approve", "phase.reject", "phase.request_revision"] } = {}) {
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Reviewer bot" });
  assert.equal(made.ok, true, made.reason);
  const granted = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases, actions });
  assert.equal(granted.ok, true, granted.reason);
  return { agent: made.agent, key: made.key, grant: granted.grant };
}

test("only a member of the organisation, signed in as a person, registers an agent and delegates to it", async () => {
  const w = await world();
  const outsider = await w.store.createUser({ displayName: "Outsider" });
  assert.equal((await createAgent(w.store, { orgId: w.client.id, identity: human(outsider), name: "Mine" })).ok, false, "a person in no organisation");
  const { agent, key } = await registered(w);
  // An agent can never manage agents, not even with its own id as the person.
  for (const identity of [agentIdentity(agent.id), { provider: "agent", tenant: "", externalId: w.anak.id }]) {
    assert.equal((await createAgent(w.store, { orgId: w.client.id, identity, name: "Child" })).ok, false);
    assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity, agentId: agent.id, projectKey: PROJECT, phases: ["srs"], actions: ["phase.approve"] })).ok, false);
    assert.equal((await issueAgentKey(w.store, { orgId: w.client.id, identity, agentId: agent.id })).ok, false);
  }
  assert.equal((await w.asAgent(agent, "agent.manage", null, null)).allowed, false);
  // The key is shown once and only its hash is kept.
  assert.match(key, /^kag_[0-9a-f-]{36}_[A-Za-z0-9_-]{43}$/);
  const rows = (await w.db.query("select key_hash from agent_keys where agent_id = $1", [agent.id])).rows;
  assert.deepEqual(rows.map((row) => row.key_hash), [hashAgentKey(key)]);
  // The secret is everything after "kag_<agent id>_". It may itself hold "_",
  // so it is not the last "_" piece (that piece can be empty: check failed on #582).
  assert.ok(!JSON.stringify(rows).includes(key.slice(`kag_${agent.id}_`.length)));
  // Every change is in the audit trail, by the person.
  const trail = await w.store.auditTrail(w.client.id);
  assert.deepEqual(trail.filter((row) => row.action.startsWith("agent.")).map((row) => [row.action, row.actor_user_id]).sort(), [["agent.create", w.anak.id], ["agent.grant", w.anak.id]]);
});

test("a person can delegate only decisions they may take themselves", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Bot" });
  const grant = (input) => grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["tor"], actions: ["phase.approve"], ...input });
  assert.equal((await grant({ actions: ["project.manage_access"] })).code, "validation", "only gate decisions");
  assert.equal((await grant({ actions: ["agent.manage"] })).code, "validation");
  assert.equal((await grant({ projectKey: "internal-tool-not-here" })).code, "not_found", "only a project of the organisation");
  const theirs = (await w.store.projectsOf(w.other.id))[0];
  if (theirs) assert.equal((await grant({ projectKey: theirs.key })).ok, false, "not another organisation's project");
  assert.equal((await grant({ expiresAt: "2000-01-01T00:00:00Z" })).code, "validation");
  // The owner may approve the ToR; once someone else is the only one named, they may not, so they cannot delegate it.
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.member.id] });
  const refused = await grant({});
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /not named for this step/);
});

test("the agent may take exactly what was delegated, in its own organisation, while the grant is in force", async () => {
  const w = await world();
  const { agent, grant } = await registered(w, { phases: ["tor"], actions: ["phase.approve"] });
  const yes = await w.asAgent(agent, "phase.approve");
  assert.equal(yes.allowed, true, yes.reason);
  assert.equal(yes.mode, "delegated");
  assert.equal(yes.onBehalfOf.id, w.anak.id);
  assert.equal(yes.grant.id, grant.id);
  assert.equal((await w.asAgent(agent, "phase.reject")).allowed, false, "a decision not delegated");
  assert.equal((await w.asAgent(agent, "phase.approve", "srs")).allowed, false, "a phase not delegated");
  assert.equal((await w.asAgent(agent, "phase.approve", "tor", "task-tracker-lite-7655")).allowed, false, "another project");
  assert.equal((await w.asAgent(agent, "phase.approve", "tor", PROJECT, w.other.id)).allowed, false, "another organisation");
  for (const action of ["project.read", "thread.reply", "project.create", "org.manage_members", "agent.manage"]) assert.equal((await w.asAgent(agent, action)).allowed, false, action);
  // Revoked: refused at once.
  assert.equal((await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.anak), grantId: grant.id })).ok, true);
  assert.equal((await w.asAgent(agent, "phase.approve")).allowed, false);
  // Expired: refused.
  const later = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: agent.id, projectKey: PROJECT, phases: ["tor"], actions: ["phase.approve"], expiresAt: new Date(Date.now() + 60_000).toISOString() });
  assert.equal((await w.asAgent(agent, "phase.approve")).allowed, true);
  await w.db.query("update agent_grants set expires_at = now() - interval '1 second' where id = $1", [later.grant.id]);
  assert.equal((await w.asAgent(agent, "phase.approve")).allowed, false, "expired");
});

test("the agent loses the decision when the person loses it, or when the agent is disabled", async () => {
  const w = await world();
  const { agent, key } = await registered(w);
  assert.equal((await w.asAgent(agent, "phase.approve")).allowed, true);
  // The person is no longer named for the phase.
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.member.id] });
  const lost = await w.asAgent(agent, "phase.approve");
  assert.equal(lost.allowed, false);
  assert.equal(lost.code, "grantor-refused");
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.anak.id] });
  assert.equal((await w.asAgent(agent, "phase.approve")).allowed, true);
  // The person leaves the organisation.
  await w.store.revokeMember({ orgId: w.client.id, userId: w.anak.id });
  assert.equal((await w.asAgent(agent, "phase.approve")).allowed, false);
  await w.db.query("update memberships set status = 'active' where org_id = $1 and user_id = $2", [w.client.id, w.anak.id]);
  assert.equal((await w.asAgent(agent, "phase.approve")).allowed, true);
  // Disabled: the key stops working and the grants are taken back.
  assert.ok(await agentFromKey(w.store, key));
  assert.equal((await disableAgent(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: agent.id })).ok, true);
  assert.equal(await agentFromKey(w.store, key), null);
  assert.equal((await w.asAgent(agent, "phase.approve")).allowed, false);
});

test("an agent key is accepted only whole, unrevoked and unexpired", async () => {
  const w = await world();
  const { agent, key } = await registered(w);
  const request = (value) => ({ headers: new Headers(value ? { authorization: `Bearer ${value}` } : {}) });
  assert.equal((await agentOf(request(key), w.store)).agent.id, agent.id);
  assert.equal((await agentOf(request(null), w.store)).failure.status, 401);
  assert.equal((await agentOf(request(`${key.slice(0, -1)}${key.endsWith("A") ? "B" : "A"}`), w.store)).failure.status, 401, "one character changed");
  const second = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Other" });
  const swapped = `kag_${second.agent.id}_${key.split("_").at(-1)}`;
  assert.equal(await agentFromKey(w.store, swapped), null, "a key names its own agent");
  const fresh = await issueAgentKey(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: agent.id });
  assert.equal(await agentFromKey(w.store, key), null, "a new key replaces the old one");
  assert.equal((await agentFromKey(w.store, fresh.key)).id, agent.id);
  await w.db.query("update agent_keys set expires_at = now() - interval '1 second' where agent_id = $1", [agent.id]);
  assert.equal(await agentFromKey(w.store, fresh.key), null, "expired");
});

// --- the decision itself, through the gate -----------------------------------
function github() {
  return gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
  });
}

async function withCard(w) {
  const card = await w.store.recordGateCard({ projectKey: PROJECT, stage: "tor", pr: 12, headSha: HEAD, repo: "o/r", channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  const gh = github();
  const calls = [];
  const decide = async (input) => {
    calls.push(input);
    const result = await handleWebDecision({ ...input, client: gh.client, env: { SLACK_SIGNING_SECRET: SECRET }, now: Date.parse("2026-12-13T12:00:00Z"), ciWait: { timeoutMs: 0 } });
    return { result, follow: Promise.resolve() };
  };
  return { card, gh, decide, calls };
}

test("an agent's approval is recorded as the person's, names the agent and the grant, and merges", async () => {
  const w = await world();
  const { agent, key, grant } = await registered(w);
  const { card, gh, decide, calls } = await withCard(w);
  const me = await getAgentMe(w.store, agent);
  assert.deepEqual(me.body.cards.map((entry) => [entry.id, entry.actions]), [[card.id, ["approve", "reject", "revise"]]]);
  // Where a reviewer reads the card's work: its pull request and its Slack thread.
  assert.equal(me.body.cards[0].pullRequest, "https://github.com/o/r/pull/12");
  assert.deepEqual(me.body.cards[0].slack, { channelId: "C1", threadTs: "1.0", messageTs: "2.0", url: "https://slack.com/archives/C1/p20?thread_ts=1.0&cid=C1" });
  const body = { action: "approve", reason: "The ToR is complete and its checks pass.", idempotencyKey: "agent-0001", expect: { headSha: HEAD } };
  const { answer } = await postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: card.id, body, key, decide });
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  assert.equal(answer.body.status, "approved");
  assert.equal(calls[0].person.userId, w.anak.id, "decided for the person who delegated");
  const record = parseDecisionComment(gh.state.comments[12].at(-1).body);
  assert.equal(record.ok, true, record.reason);
  assert.equal(record.decision.decidedBy, `web:${w.client.id}:${w.anak.id}`);
  assert.equal(record.decision.web.verification, "agent-key");
  assert.deepEqual(record.decision.web.agent, { id: agent.id, name: "Reviewer bot", grant: grant.id });
  assert.equal(gh.state.merges.length, 1);
  // A retry with the same key is the same decision.
  const again = await postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: card.id, body, key, decide });
  assert.notEqual(again.answer.status, 500);
  assert.equal(gh.state.merges.length, 1);
  const trail = (await w.store.auditTrail(w.client.id)).filter((row) => row.action === "agent.decision");
  assert.ok(trail.length >= 1);
  assert.equal(trail.at(-1).actor_user_id, w.anak.id);
  assert.match(trail.at(-1).detail, new RegExp(grant.id));
});

test("an agent's decision is refused before anything is written when it is not delegated, or the commit moved", async () => {
  const w = await world();
  const { agent, key } = await registered(w, { actions: ["phase.request_revision"] });
  const { card, gh, decide } = await withCard(w);
  const ask = (body) => postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: card.id, body: { idempotencyKey: "agent-0002", ...body }, key, decide });
  assert.equal((await ask({ action: "approve", reason: "Looks complete." })).answer.status, 403);
  assert.equal((await ask({ action: "revise", reason: "Fix the scope.", expect: { headSha: "b".repeat(40) } })).answer.body.error.reason, "head_moved");
  assert.equal((await ask({ action: "merge" })).answer.status, 400);
  assert.equal((gh.state.comments[12] ?? []).length, 0, "nothing written");
  assert.equal(gh.state.merges.length, 0);
  const revised = await ask({ action: "revise", reason: "Fix the scope." });
  assert.equal(revised.answer.status, 200, JSON.stringify(revised.answer.body));
  assert.equal(revised.answer.body.status, "revise");
  // A card of another organisation's project is not found.
  const other = await createAgent(w.store, { orgId: w.other.id, identity: human(w.anak), name: "Elsewhere" });
  assert.equal((await postAgentDecision(w.store, other.agent, { projectKey: PROJECT, cardId: card.id, body: { action: "revise", reason: "x", idempotencyKey: "agent-0003" }, key: other.key, decide })).answer.status, 404);
});

test("a delegation taken back between the check and the merge stops the merge", async () => {
  const w = await world();
  const { agent, key, grant } = await registered(w);
  const { card, gh } = await withCard(w);
  // The grant is revoked while the decision is on its way to the gate.
  const decide = async (input) => {
    await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.anak), grantId: grant.id });
    const result = await handleWebDecision({ ...input, client: gh.client, env: { SLACK_SIGNING_SECRET: SECRET }, now: Date.parse("2026-12-13T12:00:00Z"), ciWait: { timeoutMs: 0 } });
    return { result, follow: Promise.resolve() };
  };
  const { answer } = await postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: "Looks complete.", idempotencyKey: "agent-0004" }, key, decide });
  assert.equal(answer.status, 409);
  assert.match(answer.body.error.message, /delegation is no longer in force/);
  assert.equal(gh.state.merges.length, 0);
  assert.equal((gh.state.comments[12] ?? []).length, 0, "nothing recorded");
});

test("the gate refuses an agent decision without its recheck, and the merge step refuses a tampered record", async () => {
  const gh = github();
  const ORG = "11111111-1111-4111-8111-111111111111";
  const USER = "22222222-2222-4222-8222-222222222222";
  const AGENT = "55555555-5555-4555-8555-555555555555";
  const GRANT = "66666666-6666-4666-8666-666666666666";
  const card = { id: "33333333-3333-4333-8333-333333333333", project_key: "demo", stage: "tor", pr: 12, head_sha: HEAD, repo: "o/r", channel_id: "C1", thread_ts: "1.0", message_ts: "2.0", state: "open" };
  const refused = await handleWebDecision({ client: gh.client, card, person: { orgId: ORG, userId: USER }, action: "approve", idempotencyKey: "k-000001", env: { SLACK_SIGNING_SECRET: SECRET }, agent: { id: AGENT, name: "Bot", grant: GRANT } });
  assert.equal(refused.status, "ignored");
  const decision = buildDecision({ projectId: "demo", stage: "tor", repo: "o/r", pr: 12, headSha: HEAD, baseSha: BASE, action: "approve", decidedBy: `web:${ORG}:${USER}`, decidedAt: "2026-12-13T12:00:00Z", web: { cardId: card.id, orgId: ORG, requestTimestamp: "1", agent: { id: AGENT, name: "Bot", grant: GRANT } }, idempotencyKey: "k", signingSecret: SECRET });
  const comment = (record) => ({ authorLogin: IDENTITY.botLogin, body: renderDecisionComment(record, IDENTITY.label) });
  const base = { expectedAuthorLogin: IDENTITY.botLogin, repo: "o/r", pullNumber: 12, liveHeadSha: HEAD, signingSecret: SECRET, requireCi: false, allowedUserIds: [`web:${ORG}:${USER}`] };
  assert.equal(verifyGateDecision({ ...base, comment: comment(decision) }).ok, true);
  const otherGrant = { ...decision, web: { ...decision.web, agent: { ...decision.web.agent, grant: "77777777-7777-4777-8777-777777777777" } } };
  assert.match(verifyGateDecision({ ...base, comment: comment(otherGrant) }).reason, /not bound/, "the grant is signed");
  const unnamed = { ...decision, web: { ...decision.web, agent: undefined } };
  assert.equal(parseDecisionComment(renderDecisionComment(unnamed)).ok, false, "agent-key without an agent");
  const claimed = { ...decision, web: { ...decision.web, verification: "clerk" } };
  assert.equal(parseDecisionComment(renderDecisionComment(claimed)).ok, false, "a person's record naming an agent");
});

test("the web endpoints for agents: an admin sees every agent, a member only their own", async () => {
  const w = await world();
  const { agent } = await registered(w);
  const person = (user) => ({ identity: human(user) });
  const outsider = await w.store.createUser({ displayName: "Outsider" });
  assert.equal((await listAgents(w.store, person(outsider), { orgId: w.client.id })).status, 403);
  assert.deepEqual((await listAgents(w.store, person(w.member), { orgId: w.client.id })).body.agents, [], "the admin's agent is not the member's");
  const listed = await listAgents(w.store, person(w.anak), { orgId: w.client.id });
  assert.equal(listed.status, 200);
  assert.equal(listed.body.agents[0].id, agent.id);
  assert.ok(!JSON.stringify(listed.body).includes("key_hash"));
  assert.equal((await postAgentGrant(w.store, person(w.member), { orgId: w.client.id, agentId: agent.id, body: { project: PROJECT, phases: ["tor"], actions: ["approve"] } })).status, 404, "not the member's agent");
  const granted = await postAgentGrant(w.store, person(w.anak), { orgId: w.client.id, agentId: agent.id, body: { project: PROJECT, phases: ["srs"], actions: ["approve", "reject"] } });
  assert.equal(granted.status, 200, JSON.stringify(granted.body));
  assert.deepEqual(granted.body.grant.actions, ["phase.approve", "phase.reject"]);
  // Its recent decisions and refusals come with it, newest first, for the AI agents page.
  assert.deepEqual(listed.body.agents[0].decisions, []);
  await w.store.audit({ orgId: w.client.id, actorUserId: w.anak.id, action: "agent.decision", target: `agent:${agent.id}`, detail: JSON.stringify({ grant: "g1", card: "c1", project: PROJECT, stage: "tor", action: "approve", status: 200, outcome: "approved" }) });
  await w.store.audit({ orgId: w.client.id, action: "agent.decision.refused", target: `agent:${agent.id}`, detail: JSON.stringify({ card: "c2", project: PROJECT, stage: "srs", action: "revise", reason: "no grant covers it" }) });
  await w.store.audit({ orgId: w.client.id, action: "agent.decision", target: "agent:someone-else", detail: "{}" });
  const decisions = (await listAgents(w.store, person(w.anak), { orgId: w.client.id })).body.agents[0].decisions;
  assert.deepEqual(decisions.map((entry) => [entry.refused, entry.card, entry.action, entry.outcome ?? entry.reason]).sort(), [[false, "c1", "approve", "approved"], [true, "c2", "revise", "no grant covers it"]]);
});

// Owner, 2026-12-15: the web's "Every step" on one project sends phases ["*"].
// It is given, and each use is still checked against what the person may decide.
test("a grant may give every step on one project", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Every step" });
  const everyStep = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["*"], actions: ["phase.approve"] });
  assert.equal(everyStep.ok, true, everyStep.reason);
  assert.deepEqual(everyStep.grant.phases, ["*"]);
  const onProject = await w.asAgent(made.agent, "phase.approve");
  assert.equal(onProject.allowed, true, onProject.reason);
});

// Owner, 2026-12-14: "all new test projects". A standing grant covers every
// project of the organisation created from the grant on, never one before it,
// and each use is still checked against what the person may decide there.
test("a standing grant covers projects created after it, not before, and only while the person may decide", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Auto approver" });
  const standing = (input) => grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, newProjects: true, phases: ["*"], actions: ["phase.approve"], ...input });
  assert.equal((await standing({ phases: ["*", "tor"] })).code, "validation");
  assert.equal((await standing({ identity: human(w.member) })).ok, false, "a member who is not an admin");
  const granted = await standing({});
  assert.equal(granted.ok, true, granted.reason);
  assert.equal(granted.grant.project_id, null);
  assert.equal(granted.grant.covers, "new-projects");
  // The project that existed before the grant is not covered.
  assert.equal((await w.asAgent(made.agent, "phase.approve")).allowed, false, "a project from before the grant");
  const fresh = await w.store.createProject({ orgId: w.client.id, key: "fresh-test-project", workflowDefinition: w.project.workflow_definition, repository: "o/fresh" });
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: fresh.id, phase: "uiux", userIds: [w.anak.id] });
  const onFresh = await w.asAgent(made.agent, "phase.approve", "uiux", fresh.key);
  assert.equal(onFresh.allowed, true, onFresh.reason);
  assert.equal(onFresh.grant.id, granted.grant.id);
  assert.equal((await w.asAgent(made.agent, "phase.reject", "uiux", fresh.key)).allowed, false, "only the actions given");
  // When someone else is the only one named, the person may not, so neither may the agent.
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: fresh.id, phase: "uiux", userIds: [w.member.id] });
  assert.equal((await w.asAgent(made.agent, "phase.approve", "uiux", fresh.key)).allowed, false);
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: fresh.id, phase: "uiux", userIds: [w.anak.id] });
  // The agent sees the new project's open cards, and not the older one's.
  await w.store.recordGateCard({ projectKey: PROJECT, stage: "tor", pr: 12, headSha: HEAD, repo: "o/r", channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  const card = await w.store.recordGateCard({ projectKey: fresh.key, stage: "uiux", pr: 3, headSha: HEAD, repo: "o/fresh", channelId: "C1", threadTs: "3.0", messageTs: "4.0" });
  const me = await getAgentMe(w.store, made.agent);
  assert.deepEqual(me.body.cards.map((entry) => [entry.id, entry.actions]), [[card.id, ["approve"]]]);
  assert.equal(me.body.grants[0].covers, "new-projects");
  // Revoked, it covers nothing.
  assert.equal((await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.anak), grantId: granted.grant.id })).ok, true);
  assert.equal((await w.asAgent(made.agent, "phase.approve", "uiux", fresh.key)).allowed, false);
});

test("an agent key is also accepted in its own X-Agent-Key header", async () => {
  const w = await world();
  const { agent, key } = await registered(w);
  const request = (headers) => ({ headers: new Headers(headers) });
  assert.equal((await agentOf(request({ "x-agent-key": key }), w.store)).agent.id, agent.id);
  assert.equal((await agentOf(request({ "x-agent-key": key, authorization: "Bearer clerk-session" }), w.store)).agent.id, agent.id, "beside a person's sign-in");
  assert.equal((await agentOf(request({ "x-agent-key": "not-a-key" }), w.store)).failure.status, 401);
  assert.equal((await agentOf(request({ "x-agent-key": `${key.slice(0, -1)}${key.endsWith("A") ? "B" : "A"}` }), w.store)).failure.status, 401);
});

// Owner, 2026-12-14: "make Start the design again part of your permitted
// approval". A grant may give design.restart on the UI/UX step; the agent then
// sees a stopped design and starts it again for the person who gave it.
test("an agent starts a stopped UI/UX design again only when a grant gives design.restart", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Restarter" });
  const run = await w.store.createDesignRun({ projectKey: PROJECT, threadTs: "1.0", channelId: "C1", workspaceId: "T1", kind: "first", keyHash: "h" });
  await w.store.moveDesignRun(run.id, { from: ["started"], to: "disconnected", error: "no word from the designer" });
  const calls = [];
  const restart = async (input) => {
    calls.push(input);
    return { id: "new-run", status: "started" };
  };
  const ask = () => postAgentRestart(w.store, made.agent, { projectKey: PROJECT, runId: run.id, restart });
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "uiux", userIds: [w.anak.id] });
  // Approving the UI/UX step is not starting its design again.
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["uiux"], actions: ["phase.approve"] })).ok, true);
  assert.deepEqual((await getAgentMe(w.store, made.agent)).body.designRuns, []);
  assert.equal((await ask()).status, 403);
  assert.equal(calls.length, 0);
  const granted = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["uiux"], actions: ["design.restart"] });
  assert.equal(granted.ok, true, granted.reason);
  assert.deepEqual((await getAgentMe(w.store, made.agent)).body.designRuns.map((entry) => [entry.id, entry.status]), [[run.id, "disconnected"]]);
  const answer = await ask();
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  assert.equal(answer.body.designRun.id, "new-run");
  assert.equal(calls[0].person.userId, w.anak.id, "for the person who gave the grant");
  assert.equal(calls[0].agent.grant, granted.grant.id);
  // A run of another project, or one that cannot start again, is refused.
  assert.equal((await postAgentRestart(w.store, made.agent, { projectKey: PROJECT, runId: "00000000-0000-0000-0000-000000000000", restart })).status, 404);
  const failing = await postAgentRestart(w.store, made.agent, { projectKey: PROJECT, runId: run.id, restart: async () => { throw new Error("a newer design run has started since"); } });
  assert.equal(failing.status, 409);
  const trail = (await w.store.auditTrail(w.client.id)).filter((row) => row.action === "agent.decision" && row.detail.includes("design.restart"));
  assert.equal(trail.length, 2);
  assert.equal(trail[0].actor_user_id, w.anak.id);
  // Taken back, it is refused again.
  await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.anak), grantId: granted.grant.id });
  assert.equal((await ask()).status, 403);
});

// Owner, 2026-12-15: "use the approval agent to press it [Check now] and
// automate until Closure is approved". A grant may give run.check and
// run.retry; the agent then presses them for the person who gave it, on the
// steps the grant covers.
test("an agent presses Check now and Try again only when a grant gives them, for the step it covers", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Runner" });
  const store = Object.assign(Object.create(w.store), { projectThread: async () => ({ workspace_id: "T1", channel_id: "C1", thread_ts: "1.0" }) });
  const calls = [];
  const act = async (kind, at) => {
    calls.push({ kind, at });
    return kind === "check" ? { said: ["The run is still working."] } : { started: true, work: Promise.resolve() };
  };
  const press = (kind, phase = "architecture") => postAgentRunAction(store, made.agent, { projectKey: PROJECT, kind, body: { phase }, act, currentStep: async () => phase });
  // Deciding a step's card is not pressing its run's buttons.
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["architecture"], actions: ["phase.approve"] })).ok, true);
  assert.equal((await press("check")).answer.status, 403);
  assert.equal(calls.length, 0);
  const granted = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["architecture"], actions: ["run.check", "run.retry"] });
  assert.equal(granted.ok, true, granted.reason);
  const checked = await press("check");
  assert.equal(checked.answer.status, 200, JSON.stringify(checked.answer.body));
  assert.equal(checked.answer.body.message, "The run is still working.");
  assert.match(calls[0].at.name, /Runner \(AI agent for /);
  assert.equal((await press("retry")).answer.status, 202);
  // Another step than the grant covers, an unknown action, or no step named, is refused.
  assert.equal((await press("check", "testing")).answer.status, 403);
  assert.equal((await postAgentRunAction(store, made.agent, { projectKey: PROJECT, kind: "merge", body: { phase: "architecture" }, act })).answer.status, 404);
  assert.equal((await postAgentRunAction(store, made.agent, { projectKey: PROJECT, kind: "check", body: { phase: "Not a step!" }, act, currentStep: async () => "architecture" })).answer.status, 400);
  assert.equal(calls.length, 2);
  const trail = (await w.store.auditTrail(w.client.id)).filter((row) => row.action === "agent.decision" && row.detail.includes("run."));
  assert.equal(trail.length, 2);
  assert.equal(trail[0].actor_user_id, w.anak.id);
  await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.anak), grantId: granted.grant.id });
  assert.equal((await press("check")).answer.status, 403);
});

// Owner, 19 Dec 2026 (found by the control record pilot): Check now and Try
// again are checked against the step the run is actually on, read by
// karant.ai, never against the step the delegate agent says it is on.
test("Check now and Try again are checked against the step the run is actually on, not the one the delegate agent names", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Runner" });
  const store = Object.assign(Object.create(w.store), { projectThread: async () => ({ workspace_id: "T1", channel_id: "C1", thread_ts: "1.0" }) });
  const calls = [];
  const act = async (kind) => {
    calls.push(kind);
    return kind === "check" ? { said: ["Still working."] } : { started: true, work: Promise.resolve() };
  };
  // The grant covers step A (architecture); the run is actually on step B (testing).
  const onA = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["architecture"], actions: ["run.check", "run.retry"] });
  assert.equal(onA.ok, true, onA.reason);
  const press = (kind, body, actual = "testing") => postAgentRunAction(store, made.agent, { projectKey: PROJECT, kind, body, act, currentStep: async () => actual });
  for (const kind of ["check", "retry"]) {
    // It claims A, the step its grant covers: refused, the run is not on A.
    const claimsA = await press(kind, { phase: "architecture" });
    assert.equal(claimsA.answer.status, 409, `${kind}: ${JSON.stringify(claimsA.answer.body)}`);
    assert.equal(claimsA.answer.body.error.reason, "step_mismatch");
    assert.equal(claimsA.answer.body.error.stage, "testing");
    // It claims B, the real step: refused, B is not granted.
    assert.equal((await press(kind, { phase: "testing" })).answer.status, 403, kind);
    // It names no step: the real step is checked, and B is not granted.
    assert.equal((await press(kind, {})).answer.status, 403, kind);
    // A step that cannot be read: refused, nothing pressed on a guess.
    assert.equal((await press(kind, { phase: "architecture" }, null)).answer.body.error.reason, "step_unknown");
    assert.equal((await postAgentRunAction(store, made.agent, { projectKey: PROJECT, kind, body: { phase: "architecture" }, act })).answer.body.error.reason, "step_unknown", "no reader: refused");
  }
  assert.deepEqual(calls, [], "nothing was pressed");
  const refused = (await w.store.auditTrail(w.client.id)).filter((row) => row.action === "agent.decision.refused");
  assert.ok(refused.some((row) => JSON.parse(row.detail).reason === "step_mismatch"));
  // With a grant for B, the run's real step: allowed, named or not.
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["testing"], actions: ["run.check", "run.retry"] })).ok, true);
  assert.equal((await press("check", { phase: "testing" })).answer.status, 200);
  assert.equal((await press("retry", {})).answer.status, 202);
  assert.deepEqual(calls, ["check", "retry"]);
});

// Owner, 2026-12-15: "use the auto approval agent to move it until Release
// is approved". A run paused on a phase agent's question needs an answer; a
// grant may give run.answer, and the agent then chooses one of the question's
// choices (a typed answer only when it offers none: next test).
test("an agent answers a phase agent's question only with a grant that gives run.answer, and only with a choice", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Runner" });
  const store = Object.assign(Object.create(w.store), { projectThread: async () => ({ workspace_id: "T1", channel_id: "C1", thread_ts: "1.0" }) });
  const calls = [];
  const act = async (kind, at) => {
    calls.push({ kind, at });
    return at.choice === "pnpm (Recommended)" ? { said: [], started: true, work: Promise.resolve() } : { said: ["No open question of this step has that choice."], started: false };
  };
  const answer = (body) => postAgentRunAction(store, made.agent, { projectKey: PROJECT, kind: "answer", body, act });
  // Check now and Try again are not answering.
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["architecture"], actions: ["run.check", "run.retry"] })).ok, true);
  assert.equal((await answer({ phase: "architecture", choice: "pnpm (Recommended)" })).answer.status, 403);
  assert.equal(calls.length, 0);
  const granted = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["architecture"], actions: ["run.answer"] });
  assert.equal(granted.ok, true, granted.reason);
  // No choice, or one too long, is refused before anything is sent.
  assert.equal((await answer({ phase: "architecture" })).answer.status, 400);
  assert.equal((await answer({ phase: "architecture", choice: "x".repeat(201) })).answer.status, 400);
  assert.equal(calls.length, 0);
  const given = await answer({ phase: "architecture", choice: "pnpm (Recommended)" });
  assert.equal(given.answer.status, 202, JSON.stringify(given.answer.body));
  assert.equal(calls[0].at.choice, "pnpm (Recommended)");
  assert.match(calls[0].at.name, /Runner \(AI agent for /);
  // A choice the open question does not have starts nothing.
  const wrong = await answer({ phase: "architecture", choice: "yarn" });
  assert.equal(wrong.answer.status, 409);
  assert.equal(wrong.answer.body.error.reason, "not_started");
  // Another step than the grant covers is refused.
  assert.equal((await answer({ phase: "testing", choice: "pnpm (Recommended)" })).answer.status, 403);
  assert.equal(calls[0].at.phase, "architecture", "the step the grant was checked for goes with the answer");
  // That step must be the one whose phase agent asked (review of #592).
  const { askedByStep } = await import("../lib/phases.mjs");
  assert.equal(askedByStep("architecture", "architecture"), true);
  assert.equal(askedByStep("tester", "architecture"), false, "a Testing question is not answered on an Architecture grant");
  assert.equal(askedByStep("specification", "srs"), true);
  assert.equal(askedByStep("tester", "testing"), true);
  const trail = (await w.store.auditTrail(w.client.id)).filter((row) => row.action === "agent.decision" && row.detail.includes("run.answer"));
  assert.equal(trail.length, 2);
  assert.match(trail.find((row) => row.detail.includes('"status":202')).detail, /"choice":"pnpm \(Recommended\)"/);
});

// Owner, 17 Dec 2026 ("Allow typed answers"): when the phase agent's question
// offers no choices, the agent types the answer instead.
test("an agent types its answer to a question that offers no choices", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Runner" });
  const store = Object.assign(Object.create(w.store), { projectThread: async () => ({ workspace_id: "T1", channel_id: "C1", thread_ts: "1.0" }) });
  const calls = [];
  const act = async (kind, at) => {
    calls.push({ kind, at });
    return at.typed ? { said: [], started: true, work: Promise.resolve() } : { said: ["No open question of this step has that choice."], started: false };
  };
  const answer = (body) => postAgentRunAction(store, made.agent, { projectKey: PROJECT, kind: "answer", body, act });
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["architecture"], actions: ["run.answer"] })).ok, true);
  // A typed answer too long, or blank, is refused before anything is sent (a choice and a typed answer may go together: next tests).
  assert.equal((await answer({ phase: "architecture", typed: "x".repeat(2001) })).answer.status, 400);
  assert.equal((await answer({ phase: "architecture", typed: "   " })).answer.status, 400);
  assert.equal(calls.length, 0);
  const given = await answer({ phase: "architecture", typed: "The walkthrough link is https://example.test/uat" });
  assert.equal(given.answer.status, 202, JSON.stringify(given.answer.body));
  assert.equal(calls[0].at.typed, "The walkthrough link is https://example.test/uat");
  assert.equal(calls[0].at.choice, "");
  assert.equal(calls[0].at.phase, "architecture");
  const trail = (await w.store.auditTrail(w.client.id)).filter((row) => row.action === "agent.decision" && row.detail.includes("run.answer"));
  assert.match(trail[0].detail, /"typed":"The walkthrough link/);
});

test("the approval plan names the agents that may decide for a named approver, while their grant is in force", async () => {
  const w = await world();
  const plan = approvalPlanner(w.store);
  const at = (phase) => plan({ place: null, projectKey: PROJECT, phase });
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.anak.id] });
  assert.deepEqual((await at("tor")).agents, [], "no agent yet");
  const { agent, grant } = await registered(w);
  assert.deepEqual((await at("tor")).agents, [{ name: "Reviewer bot", forUser: "U0CFRUV378D" }]);
  assert.deepEqual((await at("srs")).agents, [], "a phase the grant does not name");
  // An agent acting for someone who is not named for the phase is left out.
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.member.id] });
  assert.deepEqual((await at("tor")).agents, []);
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.anak.id] });
  await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.anak), grantId: grant.id });
  assert.deepEqual((await at("tor")).agents, [], "taken back");
  const again = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: agent.id, projectKey: PROJECT, phases: ["tor"], actions: ["phase.approve"] });
  assert.equal(again.ok, true, again.reason);
  assert.equal((await at("tor")).agents.length, 1);
  await disableAgent(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: agent.id });
  assert.deepEqual((await at("tor")).agents, [], "a disabled agent");
});

test("option B: a member registers their own agent and delegates only decisions they may take, only to it", async () => {
  const w = await world();
  const admin = await registered(w);
  const mine = await createAgent(w.store, { orgId: w.client.id, identity: human(w.member), name: "Member's reviewer" });
  assert.equal(mine.ok, true, mine.reason);
  const give = (agentId, phases = ["tor"], identity = human(w.member)) => grantDecisions(w.store, { orgId: w.client.id, identity, agentId, projectKey: PROJECT, phases, actions: ["phase.approve"] });
  // Not named for the phase: nothing to delegate.
  const refused = await give(mine.agent.id);
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /not named for this step/);
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.member.id] });
  const granted = await give(mine.agent.id);
  assert.equal(granted.ok, true, granted.reason);
  // Never to someone else's agent, in either direction, admins included.
  assert.equal((await give(admin.agent.id)).ok, false, "the member's decisions to the admin's agent");
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: mine.agent.id, newProjects: true, phases: ["*"], actions: ["phase.approve"] })).ok, false, "the admin's decisions to the member's agent");
  // The member's agent decides as the member, and only what the member may.
  assert.equal((await w.asAgent(mine.agent, "phase.approve", "tor")).allowed, true);
  assert.equal((await w.asAgent(mine.agent, "phase.reject", "tor")).allowed, false, "not delegated");
  // Keys and disabling: the agent's own person, or an admin; never another member.
  const other = await w.store.createUser({ displayName: "Other member" });
  await w.store.addMember({ orgId: w.client.id, userId: other.id });
  await w.store.assignRole({ userId: other.id, role: "org_member", orgId: w.client.id });
  assert.equal((await issueAgentKey(w.store, { orgId: w.client.id, identity: human(other), agentId: mine.agent.id })).ok, false);
  assert.equal((await disableAgent(w.store, { orgId: w.client.id, identity: human(other), agentId: mine.agent.id })).ok, false);
  assert.equal((await revokeGrant(w.store, { orgId: w.client.id, identity: human(other), grantId: granted.grant.id })).ok, false);
  assert.equal((await issueAgentKey(w.store, { orgId: w.client.id, identity: human(w.member), agentId: mine.agent.id })).ok, true);
  assert.equal((await disableAgent(w.store, { orgId: w.client.id, identity: human(w.member), agentId: admin.agent.id })).ok, false, "a member cannot disable the admin's agent");
  // An admin can take back any grant and disable any agent.
  assert.equal((await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.anak), grantId: granted.grant.id })).ok, true);
  assert.equal((await w.asAgent(mine.agent, "phase.approve", "tor")).allowed, false, "taken back");
  assert.equal((await disableAgent(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: mine.agent.id })).ok, true);
  // The member lists only their own agent; the admin lists both.
  const list = async (user) => (await listAgents(w.store, { identity: human(user) }, { orgId: w.client.id })).body.agents.map((entry) => entry.id).sort();
  assert.deepEqual(await list(w.member), [mine.agent.id]);
  // Each agent names the person who registered it, for an admin's view.
  const owners = (await listAgents(w.store, { identity: human(w.anak) }, { orgId: w.client.id })).body.agents.map((entry) => [entry.id, entry.owner.id, entry.owner.name]);
  assert.deepEqual(owners.find((entry) => entry[0] === mine.agent.id), [mine.agent.id, w.member.id, "Member"]);
  assert.deepEqual(await list(w.anak), [admin.agent.id, mine.agent.id].sort());
});

// Owner, 2026-12-15: "add project setup action to the approval agent". A
// standing grant (every new project) may give project.create; the agent then
// finishes a setup in its Slack thread as the person who gave it.
test("an agent finishes a project's setup only with a standing grant of project.create, as the person who gave it", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Setter" });
  const store = Object.assign(Object.create(w.store), {
    placesOf: async () => [{ kind: "slack", workspace_id: "T1" }],
    organizationForPlace: async ({ channelId }) => (channelId === "C0CG6SG8PNW" ? w.client : null),
    identitiesOf: async (userId) => (userId === w.anak.id ? ["U_ANAK"] : []),
  });
  const calls = [];
  const complete = async (at, given) => {
    calls.push({ at, given });
    return { status: "creating", steps: ["workflow", "input", "team", "create"], project: "team-lunch-rsvp-page", work: Promise.resolve() };
  };
  const link = "https://acme.slack.com/archives/C0CG6SG8PNW/p1797292236790249";
  assert.deepEqual(setupThreadOf(link), { channelId: "C0CG6SG8PNW", threadTs: "1797292236.790249" });
  assert.deepEqual(setupThreadOf("C0CG6SG8PNW/1797292236.790249"), { channelId: "C0CG6SG8PNW", threadTs: "1797292236.790249" });
  assert.equal(setupThreadOf("somewhere"), null);
  const finish = (body = { thread: link, workflow: "uiux" }) => postAgentSetup(store, made.agent, { body, complete });
  // No grant: refused, and nothing is pressed.
  assert.equal((await finish()).answer.status, 403);
  // A project being set up does not exist yet: the action is given only for new projects.
  const onProject = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["tor"], actions: ["project.create"] });
  assert.equal(onProject.ok, false);
  // A standing grant of gate decisions alone does not include it.
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, newProjects: true, phases: ["*"], actions: ["phase.approve"] })).ok, true);
  assert.equal((await finish()).answer.status, 403);
  assert.equal(calls.length, 0);
  const granted = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, newProjects: true, phases: ["*"], actions: ["project.create"] });
  assert.equal(granted.ok, true, granted.reason);
  const done = await finish();
  assert.equal(done.answer.status, 202, JSON.stringify(done.answer.body));
  assert.equal(done.answer.body.project, "team-lunch-rsvp-page");
  assert.ok(done.follow, "the Create press is handed back for waitUntil");
  assert.deepEqual(calls[0].given, { workflow: "uiux" });
  assert.equal(calls[0].at.slackUserId, "U_ANAK", "the presses are made as the person who gave the grant");
  assert.equal(calls[0].at.threadTs, "1797292236.790249");
  assert.match(calls[0].at.name, /Setter \(AI agent for /);
  // A thread outside the organisation's Slack, a thread not named, or no workflow: nothing is pressed.
  assert.equal((await finish({ thread: "https://x.slack.com/archives/C0OTHER/p1797292236790249", workflow: "uiux" })).answer.status, 404);
  assert.equal((await finish({ workflow: "uiux" })).answer.status, 400);
  assert.equal((await finish({ thread: link })).answer.status, 400);
  // A setup that does not finish is said, with where it stopped.
  const stuck = await postAgentSetup(store, made.agent, { body: { thread: link, workflow: "uiux" }, complete: async () => ({ status: "stuck", steps: ["workflow"], reason: "A step has no approver." }) });
  assert.equal(stuck.answer.status, 409);
  assert.equal(stuck.answer.body.error.message, "A step has no approver.");
  assert.equal(calls.length, 1);
  const trail = (await w.store.auditTrail(w.client.id)).filter((row) => row.detail.includes("project.create") && row.action.startsWith("agent.decision"));
  assert.ok(trail.some((row) => row.action === "agent.decision" && row.actor_user_id === w.anak.id));
  assert.ok(trail.some((row) => row.action === "agent.decision.refused"));
  // The grant taken back, or the agent of a person who may no longer start a project: refused.
  await revokeGrant(w.store, { orgId: w.client.id, identity: human(w.anak), grantId: granted.grant.id });
  assert.equal((await finish()).answer.status, 403);
});

// Owner, 2026-12-19: "Approve All" is selecting every action the person may
// delegate, not a permission of its own. The options come from the person's
// own permissions; a grant names its actions and never holds "*".
const ask = (w, user, agentId, input = {}) => delegableOptions(w.store, { orgId: w.client.id, identity: human(user), agentId, ...input });
const person = (user) => ({ identity: human(user) });
const eligibleOf = (options) => options.filter((entry) => entry.eligible).map((entry) => (entry.phase ? `${entry.action}@${entry.phase}` : entry.action));

test("delegable options: a PM named on a step may delegate every action there, a limited role only what it may take", async () => {
  const w = await world();
  const pm = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "PM's" });
  const mine = await ask(w, w.anak, pm.agent.id, { projectKey: PROJECT, phases: ["tor", "closure"] });
  assert.equal(mine.ok, true, mine.reason);
  // Every action except project.create, on both steps; project.create is for new projects only.
  assert.deepEqual(eligibleOf(mine.options).sort(), DELEGABLE_ACTIONS.filter((action) => action !== "project.create").flatMap((action) => [`${action}@tor`, `${action}@closure`]).sort());
  assert.match(mine.options.find((entry) => entry.action === "project.create").reason, /only for new projects/);
  // A member (AE) on no step and in no project: no gate decision and no run action.
  const theirs = await createAgent(w.store, { orgId: w.client.id, identity: human(w.member), name: "Member's" });
  const limited = await ask(w, w.member, theirs.agent.id, { projectKey: PROJECT, phases: ["tor", "closure"] });
  assert.equal(limited.ok, true, limited.reason);
  assert.deepEqual(eligibleOf(limited.options), []);
  const reasonOf = (action, phase) => limited.options.find((entry) => entry.action === action && entry.phase === phase).reason;
  assert.equal(reasonOf("phase.approve", "tor"), "you are not named for this step");
  assert.equal(reasonOf("phase.approve", "closure"), "only the PM may approve this step");
  assert.match(reasonOf("run.check", "tor"), /not a member of project/);
  // Named on the ToR: the gate decisions there become eligible, Closure stays the PM's.
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.member.id] });
  const named = await ask(w, w.member, theirs.agent.id, { projectKey: PROJECT, phases: ["tor", "closure"] });
  assert.deepEqual(eligibleOf(named.options).sort(), ["phase.approve@tor", "phase.reject@tor", "phase.request_revision@tor"]);
  // The PM is no longer named on the ToR.
  assert.equal((await ask(w, w.anak, pm.agent.id, { projectKey: PROJECT, phases: ["tor"] })).options.find((entry) => entry.action === "phase.approve").reason, "you are not named for this step");
  // New projects: by the person's role in the organisation; project.create only where the role allows starting one.
  const fresh = await ask(w, w.anak, pm.agent.id, { newProjects: true });
  assert.deepEqual(eligibleOf(fresh.options).sort(), [...DELEGABLE_ACTIONS].sort());
  const memberFresh = await ask(w, w.member, theirs.agent.id, { newProjects: true });
  assert.equal(memberFresh.options.find((entry) => entry.action === "project.create").eligible, false, "an AE does not start projects");
  assert.equal(memberFresh.options.find((entry) => entry.action === "phase.approve").eligible, true, "an AE approves some steps");
  // A role eligible for no step delegates no gate decision on new projects.
  await w.store.setRoleDefinition({ orgId: w.client.id, role: "ae", stages: [], actions: [] });
  assert.equal((await ask(w, w.member, theirs.agent.id, { newProjects: true })).options.find((entry) => entry.action === "phase.approve").reason, "your role is not eligible for any step");
  // A step marked "decided by a person only": no gate decision there, whoever the person is; run actions stay.
  await w.store.setPersonOnly({ orgId: w.client.id, projectId: w.project.id, phase: "srs", personOnly: true, userId: w.anak.id });
  const marked = await ask(w, w.anak, pm.agent.id, { projectKey: PROJECT, phases: ["srs"] });
  assert.deepEqual(marked.options.filter((entry) => !entry.eligible && entry.action !== "project.create").map((entry) => [entry.action, entry.reason]), [["phase.approve", "decided by a person only"], ["phase.reject", "decided by a person only"], ["phase.request_revision", "decided by a person only"]]);
  assert.equal(marked.options.find((entry) => entry.action === "run.answer").eligible, true);
  // Only the agent's own registrant reads its options.
  assert.equal((await ask(w, w.anak, theirs.agent.id, { newProjects: true })).code, "not_found");
  assert.equal((await ask(w, w.member, pm.agent.id, { newProjects: true })).code, "not_found");
});

test("the web lists what a person may delegate, for their own agent only", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "PM's" });
  const read = (user, query) => getDelegable(w.store, person(user), { orgId: w.client.id, agentId: made.agent.id, query: new URLSearchParams(query) });
  const named = await read(w.anak, { project: PROJECT, phases: "tor,srs" });
  assert.equal(named.status, 200);
  assert.deepEqual(named.body.options.find((entry) => entry.action === "phase.approve" && entry.phase === "srs"), { action: "phase.approve", phase: "srs", eligible: true });
  assert.equal(named.body.options.filter((entry) => entry.action === "run.check").length, 2, "one option per named step");
  const every = await read(w.anak, { project: PROJECT });
  assert.equal(every.body.options.length, DELEGABLE_ACTIONS.length, "every step: one option per action");
  assert.equal((await read(w.anak, { newProjects: "1" })).body.options.every((entry) => entry.eligible), true);
  assert.equal((await read(w.member, { newProjects: "1" })).status, 404, "not the member's agent");
  assert.equal((await read(w.anak, { project: "not-here" })).status, 404);
});

test("there is no everything grant: '*' and everything are refused, all eligible actions are granted, an ineligible one is refused", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "All eligible" });
  const give = (input) => grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, ...input });
  const star = await give({ newProjects: true, phases: ["*"], actions: ["*"] });
  assert.equal(star.code, "validation");
  assert.match(star.reason, /choose the actions.*Select all/);
  assert.equal((await give({ projectKey: PROJECT, phases: ["tor"], actions: ["phase.approve", "*"] })).code, "validation");
  // The web refuses { everything: true } rather than ignore it.
  const web = await postAgentGrant(w.store, person(w.anak), { orgId: w.client.id, agentId: made.agent.id, body: { everything: true } });
  assert.equal(web.status, 400);
  assert.match(web.body.error.message, /no "everything" grant/);
  // The database refuses "*" too.
  await assert.rejects(w.store.createAgentGrant({ orgId: w.client.id, agentId: made.agent.id, grantorUserId: w.anak.id, projectId: null, phases: ["*"], actions: ["*"], covers: "new-projects" }));
  // "Select all": every eligible option, granted at once.
  const options = (await ask(w, w.anak, made.agent.id, { newProjects: true })).options;
  const all = await give({ newProjects: true, phases: ["*"], actions: options.filter((entry) => entry.eligible).map((entry) => entry.action) });
  assert.equal(all.ok, true, all.reason);
  assert.deepEqual([...all.grant.actions].sort(), [...DELEGABLE_ACTIONS].sort());
  const onProject = (await ask(w, w.anak, made.agent.id, { projectKey: PROJECT, phases: ["architecture"] })).options.filter((entry) => entry.eligible);
  const granted = await give({ projectKey: PROJECT, phases: ["architecture"], actions: onProject.map((entry) => entry.action) });
  assert.equal(granted.ok, true, granted.reason);
  // An action the person may not delegate, in an otherwise eligible list, refuses the whole grant.
  const member = await createAgent(w.store, { orgId: w.client.id, identity: human(w.member), name: "Member's" });
  await w.store.setPhaseApprovers({ orgId: w.client.id, projectId: w.project.id, phase: "tor", userIds: [w.member.id] });
  const mixed = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.member), agentId: member.agent.id, projectKey: PROJECT, phases: ["tor"], actions: ["phase.approve", "run.check"] });
  assert.equal(mixed.ok, false);
  assert.match(mixed.reason, /run\.check on tor: .*not a member of project/);
  assert.equal((await w.store.agentGrantsOf(member.agent.id)).length, 0);
});

test("each use is still checked against the person: a person who loses their role stops their delegate agent", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Every step" });
  const actions = (await ask(w, w.anak, made.agent.id, { projectKey: PROJECT })).options.filter((entry) => entry.eligible).map((entry) => entry.action);
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["*"], actions })).ok, true);
  const before = await w.asAgent(made.agent, "phase.approve", "closure");
  assert.equal(before.allowed, true, before.reason);
  assert.equal(before.onBehalfOf.id, w.anak.id);
  // Never past the person: an action outside the delegable ones stays refused.
  assert.equal((await w.asAgent(made.agent, "agent.manage", "tor")).allowed, false);
  // The person is no longer a PM: Closure is the PM's, so the agent is refused there.
  await w.store.setJobRole({ orgId: w.client.id, userId: w.anak.id, role: "dev" });
  const after = await w.asAgent(made.agent, "phase.approve", "closure");
  assert.equal(after.allowed, false);
  assert.equal(after.code, "grantor-refused");
});

test("a run can be narrowed when it starts, never widened", async () => {
  const header = (value) => ({ headers: new Headers(value === undefined ? {} : { "x-agent-scope": value }) });
  assert.equal(runScopeOf(header()), null);
  assert.deepEqual(runScopeOf(header('{"projects":["acme"],"phases":["srs"],"actions":["phase.approve"]}')), { projects: ["acme"], phases: ["srs"], actions: ["phase.approve"] });
  assert.ok(runScopeOf(header("not json")).invalid);
  assert.ok(runScopeOf(header('{"phases":[]}')).invalid);
  const agent = { run_scope: { phases: ["srs"], actions: ["phase.approve"] } };
  assert.equal(outOfScope(agent, { project: "acme", phase: "srs", action: "phase.approve" }), null);
  assert.match(outOfScope(agent, { project: "acme", phase: "uiux", action: "phase.approve" }), /steps srs/);
  assert.match(outOfScope(agent, { project: "acme", phase: "srs", action: "phase.reject" }), /phase\.approve/);
  assert.equal(outOfScope({}, { project: "acme", phase: "uiux", action: "phase.reject" }), null, "no scope: the grants decide");
  // Review of #601: a run narrowed to some projects does not finish a setup
  // (a project not made yet) unless it names that action itself.
  assert.match(outOfScope({ run_scope: { projects: ["acme"] } }, { action: "project.create" }), /limited to acme/);
  assert.match(outOfScope({ run_scope: { phases: ["srs"] } }, { action: "project.create" }), /steps srs/);
  assert.equal(outOfScope({ run_scope: { projects: ["acme"], actions: ["project.create"] } }, { action: "project.create" }), null);
  assert.equal(outOfScope({ run_scope: { actions: ["project.create"] } }, { action: "project.create" }), null);
});

test("a narrowed run is refused outside its scope even where its grant allows", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Narrow" });
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["*"], actions: ["run.check", "run.retry"] })).ok, true);
  const store = Object.assign(Object.create(w.store), { projectThread: async () => ({ workspace_id: "T1", channel_id: "C1", thread_ts: "1.0" }) });
  const calls = [];
  const act = async (kind) => {
    calls.push(kind);
    return { said: ["ok"], started: true };
  };
  const narrowed = { ...made.agent, run_scope: { actions: ["run.check"] } };
  assert.equal((await postAgentRunAction(store, narrowed, { projectKey: PROJECT, kind: "retry", body: { phase: "architecture" }, act, currentStep: async () => "architecture" })).answer.status, 403);
  assert.equal((await postAgentRunAction(store, narrowed, { projectKey: PROJECT, kind: "check", body: { phase: "architecture" }, act, currentStep: async () => "architecture" })).answer.status, 200);
  assert.deepEqual(calls, ["check"]);
});

// Owner, 17 Dec 2026: a step the step runner does (the plant tracker's
// Closure) is answered as the person's button or reply in the thread answers it.
test("a delegate agent's answer to a step-runner question is read as the person's", async () => {
  const { stepAnswerFor } = await import("../lib/step-runs.mjs");
  const question = { options: JSON.stringify([{ id: "0", label: "Paste the live (production) address (Recommended)", typed: true }, { id: "1", label: "It is not deployed: say why" }]) };
  assert.deepEqual(stepAnswerFor(question, { choice: "Paste the live (production) address (Recommended)", typed: "https://example.test" }), { answer: "https://example.test" });
  assert.deepEqual(stepAnswerFor(question, { choice: "0", typed: "https://example.test" }), { answer: "https://example.test" }, "the position works as the button's value does");
  assert.match(stepAnswerFor(question, { choice: "0" }).error, /needs the answer typed/);
  assert.deepEqual(stepAnswerFor(question, { choice: "It is not deployed: say why", typed: "Not deployed yet." }), { answer: "Not deployed yet." }, "a label that asks to say why asks for typing");
  assert.deepEqual(stepAnswerFor(question, { typed: "https://example.test" }), { answer: "https://example.test" }, "a question with a typing choice takes a typed answer, as a reply does");
  assert.match(stepAnswerFor(question, { choice: "Something else" }).error, /no such choice/);
  const plain = { options: JSON.stringify([{ label: "Write the notes into the closure report (Recommended)" }, { label: "Leave them out" }]) };
  assert.deepEqual(stepAnswerFor(plain, { choice: "Write the notes into the closure report (Recommended)" }), { answer: "Write the notes into the closure report (Recommended)" });
  assert.match(stepAnswerFor(plain, { typed: "anything" }).error, /offers choices/);
  assert.match(stepAnswerFor(plain, { choice: "Leave them out", typed: "x" }).error, /takes no typed text/);
  assert.deepEqual(stepAnswerFor({ options: "[]" }, { typed: "free text" }), { answer: "free text" });
});

test("a choice and a typed answer may go together, and are sent on as given", async () => {
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Runner" });
  const store = Object.assign(Object.create(w.store), { projectThread: async () => ({ workspace_id: "T1", channel_id: "C1", thread_ts: "1.0" }) });
  const calls = [];
  const act = async (kind, at) => (calls.push(at), { said: [], started: true, work: Promise.resolve() });
  assert.equal((await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["architecture"], actions: ["run.answer"] })).ok, true);
  const given = await postAgentRunAction(store, made.agent, { projectKey: PROJECT, kind: "answer", body: { phase: "architecture", choice: "0", typed: "https://example.test" }, act });
  assert.equal(given.answer.status, 202, JSON.stringify(given.answer.body));
  assert.deepEqual([calls[0].choice, calls[0].typed], ["0", "https://example.test"]);
});

// Migration 038: "*" is no longer an action a grant may hold. Where a grant
// with "*" still exists, it stops loudly rather than delete it.
test("migration 038 refuses to run over a grant with actions '*'", async () => {
  const { ensureSchema } = await import("../lib/platform-schema.mjs");
  const w = await world();
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name: "Old" });
  // The database as it was before 038, holding an old everything grant.
  await w.db.query("alter table agent_grants drop constraint agent_grants_actions_check");
  await w.db.query("delete from schema_migrations where id = '038-agent-grants-name-their-actions'");
  await w.store.createAgentGrant({ orgId: w.client.id, agentId: made.agent.id, grantorUserId: w.anak.id, projectId: null, phases: ["*"], actions: ["*"], covers: "all" });
  await assert.rejects(ensureSchema(w.db), /actions "\*"/);
  assert.equal((await w.store.agentGrantsOf(made.agent.id)).length, 1, "nothing deleted");
  // With the grant gone, it applies.
  await w.db.query("delete from agent_grants where agent_id = $1", [made.agent.id]);
  assert.deepEqual(await ensureSchema(w.db), ["038-agent-grants-name-their-actions"]);
});
