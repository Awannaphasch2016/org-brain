// W1-3 (owner, 19 Dec 2026): the acted-for record. Each time a controlled
// action is taken, karant.ai writes one record of who acted, for whom, on what
// authority, why, about what and what it did. Written once, never changed,
// and written before the effect: without it, the action is refused.
import assert from "node:assert/strict";
import test from "node:test";
import { ActedForNotWritten, actedForView, missingValues, recordActedFor, recordActedForEffect } from "../lib/acted-for.mjs";
import { postAgentDecision, postAgentRunAction } from "../lib/agent-api.mjs";
import { CONTROL_RECORDS, recordOf } from "../lib/control-records.mjs";
import { putDelegation } from "../lib/delegation-controls.mjs";
import { getActedForRecords, postRunAction } from "../lib/web-api.mjs";
import { HEAD, PROJECT, REASON, delegate, doubles, inputOfRow, person, records, take, withCard, world } from "./acted-for-harness.mjs";

const quiet = () => undefined;

// A complete allowed record by a person, for the append-only tests.
const personRow = (w) => ({
  action: "run.check",
  orgId: w.client.id,
  projectId: w.project.id,
  projectKey: PROJECT,
  subject: { project: PROJECT, step: "architecture" },
  actor: { kind: "person", userId: w.anak.id },
  channel: "web",
  forWhom: w.anak.id,
  authority: { kind: "own_right" },
  execution: { by: "karant.ai", effect: "checked" },
  outcome: "allowed",
});

test("append-only is enforced by the database: UPDATE, DELETE and TRUNCATE are refused", async () => {
  const w = await world();
  const row = await recordActedFor(w.store, personRow(w));
  await assert.rejects(w.db.query("update acted_for_records set reason = 'changed' where id = $1", [row.id]), /append-only: UPDATE/);
  await assert.rejects(w.db.query("delete from acted_for_records where id = $1", [row.id]), /append-only: DELETE/);
  await assert.rejects(w.db.query("truncate acted_for_records"), /append-only: TRUNCATE/);
  assert.equal((await records(w)).length, 1, "the row is still there, unchanged");
  assert.equal((await records(w))[0].reason, null);
});

test("a record missing a value its control record asks for is not written, and says which", async () => {
  const w = await world();
  const full = personRow(w);
  const cases = [
    [{ actor: { kind: "person" } }, /actor/],
    [{ forWhom: null }, /forWhom/],
    [{ orgId: null }, /org/],
    [{ channel: "email" }, /channel/],
    [{ authority: { kind: "grant" } }, /authority/],
    [{ subject: { step: "architecture" } }, /subject \(project\)/],
    [{ outcome: "refused" }, /outcome/],
    [{ action: "run.merge" }, /a control record/],
    [{ actor: { kind: "delegate_agent", agentId: "00000000-0000-4000-8000-000000000001" } }, /actor/],
  ];
  for (const [change, message] of cases) await assert.rejects(recordActedFor(w.store, { ...full, ...change }), (error) => error instanceof ActedForNotWritten && message.test(error.message));
  // A delegate agent's gate decision needs its reason; a person's does not.
  const gate = { ...full, action: "phase.approve", subject: { card: "c1", step: "tor" } };
  assert.deepEqual(missingValues(recordOf("phase.approve"), gate), []);
  assert.deepEqual(missingValues(recordOf("phase.approve"), { ...gate, actor: { kind: "delegate_agent", agentId: "a", agentKeyId: "k" }, authority: { kind: "grant", grantId: "g" } }), ["reason"]);
  assert.equal((await records(w)).length, 0);
});

test("each action a person takes writes a complete record of their own right; a person's typed reason is not kept", async () => {
  const w = await world();
  for (const action of Object.keys(CONTROL_RECORDS)) {
    const before = (await records(w)).length;
    const { answer } = await take({ w }, action, "person");
    assert.ok(answer.status < 300, `${action}: ${JSON.stringify(answer.body)}`);
    const rows = (await records(w)).slice(before).filter((row) => row.kind === "decision");
    assert.equal(rows.length, 1, `${action}: one decision row`);
    const row = rows[0];
    assert.equal(row.action, action);
    assert.deepEqual(missingValues(recordOf(action), inputOfRow(row)), [], action);
    assert.deepEqual([row.actor_kind, row.actor_user_id, row.for_user_id, row.authority, row.grant_id, row.outcome], ["person", w.anak.id, w.anak.id, "own_right", null, "allowed"], action);
    assert.equal(row.reason, null, `${action}: a person's typed reason is not stored`);
  }
});

