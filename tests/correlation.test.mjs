// W3-3: one correlation id follows a piece of work from what started it (a
// Slack message or press, a web request, a delegate agent's API call),
// through its runs, to each decision about it and each effect, and one call
// (lib/correlation.mjs correlationChain) returns the whole chain for any
// decision. Records written before migration 046 have no id and still read.
import assert from "node:assert/strict";
import test from "node:test";
import { actedForView, recordActedFor } from "../lib/acted-for.mjs";
import { postAgentDecision } from "../lib/agent-api.mjs";
import { chainEntries, correlationChain, decisionCorrelation, renderChain, requestCorrelation, slackCorrelation, startedBy, startedByDecision } from "../lib/correlation.mjs";
import { recordGateEvent } from "../lib/gate-decision-audit.mjs";
import { ensureSchema, MIGRATIONS } from "../lib/platform-schema.mjs";
import { renderStory, storyOf } from "../lib/run-story.mjs";
import { platformStore } from "../lib/platform-store.mjs";
import { startNextStepRun, startStepRun } from "../lib/step-runs.mjs";
import { postDecision } from "../lib/web-api.mjs";
import { PROJECT, REASON, delegate, person, withCard, world } from "./acted-for-harness.mjs";
import { emptyDatabase } from "./platform-harness.mjs";

const quiet = () => undefined;
const settings = { task: "trig_0step", token: "start-key", base: "https://karant.example" };
const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({ claude_code_session_url: "https://claude.ai/code/session_1" }) });
const startRun = (input) => startStepRun({ ...input, fetchImpl, random: (size) => Buffer.alloc(size, 7) });

// --- the id --------------------------------------------------------------------

test("the id is made where the work enters, and read back for what started it", () => {
  assert.equal(slackCorrelation({ teamId: "T1", channelId: "C1", ts: "1797.0001" }), "slack:T1:C1:1797.0001");
  assert.equal(slackCorrelation({ teamId: "T1", channelId: "", ts: "1.0" }), null, "an unknown place makes no id");
  assert.match(requestCorrelation("web"), /^web:[0-9a-f-]{36}$/);
  assert.equal(requestCorrelation("agent-api", "iad1::abc"), "agent-api:iad1-abc");
  assert.throws(() => requestCorrelation("email"), /no request channel/);
  assert.deepEqual(startedBy("slack:T1:C1:1.0"), { kind: "slack", teamId: "T1", channelId: "C1", ts: "1.0" });
  assert.deepEqual(startedBy("web:req-1"), { kind: "web", request: "req-1" });
  assert.deepEqual(startedBy("4f1c2a9e-0000-4000-8000-000000000001"), { kind: "decision", actedFor: "4f1c2a9e-0000-4000-8000-000000000001" });
  assert.deepEqual(startedBy("something-else"), { kind: "unknown" }, "an id nobody made this way is unknown");
  assert.deepEqual(startedBy(null), { kind: "unknown" });
  // A decision joins the work its card shows; else what started it.
  assert.equal(decisionCorrelation({ card: { correlation_id: "slack:T1:C1:1.0" }, started: "web:r" }), "slack:T1:C1:1.0");
  assert.equal(decisionCorrelation({ card: { correlation_id: null }, started: "web:r" }), "web:r");
  assert.equal(decisionCorrelation({}), null);
  // A revision stays in the decision's work; an approval's next step is new work it started.
  assert.equal(startedByDecision({ id: "d1", correlationId: "slack:T1:C1:1.0" }, { revision: true }), "slack:T1:C1:1.0");
  assert.equal(startedByDecision({ id: "d1", correlationId: "slack:T1:C1:1.0" }), "d1");
  assert.equal(startedByDecision(null), null);
});

// --- the chain -------------------------------------------------------------------

