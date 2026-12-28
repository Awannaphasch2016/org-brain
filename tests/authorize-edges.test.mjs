// Permission checks and the send-back cap at their edges: a place, person or
// project that cannot be told apart from others gives nobody access.
import assert from "node:assert/strict";
import test from "node:test";
import { allowedIdentities, approvalPlanner, memberCheck, phaseDeciders, projectActors, projectStarters, refusalWords, slackPolicy } from "../lib/authorize.mjs";
import { SEND_BACK_LIMIT, assertSendBackAllowed, dischargeSendBacks, openSendBack, sendBackKey, sendBackPrefix, sendBackRefusal } from "../lib/send-back.mjs";

const ORG = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const org = { id: ORG, name: "Acme" };

// A store with only the reads a test expects; any other read throws.
const storeWith = (reads) => new Proxy(reads, { get: (target, name) => target[name] ?? (() => { throw new Error(`unexpected read: ${String(name)}`); }) });

test("a member check refuses an unknown place, an unknown person and a membership that is not active", async () => {
  const place = { kind: "web", orgId: ORG };
  const identity = { provider: "orgbrain", tenant: "", externalId: USER };
  const user = { id: USER };
  const check = (membership, over = {}) => memberCheck(storeWith({ organizationById: async () => org, userByIdentity: async () => user, membership: async () => membership }))({ place, identity, ...over });
  const notConnected = { allowed: false, reason: "this place is not connected to an organisation" };
  const notMember = { allowed: false, reason: "this person is not a member of Acme", org };
  assert.deepEqual(await check({ status: "active" }), { allowed: true, org, user });
  assert.deepEqual(await check({ status: "active" }, { place: null }), notConnected);
  assert.deepEqual(await check({ status: "active" }, { place: { kind: "web", orgId: null } }), notConnected);
  assert.deepEqual(await check({ status: "active" }, { identity: { ...identity, externalId: "" } }), notMember);
  assert.deepEqual(await check({ status: "revoked" }), notMember);
  assert.deepEqual(await check(null), notMember);
});

test("a project key that two organisations use gives nobody access and has no approval plan", async () => {
  const store = storeWith({ projectsByKey: async () => [{ id: "p1", org_id: ORG, key: "demo" }, { id: "p2", org_id: "other", key: "demo" }] });
  assert.deepEqual(await projectActors(store)({ projectKey: "demo", tenant: "T0" }), []);
  assert.deepEqual(await phaseDeciders(store)({ projectKey: "demo", phase: "srs", tenant: "T0" }), []);
  assert.equal(await approvalPlanner(store)({ projectKey: "demo", phase: "srs" }), null);
});

test("without a project key or a known organisation, the lists of people are empty", async () => {
  const none = storeWith({});
  assert.deepEqual(await projectActors(none)({ projectKey: "", tenant: "T0" }), []);
  assert.deepEqual(await phaseDeciders(none)({ projectKey: null, phase: "srs", tenant: "T0" }), []);
  assert.equal(await approvalPlanner(none)({ projectKey: null, phase: "srs" }), null);
  assert.deepEqual(await allowedIdentities(none)({ place: null, action: "phase.approve" }), []);
  assert.deepEqual(await projectStarters(storeWith({ organizationById: async () => null }))({ tenant: "T0", orgId: ORG }), []);
  // A workspace shared by two organisations does not say which one is meant.
  assert.deepEqual(await projectStarters(storeWith({ organizationsInWorkspace: async () => [org, { id: "other", name: "Other" }] }))({ tenant: "T0" }), []);
});

test("a click is checked as the person and in the place its ids name", async () => {
  const asked = [];
  const policy = slackPolicy(async (input) => (asked.push(input), { allowed: true }));
  const web = `web:${ORG}:${USER}`;
  const click = (over) => policy({ teamId: "T0", channelId: "C0", userId: "U0", action: "phase.approve", projectId: "demo", stage: "srs", ...over });
  assert.deepEqual(await click({}), { allowed: true });
  await click({ channelId: "web:demo", userId: web });
  await click({ userId: web });
  // Only a web id names an organisation, so a Slack id or a damaged web id in a web thread names none.
  await click({ channelId: "web:demo" });
  await click({ channelId: "web:demo", userId: `${web}x` });
  const slackPlace = { kind: "slack", workspaceId: "T0", channelId: "C0" };
  const webPlace = (orgId) => ({ kind: "web", orgId, workspaceId: "", channelId: "web:demo" });
  const slackPerson = (externalId) => ({ provider: "slack", tenant: "T0", externalId });
  const webPerson = { provider: "orgbrain", tenant: "", externalId: USER };
  assert.deepEqual(asked, [
    [slackPlace, slackPerson("U0")],
    [webPlace(ORG), webPerson],
    [slackPlace, webPerson],
    [webPlace(null), slackPerson("U0")],
    [webPlace(null), slackPerson(`${web}x`)],
  ].map(([place, identity]) => ({ place, identity, action: "phase.approve", projectKey: "demo", phase: "srs" })));
});

test("a member check that is missing or fails is a refusal, and the failure is logged", async () => {
  const refused = { allowed: false, reason: "the permission check could not be made" };
  const never = async () => { throw new Error("must not be asked"); };
  const click = { teamId: "T0", channelId: "C0", userId: "U0", action: "member" };
  assert.deepEqual(await slackPolicy(never)(click), refused);
  const logged = [];
  const failing = Object.assign(async () => ({ allowed: true }), { member: async () => { throw new Error("connection refused"); } });
  assert.deepEqual(await slackPolicy(failing, (line) => logged.push(line))(click), refused);
  assert.deepEqual(logged, ["[authorize] member: connection refused"]);
});

