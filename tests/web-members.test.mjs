// Org-brain-ui #206: the Members page. An organisation admin lists the
// members, changes a member's role or admin status, and removes a member.
// Nobody else can, nothing reaches another organisation, and the last admin
// stays.
import assert from "node:assert/strict";
import test from "node:test";
import { deleteMember, getMembers, patchMember } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const webPerson = (sub) => ({ issuer: ISSUER, sub, identity: { provider: "clerk", tenant: ISSUER, externalId: sub } });

async function setup() {
  const fixture = await platformFixture();
  const { store, internal, client, anak } = fixture;
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const add = async (org, name, sub, jobRole) => {
    const user = await store.createUser({ displayName: name });
    await store.addMember({ orgId: org.id, userId: user.id });
    await store.assignRole({ userId: user.id, role: "org_member", orgId: org.id });
    await store.setJobRole({ orgId: org.id, userId: user.id, role: jobRole });
    if (sub) await store.linkIdentity({ userId: user.id, provider: "clerk", tenant: ISSUER, externalId: sub });
    return user;
  };
  const pat = await add(client, "Pat", "user_pat", "dev");
  const kim = await add(client, "Kim", null, "sa");
  const other = await add(internal, "Other Org Person", "user_other", "pm");
  return { ...fixture, pat, kim, other, owner: webPerson("user_anak") };
}

test("an organization admin lists the members with role, admin and web sign-in", async () => {
  const { store, client, owner, pat, kim, other } = await setup();
  const listed = await getMembers(store, owner, { orgId: client.id });
  assert.equal(listed.status, 200);
  const byId = new Map(listed.body.members.map((member) => [member.userId, member]));
  assert.deepEqual({ ...byId.get(pat.id) }, { userId: pat.id, displayName: "Pat", email: null, jobRole: "dev", admin: false, webSignIn: true, slackUserId: null });
  assert.equal(byId.get(kim.id).webSignIn, false);
  assert.equal(byId.get(kim.id).jobRole, "sa");
  assert.equal(byId.has(other.id), false, "a member of another organisation is not listed");
  assert.deepEqual(listed.body.jobRoles.map((role) => role.key), ["pm", "sa", "ae", "dev"]);
});

test("a member who is not an admin, or a stranger, cannot list or change members", async () => {
  const { store, client, pat, kim } = await setup();
  for (const person of [webPerson("user_pat"), webPerson("user_stranger")]) {
    assert.equal((await getMembers(store, person, { orgId: client.id })).status, 403);
    assert.equal((await patchMember(store, person, { orgId: client.id, userId: kim.id, body: { admin: true } })).status, 403);
    assert.equal((await deleteMember(store, person, { orgId: client.id, userId: kim.id })).status, 403);
  }
  assert.equal((await store.rolesOf(kim.id, { orgId: client.id })).organization.includes("org_admin"), false);
  assert.equal((await store.membership(client.id, pat.id)).status, "active");
});

test("an admin changes a member's role and admin status, and it is in the audit trail", async () => {
  const { store, client, owner, kim } = await setup();
  const changed = await patchMember(store, owner, { orgId: client.id, userId: kim.id, body: { jobRole: "pm", admin: true } });
  assert.equal(changed.status, 200);
  assert.deepEqual({ jobRole: changed.body.member.jobRole, admin: changed.body.member.admin }, { jobRole: "pm", admin: true });
  const back = await patchMember(store, owner, { orgId: client.id, userId: kim.id, body: { admin: false } });
  assert.equal(back.body.member.admin, false);
  assert.equal((await store.rolesOf(kim.id, { orgId: client.id })).organization.includes("org_member"), true, "still a member");
  const trail = await store.auditTrail(client.id);
  assert.ok(trail.some((event) => event.action === "member.role" && event.target === kim.id && event.detail === "sa -> pm"));
  assert.ok(trail.some((event) => event.action === "member.admin" && event.detail === "made admin"));
  for (const body of [{}, { jobRole: "designer" }, { admin: "yes" }]) assert.equal((await patchMember(store, owner, { orgId: client.id, userId: kim.id, body })).status, 400, JSON.stringify(body));
});

test("nothing reaches a person outside the organisation", async () => {
  const { store, client, internal, owner, other } = await setup();
  assert.equal((await patchMember(store, owner, { orgId: client.id, userId: other.id, body: { admin: true } })).status, 404);
  assert.equal((await deleteMember(store, owner, { orgId: client.id, userId: other.id })).status, 404);
  assert.equal((await deleteMember(store, owner, { orgId: client.id, userId: "not-a-uuid" })).status, 404);
  assert.equal((await store.membership(internal.id, other.id)).status, "active", "their own membership is untouched");
  assert.equal((await store.rolesOf(other.id, { orgId: client.id })).organization.length, 0);
});

test("an admin removes a member; the last admin can be neither removed nor demoted", async () => {
  const { store, client, owner, anak, pat } = await setup();
  const removed = await deleteMember(store, owner, { orgId: client.id, userId: pat.id });
  assert.equal(removed.status, 200);
  assert.equal((await store.membership(client.id, pat.id)).status, "revoked");
  assert.equal((await getMembers(store, owner, { orgId: client.id })).body.members.some((member) => member.userId === pat.id), false);
  assert.equal(await store.adminCount(client.id), 1);
  const demote = await patchMember(store, owner, { orgId: client.id, userId: anak.id, body: { admin: false, jobRole: "sa" } });
  assert.deepEqual({ status: demote.status, reason: demote.body.error.reason }, { status: 409, reason: "last_admin" });
  assert.equal(await store.jobRole(client.id, anak.id), "pm", "a refused request changes nothing");
  const remove = await deleteMember(store, owner, { orgId: client.id, userId: anak.id });
  assert.deepEqual({ status: remove.status, reason: remove.body.error.reason }, { status: 409, reason: "last_admin" });
});
