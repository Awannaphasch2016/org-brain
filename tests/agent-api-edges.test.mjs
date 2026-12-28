// The delegate agent API's edges (lib/agent-api.mjs): a malformed request, a
// run's scope, a key that stops working while a request is on its way, and
// presses that fail. Each checks that nothing was pressed when it should not be.
import assert from "node:assert/strict";
import test from "node:test";
import { DECISION_REASON_LIMIT, TYPED_ANSWER_LIMIT, agentOf, getAgentMe, outOfScope, postAgent, postAgentDecision, postAgentGrant, postAgentRestart, postAgentRunAction, postAgentSetup, runScopeOf, setupThreadOf } from "../lib/agent-api.mjs";
import { HEAD, PROJECT, REASON, SETUP_LINK, delegate, doubles, person, records, withCard, world } from "./acted-for-harness.mjs";

const scoped = (value, extra = {}) => ({ headers: new Headers({ ...extra, "x-agent-scope": value }) });
const nothing = () => assert.fail("nothing may be pressed");
// One platform database for the whole file: starting one is slow and takes much
// memory. Each test registers its own delegate agent and reads only its rows.
let shared = null;
const theWorld = () => (shared ??= world());
const audited = async (w, agent, action) => (await w.store.auditTrail(w.client.id)).filter((row) => row.action === action && row.target === `agent:${agent.id}`).map((row) => JSON.parse(row.detail));

test("a scope header that is not an object is refused, never read as no scope", async () => {
  for (const value of ['["acme"]', '"acme"', "7", "true"]) assert.match(runScopeOf(scoped(value))?.invalid ?? "", /must be JSON/, value);
  for (const value of ['{"projects":"acme"}', '{"actions":["", " "]}']) assert.match(runScopeOf(scoped(value))?.invalid ?? "", /must be a list of names/, value);
  assert.deepEqual(runScopeOf(scoped('{"projects":[" acme ",""],"phases":null}')), { projects: ["acme"] });

  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const bad = await agentOf(scoped('["acme"]', { "x-agent-key": key }), w.store);
  assert.equal(bad.failure.status, 400);
  assert.equal(bad.agent, undefined);
  const good = await agentOf(scoped('{"projects":["acme"]}', { "x-agent-key": key }), w.store);
  assert.equal(good.agent.id, agent.id);
  assert.deepEqual(good.agent.run_scope, { projects: ["acme"] });
});

test("every list of a run's scope must hold, not just one", () => {
  const agent = { run_scope: { projects: ["acme"], phases: ["srs"], actions: ["phase.approve"] } };
  const at = { project: "acme", phase: "srs", action: "phase.approve" };
  assert.equal(outOfScope(agent, at), null);
  assert.equal(outOfScope(agent, { ...at, project: "other" }), "this run is limited to acme");
  assert.equal(outOfScope(agent, { ...at, phase: "tor" }), "this run is limited to the steps srs");
  assert.equal(outOfScope(agent, { ...at, action: "phase.reject" }), "this run is limited to phase.approve");
});

test("a setup thread is read only from a whole Slack link or channel/ts", () => {
  const at = { channelId: "C0CG6SG8PNW", threadTs: "1797292236.790249" };
  for (const text of [`${SETUP_LINK}?thread_ts=1`, `${SETUP_LINK}#x`, `  ${SETUP_LINK}  `]) assert.deepEqual(setupThreadOf(text), at, text);
  for (const text of [`${SETUP_LINK}9`, SETUP_LINK.slice(0, -1), "c0cg/1797292236.790249", "C0CG/1797292236.79", "", null]) assert.equal(setupThreadOf(text), null, String(text));
});

