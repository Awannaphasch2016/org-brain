// Account keys (lib/account-keys.mjs) and `ob spend show`
// (lib/commands/spend.mjs) at their limits, with no database and no network.
import assert from "node:assert/strict";
import test from "node:test";
import { ACCOUNT_KEY, getAccountKeys, hashAccountKey, postAccountKey, postAccountKeyRevoke, postAccountKeyRoll } from "../lib/account-keys.mjs";
import { SPEND_MARGIN_USD, spendShow } from "../lib/commands/spend.mjs";

const DAY = 86_400_000;
const NOW = Date.now();
const iso = (at) => new Date(at).toISOString();
const PERSON = { identity: { provider: "clerk", tenant: "t", externalId: "pat" } };
const OLD = "11111111-1111-4111-8111-111111111111";

const keyRow = (fields = {}) => ({ id: OLD, name: "zoe", created_at: iso(NOW - 10 * DAY), expires_at: null, revoked_at: null, replaced_by: null, ...fields });

// A store with the person's keys that keeps what is written to it.
function storeWith(rows = [], { user = { id: "u-1" }, rolls = true } = {}) {
  const writes = [];
  return {
    writes,
    userByIdentity: async () => user,
    accountKeysOf: async () => rows,
    addAccountKey: async (input) => (writes.push(["add", input]), keyRow({ id: input.id, name: input.name, created_at: iso(NOW), expires_at: input.expiresAt })),
    rollAccountKey: async (input) => (writes.push(["roll", input]), rolls ? keyRow({ id: input.id, created_at: iso(NOW), expires_at: input.expiresAt }) : null),
    revokeAccountKey: async (input) => (writes.push(["revoke", input]), null),
  };
}

test("a signed-in person without an account can neither list, make, revoke nor roll over a key", async () => {
  const store = storeWith([keyRow()], { user: null });
  const answers = [await getAccountKeys(store, PERSON), await postAccountKey(store, PERSON, { body: { name: "zoe" } }), await postAccountKeyRevoke(store, PERSON, { keyId: OLD }), await postAccountKeyRoll(store, PERSON, { keyId: OLD })];
  assert.deepEqual(answers.map((answer) => answer.status), [403, 403, 403, 403]);
  assert.deepEqual(store.writes, []);
});

test("the store gets the hash of a new key, and the secret is only in the answer", async () => {
  const store = storeWith();
  const { status, body } = await postAccountKey(store, PERSON, { body: { name: " zoe " } });
  assert.equal(status, 201);
  assert.equal(body.secret.match(ACCOUNT_KEY)?.[1], body.key.id);
  assert.deepEqual(store.writes, [["add", { id: body.key.id, userId: "u-1", name: "zoe", keyHash: hashAccountKey(body.secret), expiresAt: null }]]);
  assert.equal(JSON.stringify([store.writes, body.key]).includes(body.secret), false);
});

test("a key expires at most 365 days ahead, and not now or on something that is no date", async () => {
  const make = async (expiresAt) => {
    const store = storeWith();
    const { status } = await postAccountKey(store, PERSON, { body: { name: "zoe", expiresAt }, now: NOW });
    return [status, store.writes[0]?.[1].expiresAt];
  };
  assert.deepEqual(await make(iso(NOW + 365 * DAY)), [201, iso(NOW + 365 * DAY)]);
  assert.deepEqual(await make(iso(NOW + 365 * DAY + 1)), [400, undefined]);
  assert.deepEqual(await make(iso(NOW)), [400, undefined]);
  assert.deepEqual(await make("soon"), [400, undefined]);
  assert.deepEqual(await make(""), [201, null], "an empty expiry is none");
});

test("a person holds 20 active keys at most; revoked and expired ones do not count", async () => {
  const active = (count) => Array.from({ length: count }, () => keyRow());
  const ended = [keyRow({ revoked_at: iso(NOW - DAY) }), keyRow({ expires_at: iso(NOW - DAY) })];
  assert.equal((await postAccountKey(storeWith([...active(19), ...ended]), PERSON, { body: { name: "zoe" } })).status, 201);
  const full = storeWith(active(20));
  assert.equal((await postAccountKey(full, PERSON, { body: { name: "zoe" } })).status, 409);
  assert.deepEqual(full.writes, []);
});

test("a key id that is not one is refused before the store is asked", async () => {
  const store = storeWith([keyRow()]);
  for (const keyId of [undefined, "", "1 or 1=1", `${OLD}0`]) {
    assert.equal((await postAccountKeyRevoke(store, PERSON, { keyId })).status, 404);
    assert.equal((await postAccountKeyRoll(store, PERSON, { keyId })).status, 404);
  }
  assert.deepEqual(store.writes, []);
});

