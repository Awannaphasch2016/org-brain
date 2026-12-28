// What the command layer reads to authorise a command, and the acted-for
// record it writes (lib/commands/record.mjs), against a database that keeps
// every call made to it.
import assert from "node:assert/strict";
import test from "node:test";
import { hashAccountKey } from "../lib/account-keys.mjs";
import { accountByKey, actedForInsert, authorityStore, internalOrganizationId } from "../lib/commands/record.mjs";

const USER = "00000000-0000-4000-8000-00000000000a";
const KEY_ID = "00000000-0000-4000-8000-000000000001";
const KEY = `kob_${KEY_ID}_${"A".repeat(43)}`;

function database(...rows) {
  const calls = [];
  return { calls, query: async (text, params) => { calls.push({ text, params }); return { rows }; } };
}

test("a karant.ai user id that is no id is refused without asking the database", async () => {
  const db = database({ found: true });
  for (const externalId of ["", null, "anna", `${USER}0`, `${USER}' or true`]) {
    assert.equal(await authorityStore(db).userByIdentity({ provider: "orgbrain", externalId }), null);
  }
  assert.deepEqual(db.calls, []);
  assert.deepEqual(await authorityStore(db).userByIdentity({ provider: "orgbrain", externalId: USER }), { id: USER });
  assert.equal(await authorityStore(database({ found: false })).userByIdentity({ provider: "orgbrain", externalId: USER }), null);
});

test("a person is found by provider, tenant and id, and an unknown one is null", async () => {
  const db = database({ id: USER });
  assert.deepEqual(await authorityStore(db).userByIdentity({ provider: "github", externalId: 42 }), { id: USER });
  assert.deepEqual(db.calls[0].params, ["github", "", "42"]);
  assert.equal(await authorityStore(database({ id: null })).userByIdentity({ provider: "slack", tenant: "T1", externalId: "U1" }), null);
  assert.equal(await authorityStore(database()).userByIdentity({ provider: "slack", tenant: "T1", externalId: "U1" }), null);
});

test("only platform roles are answered, sorted, and none for a person without any", async () => {
  const roles = ["support", "admin"];
  assert.deepEqual(await authorityStore(database({ roles })).rolesOf(USER), { platform: ["admin", "support"], organization: [], project: [] });
  assert.deepEqual(roles, ["support", "admin"], "the database's row is left as it was");
  assert.deepEqual(await authorityStore(database({ roles: null })).rolesOf(USER), { platform: [], organization: [], project: [] });
  assert.equal(await internalOrganizationId(database()), null);
});

test("text that is no account key never reaches the database", async () => {
  const db = database({ key_id: KEY_ID, user_id: USER, name: "zoe", expires_at: null });
  for (const key of [null, "", "kob_", KEY.slice(0, -1), `${KEY}A`, `x${KEY}`]) assert.equal(await accountByKey(db, key), null);
  assert.deepEqual(db.calls, []);
});

test("an account key is looked up by its hash alone, and only its own row is taken", async () => {
  const row = { key_id: KEY_ID, user_id: USER, name: "zoe", expires_at: "2027-01-02T03:04:05Z" };
  const db = database(row);
  assert.deepEqual(await accountByKey(db, ` ${KEY}\n`), { keyId: KEY_ID, userId: USER, name: "zoe", expiresAt: "2027-01-02T03:04:05.000Z" });
  assert.deepEqual(db.calls[0].params, [hashAccountKey(KEY)]);
  assert.equal((await accountByKey(database({ ...row, expires_at: null }), KEY)).expiresAt, null);
  assert.equal(await accountByKey(database({ ...row, key_id: USER }), KEY), null, "a row of another key");
  assert.equal(await accountByKey(database(), KEY), null, "revoked, expired or unknown");
});

// The insert's columns by name, so a value in the wrong column is seen.
function columns(insert) {
  const names = insert.text.match(/\(([^)]+)\)/)[1].split(",").map((name) => name.trim());
  assert.equal(names.length, insert.params.length);
  return Object.fromEntries(names.map((name, index) => [name, insert.params[index]]));
}
const record = { id: KEY_ID, action: "project.stop", orgId: "org-1", forUserId: USER, channel: "cli", authority: "own_right", outcome: "allowed", requestTraceId: "trace-1" };

test("a platform agent's record names it and its keys, and no acting person", () => {
  const row = columns(actedForInsert({ ...record, actor: { kind: "platform_agent", name: "zoe", agentId: "a-1", keyId: "k-1", accountKeyId: "ak-1", userId: "ignored" }, subject: { project: "p" }, execution: { by: "karant.ai" } }));
  assert.deepEqual(row, {
    id: KEY_ID, kind: "decision", follows: null, action: "project.stop", org_id: "org-1", subject: '{"project":"p"}', actor_kind: "platform_agent", actor_user_id: null, platform_agent: "zoe", channel: "cli", for_user_id: USER,
    authority: "own_right", reason: null, execution: '{"by":"karant.ai"}', outcome: "allowed", refusal_code: null, effect_state: null, request_trace_id: "trace-1", agent_id: "a-1", agent_key_id: "k-1", account_key_id: "ak-1",
  });
});

test("a person's record names the person and carries no platform agent or key", () => {
  const row = columns(actedForInsert({ ...record, actor: { kind: "person", userId: USER, name: "x", agentId: "a", keyId: "k", accountKeyId: "ak" } }));
  assert.deepEqual([row.actor_user_id, row.platform_agent, row.agent_id, row.agent_key_id, row.account_key_id], [USER, null, null, null, null]);
});

test("a refusal code is kept on a refusal only, and long texts are cut to their columns", () => {
  const actor = { kind: "person", userId: USER };
  const long = "r".repeat(600);
  assert.equal(columns(actedForInsert({ ...record, actor, refusalCode: "no_role" })).refusal_code, null);
  const refused = columns(actedForInsert({ ...record, actor, outcome: "refused", refusalCode: long, reason: ` ${long}`, requestTraceId: long }));
  assert.deepEqual([refused.refusal_code, refused.reason, refused.request_trace_id], ["r".repeat(80), "r".repeat(500), "r".repeat(200)]);
});