test("a malformed decision is refused with 400 before the gate sees it", async () => {
  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const { card } = await withCard(w, { pr: 21 });
  const good = { action: "approve", reason: REASON, idempotencyKey: "edge-key-0001" };
  const bodies = [null, { ...good, action: "merge" }, { ...good, reason: "   " }, { ...good, idempotencyKey: "short12" }, { ...good, idempotencyKey: "has space 1" }, { ...good, idempotencyKey: "k".repeat(101) }, { ...good, expect: { headSha: HEAD.slice(1) } }];
  for (const body of bodies) {
    const { answer } = await postAgentDecision(w.store, agent, { projectKey: PROJECT, cardId: card.id, body, key, decide: nothing });
    assert.equal(answer.status, 400, JSON.stringify(body));
    assert.equal(answer.body.error.code, "validation");
  }
});

test("a decision outside the run's scope is refused although the grant gives it, and its card is not offered", async () => {
  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const { card } = await withCard(w, { pr: 22 });
  const narrow = { ...agent, run_scope: { actions: ["phase.reject"] } };
  const { answer } = await postAgentDecision(w.store, narrow, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: REASON, idempotencyKey: "edge-key-0002" }, key, decide: nothing });
  assert.equal(answer.status, 403);
  assert.equal(answer.body.error.message, "Outside this run's scope: this run is limited to phase.reject.");
  const offered = async (who) => (await getAgentMe(w.store, who)).body.cards.filter((entry) => entry.id === card.id).map((entry) => entry.actions);
  assert.deepEqual(await offered(agent), [["approve", "reject", "revise"]]);
  assert.deepEqual(await offered(narrow), [["reject"]]);
  assert.deepEqual(await offered({ ...agent, run_scope: { phases: ["srs"] } }), []);
});

test("the recheck before the merge refuses a key revoked since the decision was taken", async () => {
  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const { card, decide } = await withCard(w, { pr: 23 });
  let before;
  let after;
  await postAgentDecision(w.store, agent, {
    projectKey: PROJECT,
    cardId: card.id,
    body: { action: "reject", reason: "r".repeat(DECISION_REASON_LIMIT + 50), idempotencyKey: "edge-key-0003" },
    key,
    decide: async (input) => {
      before = await input.reauthorize();
      await w.db.query("update agent_keys set revoked_at = now() where agent_id = $1", [agent.id]);
      after = await input.reauthorize();
      return decide(input);
    },
  });
  assert.equal(before.allowed, true);
  assert.deepEqual(after, { allowed: false, reason: "the agent's key is no longer accepted" });
  const [row] = await audited(w, agent, "agent.decision");
  assert.equal(row.reason, "r".repeat(DECISION_REASON_LIMIT), "the audit row keeps the first part of a long reason");
});

test("a run action with bad input is refused and presses nothing", async () => {
  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const { store } = doubles(w);
  const press = async (kind, body) => (await postAgentRunAction(store, agent, { projectKey: PROJECT, kind, body, act: nothing, key, currentStep: async () => "architecture" })).answer.status;
  assert.equal(await press("merge", { phase: "architecture" }), 404);
  assert.equal(await press("check", { phase: "Not A Step" }), 400);
  assert.equal(await press("answer", { choice: "Yes" }), 400, "an answer names its step");
  assert.equal(await press("answer", { phase: "architecture" }), 400, "neither a choice nor a typed answer");
  assert.equal(await press("answer", { phase: "architecture", choice: "c".repeat(201) }), 400);
  assert.equal(await press("answer", { phase: "architecture", typed: "t".repeat(TYPED_ANSWER_LIMIT + 1) }), 400);
});

test("a key that is no longer accepted stops every press, whatever the grant says", async () => {
  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const { store } = doubles(w);
  const run = await w.store.createDesignRun({ projectKey: PROJECT, threadTs: "1.0", channelId: "C1", workspaceId: "T1", kind: "first", keyHash: "edge" });
  await w.db.query("update agent_keys set revoked_at = now() where agent_id = $1", [agent.id]);
  assert.equal((await postAgentRunAction(store, agent, { projectKey: PROJECT, kind: "check", act: nothing, key, currentStep: async () => "architecture" })).answer.status, 401);
  assert.equal((await postAgentRestart(store, agent, { projectKey: PROJECT, runId: run.id, restart: nothing, key })).status, 401);
  assert.equal((await postAgentSetup(store, agent, { body: { thread: SETUP_LINK, workflow: "uiux" }, complete: nothing, key })).answer.status, 401);
  assert.deepEqual((await records(w)).filter((row) => row.agent_id === agent.id), [], "no record says something was done");
});

