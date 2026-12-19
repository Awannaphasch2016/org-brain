// CD-053 (owner, 19 Dec 2026, W2-7): "Add pause and resume per delegate agent per
// project per creator." A pause names a delegate agent, a project, the person
// who created the delegate agents, or several of them; while an active pause
// matches a delegate agent's action, the action is refused (423 agent_paused)
// before it has any effect. A pause keeps keys and grants; resuming restores
// everything. A member pauses only their own delegate agents; an organisation
// admin pauses any scope. Pauses and resumes are only ever added.
import assert from "node:assert/strict";
import test from "node:test";
import { agentFromKey, createAgent, grantDecisions } from "../lib/agent-delegation.mjs";
import { getAgentMe, listAgents, postAgentDecision, postAgentRestart, postAgentRunAction, postAgentSetup } from "../lib/agent-api.mjs";
import { CONTROL_RECORDS, DELEGABLE_ACTIONS } from "../lib/control-records.mjs";
import { AGENT_PAUSED, CONTROL_AUDIT, listAgentPauses, pauseMatches, postAgentPause, postAgentPauseResume } from "../lib/delegation-controls.mjs";
import { handleWebDecision } from "../lib/slack-gate.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";
import { platformFixture } from "./platform-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const BASE = "c".repeat(40);
const PROJECT = "task-tracker-lite-1675";
const SETUP_LINK = "https://acme.slack.com/archives/C0CG6SG8PNW/p1797292236790249";
const REASON = "The ToR is complete, its checks pass and it matches the brief.";
const human = (user) => ({ provider: "orgbrain", tenant: "", externalId: user.id });
const person = (user) => ({ identity: human(user) });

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
async function delegate(w, name = "Reviewer bot") {
  const made = await createAgent(w.store, { orgId: w.client.id, identity: human(w.anak), name });
  assert.equal(made.ok, true, made.reason);
  const actions = ["phase.approve", "phase.reject", "phase.request_revision", "run.answer", "run.check", "run.retry", "design.restart"];
  const granted = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, projectKey: PROJECT, phases: ["*"], actions });
  assert.equal(granted.ok, true, granted.reason);
  const standing = await grantDecisions(w.store, { orgId: w.client.id, identity: human(w.anak), agentId: made.agent.id, newProjects: true, phases: ["*"], actions: ["project.create"] });
  assert.equal(standing.ok, true, standing.reason);
  return { agent: made.agent, key: made.key };
}

// One open card per step, each on its own pull request, and the gate behind them.
async function gate(w) {
  const stages = { tor: 12, srs: 13, architecture: 14 };
  const pulls = {};
  const commits = {};
  for (const pr of Object.values(stages)) {
    pulls[pr] = pullFixture({ number: pr, headSha: HEAD, baseSha: BASE });
    commits[pr] = [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }];
  }
  const gh = gateGithub({ pulls, commits });
  const cards = {};
  for (const [stage, pr] of Object.entries(stages)) cards[stage] = await w.store.recordGateCard({ projectKey: PROJECT, stage, pr, headSha: HEAD, repo: "o/r", channelId: "C1", threadTs: "1.0", messageTs: `2.${pr}` });
  const calls = [];
  const decide = async (input) => {
    calls.push(input);
    const result = await handleWebDecision({ ...input, client: gh.client, env: { SLACK_SIGNING_SECRET: SECRET }, now: Date.parse("2026-12-19T12:00:00Z"), ciWait: { timeoutMs: 0 } });
    return { result, follow: Promise.resolve() };
  };
  return { cards, gh, decide, calls };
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

// Every control record's action, as a delegate agent sends it. Each returns
// the HTTP answer.
async function actionsOf(w, { agent, key }) {
  const { cards, gh, decide, calls } = await gate(w);
  const { store, act, restart, complete, pressed } = doubles(w);
  const run = await w.store.createDesignRun({ projectKey: PROJECT, threadTs: "1.0", channelId: "C1", workspaceId: "T1", kind: "first", keyHash: "h" });
  await w.store.moveDesignRun(run.id, { from: ["started"], to: "disconnected", error: "no word from the designer" });
  let n = 0;
  const decision = (action, stage) => async () => (await postAgentDecision(store, agent, { projectKey: PROJECT, cardId: cards[stage].id, body: { action, reason: REASON, idempotencyKey: `agent-pause-${action}-${(n += 1)}` }, key, decide })).answer;
  const actions = {
    "phase.approve": decision("approve", "tor"),
    "phase.reject": decision("reject", "srs"),
    "phase.request_revision": decision("revise", "architecture"),
    "design.restart": async () => postAgentRestart(store, agent, { projectKey: PROJECT, runId: run.id, restart, key }),
    "run.check": async () => (await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "check", body: { phase: "architecture" }, act, key, currentStep: async () => "architecture" })).answer,
    "run.retry": async () => (await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "retry", body: { phase: "architecture" }, act, key, currentStep: async () => "architecture" })).answer,
    "run.answer": async () => (await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "answer", body: { phase: "architecture", choice: "Yes" }, act, key })).answer,
    "project.create": async () => (await postAgentSetup(store, agent, { body: { thread: SETUP_LINK, workflow: "uiux" }, complete, key })).answer,
  };
  return { actions, store, gh, calls, pressed };
}

