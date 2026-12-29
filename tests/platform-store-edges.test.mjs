// The store's refusals and "only once" rules (lib/platform-store.mjs), run
// against a real Postgres in the test process: invitations, account keys,
// delegate agents' grants and keys, step questions, setups, budgets, and
// what one organisation can change of another's.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { platformFixture } from "./platform-harness.mjs";

const HOUR = 3_600_000;
const inHours = (hours) => new Date(Date.now() + hours * HOUR);

// One database for the file; each test makes the rows it needs with names
// of its own, so no test reads another's.
const fixture = platformFixture();
let serial = 0;
const unique = (word) => `${word}-${(serial += 1)}`;

async function newPerson(store) {
  return store.createUser({ displayName: unique("Person") });
}

async function newProject(store, org, createdBy = null) {
  const key = unique("edge-project");
  return store.createProject({ orgId: org.id, key, workflowDefinition: "standard", repository: `owner/${key}`, createdBy });
}

test("an invitation is claimed once, and never after its expiry", async () => {
  const { store, internal } = await fixture;
  const [first, second] = [await newPerson(store), await newPerson(store)];
  const now = new Date("2026-12-01T10:00:00Z");
  const expiresAt = new Date("2026-12-01T11:00:00Z");
  const tokenHash = unique("token");
  const made = await store.createInvitation({ orgId: internal.id, tokenHash, jobRole: "pm", expiresAt });

  assert.equal(await store.claimInvitation({ tokenHash, userId: first.id, now: expiresAt }), null, "the moment of expiry is too late");
  assert.deepEqual(await store.claimInvitation({ tokenHash, userId: first.id, now }), { id: made.id, org_id: internal.id, job_role: "pm", for_user: null });
  assert.equal(await store.claimInvitation({ tokenHash, userId: second.id, now }), null);
  const row = (await store.invitationsOf(internal.id)).find((item) => item.id === made.id);
  assert.equal(row.accepted_by, first.id);
  assert.equal(await store.claimInvitation({ tokenHash: "no-such-token", userId: first.id, now }), null);
});

test("a personal invitation can be claimed only by the person it names, and is open until then", async () => {
  const { store, internal, client } = await fixture;
  const [named, other] = [await newPerson(store), await newPerson(store)];
  const tokenHash = unique("token");
  const made = await store.createInvitation({ orgId: internal.id, tokenHash, expiresAt: inHours(1), forUser: named.id });

  assert.equal((await store.openPersonalInvitation({ orgId: internal.id, userId: named.id })).id, made.id);
  assert.equal(await store.openPersonalInvitation({ orgId: client.id, userId: named.id }), null);
  assert.equal(await store.openPersonalInvitation({ orgId: internal.id, userId: named.id, now: inHours(2) }), null);
  assert.equal(await store.claimInvitation({ tokenHash, userId: other.id }), null);
  assert.equal((await store.claimInvitation({ tokenHash, userId: named.id })).id, made.id);
  assert.equal(await store.openPersonalInvitation({ orgId: internal.id, userId: named.id }), null);
});

test("an account key rolls over once, only for its owner, and never lives longer for it", async () => {
  const { store } = await fixture;
  const [owner, other] = [await newPerson(store), await newPerson(store)];
  const soon = inHours(1);
  const later = inHours(24);
  const [oldId, newId] = [randomUUID(), randomUUID()];
  await store.addAccountKey({ id: oldId, userId: owner.id, name: "laptop", keyHash: unique("hash"), expiresAt: soon });
  const roll = (userId, id) => store.rollAccountKey({ userId, keyId: oldId, id, keyHash: unique("hash"), oldExpiresAt: later });

  assert.equal(await roll(other.id, randomUUID()), null);
  assert.deepEqual(await store.accountKeysOf(other.id), []);
  const rolled = await roll(owner.id, newId);
  assert.equal(rolled.id, newId);
  assert.equal(rolled.name, "laptop");
  assert.equal(await roll(owner.id, randomUUID()), null, "a replaced key makes no second replacement");
  const keys = await store.accountKeysOf(owner.id);
  assert.equal(keys.length, 2);
  const old = keys.find((key) => key.id === oldId);
  assert.equal(old.replaced_by, newId);
  assert.equal(new Date(old.expires_at).getTime(), soon.getTime(), "an expiry sooner than the overlap is kept");
  assert.ok(keys.every((key) => !("key_hash" in key)), "a hash never leaves the store");
});

