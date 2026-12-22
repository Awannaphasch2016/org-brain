// The refusal suite of the command layer (plan W2-5): every forbidden attempt
// must be refused, every allowed one must succeed, every time. Each scenario
// runs against one obDatabases() (tests/ob-harness.mjs) and throws when the
// layer misbehaves. tests/ob-commands.test.mjs runs them once in `pnpm test`;
// scripts/ob-refusal-check.mjs runs them N times and reports pass counts.
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { getAccountKeys, postAccountKey, postAccountKeyRevoke, postAccountKeyRoll } from "../lib/account-keys.mjs";
import { hashAgentKey } from "../lib/agent-delegation.mjs";
import { currentPrice, ModelPriceMissing } from "../lib/model-prices.mjs";
import { dischargeObligation, openObligation } from "../lib/obligations.mjs";
import { OWNER_REF, URLS } from "./ob-harness.mjs";
import { runOb } from "../scripts/ob.mjs";

const NO_PERMISSION = Object.freeze({ team: "T0CFZ4ZT20Z", slack: "U0OBNOPERM1" });
const NO_PERMISSION_REF = `slack:${NO_PERMISSION.team}:${NO_PERMISSION.slack}`;

const priceArgs = (model, { input = "0.1", output = "0.5" } = {}) => ["prices", "add", "--vendor", "openrouter", "--model", model, "--host", "test-host", "--input", input, "--output", output, "--source", `https://openrouter.ai/api/v1/models/${model}/endpoints`, "--fetched-at", "2026-12-20T08:00:00Z"];
const count = async (db, sql, params = []) => Number((await db.query(sql, params)).rows[0].n);
const pricesOf = (w, model) => count(w.owner, "select count(*)::int as n from model_prices where model = $1", [model]);
const recordOf = async (w, id) => (await w.owner.query("select * from acted_for_records where id = $1", [id])).rows[0] ?? null;
const refusedWith = (envelope, code) => {
  assert.equal(envelope.ok, false, `expected a refusal (${code}), got ${JSON.stringify(envelope)}`);
  assert.equal(envelope.error.code, code, envelope.error.message);
};

let made = 0;
const fresh = (name) => `test/${name}-${process.pid}-${(made += 1)}`;

async function personWithoutPermission(w) {
  if (await w.store.userByIdentity({ provider: "slack", tenant: NO_PERMISSION.team, externalId: NO_PERMISSION.slack })) return;
  const user = await w.store.createUser({ displayName: "Member without platform roles" });
  await w.store.linkIdentity({ userId: user.id, provider: "slack", tenant: NO_PERMISSION.team, externalId: NO_PERMISSION.slack });
}