test("a rolled-over key keeps the old one's lifetime, from 1 to 365 days, and the old one gets a day more at most", async () => {
  const roll = async (fields) => {
    const store = storeWith([keyRow(fields)]);
    const { status, body } = await postAccountKeyRoll(store, PERSON, { keyId: OLD, now: NOW });
    assert.deepEqual([status, body.replaces], [201, OLD]);
    const [, written] = store.writes[0];
    assert.equal(written.keyHash, hashAccountKey(body.secret));
    assert.equal(written.oldExpiresAt, iso(NOW + DAY));
    return written.expiresAt;
  };
  const lifetime = (days) => ({ created_at: iso(NOW + DAY / 2 - days * DAY), expires_at: iso(NOW + DAY / 2) });
  assert.equal(await roll(lifetime(30)), iso(NOW + 30 * DAY));
  assert.equal(await roll(lifetime(0.75)), iso(NOW + DAY));
  assert.equal(await roll(lifetime(400)), iso(NOW + 365 * DAY));
  assert.equal(await roll({}), null, "no expiry stays no expiry");
});

test("a key that is revoked, expired or already replaced does not roll over", async () => {
  for (const fields of [{ revoked_at: iso(NOW - DAY) }, { expires_at: iso(NOW - DAY) }, { replaced_by: "x", expires_at: iso(NOW + DAY) }]) {
    const store = storeWith([keyRow(fields)]);
    assert.equal((await postAccountKeyRoll(store, PERSON, { keyId: OLD })).status, 404);
    assert.deepEqual(store.writes, []);
  }
});

test("a rollover that lost to a revocation meanwhile hands out no secret", async () => {
  const answer = await postAccountKeyRoll(storeWith([keyRow()], { rolls: false }), PERSON, { keyId: OLD });
  assert.equal(answer.status, 404);
  assert.equal(JSON.stringify(answer).includes("kob_"), false);
});

// --- ob spend show --------------------------------------------------------------

const show = (data, estimate = null, env = { OPENROUTER_API_KEY: "test-key" }) => spendShow.read(null, { estimate }, { env, fetch: async () => ({ ok: true, status: 200, json: async () => data }) });

test("a planned spend may use exactly what is left less the margin, and not a cent more", async () => {
  const data = { data: { usage: 5, limit: 20, limit_remaining: 10 } };
  const room = 10 - SPEND_MARGIN_USD;
  const fits = await show(data, room);
  assert.deepEqual([fits.fits, fits.remaining, fits.leftAfter], [true, 10, SPEND_MARGIN_USD]);
  await assert.rejects(show(data, room + 0.01), { code: "over_limit" });
});

test("what is left is the limit less the usage when OpenRouter does not say it, and a key with no limit has none", async () => {
  assert.equal((await show({ data: { usage: 12.5, limit: 20 } })).remaining, 7.5);
  const open = await show({ data: { usage: 3, limit: null } }, 1000);
  assert.deepEqual([open.limit, open.remaining, open.fits, open.leftAfter], [null, null, true, null]);
});

test("an answer without the key's figures is refused, never read as a key with no limit", async () => {
  for (const body of [{}, null, { data: null }, { data: {} }, { data: { usage: 3 } }, { data: { usage: 3, limit: "none" } }]) await assert.rejects(show(body, 1000), { code: "openrouter_refused" });
  const notJson = async () => ({ ok: true, status: 200, json: async () => JSON.parse("<html>") });
  await assert.rejects(spendShow.read(null, { estimate: 1 }, { env: { OPENROUTER_API_KEY: "test-key" }, fetch: notJson }), { code: "openrouter_refused" });
});

test("without a key nothing is asked, and a failed call is said without the key", async () => {
  let calls = 0;
  const fetch = async () => (calls++, Promise.reject(new Error("socket closed")));
  await assert.rejects(spendShow.read(null, { estimate: null }, { env: { OPENROUTER_API_KEY: "  " }, fetch }), { code: "missing_openrouter_key" });
  assert.equal(calls, 0);
  await assert.rejects(spendShow.read(null, { estimate: null }, { env: { OPENROUTER_API_KEY: "test-key" }, fetch }), (error) => error.code === "openrouter_unreachable" && !error.message.includes("test-key"));
});

test("an estimate is a positive number of dollars", () => {
  const parse = (estimate) => spendShow.parse({ options: { estimate } });
  assert.deepEqual([parse(undefined), parse("1.50")], [{ estimate: null }, { estimate: 1.5 }]);
  for (const bad of ["", "0", "-1", "ten", "Infinity"]) assert.throws(() => parse(bad), { code: "invalid_input" }, bad);
});