const auditOf = async (w, action) => (await w.store.auditTrail(w.client.id, { limit: 300 })).filter((row) => row.action === action);
const pause = (w, who, body) => postAgentPause(w.store, person(who), { orgId: w.client.id, body });
const resume = (w, who, pauseId) => postAgentPauseResume(w.store, person(who), { orgId: w.client.id, pauseId });

test("the matching rule: every field a pause names must equal the action's; a project pause never matches an action on no project", () => {
  const at = { agentId: "a1", creatorUserId: "u1", projectId: "p1" };
  const cases = [
    [{ agent_id: "a1" }, at, true],
    [{ agent_id: "a2" }, at, false],
    [{ agent_id: "a1", project_id: "p1" }, at, true],
    [{ agent_id: "a1", project_id: "p2" }, at, false],
    [{ agent_id: "a1", project_id: "p1" }, { ...at, projectId: null }, false],
    [{ creator_user_id: "u1" }, at, true],
    [{ creator_user_id: "u2" }, at, false],
    [{ creator_user_id: "u1" }, { ...at, creatorUserId: null }, false],
    [{ project_id: "p1" }, at, true],
    [{ project_id: "p1" }, { ...at, projectId: null }, false],
    [{ creator_user_id: "u1", project_id: "p1" }, at, true],
    [{ creator_user_id: "u1", project_id: "p2" }, at, false],
  ];
  for (const [row, action, expected] of cases) assert.equal(pauseMatches(row, action), expected, `${JSON.stringify(row)} against ${JSON.stringify(action)}`);
});