test("a run action says what stopped it: no thread, a waiting card, or nothing started", async () => {
  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const { store } = doubles(w);
  const press = (act, from = store) => postAgentRunAction(from, agent, { projectKey: PROJECT, kind: "retry", act, key, currentStep: async () => "architecture" });
  const none = await press(nothing, Object.assign(Object.create(store), { projectThread: async () => null }));
  assert.deepEqual([none.answer.status, none.answer.body.error.reason], [409, "no_thread"]);
  const waiting = await press(async () => ({ cardWaiting: { stage: "srs", pr: 7 }, started: true, work: Promise.resolve() }));
  assert.deepEqual([waiting.answer.status, waiting.answer.body.error.reason, waiting.answer.body.error.stage, waiting.answer.body.error.pullRequest], [409, "card_waiting", "srs", 7]);
  assert.equal(waiting.follow, null);
  const idle = await press(async () => ({ said: ["Still", "working."] }));
  assert.deepEqual([idle.answer.status, idle.answer.body.error.reason, idle.answer.body.error.message], [409, "not_started", "Still working."]);
  assert.deepEqual((await audited(w, agent, "agent.decision")).map((row) => row.outcome).sort(), ["card_waiting", "not_started"]);
});

test("a run on a web thread is pressed as the web person, never as their Slack user", async () => {
  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const { store, act, pressed } = doubles(w);
  const press = (from) => postAgentRunAction(from, agent, { projectKey: PROJECT, kind: "check", act, key, currentStep: async () => "architecture" });
  await press(store);
  await press(Object.assign(Object.create(store), { projectThread: async () => ({ workspace_id: null, channel_id: "web:1", thread_ts: "1.0" }) }));
  assert.deepEqual(pressed.map(({ at }) => [at.teamId, at.slackUserId]), [["T1", "U_ANAK"], ["T1", `web:${w.client.id}:${w.anak.id}`]]);
});

test("a setup that throws or is not known is answered as failed, and audited", async () => {
  const w = await theWorld();
  const { agent, key } = await delegate(w);
  const { store } = doubles(w);
  const finish = async (complete) => (await postAgentSetup(store, agent, { body: { thread: SETUP_LINK, workflow: "uiux" }, complete, key })).answer;
  const thrown = await finish(async () => { throw new Error("Slack did not answer"); });
  assert.deepEqual(thrown, { status: 409, body: { error: { code: "conflict", reason: "failed", message: "Slack did not answer", steps: [] } } });
  const unknown = await finish(async () => ({ status: "unknown", steps: [], reason: "No setup there." }));
  assert.deepEqual([unknown.status, unknown.body.error.code], [404, "not_found"]);
  assert.equal((await finish(async () => ({ status: "created", steps: ["create"], project: "p" }))).status, 200);
  assert.deepEqual((await audited(w, agent, "agent.decision")).map((row) => row.outcome).sort(), ["created", "failed", "unknown"]);
});

test("a grant request that is not a list of actions gives nothing, and a stranger registers no delegate agent", async () => {
  const w = await theWorld();
  const { agent } = await delegate(w);
  const before = (await w.store.agentGrantsOf(agent.id)).length;
  for (const actions of ["approve", undefined, []]) {
    const answer = await postAgentGrant(w.store, person(w.anak), { orgId: w.client.id, agentId: agent.id, body: { project: PROJECT, phases: ["tor"], actions } });
    assert.equal(answer.status, 400, String(actions));
  }
  assert.equal((await w.store.agentGrantsOf(agent.id)).length, before);
  const outsider = await w.store.createUser({ displayName: "Outsider" });
  const refused = await postAgent(w.store, person(outsider), { orgId: w.client.id, body: { name: "Mine" } });
  assert.equal(refused.status, 403);
  assert.equal(refused.body.key, undefined);
});