test("each action a delegate agent takes writes a complete record: the agent and its key acted, for the person who gave the grant, under it", async () => {
  const w = await world();
  const d = await delegate(w);
  for (const action of Object.keys(CONTROL_RECORDS)) {
    const before = (await records(w)).length;
    const { answer } = await take({ w, d }, action, "delegate_agent");
    assert.ok(answer.status < 300, `${action}: ${JSON.stringify(answer.body)}`);
    const row = (await records(w)).slice(before).find((entry) => entry.kind === "decision");
    assert.ok(row, `${action}: a decision row`);
    assert.deepEqual(missingValues(recordOf(action), inputOfRow(row)), [], action);
    assert.deepEqual([row.actor_kind, row.actor_user_id, row.agent_id, row.channel, row.for_user_id, row.authority, row.outcome], ["delegate_agent", null, d.agent.id, "agent-api", w.anak.id, "grant", "allowed"], action);
    assert.equal(row.agent_key_id, d.agent.key_id, `${action}: the key it used`);
    assert.equal(row.grant_id, action === "project.create" ? d.standing.id : d.grant.id, action);
    if (recordOf(action).occurrence.reasonRequiredFor.includes("delegate_agent")) assert.equal(row.reason, REASON, action);
  }
});

test("a delegate agent's refusal writes a refused record with its reason code; nothing is done", async () => {
  const w = await world();
  const d = await delegate(w);
  const { store, act, pressed } = doubles(w);
  // The stop switch: refused before anything.
  assert.equal((await putDelegation(w.store, person(w.anak), { orgId: w.client.id, body: { paused: true } })).status, 200);
  assert.equal((await postAgentRunAction(store, d.agent, { projectKey: PROJECT, kind: "check", body: {}, act, key: d.key, currentStep: async () => "architecture" })).answer.status, 423);
  const { card, gh, decide } = await withCard(w);
  assert.equal((await postAgentDecision(w.store, d.agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: REASON, idempotencyKey: "refused-0001" }, key: d.key, decide })).answer.status, 423);
  // A step the run is not on.
  assert.equal((await putDelegation(w.store, person(w.anak), { orgId: w.client.id, body: { paused: false } })).status, 200);
  assert.equal((await postAgentRunAction(store, d.agent, { projectKey: PROJECT, kind: "retry", body: { phase: "tor" }, act, key: d.key, currentStep: async () => "architecture" })).answer.body.error.reason, "step_mismatch");
  assert.equal(pressed.length, 0);
  assert.equal(gh.state.merges.length, 0);
  const refused = (await records(w)).filter((row) => row.outcome === "refused");
  assert.deepEqual(refused.map((row) => [row.action, row.refusal_code]), [["run.check", "delegation_paused"], ["phase.approve", "delegation_paused"], ["run.retry", "step_mismatch"]]);
  for (const row of refused) {
    assert.deepEqual(missingValues(recordOf(row.action), inputOfRow(row)), [], row.action);
    assert.equal(row.actor_kind, "delegate_agent");
    assert.equal(row.agent_key_id, d.agent.key_id);
    assert.equal(row.for_user_id, w.anak.id);
  }
  assert.equal(refused[1].reason, REASON, "the reason it gave is kept");
});

test("a record that cannot be written refuses the action: nothing is pressed, commented or merged", async () => {
  const w = await world();
  const d = await delegate(w);
  const broken = Object.assign(Object.create(w.store), { addActedFor: async () => { throw new Error("down"); } });
  // A delegate agent's Check now.
  const { store, act, pressed } = doubles(w, broken);
  const check = await postAgentRunAction(store, d.agent, { projectKey: PROJECT, kind: "check", body: {}, act, key: d.key, currentStep: async () => "architecture" });
  assert.equal(check.answer.status, 503);
  assert.equal(check.answer.body.error.reason, "acted_for_not_written");
  // A person's Try again on the web.
  const retry = await postRunAction(store, person(w.anak), { orgId: w.client.id, projectKey: PROJECT, kind: "retry", act, currentStep: async () => "architecture" });
  assert.equal(retry.answer.status, 503);
  assert.equal(pressed.length, 0, "nothing was pressed");
  // A delegate agent's approval: refused before the decision is written or merged.
  const { card, gh, decide } = await withCard(w, { store: broken });
  const decided = await postAgentDecision(w.store, d.agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: REASON, idempotencyKey: "broken-00001", expect: { headSha: HEAD } }, key: d.key, decide });
  assert.equal(decided.answer.status, 503, JSON.stringify(decided.answer.body));
  assert.equal(decided.answer.body.error.reason, "audit_not_written");
  assert.equal((gh.state.comments[card.pr] ?? []).length, 0, "nothing commented");
  assert.equal(gh.state.merges.length, 0, "nothing merged");
  assert.equal((await w.store.auditTrail(w.client.id, { limit: 200 })).filter((row) => row.action === "gate.decision").length, 0);
});

