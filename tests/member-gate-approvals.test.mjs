// Owner, 2026-12-18 (decision 2 = B): members approve gates within their
// role. Nobody is pinned: a gate is decided by the people named for the
// phase whose role is eligible, and by nobody when nobody is named. A
// project that names only the owner stays the owner's.
import assert from "node:assert/strict";
import test from "node:test";
import { authorizer, memberCheck, phaseDeciders } from "../lib/authorize.mjs";
import { gateApproverIds } from "../lib/gate-actions.mjs";
import { addProjectMember } from "../lib/project-access.mjs";
import { planStep } from "../lib/step-documents.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const OWNER = "U0CFRUV378D";
const PROJECT = "task-tracker-lite-1675";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };

async function world() {
  const fixture = await platformFixture();
  const { store, client, anak } = fixture;
  const person = async (name, externalId, jobRole, { admin = false } = {}) => {
    const user = await store.createUser({ displayName: name });
    await store.linkIdentity({ userId: user.id, provider: "slack", tenant: WORKSPACE, externalId });
    await store.addMember({ orgId: client.id, userId: user.id });
    await store.assignRole({ userId: user.id, role: admin ? "org_admin" : "org_member", orgId: client.id });
    await store.setJobRole({ orgId: client.id, userId: user.id, role: jobRole });
    await addProjectMember(store, { place, projectKey: PROJECT, slackId: externalId });
    return user;
  };
  const people = { pm: await person("New PM", "U0NEWPM", "pm", { admin: true }), sa: await person("An SA", "U0SA", "sa"), dev: await person("A Dev", "U0DEV", "dev") };
  const project = await store.projectByKey(client.id, PROJECT);
  const named = (phase, ...users) => store.setPhaseApprovers({ orgId: client.id, projectId: project.id, phase, userIds: users.map((user) => user.id) });
  const decide = (externalId, phase) => authorizer(store)({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId }, action: "phase.approve", projectKey: PROJECT, phase });
  return { ...fixture, anak, people, named, decide };
}

test("a member whose role is eligible approves the step they are named for; another role is refused; the owner still approves", async () => {
  const { anak, people, named, decide } = await world();
  await named("architecture", people.sa, people.dev, anak);
  assert.equal((await decide("U0SA", "architecture")).allowed, true, "the SA is eligible for Architecture");
  assert.equal((await decide(OWNER, "architecture")).allowed, true, "the owner, named and a PM, still approves");
  const dev = await decide("U0DEV", "architecture");
  assert.deepEqual({ allowed: dev.allowed, code: dev.code }, { allowed: false, code: "not-eligible" }, "a Dev is not eligible for Architecture");
});

test("a project that names only the owner is decided by the owner alone, an organisation admin included", async () => {
  const { anak, store, named, decide } = await world();
  for (const phase of ["tor", "srs", "release", "closure"]) {
    await named(phase, anak);
    assert.equal((await decide(OWNER, phase)).allowed, true, phase);
    const admin = await decide("U0NEWPM", phase);
    assert.deepEqual({ allowed: admin.allowed, code: admin.code }, { allowed: false, code: "not-allowed" }, phase);
    const deciders = await phaseDeciders(store)({ projectKey: PROJECT, phase, tenant: WORKSPACE });
    assert.deepEqual(deciders.filter((id) => id.startsWith("U")), [OWNER], phase);
  }
});

test("fail-closed: a step nobody is named for is decided by nobody, the owner included", async () => {
  const { decide, named } = await world();
  await named("uat");
  for (const id of [OWNER, "U0NEWPM", "U0SA"]) assert.equal((await decide(id, "uat")).allowed, false, id);
});

test("someone who is not a member of the organisation is refused", async () => {
  const { store, decide } = await world();
  const stranger = await decide("U0STRANGER", "architecture");
  assert.equal(stranger.allowed, false);
  assert.equal((await memberCheck(store)({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId: "U0STRANGER" } })).allowed, false);
  assert.equal((await memberCheck(store)({ place, identity: { provider: "slack", tenant: WORKSPACE, externalId: "U0SA" } })).allowed, true);
});

test("a project plan's final durations are approved by the project-plan phase's deciders, not a fixed person", async () => {
  const asked = [];
  const step = planStep({ approvers: async (input) => { asked.push(input.projectId); return ["U0NEWPM"]; }, load: async () => ({}), open: async (_client, input) => input });
  const opened = await step.open(null, { run: { project_key: "p1" }, projectId: "p1", files: {}, openItems: "", stamp: "s", baseBranch: "main", grant: null });
  assert.deepEqual(opened.approverIds, ["U0NEWPM"]);
  assert.deepEqual(asked, ["p1"]);
  // Without the platform's database, the owner alone.
  assert.deepEqual(gateApproverIds({ FACTORY_GATE_APPROVER_IDS: "U0OTHER" }), [OWNER]);
});