test("a refusal without a known PM still says whom to ask", () => {
  const decided = { allowed: false, code: "not-allowed", stage: "testing", jobRole: "dev" };
  assert.equal(refusalWords(decided, { action: "phase.approve" }), "You are not allowed to approve Testing. Your role (Dev) is eligible: ask whoever edits this project's approvals to allow it. Nothing was changed.");
  assert.equal(refusalWords({ ...decided, code: "something-new" }, { action: "phase.approve" }), null);
  assert.equal(refusalWords(decided, { action: "project.create" }), null, "only a decision on a step has these words");
  assert.equal(refusalWords(null), null);
});

test("the send-back cap refuses the round after the last one allowed, and asks about that step only", async () => {
  const asked = [];
  const after = (count) => ({ stepDecisionsOf: async (input) => (asked.push(input), Array.from({ length: count }, () => ({ subject: JSON.stringify({ decision: "revise" }) }))) });
  const at = { orgId: ORG, projectId: "p1", stage: "srs" };
  assert.equal((await assertSendBackAllowed(after(SEND_BACK_LIMIT - 1), at)).stop, false);
  await assert.rejects(assertSendBackAllowed(after(SEND_BACK_LIMIT), at), { message: sendBackRefusal("srs", SEND_BACK_LIMIT) });
  assert.deepEqual(asked, [{ orgId: ORG, projectId: "p1", step: "srs" }, { orgId: ORG, projectId: "p1", step: "srs" }]);
  for (const missing of ["orgId", "projectId", "stage"]) assert.equal(await assertSendBackAllowed(after(SEND_BACK_LIMIT), { ...at, [missing]: null }), null, missing);
  assert.equal(asked.length, 2, "without a known project nothing is read");
});

test("a send-back is claimed by whoever sent it back, and a decision about no known step opens nothing", async () => {
  const added = [];
  const store = { addObligation: async (row) => (added.push(row), row) };
  const decision = { id: "a1", orgId: ORG, projectId: "p1", projectKey: "demo", producedStep: "srs", actor: { kind: "delegate_agent", agentId: "d1", userId: USER } };
  for (const over of [{ id: null }, { orgId: null }, { projectId: null }, { producedStep: null }]) assert.equal(await openSendBack(store, { ...decision, ...over }), null);
  assert.equal(await openSendBack(store, null), null);
  assert.deepEqual(added, []);
  await openSendBack(store, decision);
  await openSendBack(store, { ...decision, id: "a2", actor: { kind: "user", userId: USER }, subject: { step: "tor", pr: 4, head: "abc", card: "c1" } });
  assert.deepEqual(added.map(({ key, step, claimant, dischargerKind, blocksGate, subject }) => ({ key, step, claimant, dischargerKind, blocksGate, subject })), [
    { key: "send-back:p1:srs:a1", step: "srs", claimant: "delegate_agent:d1", dischargerKind: "phase_agent", blocksGate: false, subject: { actedFor: "a1", card: null, step: "srs", pr: null, head: null, reason: "the decision record" } },
    { key: "send-back:p1:tor:a2", step: "tor", claimant: `user:${USER}`, dischargerKind: "phase_agent", blocksGate: false, subject: { actedFor: "a2", card: "c1", step: "tor", pr: 4, head: "abc", reason: "the decision comment on pull request #4" } },
  ]);
});

test("a new card discharges the step's send-backs of other commits, and leaves the one of its own commit open", async () => {
  const head = "0123456789abcdef";
  const rows = [
    { id: 1, key: sendBackKey("p1", "srs", "same"), claimant: `user:${USER}`, state: "open", subject: JSON.stringify({ head: head.slice(0, 12) }) },
    { id: 2, key: sendBackKey("p1", "srs", "older"), claimant: `user:${USER}`, state: "open", subject: { head: "ffffffffffff" } },
  ];
  const asked = [];
  const events = [];
  const store = {
    openObligationsWithPrefix: async (input) => (asked.push(input), rows),
    obligationByKey: async (orgId, key) => rows.find((row) => orgId === ORG && row.key === key) ?? null,
    addObligationEvent: async (event) => (events.push(event), { id: event.obligationId, state: event.state }),
  };
  const card = { id: "c2", project_id: "p1", stage: "srs", pr: "4", head_sha: head };
  assert.deepEqual(await dischargeSendBacks(store, { orgId: ORG, card }), [{ id: 2, state: "discharged" }]);
  assert.deepEqual(asked, [{ orgId: ORG, projectId: "p1", prefix: sendBackPrefix("p1", "srs") }]);
  assert.deepEqual(events, [{ obligationId: 2, state: "discharged", by: "phase_agent:srs", evidence: { card: "c2", pr: 4, head: "0123456789ab" }, note: null }]);
  for (const input of [{ orgId: null, card }, { orgId: ORG, card: null }, { orgId: ORG, card: { ...card, project_id: null } }, { orgId: ORG, card: { ...card, stage: "" } }]) assert.deepEqual(await dischargeSendBacks(store, input), []);
  assert.equal(asked.length, 1);
});