test("the merge after an approval is an effect row that follows the decision row", async () => {
  const w = await world();
  const d = await delegate(w);
  const { card, gh, decide } = await withCard(w);
  const { answer } = await postAgentDecision(w.store, d.agent, { projectKey: PROJECT, cardId: card.id, body: { action: "approve", reason: REASON, idempotencyKey: "effect-00001", expect: { headSha: HEAD } }, key: d.key, decide });
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  assert.equal(gh.state.merges.length, 1);
  const [decision, effect] = await records(w);
  assert.equal(decision.kind, "decision");
  assert.equal(decision.subject.card, card.id);
  assert.equal(effect.kind, "effect");
  assert.equal(effect.follows, decision.id);
  assert.equal(effect.effect_state, "confirmed");
  assert.match(effect.execution.effect, /merged pull request #12/);
  assert.deepEqual([effect.action, effect.agent_id, effect.for_user_id, effect.grant_id], [decision.action, decision.agent_id, decision.for_user_id, decision.grant_id]);
  assert.ok(Number(effect.seq) > Number(decision.seq), "written after the decision");
  // An effect needs the decision row it follows, and its state.
  await assert.rejects(recordActedForEffect(w.store, null, { what: "x", state: "confirmed" }), ActedForNotWritten);
  await assert.rejects(recordActedForEffect(w.store, { id: decision.id }, { what: "x", state: "done" }), ActedForNotWritten);
  // The database refuses an effect row that follows nothing.
  await assert.rejects(w.db.query("insert into acted_for_records (kind, action, org_id, actor_kind, actor_user_id, channel, for_user_id, authority, outcome, effect_state) values ('effect', 'phase.approve', $1, 'person', $2, 'web', $2, 'own_right', 'allowed', 'confirmed')", [w.client.id, w.anak.id]));
});

test("the read: an organisation admin lists the records newest first, by page and by project; anyone else is refused", async () => {
  const w = await world();
  for (let n = 0; n < 3; n += 1) await recordActedFor(w.store, personRow(w));
  await recordActedFor(w.store, { ...personRow(w), projectId: null, projectKey: "another-project", subject: { project: "another-project" } });
  const read = (who, query = {}) => getActedForRecords(w.store, person(who), { orgId: w.client.id, ...query });
  const all = await read(w.anak);
  assert.equal(all.status, 200);
  assert.equal(all.body.records.length, 4);
  assert.equal(all.body.records[0].project, "another-project", "newest first");
  assert.equal(all.body.next, null);
  assert.deepEqual(Object.keys(all.body.records[0]).sort(), Object.keys(actedForView((await records(w))[0])).sort());
  const first = await read(w.anak, { limit: "2" });
  assert.equal(first.body.records.length, 2);
  const second = await read(w.anak, { limit: "2", before: String(first.body.next) });
  assert.equal(second.body.records.length, 2);
  assert.equal(second.body.next, null);
  assert.ok(second.body.records.every((row) => row.seq < first.body.records.at(-1).seq));
  const one = await read(w.anak, { projectKey: PROJECT });
  assert.equal(one.body.records.length, 3);
  assert.ok(one.body.records.every((row) => row.project === PROJECT));
  assert.equal((await read(w.member)).status, 403, "a member who is not an admin");
  const outsider = await w.store.createUser({ displayName: "Outsider" });
  assert.equal((await read(outsider)).status, 403);
  assert.equal((await read(w.anak, { limit: "0" })).status, 400);
  assert.equal((await read(w.anak, { before: "x" })).status, 400);
  // Another organisation's records are not read through this one.
  assert.equal((await getActedForRecords(w.store, person(w.anak), { orgId: w.internal.id })).body?.records?.length ?? 0, 0);
});