test("a revoked or expired account key does not roll over, and only its owner revokes it, once", async () => {
  const { store } = await fixture;
  const [owner, other] = [await newPerson(store), await newPerson(store)];
  const [revoked, expired] = [randomUUID(), randomUUID()];
  await store.addAccountKey({ id: revoked, userId: owner.id, name: "a", keyHash: unique("hash") });
  await store.addAccountKey({ id: expired, userId: owner.id, name: "b", keyHash: unique("hash"), expiresAt: inHours(-1) });

  assert.equal(await store.revokeAccountKey({ userId: other.id, keyId: revoked }), null);
  assert.equal((await store.revokeAccountKey({ userId: owner.id, keyId: revoked })).id, revoked);
  assert.equal(await store.revokeAccountKey({ userId: owner.id, keyId: revoked }), null);
  for (const keyId of [revoked, expired]) {
    assert.equal(await store.rollAccountKey({ userId: owner.id, keyId, id: randomUUID(), keyHash: unique("hash"), oldExpiresAt: inHours(1) }), null);
  }
  assert.equal((await store.accountKeysOf(owner.id)).length, 2, "a refused rollover leaves no new key");
});

test("a grant counts only for its organisation, project, phase and action, until it expires or is revoked", async () => {
  const { store, internal, client, anak } = await fixture;
  const project = await newProject(store, internal);
  const elsewhere = await newProject(store, internal);
  const agent = await store.createAgent({ orgId: internal.id, name: unique("Delegate"), createdBy: anak.id });
  const grant = (changes = {}) => store.createAgentGrant({ orgId: internal.id, agentId: agent.id, grantorUserId: anak.id, projectId: project.id, phases: ["tor"], actions: ["phase.approve"], ...changes });
  const active = async (changes = {}) =>
    (await store.activeAgentGrants({ orgId: internal.id, agentId: agent.id, projectId: project.id, phase: "tor", action: "phase.approve", ...changes })).map((row) => row.id);

  await grant({ expiresAt: inHours(-1) });
  assert.deepEqual(await active(), []);
  const live = await grant({ expiresAt: inHours(1) });
  assert.deepEqual(await active(), [live.id]);
  for (const change of [{ orgId: client.id }, { projectId: elsewhere.id }, { phase: "prd" }, { action: "phase.reject" }]) {
    assert.deepEqual(await active(change), [], JSON.stringify(Object.keys(change)));
  }
  assert.equal(await store.revokeAgentGrant({ orgId: client.id, grantId: live.id, by: anak.id }), null);
  assert.deepEqual(await active(), [live.id]);
  assert.equal((await store.revokeAgentGrant({ orgId: internal.id, grantId: live.id, by: anak.id })).revoked_by, anak.id);
  assert.equal(await store.revokeAgentGrant({ orgId: internal.id, grantId: live.id, by: anak.id }), null);
  assert.deepEqual(await active(), []);
});

test("a standing grant reaches new projects only, a grant over all reaches old ones too, and neither leaves its organisation", async () => {
  const { store, internal, client, anak } = await fixture;
  const before = await newProject(store, internal);
  const agent = await store.createAgent({ orgId: internal.id, name: unique("Delegate"), createdBy: anak.id });
  const standing = { orgId: internal.id, agentId: agent.id, grantorUserId: anak.id, projectId: null, phases: ["*"], actions: ["phase.approve"] };
  const fresh = await store.createAgentGrant(standing);
  const after = await newProject(store, internal);
  const foreign = await newProject(store, client);
  const active = async (projectId) => (await store.activeAgentGrants({ orgId: internal.id, agentId: agent.id, projectId, phase: "tor", action: "phase.approve" })).map((row) => row.id);

  assert.equal(fresh.covers, "new-projects");
  assert.deepEqual([await active(before.id), await active(after.id), await active(foreign.id)], [[], [fresh.id], []]);
  const all = await store.createAgentGrant({ ...standing, covers: "all" });
  assert.deepEqual([await active(before.id), await active(after.id), await active(foreign.id)], [[all.id], [fresh.id, all.id], []]);
});

