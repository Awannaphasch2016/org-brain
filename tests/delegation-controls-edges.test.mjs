// The edges of three access checks: the controls over delegate agents
// (lib/delegation-controls.mjs), a change of a step's approvers
// (lib/project-access.mjs) and the knowledge tool (lib/tools/knowledge.ts).
import assert from "node:assert/strict";
import test, { before } from "node:test";
import { createAgent } from "../lib/agent-delegation.mjs";
import { AGENT_PROVIDER } from "../lib/authorize.mjs";
import { agentAuthority, CONTROL_AUDIT, PAUSE_REASON_LIMIT, postAgentPause, postAgentPauseResume, putPersonOnlyStep } from "../lib/delegation-controls.mjs";
import { forgetPlatform, platform } from "../lib/platform-db.mjs";
import { checkStepChange, REASON_MAX, reasonOf, recordStepChange } from "../lib/project-access.mjs";
import knowledgeTool from "../lib/tools/knowledge.ts";
import { platformFixture } from "./platform-harness.mjs";

const PROJECT = "task-tracker-lite-1675";
const person = (user) => ({ identity: { provider: "orgbrain", tenant: "", externalId: user.id } });

// One prepared database for the whole file: each test works on its own
// delegate agent, so none depends on what another left behind.
let w;
before(async () => {
  w = await platformFixture();
});
const agentOf = async (orgId, user, name) => {
  const made = await createAgent(w.store, { orgId, identity: person(user).identity, name });
  assert.equal(made.ok, true, made.reason);
  return made.agent;
};
const audits = async (action, target) => (await w.store.auditTrail(w.client.id, { limit: 200 })).filter((row) => row.action === action && row.target === target);

// --- a delegate agent's authority ---------------------------------------------

const AT = "2026-12-19T12:00:00.000Z";
const AGENT = { id: "a1", org_id: "o1", created_by: "u1" };
const PAUSE_ROW = { id: "p1", agent_id: "a1", agent_name: "Bot", reason: "Review.", paused_by: "u1", paused_by_name: "Ann", paused_at: AT };
// A store with every control set against the delegate agent; `over` lifts or breaks one.
const controls = (over = {}) => ({
  delegationPause: async () => ({ paused: true, by: "u9", byName: "Admin", at: AT }),
  delegationPausesOf: async () => [PAUSE_ROW],
  projectByKey: async () => ({ id: "pr1", key: "demo" }),
  isPersonOnly: async () => true,
  ...over,
});
const approve = (store, over = {}) => agentAuthority(store, AGENT, { action: "phase.approve", projectKey: "demo", phase: "tor", identity: {}, ...over });

test("the stop switch answers before a pause, and a pause before a step only a person decides", async () => {
  const lifted = { delegationPause: async () => ({ paused: false }) };
  const answers = [await approve(controls()), await approve(controls(lifted)), await approve(controls({ ...lifted, delegationPausesOf: async () => [] }))];
  assert.deepEqual(answers.map((at) => [at.allowed, at.code, at.refusal.status, at.refusal.body.error.reason]), [
    [false, "delegation_paused", 423, "delegation_paused"],
    [false, "agent_paused", 423, "agent_paused"],
    [false, "person_only", 403, "person_only"],
  ]);
});

test("when a control cannot be read, the action is refused, not let through", async () => {
  const broken = async () => {
    throw new Error("the database is away");
  };
  const open = { delegationPause: async () => ({ paused: false }), delegationPausesOf: async () => [], isPersonOnly: async () => false };
  for (const control of Object.keys(open)) await assert.rejects(approve(controls({ ...open, [control]: broken })), /the database is away/, control);
});

// --- pausing and resuming ------------------------------------------------------

test("the same scope paused again answers with the first pause and records nothing new", async () => {
  const agent = await agentOf(w.client.id, w.anak, "Paused twice");
  const pause = (reason) => postAgentPause(w.store, person(w.anak), { orgId: w.client.id, body: { agentId: agent.id, reason } });
  const first = await pause("  First.  ");
  const second = await pause("Second.");
  assert.deepEqual([first.body.created, second.body.created], [true, false]);
  assert.deepEqual([second.body.pause.id, second.body.pause.reason], [first.body.pause.id, "First."]);
  assert.equal((await audits(CONTROL_AUDIT.agentPause, `agent:${agent.id}`)).length, 1);
});

