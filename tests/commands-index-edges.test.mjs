// The command layer's paths the database scenarios (tests/ob-scenarios.mjs)
// do not reach: a person acting themselves on the web, a refusal that cannot
// be recorded, a file or an effect that fails after the record is written,
// and what is kept out of error texts. The databases are fakes that keep
// every statement, so a test can show what was written and in which order.
import assert from "node:assert/strict";
import test from "node:test";
import { COMMANDS, parsePerson, runCommand } from "../lib/commands/index.mjs";

const USER = "11111111-1111-4111-8111-111111111111";
const ORG = "22222222-2222-4222-8222-222222222222";
const KEY_ID = "33333333-3333-4333-8333-333333333333";
const KEY = `kob_${KEY_ID}_${"A".repeat(43)}`;
const PERSON = Object.freeze({ provider: "slack", tenant: "T1", externalId: "U1" });
const ENV = Object.freeze({ CALIBRATION_WRITER_DATABASE_URL: "fake://writer", EXPERIMENTS_DATABASE_URL: "fake://experiments" });
const DRAFT = "---\nid: CD-901\nclass: decision\ntitle: A test decision\nstatus: approved\naudience: delivery\nphases: [all]\n---\nThe text.\n";
const PRICE = { options: { vendor: "gateway", model: "acme/model-1", input: "1", output: "2", source: "https://example.com/prices", "fetched-at": "2026-12-20T08:00:00Z" } };
const INVALIDATE = { positional: ["exp-1"], options: { "reason-kind": "setup", reason: "Wrong input", evidence: "https://example.com/check" } };

// The platform database: the authority reads a command makes, and every
// transaction, kept by its statements. account: the row the key lookup gives.
function platform({ user = USER, roles = ["platform_owner"], org = ORG, account = null, log = [], failTransaction = null } = {}) {
  const transactions = [];
  const db = {
    async query(text) {
      if (text.includes("pg_has_role")) return { rows: [{ member: true, superuser: false, changeable: 0 }] };
      if (text.includes("command_user_by_identity")) return { rows: [{ id: user }] };
      if (text.includes("command_user_exists")) return { rows: [{ found: user !== null }] };
      if (text.includes("command_platform_roles")) return { rows: [{ roles }] };
      if (text.includes("command_internal_org")) return { rows: [{ id: org }] };
      if (text.includes("command_account_by_key")) return { rows: account ? [account] : [] };
      if (text.includes("from decisions_current") || text.includes("from model_prices")) return { rows: [] };
      throw new Error(`unexpected query: ${text}`);
    },
    async transaction(statements) {
      if (failTransaction) throw failTransaction;
      transactions.push(statements);
      log.push("record");
      return statements.map(() => ({ rows: [] }));
    },
  };
  return { db, transactions, log };
}

// The experiments database: exp-1 is recorded and valid.
function experiments({ log = [], failInsert = null } = {}) {
  return {
    async query(text) {
      if (text.startsWith("select 1 from experiments")) return { rows: [{}] };
      if (text.startsWith("select verdict")) return { rows: [] };
      if (text.startsWith("insert into experiment_validity_events")) {
        log.push("effect");
        if (failInsert) throw failInsert;
        return { rows: [{ recorded_at: "2026-12-21T00:00:00.000Z" }] };
      }
      throw new Error(`unexpected query: ${text}`);
    },
  };
}

const context = (world, extra = {}) => ({
  env: ENV,
  connect: async (url) => (url === ENV.EXPERIMENTS_DATABASE_URL ? extra.external : world.db),
  channel: "web",
  actor: { person: PERSON },
  now: () => new Date("2026-12-21T00:00:00Z"),
  requestTraceId: "trace-1",
  ...extra,
});

// What an acted-for record says, by the column names of its insert.
function record({ text, params }) {
  const columns = text.slice(text.indexOf("(") + 1, text.indexOf(")")).split(",").map((name) => name.trim());
  return Object.fromEntries(columns.map((name, index) => [name, params[index]]));
}