test("a delegate agent's key works until it expires or its own organisation revokes it", async () => {
  const { store, internal, client, anak } = await fixture;
  const agent = await store.createAgent({ orgId: internal.id, name: unique("Delegate"), createdBy: anak.id });
  const [live, expired] = [unique("hash"), unique("hash")];
  const key = { orgId: internal.id, agentId: agent.id, createdBy: anak.id };
  await store.addAgentKey({ ...key, keyHash: live });
  await store.addAgentKey({ ...key, keyHash: expired, expiresAt: inHours(-1) });

  assert.equal(await store.agentKeyByHash(expired), null);
  await store.revokeAgentKeys({ orgId: client.id, agentId: agent.id });
  assert.equal((await store.agentKeyByHash(live)).agent_id, agent.id);
  await store.revokeAgentKeys({ orgId: internal.id, agentId: agent.id });
  assert.equal(await store.agentKeyByHash(live), null);
});

test("a step's question is asked once and answered once, and dropping leaves an answer in place", async () => {
  const { store, internal } = await fixture;
  const project = await newProject(store, internal);
  const place = { channelId: unique("C"), threadTs: "10.1" };
  const run = await store.createStepRun({ projectKey: project.key, stage: "tor", agent: "tor", kind: "first", keyHash: "h", orgId: internal.id, ...place });
  const ask = { projectKey: project.key, stage: "tor", ...place, questions: [{ question: "Who?", options: ["A", "B"] }, { question: "When?" }] };
  const [who, when] = await store.addStepQuestions(run.id, ask);

  assert.deepEqual([who.position, when.position, who.project_id], [1, 2, project.id]);
  assert.deepEqual(await store.addStepQuestions(run.id, ask), [], "the same report again adds nothing");
  assert.equal(await store.answerStepQuestion(who.id, { answer: "A", responder: "U1" }), null, "not asked yet");
  assert.equal(await store.openStepQuestion(place), null);
  assert.equal((await store.markStepQuestionAsked(who.id, { messageTs: "10.2" })).status, "asked");
  assert.equal(await store.markStepQuestionAsked(who.id, { messageTs: "10.3" }), null);
  assert.equal((await store.openStepQuestion(place)).id, who.id);
  assert.equal((await store.answerStepQuestion(who.id, { answer: "A", responder: "U1" })).answer, "A");
  assert.equal(await store.answerStepQuestion(who.id, { answer: "B", responder: "U2" }), null);
  assert.deepEqual((await store.dropStepQuestions(run.id)).map((row) => row.id), [when.id]);
  assert.deepEqual((await store.stepQuestionsOfRun(run.id)).map((row) => [row.status, row.answer, row.message_ts]), [["answered", "A", "10.2"], ["dropped", "", ""]]);
  assert.deepEqual((await store.answeredStepQuestions(project.key, "tor")).map((row) => row.id), [who.id]);
});

test("a new project claims the setup of its own thread, and only while that setup is being created", async () => {
  const { store, internal, client, anak } = await fixture;
  const project = await newProject(store, internal);
  const place = { workspaceId: unique("T"), channelId: unique("C") };
  const setup = (threadTs) => store.createSetup({ orgId: internal.id, ...place, threadTs, userId: anak.id });
  const [older, newer] = [await setup("1.1"), await setup("2.2")];
  assert.equal((await setup("1.1")).id, older.id, "a thread has one setup");
  const claim = (changes = {}) => store.claimSetup({ orgId: internal.id, ...place, userId: anak.id, projectId: project.id, threadTs: "2.2", ...changes });

  assert.equal(await claim(), null, "still being filled in");
  await store.updateSetup(older.id, { status: "creating" });
  await store.updateSetup(newer.id, { status: "creating" });
  assert.equal(await claim({ orgId: client.id }), null);
  const claimed = await claim();
  assert.deepEqual([claimed.id, claimed.status, claimed.project_id], [newer.id, "done", project.id]);
  assert.equal(await claim(), null, "claimed once");
  assert.equal((await store.setupById(older.id)).status, "creating");
});

