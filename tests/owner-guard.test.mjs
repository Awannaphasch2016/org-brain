// Owner, 18 Dec 2026: an organisation admin may not switch the approval
// rules off, nor change who approves a project's steps while its run is
// open. The platform owner may. Fail-closed.
import assert from "node:assert/strict";
import test from "node:test";
import { addProjectMember, nameApprovers, switchApprovalRules } from "../lib/project-access.mjs";
import { setMemberApprovals } from "../lib/project-team.mjs";
import { putApprovals } from "../lib/web-approvals.mjs";
import { assertMayChangeApprovers, isPlatformOwner } from "../lib/owner-guard.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const PROJECT = "task-tracker-lite-1675";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };
const ISSUER = "https://clerk.example.test";

async function world() {
  const fixture = await platformFixture();
  const { store, client, anak } = fixture;
  const admin = await store.createUser({ displayName: "Admin PM" });
  await store.linkIdentity({ userId: admin.id, provider: "slack", tenant: WORKSPACE, externalId: "U0ADMIN" });
  await store.linkIdentity({ userId: admin.id, provider: "clerk", tenant: ISSUER, externalId: "user_admin" });
  await store.addMember({ orgId: client.id, userId: admin.id });
  await store.assignRole({ userId: admin.id, role: "org_admin", orgId: client.id });
  await store.setJobRole({ orgId: client.id, userId: admin.id, role: "pm" });
  await addProjectMember(store, { place, projectKey: PROJECT, slackId: "U0ADMIN" });
  const project = await store.projectByKey(client.id, PROJECT);
  const closeRun = () => fixture.db.query("insert into gate_cards (project_key, stage, pr, head_sha, repo, channel_id, thread_ts, message_ts, state, decision) values ($1, 'closure', 1, 'abc', 'o/r', 'C', '1', '1', 'decided', 'approved')", [PROJECT]);
  return { ...fixture, anak, admin, project, closeRun };
}

test("only the platform owner switches the approval rules off; an admin may switch them on", async () => {
  const { store, anak, admin, client } = await world();
  assert.equal(await isPlatformOwner(store, anak.id), true);
  assert.equal(await isPlatformOwner(store, admin.id), false);
  await assert.rejects(switchApprovalRules(store, { place, state: "off", actorUserId: admin.id }), /only the platform owner/);
  await assert.rejects(switchApprovalRules(store, { place, state: "off" }), /only the platform owner/, "no actor: refused");
  assert.equal((await store.approvalRules(client.id)).state, "on", "refused: nothing changed");
  assert.equal((await switchApprovalRules(store, { place, state: "off", actorUserId: anak.id })).state, "off");
  assert.equal((await switchApprovalRules(store, { place, state: "on", actorUserId: admin.id })).state, "on");
});

test("while a project's run is open, only the platform owner changes who approves its steps", async () => {
  const { store, anak, admin, project, closeRun } = await world();
  const before = await store.phaseApprovers({ projectId: project.id, phase: "srs" });
  await assert.rejects(nameApprovers(store, { place, projectKey: PROJECT, stage: "srs", slackIds: ["U0ADMIN"], actorUserId: admin.id }), /only the platform owner/);
  await assert.rejects(setMemberApprovals(store, { place, projectKey: PROJECT, slackId: "U0ADMIN", stages: ["srs"], actorUserId: admin.id }), /only the platform owner/);
  await assert.rejects(assertMayChangeApprovers(store, { projectKey: PROJECT, actorUserId: null }), /only the platform owner/);
  const web = await putApprovals(store, { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_admin" } }, { orgId: project.org_id, projectKey: PROJECT, body: { approvers: [{ userId: admin.id, approverFor: ["srs"] }, { userId: anak.id, approverFor: ["tor", "plan", "srs", "arc", "iss", "bld", "tst", "uat", "rel", "cls"] }] }, actorUserId: admin.id });
  assert.equal(web.answer?.status, 403, JSON.stringify(web.answer?.body));
  assert.equal(web.answer.body.error.reason, "owner_only", JSON.stringify(web.answer.body));
  assert.deepEqual(await store.phaseApprovers({ projectId: project.id, phase: "srs" }), before, "refused: nothing changed");
  // The owner may.
  await nameApprovers(store, { place, projectKey: PROJECT, stage: "srs", slackIds: ["U0ADMIN"], actorUserId: anak.id });
  assert.deepEqual((await store.phaseApprovers({ projectId: project.id, phase: "srs" })).map((row) => row.user_id), [admin.id]);
  // Once Closure is approved, the run is over and an admin may again.
  await closeRun();
  await nameApprovers(store, { place, projectKey: PROJECT, stage: "srs", slackIds: ["U0CFRUV378D"], actorUserId: admin.id });
  assert.deepEqual((await store.phaseApprovers({ projectId: project.id, phase: "srs" })).map((row) => row.user_id), [anak.id]);
});