test("a pause's reason may be as long as the limit and no longer", async () => {
  const agent = await agentOf(w.client.id, w.anak, "Long reason");
  const status = async (length) => (await postAgentPause(w.store, person(w.anak), { orgId: w.client.id, body: { agentId: agent.id, reason: "r".repeat(length) } })).status;
  assert.equal(await status(PAUSE_REASON_LIMIT + 1), 400);
  assert.equal(await status(PAUSE_REASON_LIMIT), 200);
});

test("a delegate agent cannot pause or resume anything, and an admin cannot pause another organisation's", async () => {
  const agent = await agentOf(w.client.id, w.anak, "Tries to pause");
  const asAgent = { identity: { provider: AGENT_PROVIDER, tenant: "", externalId: agent.id } };
  assert.equal((await postAgentPause(w.store, asAgent, { orgId: w.client.id, body: { agentId: agent.id, reason: "x" } })).status, 403);
  assert.equal((await postAgentPauseResume(w.store, asAgent, { orgId: w.client.id, pauseId: agent.id })).status, 403);

  const elsewhere = Object.assign(Object.create(w.store), { agentById: async () => ({ ...agent, org_id: w.internal.id }) });
  assert.equal((await postAgentPause(elsewhere, person(w.anak), { orgId: w.client.id, body: { agentId: agent.id, reason: "x" } })).status, 404);
  assert.deepEqual(await audits(CONTROL_AUDIT.agentPause, `agent:${agent.id}`), []);
});

test("two people resuming one pause at the same moment: the second is told, and one resume is recorded", async () => {
  const agent = await agentOf(w.client.id, w.anak, "Resumed twice");
  const { body } = await postAgentPause(w.store, person(w.anak), { orgId: w.client.id, body: { agentId: agent.id, reason: "x" } });
  // The other person's resume lands after this one read the pause as active.
  const raced = Object.assign(Object.create(w.store), {
    async resumeDelegationPause(input) {
      assert.equal((await postAgentPauseResume(w.store, person(w.anak), { orgId: w.client.id, pauseId: body.pause.id })).status, 200);
      return w.store.resumeDelegationPause(input);
    },
  });
  const late = await postAgentPauseResume(raced, person(w.anak), { orgId: w.client.id, pauseId: body.pause.id });
  assert.deepEqual([late.status, late.body.error.reason], [409, "already_resumed"]);
  assert.equal((await audits(CONTROL_AUDIT.agentResume, `agent:${agent.id}`)).length, 1);
});

test("marking a step that is already marked changes and records nothing", async () => {
  const mark = () => putPersonOnlyStep(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, step: " uat ", body: { personOnly: true } });
  const answers = [await mark(), await mark()];
  assert.deepEqual(answers.map((at) => at.body), Array(2).fill({ project: PROJECT, step: "uat", personOnly: true, steps: ["uat"] }));
  assert.equal((await audits(CONTROL_AUDIT.personOnly, `project:${PROJECT}`)).length, 1);
});

// --- changing who approves a step ----------------------------------------------

const change = { organization: { id: "o1" }, project: { id: "pr1", key: "demo" } };
function recorder(over = {}) {
  const kept = { audits: [], notices: [] };
  return { kept, audit: async (row) => kept.audits.push(row), addRunMessage: async (row) => kept.notices.push(row), ...over };
}

test("the reason for replacing approvers: trimmed, blank is none, and too long or not text is an error", () => {
  assert.deepEqual([undefined, null, "   ", "  on leave "].map(reasonOf), [{ reason: null }, { reason: null }, { reason: null }, { reason: "on leave" }]);
  assert.deepEqual(reasonOf(` ${"r".repeat(REASON_MAX)} `), { reason: "r".repeat(REASON_MAX) });
  assert.deepEqual(reasonOf("r".repeat(REASON_MAX + 1)), { error: "too_long" });
  assert.deepEqual(reasonOf(42), { error: "invalid" });
});