test("the model test's budget takes an amount that fills the cap and refuses one past it, until a call settles", async () => {
  const { store } = await fixture;
  const experiment = unique("experiment");
  const reserve = (amount, capUsd = 10) => store.reserveModelTest({ experiment, capUsd, amount });

  assert.equal((await reserve(6)).reserved_usd, 6);
  assert.equal((await reserve(4)).reserved_usd, 10);
  assert.equal(await reserve(0.01), null);
  assert.equal(await reserve(1, 1000), null, "a later call cannot raise the cap");
  assert.deepEqual(await store.settleModelTest({ experiment, reserved: 6, cost: 2.5 }), { experiment, cap_usd: 10, committed_usd: 2.5, reserved_usd: 4 });
  assert.equal(await reserve(3.51), null);
  assert.equal((await reserve(3.5)).reserved_usd, 7.5);
});

test("a spend reservation is closed once, and an id that is no reservation closes nothing", async () => {
  const { store } = await fixture;
  const period = "2031-01";
  const held = await store.reserveSpend({ period, capUsd: 5, estimateUsd: 5, basis: "price_table" });
  assert.equal(await store.reserveSpend({ period, capUsd: 5, estimateUsd: 0.01, basis: "price_table" }), null);
  const close = (reservationId) => store.closeSpendReservation({ reservationId, kind: "settle", actualUsd: 2, chargedUsd: 2, chargeBasis: "reported" });

  assert.equal(await close("not-an-id"), false);
  assert.equal(await close(randomUUID()), false);
  assert.deepEqual([(await store.spendStanding(period)).held_usd, (await store.spendStanding(period)).charged_usd], [5, 0]);
  assert.equal(await close(held.id), true);
  assert.equal(await close(held.id), false);
  assert.deepEqual([(await store.spendStanding(period)).held_usd, (await store.spendStanding(period)).charged_usd], [0, 2]);
  assert.deepEqual((await store.spendReservations(period)).map((row) => row.kind), ["reserve", "refuse", "settle"]);
});

test("a usage reading is kept at most once every five minutes", async () => {
  const { store } = await fixture;
  const keep = (at) => store.recordVercelReading({ at, billingDay: "2031-02-01T08:00:00Z", charges: { total: 1 } });
  assert.equal(await keep("2031-02-01T10:00:00Z"), true);
  assert.equal(await keep("2031-02-01T10:04:59Z"), false);
  assert.equal(await keep("2031-02-01T10:05:00Z"), true);
  assert.deepEqual((await store.vercelReadings({ since: "2031-02-01T10:00:01Z" })), [{ at: "2031-02-01T10:05:00.000Z", billingDay: "2031-02-01T08:00:00.000Z", charges: { total: 1 } }]);
});

test("a phase's approvers and rule are replaced together, and no approvers means no rule", async () => {
  const { store, internal } = await fixture;
  const project = await newProject(store, internal);
  const people = [await newPerson(store), await newPerson(store)];
  for (const person of people) await store.addMember({ orgId: internal.id, userId: person.id });
  const set = (userIds, rule) => store.setPhaseApprovers({ orgId: internal.id, projectId: project.id, phase: "tor", userIds, rule });
  const names = async () => (await store.phaseApproverNames(project.id)).map((row) => row.user_id).sort();
  const rules = () => store.phaseRules(project.id);

  await set([people[0].id, people[1].id, people[0].id], "all");
  assert.deepEqual(await names(), people.map((person) => person.id).sort());
  assert.deepEqual(await rules(), { tor: "all" });
  await set([people[1].id], "a word nobody knows");
  assert.deepEqual(await names(), [people[1].id]);
  assert.deepEqual(await rules(), { tor: "any" });
  await store.revokeMember({ orgId: internal.id, userId: people[1].id });
  assert.deepEqual(await names(), [], "someone who left is not named as an approver");
  await set([], "all");
  assert.deepEqual(await rules(), {});
});

test("an id that is not a uuid finds nothing instead of failing the read", async () => {
  const { store } = await fixture;
  for (const read of ["setupById", "stepQuestion", "stepRun", "designRun", "agentById", "agentGrantById", "gateCardById"]) {
    for (const id of ["12", "", null, undefined, "'; drop table users; --"]) assert.equal(await store[read](id), null, `${read}(${id})`);
  }
  assert.equal(await store.userByIdentity({ provider: "orgbrain", externalId: "12" }), null);
});