test("a pause of one delegate agent refuses every control record's action, keeps its keys and grants, and resume restores it unchanged", async () => {
  const w = await world();
  const { agent, key } = await delegate(w);
  const { actions, store, gh, calls, pressed } = await actionsOf(w, { agent, key });
  // Every control record's action is exercised here.
  assert.deepEqual(Object.keys(actions).sort(), [...DELEGABLE_ACTIONS].sort());
  assert.deepEqual(Object.keys(actions).sort(), Object.keys(CONTROL_RECORDS).sort());
  const grantsBefore = (await w.store.agentGrantsOf(agent.id)).map((grant) => [grant.id, grant.revoked_at]);

  const made = await pause(w, w.anak, { agentId: agent.id, reason: "Checking its last approvals." });
  assert.equal(made.status, 200, JSON.stringify(made.body));
  assert.equal(made.body.created, true);
  assert.equal(made.body.pause.agent.id, agent.id);
  assert.equal(made.body.pause.active, true);

  const me = await getAgentMe(store, agent);
  assert.equal(me.body.paused, true);
  assert.equal(me.body.pausedReason, AGENT_PAUSED);
  assert.deepEqual([me.body.cards, me.body.designRuns], [[], []]);
  assert.match(me.body.message, /Checking its last approvals/);

  for (const [action, call] of Object.entries(actions)) {
    const answer = await call();
    assert.equal(answer.status, 423, `${action}: ${JSON.stringify(answer.body)}`);
    assert.equal(answer.body.error.reason, AGENT_PAUSED, action);
    assert.equal(answer.body.error.pause.id, made.body.pause.id, `${action} names the pause`);
    assert.match(answer.body.error.message, new RegExp(`${w.anak.display_name} paused it at \\d{4}-`), action);
  }
  // Nothing happened, and each refusal is on record.
  assert.equal(pressed.length, 0);
  assert.equal(calls.length, 0);
  assert.equal(gh.state.merges.length + gh.state.closes.length, 0);
  const refused = (await auditOf(w, "agent.decision.refused")).filter((row) => JSON.parse(row.detail).reason === AGENT_PAUSED);
  assert.equal(refused.length, Object.keys(actions).length);
  const actedFor = (await w.db.query("select action, refusal_code from acted_for_records where agent_id = $1 and outcome = 'refused'", [agent.id])).rows;
  assert.deepEqual(actedFor.map((row) => row.action).sort(), Object.keys(actions).sort());
  assert.ok(actedFor.every((row) => row.refusal_code === AGENT_PAUSED));

  // Keys and grants are kept.
  assert.ok(await agentFromKey(w.store, key), "the key still works");
  assert.deepEqual((await w.store.agentGrantsOf(agent.id)).map((grant) => [grant.id, grant.revoked_at]), grantsBefore);

  const resumed = await resume(w, w.anak, made.body.pause.id);
  assert.equal(resumed.status, 200, JSON.stringify(resumed.body));
  assert.equal(resumed.body.pause.active, false);
  assert.equal(resumed.body.pause.resumedBy.id, w.anak.id);
  assert.equal((await getAgentMe(store, agent)).body.paused, false);
  for (const [action, call] of Object.entries(actions)) {
    const answer = await call();
    assert.ok([200, 202].includes(answer.status), `${action} after resume: ${answer.status} ${JSON.stringify(answer.body)}`);
  }
  assert.equal(gh.state.merges.length, 1, "the approval merged");
  assert.deepEqual(pressed.map((entry) => entry.kind), ["restart", "check", "retry", "answer", "setup"]);
  assert.deepEqual((await w.store.agentGrantsOf(agent.id)).map((grant) => [grant.id, grant.revoked_at]), grantsBefore);

  // Each change is in the audit trail, by the person who made it; a second resume changes nothing.
  assert.deepEqual((await auditOf(w, CONTROL_AUDIT.agentPause)).map((row) => [row.actor_user_id, row.target]), [[w.anak.id, `agent:${agent.id}`]]);
  assert.deepEqual((await auditOf(w, CONTROL_AUDIT.agentResume)).map((row) => row.actor_user_id), [w.anak.id]);
  const again = await resume(w, w.anak, made.body.pause.id);
  assert.equal(again.status, 409);
  assert.equal((await auditOf(w, CONTROL_AUDIT.agentResume)).length, 1);
});

test("a pause on one project refuses the delegate agent there only; an action on no project goes through", async () => {
  const w = await world();
  const { agent, key } = await delegate(w);
  const { actions, store } = await actionsOf(w, { agent, key });
  const made = await pause(w, w.anak, { agentId: agent.id, project: PROJECT, reason: "This client asked for people only this week." });
  assert.equal(made.status, 200, JSON.stringify(made.body));
  assert.equal(made.body.pause.project, PROJECT);

  const me = await getAgentMe(store, agent);
  assert.equal(me.body.paused, false, "paused on one project, not everywhere");
  assert.deepEqual(me.body.pausedProjects, [PROJECT]);
  assert.deepEqual([me.body.cards, me.body.designRuns], [[], []]);
  for (const action of ["phase.approve", "run.check", "design.restart"]) {
    const answer = await actions[action]();
    assert.equal(answer.status, 423, action);
    assert.equal(answer.body.error.reason, AGENT_PAUSED);
    assert.match(answer.body.error.message, new RegExp(`is paused on ${PROJECT}`));
  }
  assert.equal((await actions["project.create"]()).status, 202, "finishing a setup is on no project, so a project pause does not reach it");
  await resume(w, w.anak, made.body.pause.id);
  assert.equal((await actions["run.check"]()).status, 200);
});

