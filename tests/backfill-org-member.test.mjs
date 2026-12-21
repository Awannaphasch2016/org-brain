// Migration 062: an active member with no organisation role is given
// org_member; an admin, a member who has a role, and an ended membership are
// left as they are; running it again adds nothing.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { mayDecide } from "../lib/authority.mjs";
import { MIGRATIONS } from "../lib/platform-schema.mjs";
import { obDatabases } from "./ob-harness.mjs";

let w;
before(async () => {
  w = await obDatabases();
});
after(async () => {
  await w.close();
});

test("migration 062 gives org_member to active members without an organisation role, and to nobody else", async () => {
  const migration = MIGRATIONS.find((entry) => entry.id === "062-backfill-org-member");
  assert.ok(migration, "the migration exists");
  const orgId = (await w.owner.query("select id from organizations order by created_at, key limit 1")).rows[0].id;
  const person = async (name, { role = null, revoked = false } = {}) => {
    const user = await w.store.createUser({ displayName: name });
    await w.store.linkIdentity({ userId: user.id, provider: "slack", tenant: "T0BACKFILL", externalId: `U${name.toUpperCase().replace(/[^A-Z]/g, "")}` });
    await w.store.addMember({ orgId, userId: user.id });
    if (role) await w.store.assignRole({ userId: user.id, role, orgId });
    if (revoked) await w.store.revokeMember({ orgId, userId: user.id });
    return user.id;
  };
  // As a person invited on the web before #656 was left: a member, no role.
  const early = await person("early");
  const admin = await person("admin", { role: "org_admin" });
  const member = await person("member", { role: "org_member" });
  const gone = await person("gone", { revoked: true });
  const rolesOf = async (userId) => (await w.owner.query("select role from role_assignments where user_id = $1 and org_id = $2 and scope_type = 'organization' order by role", [userId, orgId])).rows.map((row) => row.role);
  const total = async () => Number((await w.owner.query("select count(*) as n from role_assignments")).rows[0].n);
  const identity = { provider: "slack", tenant: "T0BACKFILL", externalId: "UEARLY" };
  assert.equal((await mayDecide(w.store, identity, "agent.own", { place: { kind: "web", orgId } })).allowed, false, "before: the Delegate agents page is refused");

  const before = await total();
  for (const statement of migration.statements) await w.owner.query(statement, []);
  assert.deepEqual(await rolesOf(early), ["org_member"]);
  assert.deepEqual(await rolesOf(admin), ["org_admin"]);
  assert.deepEqual(await rolesOf(member), ["org_member"]);
  assert.deepEqual(await rolesOf(gone), []);
  assert.equal(await total(), before + 1, "one role, for the one member without any");
  assert.equal((await mayDecide(w.store, identity, "agent.own", { place: { kind: "web", orgId } })).allowed, true, "after: the member may open the Delegate agents page");

  for (const statement of migration.statements) await w.owner.query(statement, []);
  assert.equal(await total(), before + 1, "running it again adds nothing");
});
