// Owner, 2026-12-15 (org-brain-ui #138): every gate decision that takes
// effect is written once with who made it, a person or a delegate agent for a
// person, and an organization admin can count them over a period for the
// Report page.
import assert from "node:assert/strict";
import test from "node:test";
import { decisionDetail, recordDecision, summarizeDecisions } from "../lib/gate-decision-audit.mjs";
import { getDecisionSummary } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const as = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });
const card = { projectId: "lunch-poll", stage: "srs", pr: 4, headSha: "0123456789abcdef0123" };
const quiet = () => {};

test("only a decision that takes effect is a decision; a replay is not a new one", () => {
  assert.equal(decisionDetail({ status: "ignored", card }), null);
  assert.equal(decisionDetail({ status: "needs-reason", card }), null);
  assert.equal(decisionDetail({ status: "approved", replay: true, card }), null);
  const approved = decisionDetail({ status: "approved", card, decider: { via: "slack", slackUserId: "U0CFRUV378D" } });
  assert.deepEqual(
    { action: approved.action, decided: approved.decided, by: approved.by, via: approved.via, head: approved.head, pr: approved.pr },
    { action: "approve", decided: true, by: "person", via: "slack", head: "0123456789ab", pr: 4 },
  );
  assert.equal(decisionDetail({ status: "approval-recorded", card }).decided, false);
  assert.equal(decisionDetail({ status: "reject-draft", card }).action, "reject");
  const agent = decisionDetail({ status: "revise", card, decider: { via: "agent", agent: { id: "a1", name: "Review assistant", grant: "g1" } } });
  assert.deepEqual({ by: agent.by, agentId: agent.agentId, grant: agent.grant, action: agent.action }, { by: "delegate-agent", agentId: "a1", grant: "g1", action: "revise" });
});

test("a Slack click is written under the person and the organisation of the place", async () => {
  const { store, internal, anak } = await platformFixture();
  await store.createProject({ orgId: internal.id, key: "lunch-poll", workflowDefinition: "iso-29110", repository: "org/lunch-poll", createdBy: anak.id });
  assert.equal(await recordDecision({ status: "approved", card, decider: { via: "slack", slackUserId: "U0CFRUV378D", teamId: "T0CFZ4ZT20Z", channelId: "C-none" } }, { store, log: quiet }), true);
  assert.equal(await recordDecision({ status: "approved", replay: true, card, decider: { via: "slack", slackUserId: "U0CFRUV378D", teamId: "T0CFZ4ZT20Z" } }, { store, log: quiet }), false);
  const rows = await store.gateDecisions({ orgId: internal.id, since: "2000-01-01T00:00:00Z", until: "2100-01-01T00:00:00Z" });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].actor_user_id, anak.id);
  assert.equal(JSON.parse(rows[0].detail).by, "person");
});

test("writing never throws: a broken store leaves the decision alone", async () => {
  const store = { audit: async () => { throw new Error("down"); }, projectsByKey: async () => [] };
  assert.equal(await recordDecision({ status: "approved", card, decider: { via: "web", orgId: "o", userId: "u" } }, { store, log: quiet }), false);
  assert.equal(await recordDecision({ status: "approved", card }, { store: null, enabled: false, log: quiet }), false);
});

test("counts split a person's own decisions from their delegate agent's", () => {
  const row = (user, by, action) => ({ actor_user_id: user, detail: JSON.stringify({ by, action }) });
  const summary = summarizeDecisions([
    row("u1", "person", "approve"), row("u1", "delegate-agent", "approve"), row("u1", "delegate-agent", "approve"),
    row("u2", "person", "revise"), { actor_user_id: "u3", detail: "not json" },
  ], { names: new Map([["u1", "Anak"]]) });
  assert.deepEqual(summary.total, { all: 4, person: 2, delegateAgent: 2 });
  assert.deepEqual(summary.byAction.approve, { person: 1, delegateAgent: 2 });
  assert.deepEqual(summary.people[0], { userId: "u1", name: "Anak", person: 1, delegateAgent: 2 });
});

test("an organization admin reads the period's counts; a member does not", async () => {
  const { store, internal, client, anak } = await platformFixture();
  const pat = await store.createUser({ displayName: "Pat" });
  await store.addMember({ orgId: internal.id, userId: pat.id });
  await store.setJobRole({ orgId: internal.id, userId: pat.id, role: "dev" });
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.linkIdentity({ userId: pat.id, provider: "clerk", tenant: ISSUER, externalId: "user_pat" });
  await recordDecision({ status: "approved", card, decider: { via: "web", orgId: internal.id, userId: anak.id } }, { store, log: quiet });
  await recordDecision({ status: "approved", card, decider: { via: "agent", orgId: internal.id, userId: anak.id, agent: { id: "a1", name: "Review assistant", grant: "g1" } } }, { store, log: quiet });
  await recordDecision({ status: "rejected", card, decider: { via: "web", orgId: client.id, userId: anak.id } }, { store, log: quiet });

  // A wide period: the default (the last 30 days) reads the clock, which other
  // tests in the same process may have replaced.
  const answer = await getDecisionSummary(store, as("user_anak"), { orgId: internal.id, since: "2000-01-01T00:00:00Z", until: "2100-01-01T00:00:00Z" });
  assert.equal(answer.status, 200);
  assert.deepEqual(answer.body.total, { all: 2, person: 1, delegateAgent: 1 });
  assert.equal(answer.body.people[0].name, anak.display_name);
  assert.ok(answer.body.dataSince);

  assert.equal((await getDecisionSummary(store, as("user_pat"), { orgId: internal.id })).status, 403);
  assert.equal((await getDecisionSummary(store, as("user_anak"), { orgId: internal.id, since: "yesterday" })).status, 400);
  assert.equal((await getDecisionSummary(store, as("user_anak"), { orgId: internal.id, since: "2026-12-11T00:00:00Z", until: "2026-12-10T00:00:00Z" })).status, 400);
  const before = await getDecisionSummary(store, as("user_anak"), { orgId: internal.id, since: "2020-01-01T00:00:00Z", until: "2020-02-01T00:00:00Z" });
  assert.equal(before.body.total.all, 0);
});