test("a person's reference is read as Slack or Org Brain, and anything else is nobody", () => {
  assert.deepEqual(parsePerson(" slack:T1:U1 "), PERSON);
  assert.deepEqual(parsePerson("slack::U1"), { provider: "slack", tenant: "", externalId: "U1" });
  assert.deepEqual(parsePerson(`orgbrain:${USER}`), { provider: "orgbrain", tenant: "", externalId: USER });
  for (const ref of [null, undefined, "", "U1", "slack:U1", "slack:T1:", "slack:T1:U1:more", "orgbrain:42", `web:${USER}`]) assert.equal(parsePerson(ref), null, String(ref));
});

test("a name every JavaScript object has is not a command, and nothing connects", async () => {
  for (const name of ["constructor", "toString", "__proto__", undefined]) {
    const out = await runCommand(name, {}, { env: ENV, connect: () => assert.fail("connected") });
    assert.deepEqual([out.ok, out.error.code], [false, "unknown_command"], String(name));
  }
  assert.ok(Object.isFrozen(COMMANDS));
});

test("a person on the web acts themselves: no account key, and the record names the person and no platform agent", async () => {
  const world = platform();
  const out = await runCommand("prices add", PRICE, context(world));
  assert.equal(out.ok, true, JSON.stringify(out));
  assert.equal(world.transactions.length, 1, "the price and its record are one transaction");
  const [decision, price] = world.transactions[0];
  assert.match(price.text, /insert into model_prices/);
  const row = record(decision);
  assert.deepEqual(
    [row.id, row.actor_kind, row.actor_user_id, row.platform_agent, row.for_user_id, row.channel, row.authority, row.outcome, row.request_trace_id],
    [out.actedForRecord, "person", USER, null, USER, "web", "own_right", "allowed", "trace-1"],
  );
});

test("a refusal is recorded for a known person, and only answered for an unknown one or with no organisation to record it in", async () => {
  const withoutRole = platform({ roles: [] });
  const refused = await runCommand("prices add", PRICE, context(withoutRole));
  assert.equal(refused.error.code, "not_allowed");
  assert.equal(withoutRole.transactions.length, 1);
  assert.equal(withoutRole.transactions[0].length, 1, "the record alone, no price");
  const row = record(withoutRole.transactions[0][0]);
  assert.deepEqual([row.id, row.outcome, row.refusal_code, row.authority, row.for_user_id], [refused.actedForRecord, "refused", "not_allowed", "none", USER]);

  const unknown = platform({ user: null });
  const nobody = await runCommand("prices add", PRICE, context(unknown));
  assert.deepEqual([nobody.error.code, nobody.actedForRecord, unknown.transactions], ["not_allowed", null, []]);

  const noOrg = platform({ org: null });
  const homeless = await runCommand("prices add", PRICE, context(noOrg));
  assert.deepEqual([homeless.error.code, homeless.actedForRecord, noOrg.transactions], ["no_internal_organization", null, []]);
});

test("a write that names no person, or a platform agent with a malformed name, is refused before anything is written", async () => {
  for (const actor of [undefined, {}, { person: { provider: "slack", tenant: "T1" } }, { person: PERSON, platformAgent: "Not A Name" }, { person: PERSON, platformAgent: "" }]) {
    const world = platform();
    const out = await runCommand("prices add", PRICE, context(world, { actor }));
    assert.deepEqual([out.error?.code, world.transactions], ["unknown_actor", []], JSON.stringify(actor));
  }
});

test("a key is refused when the database answers with another key's row, and a delegate agent's key is never looked up", async () => {
  const account = { key_id: USER, user_id: USER, name: "zoe", expires_at: null };
  const other = platform({ account });
  assert.equal((await runCommand("prices list", {}, context(other, { actor: { key: KEY } }))).error.code, "unauthenticated");

  const world = platform({ account: { ...account, key_id: KEY_ID } });
  const query = world.db.query;
  world.db.query = (text, params) => (text.includes("command_account_by_key") ? assert.fail("looked up") : query(text, params));
  assert.equal((await runCommand("prices list", {}, context(world, { actor: { key: ` kag_${KEY.slice(4)}` } }))).error.code, "unauthenticated");
});