test("a pause of a creator reaches every delegate agent they created, and a pause of one delegate agent only that one", async () => {
  const w = await world();
  const first = await delegate(w, "First");
  const second = await delegate(w, "Second");
  const one = await actionsOf(w, first);
  const two = await actionsOf(w, second);

  const only = await pause(w, w.anak, { agentId: first.agent.id, reason: "Only the first." });
  assert.equal((await one.actions["run.check"]()).status, 423);
  assert.equal((await two.actions["run.check"]()).status, 200, "another delegate agent of the same person still acts");
  await resume(w, w.anak, only.body.pause.id);

  const all = await pause(w, w.anak, { mine: true, reason: "Pause all mine." });
  assert.equal(all.status, 200, JSON.stringify(all.body));
  assert.equal(all.body.pause.creator.id, w.anak.id);
  for (const { actions } of [one, two]) {
    const answer = await actions["run.check"]();
    assert.equal(answer.status, 423);
    assert.match(answer.body.error.message, /The delegate agents .* created are paused/);
  }
  // The same scope again is the same pause.
  const twice = await pause(w, w.anak, { creatorUserId: w.anak.id, reason: "Again." });
  assert.deepEqual([twice.body.created, twice.body.pause.id], [false, all.body.pause.id]);
  assert.equal((await auditOf(w, CONTROL_AUDIT.agentPause)).length, 2);

  // The Delegate agents page lists each delegate agent's active pauses.
  const listed = (await listAgents(w.store, person(w.anak), { orgId: w.client.id })).body.agents;
  for (const entry of listed.filter((agent) => [first.agent.id, second.agent.id].includes(agent.id))) assert.deepEqual(entry.pauses.map((row) => row.id), [all.body.pause.id]);

  await resume(w, w.anak, all.body.pause.id);
  assert.equal((await one.actions["run.check"]()).status, 200);
  assert.equal((await two.actions["run.check"]()).status, 200);
});

test("an admin pauses every delegate agent on a project; a member may not", async () => {
  const w = await world();
  const { agent, key } = await delegate(w);
  const { actions } = await actionsOf(w, { agent, key });
  const byMember = await pause(w, w.member, { project: PROJECT, reason: "Not mine to pause." });
  assert.equal(byMember.status, 403, JSON.stringify(byMember.body));
  const made = await pause(w, w.anak, { project: PROJECT, reason: "Client review in progress." });
  assert.equal(made.status, 200, JSON.stringify(made.body));
  assert.deepEqual([made.body.pause.agent, made.body.pause.creator, made.body.pause.project], [null, null, PROJECT]);
  const answer = await actions["run.answer"]();
  assert.equal(answer.status, 423);
  assert.match(answer.body.error.message, new RegExp(`Delegate agents are paused on ${PROJECT}`));
  assert.equal((await actions["project.create"]()).status, 202);
  assert.deepEqual((await auditOf(w, CONTROL_AUDIT.agentPause)).map((row) => row.target), [`project:${PROJECT}`]);
});

test("a member pauses and resumes only their own delegate agents, and cannot lift an admin's pause", async () => {
  const w = await world();
  const { agent: adminAgent } = await delegate(w);
  const own = await createAgent(w.store, { orgId: w.client.id, identity: human(w.member), name: "Member's bot" });
  assert.equal(own.ok, true, own.reason);

  // Their own delegate agent, everywhere or on a project, or all of theirs: allowed.
  const mineOne = await pause(w, w.member, { agentId: own.agent.id, reason: "Mine." });
  assert.equal(mineOne.status, 200, JSON.stringify(mineOne.body));
  assert.equal((await pause(w, w.member, { agentId: own.agent.id, project: PROJECT, reason: "Mine there." })).status, 200);
  const mineAll = await pause(w, w.member, { mine: true, reason: "All mine." });
  assert.equal(mineAll.status, 200);
  // Someone else's: refused, and nothing is written.
  assert.equal((await pause(w, w.member, { agentId: adminAgent.id, reason: "Not mine." })).status, 404);
  assert.equal((await pause(w, w.member, { creatorUserId: w.anak.id, reason: "Not mine." })).status, 403);
  assert.equal((await pause(w, w.member, { creatorUserId: w.anak.id, agentId: own.agent.id, reason: "Mixed." })).status, 400);
  // A reason is required, and a scope.
  assert.equal((await pause(w, w.member, { agentId: own.agent.id })).status, 400);
  assert.equal((await pause(w, w.member, { agentId: own.agent.id, reason: "  " })).status, 400);
  assert.equal((await pause(w, w.member, { reason: "Nothing named." })).status, 400);
  // Nobody known, or someone outside the organisation: refused.
  const outsider = await w.store.createUser({ displayName: "Outsider" });
  assert.equal((await pause(w, outsider, { mine: true, reason: "x" })).status, 403);
  assert.equal((await postAgentPause(w.store, {}, { orgId: w.client.id, body: { mine: true, reason: "x" } })).status, 403);

  // The member resumes their own pause.
  assert.equal((await resume(w, w.member, mineOne.body.pause.id)).status, 200);

  // An admin's pause of the member's delegate agent: the member sees it, but cannot resume it.
  const byAdmin = await pause(w, w.anak, { agentId: own.agent.id, reason: "Admin review." });
  const adminOwn = await pause(w, w.anak, { agentId: adminAgent.id, reason: "Admin's own." });
  const seen = await listAgentPauses(w.store, person(w.member), { orgId: w.client.id });
  assert.equal(seen.status, 200);
  assert.equal(seen.body.mayPauseAny, false);
  const ids = seen.body.pauses.map((row) => row.id);
  assert.ok(ids.includes(byAdmin.body.pause.id));
  assert.equal(ids.includes(adminOwn.body.pause.id), false, "a pause that reaches only someone else's delegate agents is not shown");
  assert.equal(seen.body.pauses.find((row) => row.id === byAdmin.body.pause.id).mayResume, false);
  assert.equal(byAdmin.body.created, true);
  assert.equal(seen.body.pauses.find((row) => row.id === mineAll.body.pause.id).mayResume, true);
  assert.equal(seen.body.pauses.find((row) => row.id === mineOne.body.pause.id).mayResume, false, "already resumed");
  assert.equal((await resume(w, w.member, byAdmin.body.pause.id)).status, 403);
  assert.equal((await resume(w, w.member, adminOwn.body.pause.id)).status, 404);
  assert.equal((await resume(w, w.member, "not-a-pause")).status, 404);
  assert.equal((await resume(w, w.member, mineOne.body.pause.id)).status, 409);
  // The admin sees and may resume every pause, the member's included.
  const all = await listAgentPauses(w.store, person(w.anak), { orgId: w.client.id, activeOnly: true });
  assert.equal(all.body.mayPauseAny, true);
  assert.equal(all.body.pauses.length, 4);
  assert.ok(all.body.pauses.every((row) => row.mayResume));
  assert.equal((await resume(w, w.anak, mineAll.body.pause.id)).status, 200);
});