test("several steps change only when none of them has a waiting card, and only for a known person", async () => {
  const asked = [];
  const store = { openGateCardOfStep: async ({ stage }) => (asked.push(stage), stage === "srs" ? { id: "c1" } : null) };
  const stages = [{ stage: "tor" }, { stage: "srs", title: "Requirements" }, { stage: "uat" }];
  await assert.rejects(checkStepChange(store, { ...change, stages, actorUserId: null }), /nobody known is making this change/);
  assert.deepEqual(asked, [], "the person is checked first");
  await assert.rejects(checkStepChange(store, { ...change, stages, actorUserId: "u1" }), /^Error: Requirements of demo has a card waiting for a decision/);
  await checkStepChange(store, { ...change, stages: [stages[0], stages[2]], actorUserId: "u1" });
});

test("a notice that cannot be written does not undo the change, which stays in the audit trail", async (t) => {
  const logged = t.mock.method(console, "error", () => undefined);
  const store = recorder({
    addRunMessage: async () => {
      throw new Error("no thread");
    },
  });
  const done = await recordStepChange(store, { ...change, stage: "tor", before: ["U0B", "U0A", "U0B"], after: ["U0C"], actorUserId: "u1" });
  assert.deepEqual(done, { removed: ["U0B", "U0A"], added: ["U0C"] });
  assert.deepEqual(store.kept.audits, [{ orgId: "o1", actorUserId: "u1", action: "project.approvers", target: "demo", detail: "tor: was U0A, U0B; now U0C" }]);
  assert.equal(logged.mock.callCount(), 1);
});

test("an added approver is told only when a card already waits for them", async () => {
  const quiet = recorder();
  await recordStepChange(quiet, { ...change, stage: "tor", before: ["U0A"], after: ["U0A", "U0B"], actorUserId: "u1" });
  assert.deepEqual([quiet.kept.audits.length, quiet.kept.notices.length], [1, 0]);

  const waiting = recorder();
  await recordStepChange(waiting, { ...change, stage: "tor", before: ["U0A"], after: ["U0A", "web-1"], rule: "all", actorUserId: "u1", via: "web", names: { "web-1": "Ann" }, card: { id: "c1" }, reason: "on leave" });
  assert.equal(waiting.kept.audits[0].detail, 'tor: was U0A; now U0A, web-1 (all) (web); card waiting: c1; reason: "on leave"');
  const [notice] = waiting.kept.notices;
  assert.deepEqual(notice.structured, { type: "approvers_changed", phase: "tor", removed: [], added: ["web-1"], before: ["U0A"], after: ["U0A", "web-1"], cardId: "c1", reason: "on leave" });
  assert.match(notice.body, /now goes to <@U0A> and Ann: all of them must approve/);
});

// --- the knowledge tool ----------------------------------------------------------

test("the knowledge tool answers why it reaches nothing, and never fails the run", async (t) => {
  const kept = process.env.DATABASE_URL;
  t.after(() => {
    forgetPlatform();
    if (kept === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = kept;
  });
  const slack = (id) => ({ session: { id: "s1", auth: { current: { principalId: id } } } });
  const member = slack("slack:T0CFZ4ZT20Z:U0CFRUV378D");
  const run = (input, ctx) => knowledgeTool.execute({ projectId: PROJECT, action: "sources", ...input }, ctx);

  delete process.env.DATABASE_URL;
  assert.deepEqual(await run({}, member), { available: false, reason: "The platform has no organisation data connected, so no knowledge source is reachable." });

  // The tool's own store, over this file's database instead of a network one.
  process.env.DATABASE_URL = "postgres://unused.invalid/test";
  forgetPlatform();
  await platform({ connect: async () => w.db });
  for (const nobody of [{}, slack("U0CFRUV378D"), slack("slack:T0CFZ4ZT20Z:bot"), slack("service:slack:T0CFZ4ZT20Z:U0CFRUV378D")]) {
    assert.deepEqual(await run({}, nobody), { available: false, reason: "The person this agent works for could not be identified, so no knowledge source is reachable." });
  }
  const seen = await run({}, member);
  assert.deepEqual([seen.available, seen.sources.map((source) => source.access)], [true, ["read_only"]]);
  assert.deepEqual(await run({ action: "read" }, member), { available: true, read: false, reason: "read needs a documentId from search" });
  // Someone who is not a member of the project's organisation gets the refusal as an answer.
  const stranger = await run({}, slack("slack:T0CFZ4ZT20Z:U0STRANGER"));
  assert.equal(stranger.available, false);
  assert.match(stranger.reason, /member/);
});
