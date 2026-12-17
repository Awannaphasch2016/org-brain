// GET /web/goals and the owner's judgment on evidence (first release, Step 4; owner, 17 Dec 2026).
import assert from "node:assert/strict";
import test from "node:test";
import { evidenceState, getGoals, postEvidenceJudgment, PRODUCED_SQL } from "../lib/web-goals.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const person = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });

test("a piece of evidence is produced until the owner judges it, and produced again when something newer arrives", () => {
  const at = (h) => `2026-12-17T0${h}:00:00Z`;
  assert.equal(evidenceState(null, null), "nothing_yet");
  assert.equal(evidenceState({ at: at(1) }, null), "produced");
  assert.equal(evidenceState({ at: at(1) }, { at: at(2), verdict: "verified" }), "verified");
  assert.equal(evidenceState({ at: at(3) }, { at: at(2), verdict: "rejected" }), "produced", "a new production after a rejection waits to be checked");
  assert.equal(evidenceState(null, { at: at(2), verdict: "verified" }), "verified", "human judgment needs nothing produced");
});

test("the four goals come with the evidence each needs, and the owner's judgment counts", async () => {
  const { store, anak, client } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const bus = { query: async (text, params) => (assert.equal(text, PRODUCED_SQL), assert.deepEqual(params, ["evidence", "lt-%"]), [{ goal_key: "goal-3", position: 1, id: 7, actor: "pia", title: "goal-3.1 Lunch poll 1", summary: "10 of 10 gates approved", url: "https://example.test/run", at: "2026-12-17T01:00:00Z" }]) };

  const first = await getGoals(store, person("user_anak"), { sql: bus });
  assert.equal(first.status, 200);
  const { goals } = first.body;
  assert.deepEqual(goals.map((goal) => [goal.number, goal.kind, goal.total]), [[1, "capability", 6], [2, "deliverable", 6], [3, "deliverable", 3], [4, "outcome", 8]]);
  const run = goals[2].evidence[0];
  assert.equal(run.state, "produced");
  assert.deepEqual(run.produced, { at: "2026-12-17T01:00:00.000Z", by: "pia", url: "https://example.test/run", summary: "10 of 10 gates approved", eventId: "7" });

  assert.equal((await postEvidenceJudgment(store, person("user_anak"), { goalKey: "goal-3", position: "1", body: { verdict: "rejected" } })).status, 400, "a rejection says why");
  const judged = await postEvidenceJudgment(store, person("user_anak"), { goalKey: "goal-3", position: "1", body: { verdict: "verified", note: "This is the run to film." } });
  assert.equal(judged.status, 201);
  assert.equal(judged.body.judgment.verdict, "verified");
  const after = await getGoals(store, person("user_anak"), { sql: bus });
  assert.equal(after.body.goals[2].evidence[0].state, "verified");
  assert.equal(after.body.goals[2].verified, 1);
  assert.equal(after.body.goals[2].evidence[0].judgment.note, "This is the run to film.");

  assert.equal((await postEvidenceJudgment(store, person("user_anak"), { goalKey: "goal-9", position: "1", body: { verdict: "verified" } })).status, 404);
  assert.equal((await getGoals(store, person("user_anak"), { sql: null })).body.busConnected, false);

  const member = await store.createUser({ displayName: "Mali" });
  await store.linkIdentity({ userId: member.id, provider: "clerk", tenant: ISSUER, externalId: "user_mali" });
  await store.addMember({ orgId: client.id, userId: member.id });
  assert.equal((await getGoals(store, person("user_mali"), { sql: bus })).status, 403);
  assert.equal((await postEvidenceJudgment(store, person("user_mali"), { goalKey: "goal-3", position: "1", body: { verdict: "verified" } })).status, 403);
});