test("a pause made while a delegate agent's decision is on its way stops it before it is written or merged", async () => {
  const w = await world();
  const { agent, key } = await delegate(w);
  const { cards, gh } = await gate(w);
  const decide = async (input) => {
    await pause(w, w.anak, { agentId: agent.id, reason: "Stop now." });
    const result = await handleWebDecision({ ...input, client: gh.client, env: { SLACK_SIGNING_SECRET: SECRET }, now: Date.parse("2026-12-19T12:00:00Z"), ciWait: { timeoutMs: 0 } });
    return { result, follow: Promise.resolve() };
  };
  const { answer } = await postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: cards.tor.id, body: { action: "approve", reason: REASON, idempotencyKey: "agent-pause-flight" }, key, decide });
  assert.equal(answer.status, 409, JSON.stringify(answer.body));
  assert.equal(gh.state.merges.length, 0);
  assert.equal((gh.state.comments[12] ?? []).length, 0, "nothing recorded");
});

test("pauses and resumes are only ever added: the database refuses UPDATE, DELETE and TRUNCATE", async () => {
  const w = await world();
  const { agent } = await delegate(w);
  const made = await pause(w, w.anak, { agentId: agent.id, reason: "Append-only." });
  await resume(w, w.anak, made.body.pause.id);
  for (const table of ["delegation_pauses", "delegation_pause_resumes"]) {
    await assert.rejects(w.db.query(`update ${table} set org_id = org_id`), new RegExp(`${table} is append-only: UPDATE`));
    await assert.rejects(w.db.query(`delete from ${table}`), new RegExp(`${table} is append-only: DELETE`));
    await assert.rejects(w.db.query(`truncate ${table} cascade`), /append-only: TRUNCATE/);
  }
  // A pause names something and says why; a pause is resumed once.
  await assert.rejects(w.db.query("insert into delegation_pauses (org_id, reason, paused_by) values ($1, 'x', $2)", [w.client.id, w.anak.id]));
  await assert.rejects(w.db.query("insert into delegation_pauses (org_id, agent_id, reason, paused_by) values ($1, $2, ' ', $3)", [w.client.id, agent.id, w.anak.id]));
  await assert.rejects(w.db.query("insert into delegation_pause_resumes (pause_id, org_id, resumed_by) values ($1, $2, $3)", [made.body.pause.id, w.client.id, w.anak.id]));
  // A pause of another organisation's delegate agent is refused by the database.
  await assert.rejects(w.db.query("insert into delegation_pauses (org_id, agent_id, reason, paused_by) values ($1, $2, 'x', $3)", [w.internal.id, agent.id, w.anak.id]));
});