test("a call with an account key may name the key's owner by their Slack identity, and is recorded for that person with the key", async () => {
  const world = platform({ account: { key_id: KEY_ID, user_id: USER, name: "zoe", expires_at: null } });
  const out = await runCommand("prices add", PRICE, context(world, { channel: "cli", actor: { key: KEY, person: PERSON } }));
  assert.equal(out.ok, true, JSON.stringify(out));
  const row = record(world.transactions[0][0]);
  assert.deepEqual([row.actor_kind, row.platform_agent, row.for_user_id, row.account_key_id], ["platform_agent", "zoe", USER, KEY_ID]);
  assert.equal("notice" in out, false, "a key with no expiry gives no notice");
});

test("a decision whose file cannot be written is reported as recorded, with its record's id", async () => {
  const world = platform();
  const files = { readFile: (path) => { if (path === "draft.md") return DRAFT; throw new Error("no such file"); } };
  const raw = { options: { file: "draft.md", dir: "decisions" } };
  const out = await runCommand("decisions add", raw, context(world, { ...files, writeFile: () => { throw new Error("disk full"); } }));
  assert.equal(out.error.code, "file_not_written");
  assert.equal(world.transactions.length, 1);
  assert.ok(out.error.message.includes(record(world.transactions[0][0]).id));
  assert.match(out.error.message, /disk full/);

  // The file is written only after the database holds the decision.
  const again = platform();
  const ok = await runCommand("decisions add", raw, context(again, { ...files, writeFile: (path, text) => again.log.push([path, text]) }));
  assert.equal(ok.ok, true, JSON.stringify(ok));
  assert.deepEqual(again.log, ["record", ["decisions/CD-901.md", DRAFT]]);
  const failing = platform({ failTransaction: new Error("connection lost") });
  const lost = await runCommand("decisions add", raw, context(failing, { ...files, writeFile: () => assert.fail("wrote the file") }));
  assert.deepEqual(lost.error, { code: "failed", message: "connection lost" });
});

test("an effect in another database is recorded before it happens and confirmed after it", async () => {
  const world = platform();
  const out = await runCommand("experiments invalidate", INVALIDATE, context(world, { external: experiments({ log: world.log }) }));
  assert.equal(out.ok, true, JSON.stringify(out));
  assert.deepEqual(world.log, ["record", "effect", "record"]);
  const [decision, effect] = world.transactions.map(([statement]) => record(statement));
  assert.deepEqual([decision.id, decision.kind, decision.effect_state], [out.actedForRecord, "decision", null]);
  assert.deepEqual([effect.kind, effect.follows, effect.effect_state], ["effect", decision.id, "confirmed"]);
});

test("an effect that fails is recorded as failed, and neither the record nor the answer shows a login", async () => {
  const world = platform();
  const external = experiments({ log: world.log, failInsert: new Error(`cannot reach ${ENV.EXPERIMENTS_DATABASE_URL}`) });
  const out = await runCommand("experiments invalidate", INVALIDATE, context(world, { external }));
  assert.deepEqual(out.error, { code: "effect_failed", message: "the effect failed: cannot reach [EXPERIMENTS_DATABASE_URL]" });
  const [decision, effect] = world.transactions.map(([statement]) => record(statement));
  assert.equal(out.actedForRecord, decision.id);
  assert.deepEqual([effect.follows, effect.effect_state, JSON.parse(effect.execution).detail], [decision.id, "failed", "cannot reach [EXPERIMENTS_DATABASE_URL]"]);
});

test("an error's text never shows a login or a key, whatever threw it", async () => {
  const env = { ...ENV, OB_KEY: KEY };
  const out = await runCommand("prices list", {}, { ...context(platform()), env, connect: async (url) => { throw new Error(`refused ${url} for ${KEY}`); } });
  assert.deepEqual(out.error, { code: "failed", message: "refused [CALIBRATION_WRITER_DATABASE_URL] for [OB_KEY]" });
});