test("a Slack message's id follows its run, the card, the approval, its effects and the step it starts, and one call returns it all", async () => {
  const w = await world();
  // The trigger: a Slack message that starts the TOR step (agents/specification/agent/channels/slack.ts startStepRunner).
  const trigger = slackCorrelation({ teamId: "T0CFZ4ZT20Z", channelId: "C1", ts: "1797000000.000100" });
  const run = await startRun({ store: w.store, settings, projectKey: PROJECT, stage: "tor", threadTs: "1.0", channelId: "C1", workspaceId: "T0CFZ4ZT20Z", correlationId: trigger });
  await w.store.recordRunEvent({ name: "step.reported", outcome: "reported", runId: run.id, projectKey: PROJECT, stage: "tor" });
  await w.store.recordModelCall({ agent: "tor", costUsd: 0.25, runId: run.id, at: new Date().toISOString() });
  // The run's work reaches the gate: the card carries the run and its id.
  const { card, decide } = await withCard(w, { stage: "tor", pr: 41 });
  assert.equal(card.run_id, run.id);
  assert.equal(card.correlation_id, trigger);

  // The decision: an approval on the web, a request with its own id.
  const results = [];
  const { answer } = await postDecision(w.store, person(w.anak), {
    orgId: w.client.id, projectKey: PROJECT, cardId: card.id, correlationId: "web:req-approve",
    body: { action: "approve", idempotencyKey: "w33-approve-1" },
    decide: async (input) => {
      const out = await decide(input);
      results.push(out.result);
      return out;
    },
  });
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  const approved = results[0];
  assert.equal(approved.status, "approved");
  assert.equal(approved.actedFor.correlationId, trigger, "the decision joins the work its card shows, not the request's id");
  // The Slack card's update, as lib/slack-gate.ts records it after closing the card.
  await recordGateEvent(approved.actedFor, { name: "gate.card.updated", outcome: "confirmed", what: "Slack card closed as approved" }, { store: w.store, log: quiet });
  // The approval starts the next step: new work, started by the approval.
  const next = await startNextStepRun({ store: w.store, settings, projectKey: PROJECT, stage: "srs", post: async () => ({ ts: "2.0" }), startRun, correlationId: startedByDecision(approved.actedFor) });
  assert.equal(next.status, "started");

  // One call, from the decision.
  const chain = await correlationChain(w.store, { decision: approved.actedFor.id });
  assert.equal(chain.correlationId, trigger);
  assert.deepEqual(chain.startedBy, { kind: "slack", teamId: "T0CFZ4ZT20Z", channelId: "C1", ts: "1797000000.000100" });
  assert.deepEqual(chain.runs.map((row) => [row.id, row.stage, row.correlation_id]), [[run.id, "tor", trigger]]);
  assert.deepEqual(chain.gateCards.map((row) => row.id), [card.id]);
  assert.deepEqual(chain.decisions.map((row) => [row.id, row.action, row.outcome, row.produced_run]), [[approved.actedFor.id, "phase.approve", "allowed", run.id]]);
  assert.deepEqual(chain.effects.map((row) => [row.follows, row.effect_state, row.correlation_id]), [[approved.actedFor.id, "confirmed", trigger]], "the merge");
  const effectEvents = chain.events.filter((row) => row.kind === "effect").map((row) => [row.name, row.outcome]);
  assert.deepEqual(effectEvents, [["gate.decision.commented", "confirmed"], ["gate.card.updated", "confirmed"]], "the GitHub comment and the Slack card update");
  assert.ok(chain.events.some((row) => row.name === "step.reported" && row.run_id === run.id), "the run's own events");
  assert.deepEqual(chain.modelCalls.map((row) => Number(row.cost_usd)), [0.25]);
  assert.deepEqual(chain.obligations.map((row) => [row.kind, row.state]), [["confirmation", "discharged"]], "the merge's confirmation, discharged by the effect");
  assert.deepEqual(chain.startedNext.map((row) => [row.id, row.stage, row.correlation_id]), [[next.run.id, "srs", approved.actedFor.id]]);
  // The same chain from the id itself.
  const byId = await correlationChain(w.store, { correlationId: trigger });
  assert.deepEqual(byId.decisions.map((row) => row.id), chain.decisions.map((row) => row.id));
  assert.deepEqual(byId.effects.map((row) => row.id), chain.effects.map((row) => row.id));
  // And the next step's chain names the approval that started it.
  const after = await correlationChain(w.store, { correlationId: approved.actedFor.id });
  assert.deepEqual(after.startedBy, { kind: "decision", actedFor: approved.actedFor.id });
  assert.equal(after.startedByDecision.id, approved.actedFor.id);
  assert.deepEqual(after.runs.map((row) => row.id), [next.run.id]);

  // As the run story shows it, oldest first.
  const sources = chainEntries(chain).map((entry) => entry.source);
  assert.equal(sources[0], "start");
  for (const source of ["run", "gate", "decision", "effect", "obligation", "next"]) assert.ok(sources.includes(source), source);
  const text = renderChain(chain);
  assert.match(text, /started by a Slack message or press in C1 at 1797000000\.000100/);
  assert.match(text, /\[decision\] phase\.approve allowed/);
  assert.match(text, /\[effect\] merged pull request #41 confirmed/);
  assert.match(text, /\[effect\] gate\.card\.updated confirmed/);
  // The project's run story shows the decision and its effect with the id, to start from.
  const story = renderStory({ project: PROJECT, entries: storyOf(await w.store.runStoryRows({ projectKey: PROJECT })), findings: [] });
  assert.match(story, new RegExp(`\\[decision/tor\\] phase\\.approve allowed — acted-for=${approved.actedFor.id} correlation=${trigger}`));
  assert.match(story, /\[effect\/tor\] merged pull request #41 confirmed/);
});

test("a revision stays in the work's chain; a card with no work behind it takes the id of the request that decided it", async () => {
  const w = await world();
  const trigger = slackCorrelation({ teamId: "T0CFZ4ZT20Z", channelId: "C1", ts: "1797000000.000200" });
  await startRun({ store: w.store, settings, projectKey: PROJECT, stage: "tor", threadTs: "1.0", channelId: "C1", correlationId: trigger });
  const { card, decide } = await withCard(w, { stage: "tor", pr: 42 });
  const results = [];
  const capture = async (input) => {
    const out = await decide(input);
    results.push(out.result);
    return out;
  };
  await postDecision(w.store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, cardId: card.id, body: { action: "revise", idempotencyKey: "w33-revise-1", reason: "Shorter, please: the scope is half a page." }, decide: capture });
  assert.equal(results[0].status, "revise");
  assert.equal(results[0].correlationId, trigger, "the revised run is handed the work's id (lib/revision-delivery.mjs)");

  // A delegate agent's API call on a card whose work is not known (no run of the step).
  const d = await delegate(w);
  const other = await withCard(w, { stage: "architecture", pr: 43 });
  assert.equal(other.card.correlation_id, null);
  const agentResults = [];
  const out = await postAgentDecision(w.store, d.agent, {
    projectKey: PROJECT, cardId: other.card.id, key: d.key, correlationId: "agent-api:call-7",
    body: { action: "revise", idempotencyKey: "w33-agent-revise", reason: REASON },
    decide: async (input) => {
      const result = await other.decide(input);
      agentResults.push(result.result);
      return result;
    },
  });
  assert.equal(out.answer.status, 200, JSON.stringify(out.answer.body));
  assert.equal(agentResults[0].actedFor.correlationId, "agent-api:call-7");
  const chain = await correlationChain(w.store, { decision: agentResults[0].actedFor.id });
  assert.deepEqual(chain.startedBy, { kind: "agent-api", request: "call-7" });
  assert.equal(chain.decisions.length, 1);
  assert.equal(chain.decisions[0].agent_id, d.agent.id);
});

test("a record with nothing before it carries its own id, and an effect its decision's", async () => {
  const w = await world();
  const row = await recordActedFor(w.store, {
    action: "run.check", orgId: w.client.id, projectId: w.project.id, projectKey: PROJECT, subject: { project: PROJECT, step: "architecture" },
    actor: { kind: "person", userId: w.anak.id }, channel: "web", forWhom: w.anak.id, authority: { kind: "own_right" }, execution: { by: "karant.ai", effect: "checked" }, outcome: "allowed",
  });
  assert.equal(row.correlation_id, row.id);
  // Postgres holds every new row to it, whoever writes.
  await assert.rejects(w.db.query(
    `insert into acted_for_records (kind, action, org_id, actor_kind, actor_user_id, channel, for_user_id, authority, outcome)
     values ('decision', 'run.check', $1, 'person', $2, 'web', $2, 'own_right', 'allowed')`,
    [w.client.id, w.anak.id],
  ), /acted_for_records_correlated/);
});

// --- history -------------------------------------------------------------------

test("records written before migration 046 have no id, stay valid and append-only, and their chain still reads", async () => {
  const db = await emptyDatabase();
  await db.query("create table if not exists schema_migrations (id text primary key, applied_at timestamptz not null default now())", []);
  const at = MIGRATIONS.findIndex((entry) => entry.id === "046-correlation-ids");
  assert.ok(at > 0);
  for (const migration of MIGRATIONS.slice(0, at)) {
    for (const statement of migration.statements) await db.query(statement, []);
    await db.query("insert into schema_migrations (id) values ($1)", [migration.id]);
  }
  const store = platformStore(db);
  const org = await store.createOrganization({ key: "acme", name: "Acme", type: "client" });
  const project = await store.createProject({ orgId: org.id, key: "shop", workflowDefinition: "prototype", repository: "a/shop" });
  const user = await store.createUser({ displayName: "Approver" });
  const insert = async (values) => (await db.query(
    `insert into acted_for_records (kind, follows, action, org_id, project_id, project_key, subject, actor_kind, actor_user_id, channel, for_user_id, authority, execution, outcome, effect_state)
     values ($1, $2, 'phase.request_revision', $3, $4, 'shop', '{"step":"srs"}'::jsonb, 'person', $5, 'slack', $5, 'own_right', $6::jsonb, 'allowed', $7) returning id`,
    [values.kind, values.follows ?? null, org.id, project.id, user.id, JSON.stringify(values.execution ?? {}), values.effectState ?? null],
  )).rows[0].id;
  const decision = await insert({ kind: "decision", execution: { effect: "revise" } });
  const effect = await insert({ kind: "effect", follows: decision, execution: { effect: "decision written" }, effectState: "confirmed" });
  // W1-5 gave the revision's run the decision's record id.
  const revised = await store.createStepRun({ projectKey: "shop", stage: "srs", agent: "specification", kind: "revision", keyHash: "k", correlationId: decision });
  await db.query("insert into gate_cards (project_key, stage, pr, head_sha, channel_id, thread_ts, message_ts) values ('shop', 'srs', 9, 'abc', 'C1', '1.0', '9.0')", []);

  assert.deepEqual(await ensureSchema(db), MIGRATIONS.slice(at).map((entry) => entry.id));
  const rows = (await db.query("select id, correlation_id from acted_for_records order by seq", [])).rows;
  assert.deepEqual(rows.map((row) => row.correlation_id), [null, null], "history keeps a null id");
  assert.equal((await db.query("select correlation_id, run_id from gate_cards", [])).rows[0].correlation_id, null);
  // Still append-only.
  await assert.rejects(db.query("update acted_for_records set correlation_id = 'x' where id = $1", [decision]), /append-only: UPDATE/);
  // Read as they are.
  const view = actedForView((await db.query("select * from acted_for_records where id = $1", [decision])).rows[0]);
  assert.equal(view.correlationId, null);
  const chain = await correlationChain(store, { decision });
  assert.equal(chain.correlationId, null);
  assert.deepEqual(chain.decisions.map((row) => row.id), [decision]);
  assert.deepEqual(chain.effects.map((row) => row.id), [effect]);
  assert.deepEqual(chain.runs.map((row) => row.id), [revised.id], "the run the decision started, by its record id");
  assert.match(renderChain(chain), /no correlation id \(written before W3-3\)/);
  // A new effect that follows a history decision gets that decision's id: none, so its own.
  const later = await store.addActedFor({ kind: "effect", follows: decision, action: "phase.request_revision", orgId: org.id, subject: {}, actorKind: "person", actorUserId: user.id, channel: "slack", forUserId: user.id, authority: "own_right", execution: {}, outcome: "allowed", effectState: "confirmed" });
  assert.equal(later.correlation_id, later.id);
  // Running the migration again changes nothing.
  for (const statement of MIGRATIONS[at].statements) await db.query(statement, []);
  assert.deepEqual(await ensureSchema(db), []);
});
