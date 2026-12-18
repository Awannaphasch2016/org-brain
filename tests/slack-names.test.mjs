// Owner, 18 Dec 2026: a member added from Slack is named as Slack names
// them, not "Slack U…", and those already stored that way are renamed.
import assert from "node:assert/strict";
import test from "node:test";
import { addPerson, runAdminCommand } from "../lib/slack-admin.mjs";
import { isPlaceholderName, repairSlackNames, slackNameOf } from "../lib/slack-names.mjs";
import { addMember } from "../lib/slack-install.mjs";
import { authorizer } from "../lib/authorize.mjs";
import { platformFixture } from "./platform-harness.mjs";

const WORKSPACE = "T0CFZ4ZT20Z";
const place = { kind: "slack", workspaceId: WORKSPACE, channelId: "C0CG6SG8PNW" };
const slack = (people) => async (method, body) => (method === "users.info" && people[body.user] ? { ok: true, user: people[body.user] } : { ok: false, error: "user_not_found" });

test("a Slack name is read from users.info, and nothing is guessed", async () => {
  const api = slack({ U0NAT: { real_name: "Natthapon S.", name: "nat" }, U0BARE: { name: "bare" }, U0EMPTY: { real_name: " ", profile: {} } });
  assert.equal(await slackNameOf(api, "U0NAT"), "Natthapon S.");
  assert.equal(await slackNameOf(api, "U0BARE"), "bare");
  assert.equal(await slackNameOf(api, "U0EMPTY"), null);
  assert.equal(await slackNameOf(api, "U0MISSING"), null);
  assert.equal(await slackNameOf(async () => { throw new Error("down"); }, "U0NAT"), null);
  assert.equal(await slackNameOf(api, "not an id"), null);
  assert.equal(isPlaceholderName("Slack U0CN8GRGJJJ"), true);
  assert.equal(isPlaceholderName("Natthapon S."), false);
});

test("someone added from Slack gets their Slack name; without one, the earlier name", async () => {
  const { store, client, anak } = await platformFixture();
  const nameOf = (id) => slackNameOf(slack({ U0NAT: { real_name: "Natthapon S." } }), id);
  await addPerson(store, { place, slackId: "U0NAT", role: "pm", actorUserId: anak.id, nameOf });
  assert.equal((await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0NAT" })).display_name, "Natthapon S.");
  await addPerson(store, { place, slackId: "U0NONAME", role: "dev", actorUserId: anak.id, nameOf });
  assert.equal((await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0NONAME" })).display_name, "Slack U0NONAME");
  // The typed command does the same.
  const said = await runAdminCommand({ kind: "add-member", slackUserId: "U0CMD", role: "org_member" }, { store, authorize: authorizer(store), place, identity: { provider: "slack", tenant: WORKSPACE, externalId: "U0CFRUV378D" }, checks: {}, nameOf: async () => "Command Person" });
  assert.match(said, /is now a member/);
  assert.equal((await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0CMD" })).display_name, "Command Person");
  // Added again later, someone still named "Slack U…" is renamed; a real name is kept.
  await addMember(store, { organization: client, workspaceId: WORKSPACE, slackUserId: "U0NONAME", nameOf: async () => "Found Later" });
  assert.equal((await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0NONAME" })).display_name, "Found Later");
  await addMember(store, { organization: client, workspaceId: WORKSPACE, slackUserId: "U0NAT", nameOf: async () => "Someone Else" });
  assert.equal((await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0NAT" })).display_name, "Natthapon S.");
});

test("members already stored as 'Slack U…' are renamed, and only they", async () => {
  const { store, client } = await platformFixture();
  for (const id of ["U0OLD1", "U0OLD2"]) await addMember(store, { organization: client, workspaceId: WORKSPACE, slackUserId: id });
  const asked = [];
  const renamed = await repairSlackNames(store, { orgId: client.id, tenant: WORKSPACE, nameOf: async (id) => { asked.push(id); return id === "U0OLD1" ? "Old One" : null; } });
  assert.deepEqual(renamed, ["U0OLD1"]);
  assert.equal((await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0OLD1" })).display_name, "Old One");
  assert.equal((await store.userByIdentity({ provider: "slack", tenant: WORKSPACE, externalId: "U0OLD2" })).display_name, "Slack U0OLD2");
  assert.ok(!asked.includes("U0CFRUV378D"), "someone with a real name is not looked up");
});
