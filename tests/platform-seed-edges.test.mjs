// The edges of the starting data (lib/platform-seed.mjs): a name nobody has,
// and applying it a second time. One database serves both tests.
import assert from "node:assert/strict";
import test from "node:test";
import { applySeed } from "../lib/platform-seed.mjs";
import { platformFixture } from "./platform-harness.mjs";

const { db, store, client, seed } = await platformFixture();

test("starting data that names an unknown person is refused", async () => {
  const data = (organizationFields) => ({ users: [{ ref: "a", displayName: "A", identities: [{ provider: "slack", tenant: "T9", externalId: "U9A" }] }], organizations: [{ key: "edge-org", name: "Edge", type: "client", ...organizationFields }] });
  await assert.rejects(applySeed(db, data({ members: [{ user: "ghost" }] })), { message: "seed: organisation edge-org names an unknown user ghost" });
  const project = { key: "edge", workflowDefinition: "ghost-flow", repository: "example/edge" };
  await assert.rejects(applySeed(db, data({ projects: [{ ...project, createdBy: "ghost" }] })), { message: "seed: project edge names an unknown user ghost" });
  await applySeed(db, {});
});

test("applying the starting data again keeps a role changed since and adds no second person", async () => {
  const { user: ref } = seed.organizations.find((org) => org.key === client.key).members.find((member) => member.jobRole);
  const identity = seed.users.find((user) => user.ref === ref).identities[0];
  const person = await store.userByIdentity(identity);
  const users = async () => (await db.query("select count(*)::int as n from users", [])).rows[0].n;
  const before = await users();
  await store.setJobRole({ orgId: client.id, userId: person.id, role: "ae" });
  await applySeed(db, seed);
  assert.equal(await store.jobRole(client.id, person.id), "ae");
  assert.equal(await users(), before);
});
