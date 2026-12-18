// Org-brain-ui #211 (18 Dec 2026): invitations carry only role keys, a web
// invitee becomes a member the way Slack onboarding makes one, roles stored
// as "PM" are read as keys, and a person sets their own name and email.
import assert from "node:assert/strict";
import test from "node:test";
import { acceptInvite, createInviteLink, getMe, getMembers, putMe } from "../lib/web-api.mjs";
import { cleanEmail } from "../lib/web-identity.mjs";
import { ensureSchema } from "../lib/platform-schema.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const web = (sub) => ({ issuer: ISSUER, sub, identity: { provider: "clerk", tenant: ISSUER, externalId: sub } });
const tokenOf = (url) => url.split("/invite/")[1];

async function setup() {
  const fixture = await platformFixture();
  await fixture.store.linkIdentity({ userId: fixture.anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  return { ...fixture, owner: web("user_anak") };
}

test("an invitation link carries a role key, in any case, and refuses anything else", async () => {
  const { store, client, owner } = await setup();
  for (const [given, stored] of [["PM", "pm"], ["dev", "dev"], ["", null]]) {
    const made = await createInviteLink(store, owner, { orgId: client.id, jobRole: given, baseUrl: "https://ui.test" });
    assert.equal(made.status, 201, given);
    const accepted = await acceptInvite(store, web(`user_${given || "none"}`), { token: tokenOf(made.body.url), displayName: "New Person" });
    assert.equal(await store.jobRole(client.id, accepted.body.userId), stored, given);
  }
  const bad = await createInviteLink(store, owner, { orgId: client.id, jobRole: "Designer", baseUrl: "https://ui.test" });
  assert.equal(bad.status, 400);
});

test("a web invitee gets the organisation's member role and the email they gave", async () => {
  const { store, client, owner } = await setup();
  const made = await createInviteLink(store, owner, { orgId: client.id, jobRole: "sa", baseUrl: "https://ui.test" });
  const accepted = await acceptInvite(store, web("user_kim"), { token: tokenOf(made.body.url), displayName: "Kim", email: " Kim@Example.COM " });
  assert.equal(accepted.status, 200);
  assert.deepEqual((await store.rolesOf(accepted.body.userId, { orgId: client.id })).organization, ["org_member"]);
  const kim = (await getMembers(store, owner, { orgId: client.id })).body.members.find((member) => member.userId === accepted.body.userId);
  assert.deepEqual({ name: kim.displayName, email: kim.email, role: kim.jobRole, admin: kim.admin }, { name: "Kim", email: "kim@example.com", role: "sa", admin: false });
});

test("a person sets their own name and email, and only their own", async () => {
  const { store, client, owner } = await setup();
  const made = await createInviteLink(store, owner, { orgId: client.id, baseUrl: "https://ui.test" });
  const accepted = await acceptInvite(store, web("user_lee"), { token: tokenOf(made.body.url) });
  const before = (await getMembers(store, owner, { orgId: client.id })).body.members.find((member) => member.userId === accepted.body.userId);
  assert.equal(before.displayName, "Org Brain UI user");
  assert.equal(before.email, null);
  assert.equal((await putMe(store, web("user_lee"), { body: { displayName: "Lee Chen", email: "lee@example.com" } })).status, 200);
  const after = (await getMembers(store, owner, { orgId: client.id })).body.members.find((member) => member.userId === accepted.body.userId);
  assert.deepEqual({ name: after.displayName, email: after.email }, { name: "Lee Chen", email: "lee@example.com" });
  // GET /web/me returns what is stored, so the web sends a change only when it differs.
  const me = (await getMe(store, web("user_lee"), { orgId: client.id })).body.user;
  assert.deepEqual({ name: me.name, email: me.email }, { name: "Lee Chen", email: "lee@example.com" });
  assert.equal((await putMe(store, web("user_lee"), { body: { email: "not an email" } })).status, 400);
  assert.equal((await putMe(store, web("user_lee"), { body: { displayName: "" } })).status, 400);
  assert.equal((await putMe(store, web("user_lee"), { body: {} })).status, 400);
  assert.equal((await putMe(store, web("user_stranger"), { body: { displayName: "X" } })).status, 403);
  assert.equal(cleanEmail("a@b.co"), "a@b.co");
  assert.equal(cleanEmail("a@b"), null);
});

test("roles stored as 'PM' are written as keys by the migration", async () => {
  const { store, client, db } = await setup();
  const pat = await store.createUser({ displayName: "Pat" });
  await store.addMember({ orgId: client.id, userId: pat.id });
  await db.query("update memberships set job_role = 'PM' where user_id = $1", [pat.id]);
  await db.query("delete from schema_migrations where id = '035-member-email-and-role-keys'");
  await ensureSchema(db);
  assert.equal(await store.jobRole(client.id, pat.id), "pm");
});