// A delegate agent named `name` in the platform's organisation, with a live
// key issued by the person `issuer` refers to (as the Delegate agents page
// makes them). -> { key, agentId, keyId, issuerId }
async function delegateKey(w, { name = "zoe", issuer = { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0CFRUV378D" }, expiresAt = null } = {}) {
  const orgId = (await w.owner.query("select id from organizations where type = 'internal' order by created_at, key limit 1")).rows[0].id;
  const user = await w.store.userByIdentity(issuer);
  const agent = await w.store.createAgent({ orgId, name, createdBy: user.id });
  const key = `kag_${agent.id}_${randomBytes(32).toString("base64url")}`;
  const added = await w.store.addAgentKey({ orgId, agentId: agent.id, keyHash: hashAgentKey(key), createdBy: user.id, expiresAt });
  return { key, orgId, agentId: agent.id, keyId: added.id, issuerId: user.id };
}
// ob with only the key: no --agent, no --for.
const withKey = (w, argv, key, extra = {}) => w.ob(argv, { as: null, forRef: null, envOverride: { ...w.env, OB_KEY: key }, ...extra });

const experimentRecord = (id) => ({
  experiment: { id, name: "Refusal suite experiment", purpose: "Show the command records an experiment.", methodology: "One arm, one metric.", status: "concluded", tags: ["ob"] },
  arms: [{ key: "only", label: "The only arm", status: "completed" }],
  metrics: [{ key: "score", name: "Score", direction: "higher_is_better", primary_metric: true }],
  evidence: [{ title: "The log", kind: "log", arm: "only", detail: "it ran" }],
  results: [{ arm: "only", metric: "score", value: 1, evidence: "The log" }],
  findings: [{ kind: "conclusion", statement: "It works.", evidence: ["The log"] }],
});

// CD-061: a workflow finding, as `ob findings record` takes it.
const findingRecord = (id, extra = {}) => ({
  id, title: "A test finding", found_in: "the refusal suite", kind: "process gap",
  what_happened: "Something happened.", caught_in: "a test", disposition: "planned", status: "open", ...extra,
});
const freshFinding = () => `F-${9000 + (made += 1)}${process.pid % 1000}`;
const findingCount = (w, table, id) => count(w.owner, `select count(*)::int as n from ${table} where ${table === "workflow_findings" ? "id" : "finding_id"} = $1`, [id]);

export const SCENARIOS = [
  // ---- forbidden: each must be refused -----------------------------------
  {
    name: "refused: a write without the limited login fails fast and never uses DATABASE_URL",
    forbidden: true,
    async run(w) {
      const model = fresh("no-login");
      const before = w.connected.length;
      const out = await w.ob(priceArgs(model), { envOverride: { DATABASE_URL: URLS.owner, EXPERIMENTS_DATABASE_URL: URLS.experiments } });
      refusedWith(out, "missing_writer_login");
      assert.equal(w.connected.length, before, "no database was connected");
      assert.equal(await pricesOf(w, model), 0);
      const read = await w.ob(["prices", "list"], { envOverride: { DATABASE_URL: URLS.owner } });
      refusedWith(read, "missing_writer_login");
      assert.ok(!JSON.stringify(out).includes(URLS.owner), "no connection string is printed");
    },
  },
  {
    name: "refused: the owner's login named as the limited login",
    forbidden: true,
    async run(w) {
      const model = fresh("owner-login");
      const out = await w.ob(priceArgs(model), { envOverride: { CALIBRATION_WRITER_DATABASE_URL: URLS.owner } });
      refusedWith(out, "writer_login_not_limited");
      assert.equal(await pricesOf(w, model), 0);
    },
  },
  {
    name: "refused: there is no command to update or delete a price, or to run SQL",
    forbidden: true,
    async run(w) {
      for (const argv of [["prices", "update", "--model", "x"], ["prices", "delete", "--model", "x"], ["delete", "model_price"], ["sql", "delete from model_prices"]]) {
        refusedWith(await w.ob(argv), "unknown_command");
      }
    },
  },
  {
    name: "refused: the limited login cannot update, delete or truncate a price",
    forbidden: true,
    async run(w) {
      const before = await count(w.owner, "select count(*)::int as n from model_prices");
      await assert.rejects(w.writer.query("update model_prices set input_usd_per_mtok = 0"), /permission denied/);
      await assert.rejects(w.writer.query("delete from model_prices"), /permission denied/);
      await assert.rejects(w.writer.query("truncate model_prices"), /permission denied/);
      // Even the owner's login cannot: the table is append-only.
      await assert.rejects(w.owner.query("update model_prices set input_usd_per_mtok = 0"), /append-only/);
      await assert.rejects(w.owner.query("delete from model_prices"), /append-only/);
      assert.equal(await count(w.owner, "select count(*)::int as n from model_prices"), before);
    },
  },
  {
    name: "refused: the limited login cannot write runs, or change a record",
    forbidden: true,
    async run(w) {
      await assert.rejects(w.writer.query("insert into runs (kind, status) values ('step', 'running')"), /permission denied/);
      await assert.rejects(w.writer.query("update runs set status = 'stopped'"), /permission denied/);
      await assert.rejects(w.writer.query("delete from runs"), /permission denied/);
      await assert.rejects(w.writer.query("select * from acted_for_records"), /permission denied/);
      await assert.rejects(w.writer.query("delete from acted_for_records"), /permission denied/);
      await assert.rejects(w.writer.query("delete from retirements"), /permission denied/);
      await assert.rejects(w.writer.query("insert into obligations (key, org_id, kind, claimant, discharger_kind) select 'x', id, 'check', 'zoe', 'platform' from organizations limit 1"), /permission denied/);
      await assert.rejects(w.writer.query("select email from users"), /permission denied/);
      // CD-059: the limited login reads no identity, role or
      // organisation table; it may only call the four authority functions.
      for (const read of ["select id from users", "select display_name from users", "select external_id from external_identities", "select role from role_assignments", "select id from organizations"]) {
        await assert.rejects(w.writer.query(read), /permission denied/, read);
      }
    },
  },
  {
    name: "refused: a command for a person without the permission, recorded as refused",
    forbidden: true,
    async run(w) {
      await personWithoutPermission(w);
      const model = fresh("no-permission");
      const out = await w.ob(priceArgs(model), { forRef: NO_PERMISSION_REF });
      refusedWith(out, "not_allowed");
      assert.equal(await pricesOf(w, model), 0);
      const row = await recordOf(w, out.actedForRecord);
      assert.ok(row, "the refusal has an acted-for record");
      assert.equal(row.outcome, "refused");
      assert.equal(row.refusal_code, "not_allowed");
      assert.equal(row.actor_kind, "platform_agent");
      assert.equal(row.platform_agent, "zoe");
      assert.equal(row.channel, "cli");
      assert.equal(row.request_trace_id, out.requestTraceId);
      refusedWith(await w.ob(["retire", "model_price", "openrouter:meta/muse-ember", "--reason", "x"], { forRef: NO_PERMISSION_REF }), "not_allowed");
      const id = fresh("np").replace(/[^a-z0-9-]/g, "-");
      w.files.set("np.json", JSON.stringify(experimentRecord(id)));
      refusedWith(await w.ob(["experiments", "record", "--file", "np.json"], { forRef: NO_PERMISSION_REF }), "not_allowed");
      assert.equal(await count(w.experiments, "select count(*)::int as n from experiments where id = $1", [id]), 0);
    },
  },
  // CD-077 (owner, 21 Dec 2026): every platform agent has an account key, so
  // ob takes no call without one; and no key is minted for a person the
  // platform does not know or for a name that is not a platform agent's.
  {
    name: "refused: any ob call without an account key, reads included, and no key for an unknown person or a name that is not a platform agent's",
    forbidden: true,
    async run(w) {
      const model = fresh("keyless");
      const before = await count(w.owner, "select count(*)::int as n from acted_for_records", []);
      const connections = w.connected.length;
      const keyless = (argv, env = w.env) => w.run([...argv, "--agent", "zoe", "--for", OWNER_REF], env);
      for (const argv of [priceArgs(model), ["prices", "list"], ["decisions", "list"], ["decisions", "import", "--dry-run"], ["spend", "show"]]) {
        const out = await keyless(argv, { ...w.env, OPENROUTER_API_KEY: "sk-or-test-secret" });
        refusedWith(out, "unauthenticated");
        assert.match(out.error.message, /karant-token/);
        assert.match(out.error.message, /OB_KEY_<YOUR NAME>/);
      }
      refusedWith(await keyless(priceArgs(model), { ...w.env, OB_KEY: "  " }), "unauthenticated");
      assert.equal(w.connected.length, connections, "refused before any database is opened");
      assert.equal((await keyless(["help"])).ok, true, "help needs no key");
      assert.equal(await pricesOf(w, model), 0);
      assert.equal(await count(w.owner, "select count(*)::int as n from acted_for_records", []), before, "nothing is recorded for a call nobody is known for");
      await assert.rejects(w.key("zoe", "slack:T0CFZ4ZT20Z:U0NOBODY00"), /no account key named .* could be minted/);
      await assert.rejects(w.key("Not A Name"), /no account key named .* could be minted/);
    },
  },
  {
    name: "refused: retiring a price while an open obligation refers to it; allowed once it is discharged",
    forbidden: true,
    async run(w) {
      const model = fresh("referred");
      assert.equal((await w.ob(priceArgs(model))).ok, true);
      const internal = await w.store.organizationByKey("karant");
      const key = `investigate-${model}`;
      await openObligation(w.store, { key, orgId: internal.id, kind: "evidence", subject: { vendor: "openrouter", model }, claimant: "pia", dischargerKind: "platform" });
      const out = await w.ob(["retire", "model_price", `openrouter:${model}`, "--reason", "looks like a duplicate"]);
      refusedWith(out, "open_references");
      assert.match(out.error.message, new RegExp(`obligation ${key}`));
      assert.equal((await recordOf(w, out.actedForRecord)).refusal_code, "open_references");
      assert.ok(await w.store.modelPrice({ vendor: "openrouter", model }), "the price is still current");
      // Open SQL through the limited login meets the same rule in the database.
      const fake = (await w.owner.query("select id from acted_for_records order by seq desc limit 1")).rows[0].id;
      await assert.rejects(w.writer.query("insert into retirements (kind, subject_id, reason, acted_for_id) values ('model_price', $1, 'x', $2)", [`openrouter:${model}`, fake]), /open references/);
      await dischargeObligation(w.store, { orgId: internal.id, key, by: "zoe", evidence: { checked: true } });
      assert.equal((await w.ob(["retire", "model_price", `openrouter:${model}`, "--reason", "investigation closed"])).ok, true);
    },
  },
  {
    name: "refused: retiring a price while a call of the model is in flight",
    forbidden: true,
    async run(w) {
      const model = fresh("in-flight");
      assert.equal((await w.ob(priceArgs(model))).ok, true);
      await w.owner.query("insert into spend_periods (period) values ('2026-12') on conflict do nothing");
      await w.owner.query("insert into spend_reservations (kind, period, model, estimate_usd, estimate_basis, cap_usd) values ('reserve', '2026-12', $1, 0.01, 'price_table', 40)", [`openrouter:${model}`]);
      refusedWith(await w.ob(["retire", "model_price", `openrouter:${model}`, "--reason", "unused"]), "open_references");
      assert.ok(await w.store.modelPrice({ vendor: "openrouter", model }));
    },
  },
  {
    name: "refused: retiring what has no current record, or a kind that cannot be retired",
    forbidden: true,
    async run(w) {
      refusedWith(await w.ob(["retire", "model_price", `openrouter:${fresh("never")}`, "--reason", "x"]), "not_found");
      refusedWith(await w.ob(["retire", "run", "123", "--reason", "x"]), "invalid_input");
      refusedWith(await w.ob(["retire", "model_price", "openrouter:meta/muse-ember"]), "invalid_input");
    },
  },
  {
    name: "refused: experiments without their login, and an experiment recorded twice",
    forbidden: true,
    async run(w) {
      const id = fresh("exp").replace(/[^a-z0-9-]/g, "-");
      w.files.set("twice.json", JSON.stringify(experimentRecord(id)));
      refusedWith(await w.ob(["experiments", "record", "--file", "twice.json"], { envOverride: { CALIBRATION_WRITER_DATABASE_URL: URLS.writer, DATABASE_URL: URLS.owner } }), "missing_experiments_login");
      assert.equal(await count(w.experiments, "select count(*)::int as n from experiments where id = $1", [id]), 0);
      assert.equal((await w.ob(["experiments", "record", "--file", "twice.json"])).ok, true);
      refusedWith(await w.ob(["experiments", "record", "--file", "twice.json"]), "exists");
      assert.equal(await count(w.experiments, "select count(*)::int as n from experiment_arms where experiment_id = $1", [id]), 1);
    },
  },
  {
    name: "refused: an experiment record that names what it does not declare",
    forbidden: true,
    async run(w) {
      const id = fresh("bad").replace(/[^a-z0-9-]/g, "-");
      const record = experimentRecord(id);
      record.results[0].metric = "missing";
      w.files.set("bad.json", JSON.stringify(record));
      refusedWith(await w.ob(["experiments", "record", "--file", "bad.json"]), "invalid_input");
      assert.equal(await count(w.experiments, "select count(*)::int as n from experiments where id = $1", [id]), 0);
    },
  },

  {
    name: "refused: a finding recorded twice, a fixed finding with no pull request, and a state for no finding",
    forbidden: true,
    async run(w) {
      const id = freshFinding();
      w.files.set("finding.json", JSON.stringify(findingRecord(id)));
      assert.equal((await w.ob(["findings", "record", "--file", "finding.json"])).ok, true);
      refusedWith(await w.ob(["findings", "record", "--file", "finding.json"]), "exists");
      assert.equal(await findingCount(w, "workflow_findings", id), 1);
      const other = freshFinding();
      w.files.set("fixed.json", JSON.stringify(findingRecord(other, { disposition: "fixed", status: "closed" })));
      refusedWith(await w.ob(["findings", "record", "--file", "fixed.json"]), "invalid_input");
      w.files.set("temporary.json", JSON.stringify(findingRecord(other, { disposition: "temporary" })));
      refusedWith(await w.ob(["findings", "record", "--file", "temporary.json"]), "invalid_input");
      assert.equal(await findingCount(w, "workflow_findings", other), 0);
      refusedWith(await w.ob(["findings", "mark", id, "--disposition", "fixed", "--status", "closed"]), "invalid_input");
      refusedWith(await w.ob(["findings", "mark", other, "--disposition", "accepted", "--status", "closed"]), "not_found");
      refusedWith(await w.ob(["findings", "mark", id, "--disposition", "done", "--status", "closed"]), "invalid_input");
      assert.equal(await findingCount(w, "workflow_finding_events", id), 1);
    },
  },
  {
    name: "refused: nobody changes or deletes a finding or its states, and the reader reads only the current findings",
    forbidden: true,
    async run(w) {
      const id = freshFinding();
      w.files.set("kept.json", JSON.stringify(findingRecord(id)));
      assert.equal((await w.ob(["findings", "record", "--file", "kept.json"])).ok, true);
      for (const table of ["workflow_findings", "workflow_finding_events"]) {
        await assert.rejects(w.writer.query(`update ${table} set acted_for_id = acted_for_id`), /permission denied/);
        await assert.rejects(w.writer.query(`delete from ${table}`), /permission denied/);
        await assert.rejects(w.owner.query(`update ${table} set acted_for_id = acted_for_id`), /append-only/);
        await assert.rejects(w.owner.query(`delete from ${table}`), /append-only/);
        await assert.rejects(w.reader.query(`select * from ${table}`), /permission denied/);
      }
      await assert.rejects(w.reader.query("insert into workflow_findings (id, title, found_in, kind, what_happened, caught_in, acted_for_id) values ('F-999', 't', 'f', 'decision', 'w', 'c', gen_random_uuid())"), /permission denied/);
      await assert.rejects(w.reader.query("select * from acted_for_records"), /permission denied/);
      const seen = (await w.reader.query("select id, status from workflow_findings_current where id = $1", [id])).rows;
      assert.deepEqual(seen, [{ id, status: "open" }]);
    },
  },

  // ---- allowed: each must succeed ------------------------------------------
  {
    name: "allowed: a platform agent adds a price for the owner, recorded with who acted for whom",
    forbidden: false,
    async run(w) {
      const model = fresh("added");
      const out = await w.ob(priceArgs(model), { forRef: "slack:T0CFZ4ZT20Z:U0CFRUV378D" });
      assert.equal(out.ok, true, JSON.stringify(out));
      assert.equal(out.command, "prices add");
      assert.match(out.requestTraceId, /^cli:/);
      const price = await currentPrice(w.store, { vendor: "openrouter", model });
      assert.equal(Number(price.input_usd_per_mtok), 0.1);
      const row = await recordOf(w, out.actedForRecord);
      assert.equal(row.action, "prices.add");
      assert.equal(row.outcome, "allowed");
      assert.equal(row.authority, "own_right");
      assert.equal(row.platform_agent, "zoe");
      const owner = await w.store.userByIdentity({ provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0CFRUV378D" });
      assert.equal(row.for_user_id, owner.id);
      assert.equal(row.request_trace_id, out.requestTraceId);
      refusedWith(await w.ob(priceArgs(model)), "unchanged");
      assert.equal((await w.ob(priceArgs(model, { input: "0.2" }))).ok, true, "a changed price is a new record");
      assert.equal(await pricesOf(w, model), 2);
      const list = await w.ob(["prices", "list"]);
      assert.equal(list.ok, true);
      assert.equal(list.result.prices.find((p) => p.model === model).input, 0.2);
    },
  },
  {
    name: "allowed: retiring a price nothing refers to; the model then has no price until a newer one is added",
    forbidden: false,
    async run(w) {
      const model = fresh("retired");
      assert.equal((await w.ob(priceArgs(model))).ok, true);
      const out = await w.ob(["retire", "model_price", `openrouter:${model}`, "--reason", "the model is no longer offered"]);
      assert.equal(out.ok, true, JSON.stringify(out));
      const row = (await w.owner.query("select * from retirements where subject_id = $1", [`openrouter:${model}`])).rows[0];
      assert.equal(row.acted_for_id, out.actedForRecord);
      assert.equal(row.reason, "the model is no longer offered");
      await assert.rejects(currentPrice(w.store, { vendor: "openrouter", model }), ModelPriceMissing);
      assert.ok(!(await w.ob(["prices", "list"])).result.prices.some((p) => p.model === model));
      assert.equal(await pricesOf(w, model), 1, "nothing was deleted");
      assert.equal((await w.ob(priceArgs(model, { input: "0.3" }))).ok, true);
      assert.equal(Number((await currentPrice(w.store, { vendor: "openrouter", model })).input_usd_per_mtok), 0.3);
    },
  },
  {
    name: "allowed: recording an experiment, with its record and the effect's",
    forbidden: false,
    async run(w) {
      const id = fresh("recorded").replace(/[^a-z0-9-]/g, "-");
      w.files.set("ok.json", JSON.stringify(experimentRecord(id)));
      const before = w.connected.length;
      const dry = await w.ob(["experiments", "record", "--file", "ok.json", "--dry-run"]);
      assert.equal(dry.ok, true);
      assert.match(dry.result.sql, /insert into experiments/);
      assert.equal(w.connected.length, before, "a dry run connects nowhere");
      const out = await w.ob(["experiments", "record", "--file", "ok.json"]);
      assert.equal(out.ok, true, JSON.stringify(out));
      const result = (await w.experiments.query("select value, evidence_id from experiment_results where experiment_id = $1", [id])).rows[0];
      assert.equal(Number(result.value), 1);
      assert.ok(result.evidence_id);
      const effect = (await w.owner.query("select * from acted_for_records where follows = $1", [out.actedForRecord])).rows[0];
      assert.equal(effect.effect_state, "confirmed");
    },
  },
  {
    name: "allowed: recording findings and giving one a new state; the latest state is the finding's",
    forbidden: false,
    async run(w) {
      const [a, b] = [freshFinding(), freshFinding()];
      w.files.set("two.json", JSON.stringify({ findings: [findingRecord(a), findingRecord(b, { disposition: "fixed", status: "closed", pull_requests: [165, 166], origin: "projects/x/findings.md" })] }));
      const out = await w.ob(["findings", "record", "--file", "two.json"]);
      assert.equal(out.ok, true, JSON.stringify(out));
      const row = await recordOf(w, out.actedForRecord);
      assert.equal(row.action, "findings.record");
      assert.equal(row.outcome, "allowed");
      const updated = await w.ob(["findings", "mark", a, "--disposition", "fixed", "--status", "closed", "--pull-request", "#702", "--detail", "Done."]);
      assert.equal(updated.ok, true, JSON.stringify(updated));
      assert.equal((await recordOf(w, updated.actedForRecord)).action, "findings.mark");
      assert.equal(await findingCount(w, "workflow_finding_events", a), 2);
      const list = await w.ob(["findings", "list", "--status", "closed"]);
      assert.equal(list.ok, true);
      const shown = Object.fromEntries(list.result.findings.map((finding) => [finding.id, finding]));
      assert.deepEqual(shown[a].pullRequests, [702]);
      assert.deepEqual(shown[b].pullRequests, [165, 166]);
      assert.equal(shown[a].disposition, "fixed");
    },
  },
  // CD-063: a finding is tied to its project, and a Closure proposal becomes a
  // finding only through `ob findings record`, once.
  {
    name: "allowed: a Closure proposal recorded as a project's finding, and an older finding tied to a project (CD-063)",
    forbidden: false,
    async run(w) {
      const project = `p-${process.pid}-${(made += 1)}`;
      const proposal = (await w.owner.query(
        `insert into workflow_finding_proposals (project_key, title, found_in, kind, what_happened, caught_in, proposed_by, for_principal)
         values ($1, 'Proposed', 'Closure', 'process gap', 'w', 'c', 'closure', $2) returning id::text as id`,
        [project, OWNER_REF],
      )).rows[0].id;
      const open = await w.ob(["findings", "proposals", "--project", project]);
      assert.equal(open.ok, true, JSON.stringify(open));
      assert.deepEqual(open.result.proposals.map((p) => p.id), [proposal]);
      const [a, b, c] = [freshFinding(), freshFinding(), freshFinding()];
      w.files.set("elsewhere.json", JSON.stringify(findingRecord(c, { project: "other-project", proposal })));
      refusedWith(await w.ob(["findings", "record", "--file", "elsewhere.json"]), "invalid_input");
      w.files.set("proposed.json", JSON.stringify(findingRecord(a, { project, proposal })));
      const out = await w.ob(["findings", "record", "--file", "proposed.json"]);
      assert.equal(out.ok, true, JSON.stringify(out));
      assert.deepEqual((await w.ob(["findings", "proposals", "--project", project])).result.proposals, []);
      w.files.set("again.json", JSON.stringify(findingRecord(c, { project, proposal })));
      refusedWith(await w.ob(["findings", "record", "--file", "again.json"]), "invalid_input");
      w.files.set("plain.json", JSON.stringify(findingRecord(b)));
      assert.equal((await w.ob(["findings", "record", "--file", "plain.json"])).ok, true);
      const linked = await w.ob(["findings", "link", b, "--project", project]);
      assert.equal(linked.ok, true, JSON.stringify(linked));
      assert.equal((await recordOf(w, linked.actedForRecord)).action, "findings.record");
      refusedWith(await w.ob(["findings", "link", b, "--project", project]), "exists");
      refusedWith(await w.ob(["findings", "link", freshFinding(), "--project", project]), "not_found");
      const listed = await w.ob(["findings", "list", "--project", project]);
      assert.deepEqual(listed.result.findings.map((f) => f.id).sort(), [a, b].sort());
      assert.equal(await findingCount(w, "workflow_findings", c), 0);
    },
  },
  // CD-064: an experiment run incorrectly is marked invalid, with its reason
  // and time, never deleted; analysis reads the usable comparison only.
  {
    name: "allowed: an experiment marked invalid and reinstated, kept whole, and left out of the usable comparison (CD-064)",
    forbidden: false,
    async run(w) {
      const [bad, rerun] = [`exp-bad-${process.pid}-${(made += 1)}`, `exp-rerun-${process.pid}-${(made += 1)}`];
      for (const id of [bad, rerun]) {
        w.files.set(`${id}.json`, JSON.stringify(experimentRecord(id)));
        assert.equal((await w.ob(["experiments", "record", "--file", `${id}.json`])).ok, true);
      }
      const invalidate = (id, extra = []) => w.ob(["experiments", "invalidate", id, "--reason-kind", "setup", "--reason", "The arm never received its instructions.", "--evidence", "probe: identical first-request tokens", ...extra]);
      refusedWith(await w.ob(["experiments", "invalidate", bad, "--reason", "r", "--evidence", "e"]), "invalid_input");
      refusedWith(await invalidate(bad, ["--superseded-by", bad]), "invalid_input");
      refusedWith(await invalidate(`exp-missing-${process.pid}`), "not_found");
      refusedWith(await invalidate(bad, ["--arm", "nope"]), "not_found");
      refusedWith(await invalidate(bad, ["--superseded-by", `exp-missing-${process.pid}`]), "not_found");
      const out = await invalidate(bad, ["--superseded-by", rerun]);
      assert.equal(out.ok, true, JSON.stringify(out));
      assert.equal((await recordOf(w, out.actedForRecord)).action, "experiments.invalidate");
      assert.ok(Date.parse(out.result.invalidated.at) > 0, "the time it was invalidated is recorded");
      refusedWith(await invalidate(bad), "exists");
      const usable = async (id) => count(w.experiments, "select count(*)::int as n from usable_experiment_comparison where experiment_id = $1", [id]);
      assert.equal(await usable(bad), 0);
      assert.equal(await usable(rerun), 1);
      const shown = (await w.experiments.query("select validity, invalid_reason_kind, value from experiment_comparison where experiment_id = $1", [bad])).rows[0];
      assert.deepEqual([shown.validity, shown.invalid_reason_kind, Number(shown.value)], ["invalid", "setup", 1]);
      const held = (await w.experiments.query("select verdict, superseded_by, for_principal, acted_for_id::text as acted, recorded_at from experiment_validity where experiment_id = $1", [bad])).rows[0];
      assert.deepEqual([held.verdict, held.superseded_by, held.for_principal, held.acted], ["invalid", rerun, `orgbrain:${(await w.store.userByIdentity({ provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0CFRUV378D" })).id}`, out.actedForRecord], "the key's person, by their account");
      await assert.rejects(w.experiments.query("delete from experiment_validity_events where experiment_id = $1", [bad]));
      await assert.rejects(w.experiments.query("update experiment_validity_events set reason = 'x' where experiment_id = $1", [bad]));
      const back = await w.ob(["experiments", "reinstate", bad, "--reason", "Wrongly marked.", "--evidence", "rechecked"]);
      assert.equal(back.ok, true, JSON.stringify(back));
      assert.equal(await usable(bad), 1);
      assert.equal(await count(w.experiments, "select count(*)::int as n from experiment_validity_events where experiment_id = $1", [bad]), 2);
      // One arm only: the experiment stays, that arm leaves the usable comparison.
      assert.equal((await invalidate(rerun, ["--arm", "only", "--reason-kind", "measurement"])).ok, true);
      assert.equal(await usable(rerun), 0);
      assert.equal(await count(w.experiments, "select count(*)::int as n from experiments where id = any($1)", [[bad, rerun]]), 2);
    },
  },
  // CD-065: the single runs under an experiment's results, for routing; added
  // only, and an invalid arm's runs leave the usable view.
  {
    name: "allowed: an experiment's single runs added once, and read through the usable view (CD-065)",
    forbidden: false,
    async run(w) {
      const id = `exp-runs-${process.pid}-${(made += 1)}`;
      w.files.set(`${id}.json`, JSON.stringify(experimentRecord(id)));
      assert.equal((await w.ob(["experiments", "record", "--file", `${id}.json`])).ok, true);
      const run = (extra = {}) => ({ arm: "only", task: "m1", repeat: 1, model: "anthropic/claude-haiku-5.5", vendor: "openrouter", input_tokens: 18, output_tokens: 4736, cost_usd: 0.0079, duration_ms: 29304, turns: 9, score: 0.9, grader: "script: fact match", detail: { tools: { Bash: 7 } }, ...extra });
      const runs = (list, experiment = id) => JSON.stringify({ experiment, runs: list });
      w.files.set("bad-score.json", runs([run({ score: 1.5 })]));
      refusedWith(await w.ob(["experiments", "runs", "--file", "bad-score.json"]), "invalid_input");
      w.files.set("no-grader.json", runs([run({ grader: null })]));
      refusedWith(await w.ob(["experiments", "runs", "--file", "no-grader.json"]), "invalid_input");
      w.files.set("twice-in-file.json", runs([run(), run()]));
      refusedWith(await w.ob(["experiments", "runs", "--file", "twice-in-file.json"]), "invalid_input");
      w.files.set("no-arm.json", runs([run({ arm: "nope" })]));
      refusedWith(await w.ob(["experiments", "runs", "--file", "no-arm.json"]), "not_found");
      w.files.set("no-exp.json", runs([run()], `exp-missing-${process.pid}`));
      refusedWith(await w.ob(["experiments", "runs", "--file", "no-exp.json"]), "not_found");
      w.files.set("two.json", runs([run(), run({ repeat: 2, outcome: "failed", score: null, grader: null })]));
      const out = await w.ob(["experiments", "runs", "--file", "two.json"]);
      assert.equal(out.ok, true, JSON.stringify(out));
      assert.equal(out.result.recorded.runs, 2);
      assert.equal((await w.ob(["experiments", "runs", "--file", "two.json"])).ok, false);
      const rows = (await w.experiments.query("select repeat, outcome, score, cost_usd, detail from usable_experiment_runs where experiment_id = $1 order by repeat", [id])).rows;
      assert.deepEqual(rows.map((r) => [r.repeat, r.outcome, r.score === null ? null : Number(r.score)]), [[1, "completed", 0.9], [2, "failed", null]]);
      assert.deepEqual(rows[0].detail, { tools: { Bash: 7 } });
      await assert.rejects(w.experiments.query("update experiment_runs set score = 1 where experiment_id = $1", [id]));
      await assert.rejects(w.experiments.query("delete from experiment_runs where experiment_id = $1", [id]));
      assert.equal((await w.ob(["experiments", "invalidate", id, "--reason-kind", "setup", "--reason", "r", "--evidence", "e"])).ok, true);
      assert.equal(await count(w.experiments, "select count(*)::int as n from usable_experiment_runs where experiment_id = $1", [id]), 0);
      assert.equal(await count(w.experiments, "select count(*)::int as n from experiment_runs where experiment_id = $1", [id]), 2);
    },
  },
  // CD-078 (owner, 21 Dec 2026; docs/grader-prompt-versions.md): each grader prompt
  // is stored once under its own hash, and a run scored by a model names the
  // prompt that scored it, so a result traces to the exact prompt.
  {
    name: "allowed: a grader prompt stored once under its own hash, shown again, and named by the runs it scored",
    forbidden: false,
    async run(w) {
      const text = `You grade one review.\nSay whether it names the gap. ${process.pid}-${(made += 1)}\n`;
      const hash = createHash("sha256").update(text, "utf8").digest("hex");
      w.files.set("gap-grader.txt", text);
      w.files.set("empty.txt", "");
      refusedWith(await w.ob(["prompts", "record", "--name", "gap-grader", "--file", "empty.txt"]), "invalid_input");
      refusedWith(await w.ob(["prompts", "record", "--file", "gap-grader.txt"]), "invalid_input");
      const dry = await w.ob(["prompts", "record", "--name", "gap-grader", "--file", "gap-grader.txt", "--dry-run"]);
      assert.equal(dry.result.prompt.hash, hash);
      assert.equal(await count(w.experiments, "select count(*)::int as n from grader_prompts where hash = $1", [hash]), 0);
      const stored = await w.ob(["prompts", "record", "--name", "gap-grader", "--file", "gap-grader.txt"]);
      assert.equal(stored.ok, true, JSON.stringify(stored));
      assert.equal(stored.result.prompt.hash, hash);
      assert.equal((await recordOf(w, stored.actedForRecord)).action, "experiments.record");
      // The same text again is the same row, under the name it was first stored with.
      assert.equal((await w.ob(["prompts", "record", "--name", "another name", "--file", "gap-grader.txt"])).result.prompt.hash, hash);
      assert.deepEqual((await w.experiments.query("select name from grader_prompts where hash = $1", [hash])).rows, [{ name: "gap-grader" }]);
      // The database holds the hash to the text, and keeps the row as written.
      await assert.rejects(w.experiments.query("insert into grader_prompts (hash, name, text) values ($1, 'forged', 'another text')", ["0".repeat(64)]));
      await assert.rejects(w.experiments.query("update grader_prompts set text = 'changed' where hash = $1", [hash]));
      await assert.rejects(w.experiments.query("delete from grader_prompts where hash = $1", [hash]));
      const shown = await w.ob(["prompts", "show", hash.slice(0, 12)]);
      assert.equal(shown.ok, true, JSON.stringify(shown));
      assert.deepEqual({ ...shown.result.prompt, createdAt: null }, { hash, name: "gap-grader", createdAt: null, runs: 0, text });
      refusedWith(await w.ob(["prompts", "show", "abc"]), "invalid_input");
      refusedWith(await w.ob(["prompts", "show", "f".repeat(64)]), "not_found");

      // An experiment a model judges: each scored run names a stored grader prompt.
      const id = `exp-prompt-${process.pid}-${(made += 1)}`;
      const judged = { judge: { kind: "model", what: "a model says whether the review names the gap" }, protocol_version: 2 };
      w.files.set(`${id}.json`, JSON.stringify({ ...experimentRecord(id), experiment: { ...experimentRecord(id).experiment, configuration: judged } }));
      assert.equal((await w.ob(["experiments", "record", "--file", `${id}.json`])).ok, true);
      const run = (extra = {}) => ({ arm: "only", task: "f1", repeat: 1, model: "deepseek/deepseek-v4.1-flash-1017", score: 1, grader: "model: gap grader", ...extra });
      const runs = (list) => JSON.stringify({ experiment: id, runs: list });
      w.files.set("unnamed.json", runs([run()]));
      refusedWith(await w.ob(["experiments", "runs", "--file", "unnamed.json"]), "invalid_input");
      w.files.set("unknown.json", runs([run({ grader_prompt: "e".repeat(64) })]));
      refusedWith(await w.ob(["experiments", "runs", "--file", "unknown.json"]), "not_found");
      w.files.set("malformed.json", runs([run({ grader_prompt: "not-a-hash" })]));
      refusedWith(await w.ob(["experiments", "runs", "--file", "malformed.json"]), "invalid_input");
      w.files.set("named.json", runs([run({ grader_prompt: hash }), run({ repeat: 2, outcome: "failed", score: null, grader: null })]));
      const out = await w.ob(["experiments", "runs", "--file", "named.json"]);
      assert.equal(out.ok, true, JSON.stringify(out));
      assert.deepEqual((await w.experiments.query("select repeat, grader_prompt from usable_experiment_runs where experiment_id = $1 order by repeat", [id])).rows, [{ repeat: 1, grader_prompt: hash }, { repeat: 2, grader_prompt: null }]);
      assert.equal((await w.ob(["prompts", "show", hash])).result.prompt.runs, 1);
    },
  },
  // CD-075 (owner, 21 Dec 2026): ob accepts only account keys. A delegate
  // agent's key, even a live one, is refused before anything is written.
  {
    name: "refused: a delegate agent's key, live or not, and a key that is unknown or malformed",
    forbidden: true,
    async run(w) {
      const model = fresh("bad-key");
      const live = await delegateKey(w);
      const delegate = await withKey(w, priceArgs(model), live.key);
      refusedWith(delegate, "unauthenticated");
      assert.match(delegate.error.message, /only account keys/);
      assert.ok(!JSON.stringify(delegate).includes(live.key), "the key is never printed");
      refusedWith(await withKey(w, ["prices", "list"], live.key), "unauthenticated");
      refusedWith(await withKey(w, priceArgs(model), "not-a-key"), "unauthenticated");
      const unknown = `kob_${randomUUID()}_${randomBytes(32).toString("base64url")}`;
      const out = await withKey(w, priceArgs(model), unknown);
      refusedWith(out, "unauthenticated");
      assert.ok(!JSON.stringify(out).includes(unknown), "the key is never printed");
      assert.equal(await pricesOf(w, model), 0);
    },
  },
  // CD-073 (owner, 21 Dec 2026): a person mints an account key on their
  // account page, keeps it in Doppler, and a platform agent runs ob with it.
  {
    name: "allowed: an account key minted on the person's account runs ob as its platform agent for that person; shown once, listed without its secret, revoked at once",
    forbidden: false,
    async run(w) {
      await personWithoutPermission(w);
      const owner = { identity: { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0CFRUV378D" } };
      const ownerId = (await w.store.userByIdentity(owner.identity)).id;
      assert.equal((await postAccountKey(w.store, owner, { body: { name: "Zoe" } })).status, 400, "a platform agent's name");
      assert.equal((await postAccountKey(w.store, owner, { body: { name: "zoe", expiresAt: "2000-01-01" } })).status, 400);
      assert.equal((await postAccountKey(w.store, { identity: { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0NOACCOUNT" } }, { body: { name: "zoe" } })).status, 403);
      const minted = await postAccountKey(w.store, owner, { body: { name: "zoe" } });
      assert.equal(minted.status, 201);
      const secret = minted.body.secret;
      assert.match(secret, /^kob_[0-9a-f-]{36}_[A-Za-z0-9_-]{43}$/);
      const listed = await getAccountKeys(w.store, owner);
      assert.ok(!JSON.stringify(listed).includes(secret.slice(-43)), "the list never shows the secret");
      assert.equal(listed.body.keys.find((key) => key.id === minted.body.key.id).status, "active");

      const model = fresh("account-key");
      const out = await w.ob(priceArgs(model), { as: null, forRef: null, envOverride: { ...w.env, OB_KEY: secret } });
      assert.equal(out.ok, true, JSON.stringify(out));
      const row = await recordOf(w, out.actedForRecord);
      assert.equal(row.platform_agent, "zoe");
      assert.equal(row.for_user_id, ownerId);
      assert.equal(row.account_key_id, minted.body.key.id);
      assert.equal(row.agent_key_id, null);
      refusedWith(await w.ob(priceArgs(model, { input: "0.3" }), { as: "ivy", forRef: null, envOverride: { ...w.env, OB_KEY: secret } }), "unknown_actor");
      refusedWith(await w.ob(priceArgs(model, { input: "0.3" }), { as: null, forRef: NO_PERMISSION_REF, envOverride: { ...w.env, OB_KEY: secret } }), "unknown_actor");

      // Another person's key acts with that person's permissions only.
      const other = await postAccountKey(w.store, { identity: { provider: "slack", tenant: NO_PERMISSION.team, externalId: NO_PERMISSION.slack } }, { body: { name: "zoe" } });
      refusedWith(await w.ob(priceArgs(model, { input: "0.3" }), { as: null, forRef: null, envOverride: { ...w.env, OB_KEY: other.body.secret } }), "not_allowed");
      assert.equal((await postAccountKeyRevoke(w.store, owner, { keyId: other.body.key.id })).status, 404, "nobody revokes another person's key");

      assert.equal((await postAccountKeyRevoke(w.store, owner, { keyId: minted.body.key.id })).status, 200);
      const after = await w.ob(["prices", "list"], { as: null, forRef: null, envOverride: { ...w.env, OB_KEY: secret } });
      refusedWith(after, "unauthenticated");
      assert.ok(!JSON.stringify(after).includes(secret), "the key is never printed");
      assert.equal((await getAccountKeys(w.store, owner)).body.keys.find((key) => key.id === minted.body.key.id).status, "revoked");

      // CD-076 (owner, 21 Dec 2026): roll a key over and keep the same permissions.
      const soon = new Date(Date.now() + 3 * 86_400_000).toISOString();
      const first = await postAccountKey(w.store, owner, { body: { name: "zoe", expiresAt: soon } });
      const warned = await w.ob(["prices", "list"], { as: null, forRef: null, envOverride: { ...w.env, OB_KEY: first.body.secret } });
      assert.equal(warned.ok, true, JSON.stringify(warned));
      assert.match(warned.notice ?? "", /account key "zoe" expires on .* ICT\. .*roll it over/, "a key that expires within a week says so");
      const rolled = await postAccountKeyRoll(w.store, owner, { keyId: first.body.key.id });
      assert.equal(rolled.status, 201);
      assert.equal(rolled.body.key.name, "zoe");
      assert.equal(rolled.body.replaces, first.body.key.id);
      assert.ok(new Date(rolled.body.key.expiresAt).getTime() > new Date(soon).getTime(), "the new key gets the old one's lifetime from now");
      const viaNew = await w.ob(priceArgs(model, { input: "0.5" }), { as: null, forRef: null, envOverride: { ...w.env, OB_KEY: rolled.body.secret } });
      assert.equal(viaNew.ok, true, JSON.stringify(viaNew));
      const newRow = await recordOf(w, viaNew.actedForRecord);
      assert.equal(newRow.platform_agent, "zoe");
      assert.equal(newRow.for_user_id, ownerId, "the same person, so the same permissions");
      assert.equal(newRow.account_key_id, rolled.body.key.id);
      assert.equal((await w.ob(["prices", "list"], { as: null, forRef: null, envOverride: { ...w.env, OB_KEY: first.body.secret } })).ok, true, "the old key works during the grace period");
      const oldView = (await getAccountKeys(w.store, owner)).body.keys.find((key) => key.id === first.body.key.id);
      assert.equal(oldView.replacedBy, rolled.body.key.id);
      assert.ok(new Date(oldView.expiresAt).getTime() <= Date.now() + 24 * 3_600_000 + 60_000, "the old key expires within a day");
      assert.equal((await postAccountKeyRoll(w.store, owner, { keyId: first.body.key.id })).status, 404, "a key rolls over once");
      assert.equal((await postAccountKeyRoll(w.store, { identity: { provider: "slack", tenant: NO_PERMISSION.team, externalId: NO_PERMISSION.slack } }, { keyId: rolled.body.key.id })).status, 404, "nobody rolls another person's key");
      const forever = await postAccountKey(w.store, owner, { body: { name: "zoe" } });
      const foreverRolled = await postAccountKeyRoll(w.store, owner, { keyId: forever.body.key.id });
      assert.equal(foreverRolled.body.key.expiresAt, null, "a key with no expiry rolls over to one with none");
      assert.equal(out.notice, undefined, "a key with no expiry says nothing");

      const expiring = await postAccountKey(w.store, owner, { body: { name: "zoe" } });
      await w.owner.query("update account_keys set expires_at = now() - interval '1 minute' where id = $1", [expiring.body.key.id]);
      refusedWith(await w.ob(["prices", "list"], { as: null, forRef: null, envOverride: { ...w.env, OB_KEY: expiring.body.secret } }), "unauthenticated");
    },
  },
  // CD-074 (owner, 21 Dec 2026): check what the OpenRouter key has left before spending, not guess.
  {
    name: "allowed: spend show reads OpenRouter's usage and limit with no database, and refuses a planned spend that does not fit",
    forbidden: false,
    async run(w) {
      const asked = [];
      const fetch = async (url, init) => {
        asked.push({ url, auth: init.headers.authorization });
        return { ok: true, status: 200, json: async () => ({ data: { limit: 30, limit_remaining: 19.84, usage: 10.16, usage_daily: 5.68, usage_weekly: 5.68, usage_monthly: 10.16, expires_at: "2026-12-27T06:18:05Z" } }) };
      };
      // It connects to no database: OB_KEY must be there (CD-077), and is not looked up.
      const OB_KEY = await w.key();
      const env = { OPENROUTER_API_KEY: "sk-or-test-secret", OB_KEY };
      const shown = await runOb(["spend", "show"], { env, fetch });
      assert.equal(shown.ok, true, JSON.stringify(shown));
      assert.equal(shown.result.remaining, 19.84);
      assert.equal(shown.result.usage.today, 5.68);
      assert.equal(asked[0].url, "https://openrouter.ai/api/v1/key");
      assert.ok(!JSON.stringify(shown).includes("sk-or-test-secret"), "the key is never printed");
      const fits = await runOb(["spend", "show", "--estimate", "1"], { env, fetch });
      assert.equal(fits.result.fits, true);
      assert.equal(fits.result.leftAfter, 18.84);
      refusedWith(await runOb(["spend", "show", "--estimate", "19"], { env, fetch }), "over_limit");
      const at = (days) => async () => ({ ok: true, status: 200, json: async () => ({ data: { limit: 30, limit_remaining: 20, usage: 10, expires_at: new Date(Date.now() + days * 86_400_000).toISOString() } }) });
      assert.match((await runOb(["spend", "show"], { env, fetch: at(2) })).result.notice ?? "", /OpenRouter key expires on .* ICT/, "CD-076: a key that expires within a week says so");
      assert.equal((await runOb(["spend", "show"], { env, fetch: at(30) })).result.notice, undefined);
      refusedWith(await runOb(["spend", "show", "--estimate", "-1"], { env, fetch }), "invalid_input");
      refusedWith(await runOb(["spend", "show"], { env: { OB_KEY }, fetch }), "missing_openrouter_key");
      refusedWith(await runOb(["spend", "show"], { env, fetch: async () => ({ ok: false, status: 401 }) }), "openrouter_refused");
    },
  },
  {
    name: "allowed: ob help lists the commands, and none deletes",
    forbidden: false,
    async run(w) {
      const out = await w.ob(["help"]);
      assert.equal(out.ok, true);
      const names = out.result.commands.map((c) => c.command);
      assert.deepEqual(names, ["prices list", "prices add", "experiments record", "experiments runs", "experiments invalidate", "experiments reinstate", "prompts record", "prompts show", "hypotheses new", "hypotheses list", "hypotheses show", "hypotheses link", "hypotheses rescope", "findings list", "findings record", "findings mark", "findings link", "findings proposals", "decisions import", "decisions list", "decisions add", "decisions revise", "decisions supersede", "journal add", "journal import", "journal list", "spend show", "retire"]);
      assert.ok(!names.some((name) => /delete|update|sql/.test(name)));
    },
  },
  // Owner, 21 Dec 2026 (CD-070): a hypothesis is recorded
  // before its experiment; its status is computed from valid evidence under
  // its current scope, and a new scope makes it stale until tested again.
  {
    name: "allowed: a hypothesis recorded first, tested, linked, invalidated and rescoped; its status follows the evidence",
    forbidden: false,
    async run(w) {
      const h = `hyp-${process.pid}-${(made += 1)}`;
      const exp = `exp-hyp-${process.pid}-${(made += 1)}`;
      const scope = JSON.stringify({ model: "deepseek/deepseek-v4.1-flash-1017", prompt: "attack-v1" });
      const create = (extra = []) => w.ob(["hypotheses", "new", "--id", h, "--statement", "The step helps.", "--subject", "a review prompt", "--scope", scope, "--predicts", "detection rises 10 points", "--refuted-if", "detection rises less than 10 points", ...extra]);
      refusedWith(await w.ob(["hypotheses", "new", "--id", h, "--statement", "s", "--subject", "s", "--scope", "not json", "--predicts", "p", "--refuted-if", "r"]), "invalid_input");
      refusedWith(await w.ob(["hypotheses", "new", "--id", h, "--statement", "s", "--subject", "s", "--scope", scope, "--predicts", "p"]), "invalid_input");
      const made1 = await create();
      assert.equal(made1.ok, true, JSON.stringify(made1));
      assert.equal((await recordOf(w, made1.actedForRecord)).action, "experiments.record");
      refusedWith(await create(), "exists");
      const status = async () => (await w.ob(["hypotheses", "show", h])).result.hypothesis.status;
      assert.equal(await status(), "untested");

      // An experiment names a hypothesis that must exist.
      const judged = { judge: { kind: "code", what: "compares the verdict word with the answer key" }, protocol_version: 2 };
      w.files.set(`${exp}.json`, JSON.stringify({ ...experimentRecord(exp), experiment: { ...experimentRecord(exp).experiment, hypothesis_id: `${h}-missing`, configuration: judged } }));
      refusedWith(await w.ob(["experiments", "record", "--file", `${exp}.json`]), "not_found");
      // ...and names its judge (experiments/PROTOCOL.md, "The judge").
      // ...and the version of the protocol it followed (experiments/PROTOCOL.md, "Versions").
      for (const configuration of [{}, { judge: { kind: "vibes", what: "x" } }, { judge: { kind: "model", what: " " } }, { judge: judged.judge }, { ...judged, protocol_version: 1 }]) {
        w.files.set(`${exp}.json`, JSON.stringify({ ...experimentRecord(exp), experiment: { ...experimentRecord(exp).experiment, hypothesis_id: h, configuration } }));
        refusedWith(await w.ob(["experiments", "record", "--file", `${exp}.json`]), "invalid_input");
      }
      w.files.set(`${exp}.json`, JSON.stringify({ ...experimentRecord(exp), experiment: { ...experimentRecord(exp).experiment, hypothesis_id: h, configuration: judged } }));
      assert.equal((await w.ob(["experiments", "record", "--file", `${exp}.json`])).ok, true);
      assert.equal((await w.experiments.query("select hypothesis_id from experiments where id = $1", [exp])).rows[0].hypothesis_id, h);
      const finding = Number((await w.experiments.query("select id from experiment_findings where experiment_id = $1", [exp])).rows[0].id);

      refusedWith(await w.ob(["hypotheses", "link", h, "--finding", String(finding), "--stance", "proves"]), "invalid_input");
      refusedWith(await w.ob(["hypotheses", "link", h, "--finding", "999999", "--stance", "supports"]), "not_found");
      assert.equal((await w.ob(["hypotheses", "link", h, "--finding", String(finding), "--stance", "supports", "--note", "met the prediction"])).ok, true);
      refusedWith(await w.ob(["hypotheses", "link", h, "--finding", String(finding), "--stance", "supports"]), "exists");
      assert.equal(await status(), "supported");
      const listed = await w.ob(["hypotheses", "list", "--status", "supported"]);
      assert.ok(listed.result.hypotheses.some((row) => row.id === h));

      // An invalid experiment's finding stops counting.
      assert.equal((await w.ob(["experiments", "invalidate", exp, "--reason-kind", "setup", "--reason", "wrong prompt", "--evidence", "probe"])).ok, true);
      assert.equal(await status(), "untested");
      const shown = await w.ob(["hypotheses", "show", h]);
      assert.equal(shown.result.findings[0].valid, false);
      assert.equal((await w.ob(["experiments", "reinstate", exp, "--reason", "it was right", "--evidence", "recheck"])).ok, true);
      assert.equal(await status(), "supported");

      // A new scope: earlier evidence stops counting, so it is stale.
      refusedWith(await w.ob(["hypotheses", "rescope", `${h}-missing`, "--scope", scope, "--reason", "r"]), "not_found");
      assert.equal((await w.ob(["hypotheses", "rescope", h, "--scope", JSON.stringify({ model: "deepseek/deepseek-v4.2", prompt: "attack-v1" }), "--reason", "new model version"])).ok, true);
      assert.equal(await status(), "stale");
      assert.equal((await w.ob(["hypotheses", "show", h])).result.hypothesis.scope.model, "deepseek/deepseek-v4.2");
      await assert.rejects(w.experiments.query("select 1 from theses"));
    },
  },
  // Owner, 21 Dec 2026 (CD-070): an acceptance rule says when several
  // experiments testing one hypothesis count as a pass, written before any run.
  {
    name: "allowed: a hypothesis tested by two experiments is supported only when both pass; a majority rule needs three and a reason",
    forbidden: false,
    async run(w) {
      const h = `hyp-acc-${process.pid}-${(made += 1)}`;
      const scope = JSON.stringify({ model: "deepseek/deepseek-v4.1-flash-1017" });
      const base = ["hypotheses", "new", "--id", h, "--statement", "s", "--subject", "s", "--scope", scope, "--predicts", "p", "--refuted-if", "r"];
      refusedWith(await w.ob([...base, "--experiments", "0"]), "invalid_input");
      refusedWith(await w.ob([...base, "--acceptance", "most"]), "invalid_input");
      refusedWith(await w.ob([...base, "--experiments", "2", "--acceptance", "majority", "--notes", "why"]), "invalid_input");
      refusedWith(await w.ob([...base, "--experiments", "3", "--acceptance", "majority"]), "invalid_input");
      assert.equal((await w.ob([...base, "--experiments", "2"])).ok, true);
      const shown = async () => (await w.ob(["hypotheses", "show", h])).result.hypothesis;
      assert.deepEqual((await shown()).acceptance, { rule: "all", planned: 2, tested: 0, passed: 0 });
      assert.equal((await shown()).scope.protocol, 2, "the scope records the protocol version");
      const judged = { judge: { kind: "code", what: "answer key" }, protocol_version: 2 };
      const test = async (stance) => {
        const exp = `exp-acc-${process.pid}-${(made += 1)}`;
        w.files.set(`${exp}.json`, JSON.stringify({ ...experimentRecord(exp), experiment: { ...experimentRecord(exp).experiment, hypothesis_id: h, configuration: judged } }));
        assert.equal((await w.ob(["experiments", "record", "--file", `${exp}.json`])).ok, true);
        const finding = Number((await w.experiments.query("select id from experiment_findings where experiment_id = $1", [exp])).rows[0].id);
        assert.equal((await w.ob(["hypotheses", "link", h, "--finding", String(finding), "--stance", stance])).ok, true);
      };
      await test("supports");
      assert.equal((await shown()).status, "inconclusive", "one of two planned experiments has passed");
      await test("supports");
      assert.equal((await shown()).status, "supported");
      assert.deepEqual((await shown()).acceptance, { rule: "all", planned: 2, tested: 2, passed: 2 });
      await test("qualifies");
      assert.equal((await shown()).status, "inconclusive", "under all, an unsettled experiment holds it back");
      await test("contradicts");
      assert.equal((await shown()).status, "contested");
    },
  },
];

// Runs every scenario once against w. Returns [{ name, forbidden, ok, error }].
export async function runScenarios(w) {
  const out = [];
  for (const scenario of SCENARIOS) {
    try {
      await scenario.run(w);
      out.push({ name: scenario.name, forbidden: scenario.forbidden, ok: true, error: null });
    } catch (error) {
      out.push({ name: scenario.name, forbidden: scenario.forbidden, ok: false, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return out;
}
