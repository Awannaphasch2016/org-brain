// CD-058: graders are calibrated in the platform's database, and a step may
// only use a calibrated grader. Covered here: the grader fingerprint; the
// block before a step starts; known verdicts confirmed only by a rater with
// authority; the runner's refusal and its SQL; label.mjs; the taste report;
// migration 050 (append-only tables, the seed, the grants to the limited
// role only). Everything runs at $0: PGlite, and a scripted endpoint in place
// of a model.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { PGlite } from "@electric-sql/pglite";
import { DEFAULT_MODEL, splitFrontMatter } from "../lib/harness.mjs";
import { FIXED_GRADERS, loopGraderPairs, resolveModelExpression, routedModelExpression } from "../lib/grader-calibration.mjs";
import { GRADER_SOURCES, graderFingerprint, graderModel, graderSourcePaths, readGraderTexts, stepGraderNames } from "../lib/grader-fingerprint.mjs";
import { GraderNotCalibrated, requireCalibratedGraders } from "../lib/grader-gate.mjs";
import { knownVerdicts, mayConfirm } from "../lib/known-verdicts.mjs";
import { calibrationSql, labelSql, literal, ROLE_SWITCH } from "../lib/calibration-sql.mjs";
import { CALIBRATION_TABLES, CALIBRATION_WRITER_ROLE, MIGRATIONS, SEED_CALIBRATION_ITEMS } from "../lib/platform-schema.mjs";
import { PERMISSIONS } from "../lib/permissions.mjs";
import { startScriptedEndpoint } from "../evals/grader-calibration/scripted-endpoint.mjs";
import { labelRow, parseArgs as labelArgs } from "../evals/grader-calibration/label.mjs";
import { taste } from "../evals/grader-calibration/taste.mjs";
import { OWNER, applySql, calibrationDatabase, confirmedDatabase, ownerLabel } from "./grader-calibration-db.mjs";

const run = promisify(execFile);
const ROOT = new URL("..", import.meta.url);
const read = (path) => readFileSync(new URL(path, ROOT), "utf8");
const manifest = JSON.parse(read("evals/grader-calibration/manifest.json"));
const resolved = JSON.parse(read("harness/resolved.json"));
const sha = (text) => createHash("sha256").update(text).digest("hex");
const companyKnowledge = async (phase) => (await import(new URL(`generated/company-knowledge/${phase}.mjs`, ROOT).href)).COMPANY_KNOWLEDGE;
const textsOf = (name) => readGraderTexts(name, { readFile: read, companyKnowledge });
const fp = (n) => String(n).repeat(64).slice(0, 64);
const calibrationRow = (fields) => ({ id: fields.id ?? crypto.randomUUID(), grader: "srs-verifier", fingerprint: fp("a"), model: DEFAULT_MODEL.id, reasoning: DEFAULT_MODEL.reasoning, item_set_hash: fp("b"), rule: { repeats: 3 }, outcome: "calibrated", agreement: 1, reasons: [], cost_usd: 0, experiment_id: null, ran_at: new Date("2026-12-20T10:00:00Z"), ...fields });

// --- the fingerprint ------------------------------------------------------------

test("the fingerprint changes when the grader's instructions, a skill, its model or its reasoning effort change", async () => {
  const texts = await textsOf("srs-verifier");
  const model = { id: DEFAULT_MODEL.id, reasoning: DEFAULT_MODEL.reasoning };
  const base = graderFingerprint({ grader: "srs-verifier", texts, model });
  assert.match(base, /^[0-9a-f]{64}$/);
  assert.equal(graderFingerprint({ grader: "srs-verifier", texts: texts.map((entry) => ({ ...entry })), model: { ...model } }), base, "the same inputs give the same fingerprint");
  const changed = (index) => texts.map((entry, i) => (i === index ? { ...entry, text: `${entry.text}\nOne more rule.` } : entry));
  assert.notEqual(graderFingerprint({ grader: "srs-verifier", texts: changed(0), model }), base, "instructions");
  assert.notEqual(graderFingerprint({ grader: "srs-verifier", texts: changed(1), model }), base, "a skill (the rubric)");
  assert.notEqual(graderFingerprint({ grader: "srs-verifier", texts: changed(texts.length - 1), model }), base, "the company knowledge it loads");
  assert.notEqual(graderFingerprint({ grader: "srs-verifier", texts, model: { ...model, id: "anthropic/claude-opus-5.5" } }), base, "model");
  assert.notEqual(graderFingerprint({ grader: "srs-verifier", texts, model: { ...model, reasoning: "low" } }), base, "reasoning effort");
  // The texts must be the grader's own sources, in order: a missing one is refused.
  assert.throws(() => graderFingerprint({ grader: "srs-verifier", texts: texts.slice(1), model }), /needs the texts of/);
  assert.throws(() => graderFingerprint({ grader: "srs-verifier", texts: changed(0).map((entry, i) => (i === 0 ? { ...entry, text: "" } : entry)), model }), /empty or missing/);
});

test("a grader's model is resolved as the platform resolves it", () => {
  const uiux = resolved.steps.specification.variants.find((variant) => variant.loop?.grader === "web-design-spec-grader");
  assert.deepEqual(graderModel("web-design-spec-grader", { variant: uiux, env: {}, defaultModel: DEFAULT_MODEL }), uiux.subagentModels["web-design-spec-grader"]);
  assert.deepEqual(graderModel("srs-verifier", { env: {}, defaultModel: DEFAULT_MODEL }), { id: DEFAULT_MODEL.id, reasoning: DEFAULT_MODEL.reasoning });
  assert.deepEqual(graderModel("srs-verifier", { env: { SPECIFICATION_AGENT_MODEL: "anthropic/claude-opus-5.5" }, defaultModel: DEFAULT_MODEL }), { id: "anthropic/claude-opus-5.5", reasoning: null });
  assert.deepEqual(graderModel("build-reviewer", { env: { SPECIFICATION_AGENT_MODEL: "a/x", REVIEWER_AGENT_MODEL: "b/y" }, defaultModel: DEFAULT_MODEL }), { id: "b/y", reasoning: null });
});

test("GRADER_SOURCES lists every grader with the files it loads, as the configuration has them", () => {
  // Every harness grader, with its definition and the skills its front matter lists.
  const harnessGraders = readdirSync(new URL("harness/subagents/", ROOT)).filter((name) => name.endsWith("-grader.md")).map((name) => name.slice(0, -3));
  for (const name of harnessGraders) {
    const entry = GRADER_SOURCES[name];
    assert.ok(entry, `${name} is in GRADER_SOURCES`);
    const { data } = splitFrontMatter(read(`harness/subagents/${name}.md`));
    const skills = [].concat(data.skills ?? []).map((skill) => `harness/skills/${skill}/SKILL.md`);
    assert.deepEqual([...entry.files], [`harness/subagents/${name}.md`, ...skills], name);
  }
  // Every fixed grader: its instructions, the files its skills import, its company knowledge, the settings its model reads.
  for (const fixed of FIXED_GRADERS) {
    const entry = GRADER_SOURCES[fixed.grader];
    assert.equal(entry?.kind, "fixed", fixed.grader);
    const dir = fixed.graderFile.replace(/agent\.ts$/, "");
    assert.equal(entry.files[0], `${dir}instructions.md`);
    const skillDir = new URL(`${dir}skills/`, ROOT);
    const imported = existsSync(skillDir)
      ? readdirSync(skillDir).sort().flatMap((file) => [...read(`${dir}skills/${file}`).matchAll(/from "(?:\.\.\/)+(knowledge\/guidelines\/[^"?]+)\?raw"/g)].map((match) => match[1]))
      : [];
    assert.deepEqual([...entry.files.slice(1)].sort(), imported.sort(), `${fixed.grader}: the guideline files its skills import`);
    const knowledge = existsSync(skillDir) ? readdirSync(skillDir).some((file) => read(`${dir}skills/${file}`).includes("generated/company-knowledge/")) : false;
    assert.equal(Boolean(entry.companyKnowledge), knowledge, `${fixed.grader}: company knowledge`);
    assert.deepEqual([...(entry.modelEnv ?? [])], resolveModelExpression(routedModelExpression(read(fixed.graderFile)), DEFAULT_MODEL.id).envOverrides, `${fixed.grader}: model settings`);
  }
  assert.deepEqual(Object.keys(GRADER_SOURCES).sort(), [...harnessGraders, ...FIXED_GRADERS.map((entry) => entry.grader)].sort());
  // Each loop grader is bound by its agent's step.
  for (const pair of loopGraderPairs(resolved)) assert.equal(GRADER_SOURCES[pair.grader].agent, pair.agent, pair.key);
});

test("each grading step's session gets its graders' texts, generated from GRADER_SOURCES, and checks them before its first model call", () => {
  const steps = { specification: ["srs-verifier", "web-design-spec-grader"], uiux: ["figma-design-grader"], architecture: ["architecture-verifier"], implementation: ["build-reviewer"] };
  for (const [agent, graders] of Object.entries(steps)) {
    const names = [...new Set(resolved.steps[agent].variants.flatMap((variant) => stepGraderNames(agent, variant)))].sort();
    assert.deepEqual(names, graders, agent);
    const module = read(`generated/grader-texts/${agent}.ts`);
    for (const grader of graders) for (const source of graderSourcePaths(grader)) assert.ok(module.includes(`{ source: ${JSON.stringify(source)}, text: `), `${agent}: ${grader} ${source}`);
    assert.match(read(`agents/${agent}/agent/hooks/harness.ts`), /export default harnessHook\(HARNESS, GRADER_TEXTS\);/, agent);
  }
  // The SRS step of an ISO project runs the srs-verifier; its UI/UX variants, the loop's grader only.
  assert.deepEqual(stepGraderNames("specification", resolved.steps.specification.variants[0]), ["srs-verifier"]);
  assert.deepEqual(stepGraderNames("specification", resolved.steps.specification.variants.find((variant) => variant.loop)), ["web-design-spec-grader"]);
  // Steps with no grader check nothing.
  assert.deepEqual(stepGraderNames("tor", resolved.steps.tor.variants[0]), []);
  assert.doesNotMatch(read("agents/tor/agent/hooks/harness.ts"), /GRADER_TEXTS/);
  // The hook awaits the check in a step's session before the turn's first model call.
  const runtime = read("lib/harness-runtime.ts");
  assert.match(runtime, /if \(graders && !isSlackTurn\(text\)\) await requireStepGraders\(harness, variant, graders\);/);
  // Each grading tool checks before it makes anything or calls a model.
  const tools = {
    "agents/specification/agent/tools/run_srs_unit.ts": "srsStepRun(",
    "agents/specification/agent/tools/run_web_design_spec_loop.ts": "mechanismUnavailable(variant",
    "agents/uiux/agent/tools/run_uiux_build.ts": "mechanismUnavailable(variant",
    "agents/architecture/agent/tools/run_architecture_unit.ts": "githubClientFromContext(ctx, projectId);\n  const repository",
    "agents/implementation/agent/tools/open_reviewed_build.ts": "ctx.getSandbox();",
  };
  for (const [file, before] of Object.entries(tools)) {
    const text = read(file);
    const at = text.indexOf("await stepGraderRefusal(");
    assert.ok(at > 0, `${file} checks its graders`);
    assert.ok(at < text.indexOf(before, text.indexOf("async function " + (file.endsWith("open_reviewed_build.ts") ? "openBuild" : "prepare"))), `${file}: the check comes first`);
  }
});

// --- the block ------------------------------------------------------------------

test("record mode: a grader never calibrated is recorded and its step starts; once calibrated, a step whose grader has no passing calibration for its current fingerprint is refused before any model call", async () => {
  const { pg, store } = await calibrationDatabase();
  let modelCalls = 0;
  const lines = [];
  const log = { warn: (line) => lines.push(JSON.parse(line)) };
  // A step as the hook runs it: the check, then the model.
  const startStep = async (graders) => {
    await requireCalibratedGraders(store, graders, { agent: "specification", log });
    modelCalls += 1;
  };
  const current = { name: "srs-verifier", fingerprint: fp("a") };
  // Never calibrated: recorded, and the step starts.
  await startStep([current]);
  assert.equal(modelCalls, 1);
  assert.deepEqual(lines.at(-1), { event: "grader_not_calibrated", mode: "record", agent: "specification", graders: [current] });
  // Without the database, the same: recorded, never a default "calibrated".
  assert.deepEqual(await requireCalibratedGraders(null, [current], { agent: "specification", log }), []);
  assert.equal(lines.length, 2);
  // Once the grader has passed a calibration (here of an older fingerprint), it is enforced.
  await applySql(pg, calibrationSql({ calibration: calibrationRow({ fingerprint: fp("0") }), verdicts: [] }));
  await assert.rejects(startStep([current]), (error) => {
    assert.ok(error instanceof GraderNotCalibrated);
    assert.equal(error.message, `The Requirements (SRS) step can't start: its grader srs-verifier (fingerprint ${"a".repeat(12)}…) has no passing calibration for its current version. Run its calibration (evals/grader-calibration) or ask the owner.`);
    return true;
  });
  // A failing calibration of the current fingerprint does not count.
  await applySql(pg, calibrationSql({ calibration: calibrationRow({ outcome: "not_calibrated", agreement: 0.4, reasons: ["srs-1-twin: known verdict fail, matched in 0 of 3 repeats"] }), verdicts: [] }));
  await assert.rejects(startStep([current]), GraderNotCalibrated);
  assert.equal(modelCalls, 1, "no model call while an enforced grader is not calibrated");
  // A passing calibration of the current fingerprint lets the step start.
  await applySql(pg, calibrationSql({ calibration: calibrationRow({ ran_at: new Date("2026-12-20T11:00:00Z") }), verdicts: [] }));
  await startStep([current]);
  assert.equal(modelCalls, 2);
  // A second grader never calibrated is recorded, not refused.
  await startStep([current, { name: "web-design-spec-grader", fingerprint: fp("c") }]);
  assert.deepEqual(lines.at(-1).graders, [{ name: "web-design-spec-grader", fingerprint: fp("c") }]);
  // The newest calibration of the fingerprint decides.
  await applySql(pg, calibrationSql({ calibration: calibrationRow({ outcome: "not_calibrated", agreement: 0.5, reasons: ["repeats agreed on 3 of 6 artifacts; the rule needs 5"], ran_at: new Date("2026-12-20T12:00:00Z") }), verdicts: [] }));
  await assert.rejects(startStep([current]), GraderNotCalibrated);
  await pg.close();
});

// --- known verdicts ---------------------------------------------------------------

test("a label counts as the known verdict only from a rater allowed to confirm: the owner, or a person the owner named", async () => {
  const { pg, store } = await calibrationDatabase();
  const item = "srs-1-twin";
  // The seed: the author's verdicts, as labels of the platform agent zoe. They count for nothing.
  const seeded = await store.calibrationVerdicts({ role: "label" });
  assert.equal(seeded.length, SEED_CALIBRATION_ITEMS.length);
  assert.ok(seeded.every((row) => row.rater_kind === "platform_agent" && row.rater_id === "zoe"));
  let known = await knownVerdicts(store, [item]);
  assert.equal(known.get(item).verdict, null);
  assert.match(known.get(item).ignored[0].reason, /platform agent has no authority/);

  // A person with no role, a delegate agent, a grader-like model: recorded, never counted.
  const person = await store.createUser({ displayName: "Reviewer" });
  await store.addIdentity?.({ userId: person.id, provider: "slack", tenant: OWNER.team, externalId: "U0REVIEWER" });
  await applySql(pg, labelSql([
    { item_id: item, verdict: "pass", role: "label", rater_kind: "person", rater_id: person.id, detail: { reason: "I think it passes." } },
    { item_id: item, verdict: "pass", role: "label", rater_kind: "delegate_agent", rater_id: crypto.randomUUID(), model: "anthropic/claude-sonnet-5.5", reasoning: "high", harness_fingerprint: "sha256:abc", detail: { reason: "Looks fine." } },
  ]));
  known = await knownVerdicts(store, [item]);
  assert.equal(known.get(item).verdict, null);
  assert.equal((await mayConfirm(store, { rater_kind: "person", rater_id: person.id })).allowed, false);
  assert.equal((await mayConfirm(store, { rater_kind: "delegate_agent", rater_id: crypto.randomUUID() })).allowed, false, "a platform action cannot be given to a delegate agent");
  assert.equal((await mayConfirm(store, { rater_kind: "grader", rater_id: "srs-verifier" })).allowed, false);

  // The owner confirms: the owner's label is the known verdict, whatever came before.
  await applySql(pg, labelSql([ownerLabel(item, "fail")]));
  known = await knownVerdicts(store, [item]);
  assert.equal(known.get(item).verdict, "fail");
  assert.deepEqual(known.get(item).via, { record: "role", role: "platform_owner", scope: "platform" });

  // The owner names a person (a role assignment, kept in authority_records); their newer label counts.
  await store.assignRole({ userId: person.id, role: "known_verdict_confirmer" });
  assert.equal((await mayConfirm(store, { rater_kind: "person", rater_id: person.id })).allowed, true);
  await applySql(pg, labelSql([{ item_id: item, verdict: "pass", role: "label", rater_kind: "person", rater_id: person.id, detail: { reason: "Overrides: the defect is out of scope." } }]));
  known = await knownVerdicts(store, [item]);
  assert.equal(known.get(item).verdict, "pass");
  assert.deepEqual(known.get(item).via, { record: "role", role: "known_verdict_confirmer", scope: "platform" });
  const history = (await pg.query("select kind, change, role from authority_records where user_id = $1 and kind = 'role'", [person.id])).rows;
  assert.deepEqual(history, [{ kind: "role", change: "granted", role: "known_verdict_confirmer" }]);
  // Taken back: their labels stop counting, and the owner's is the known verdict again.
  await store.removeRole({ userId: person.id, role: "known_verdict_confirmer" });
  known = await knownVerdicts(store, [item]);
  assert.equal(known.get(item).verdict, "fail");
  assert.deepEqual(PERMISSIONS["platform.confirm_known_verdict"].roles, ["platform_owner", "known_verdict_confirmer"]);
  await pg.close();
});

// --- the runner -------------------------------------------------------------------

const PRICE_ROWS = [{ vendor: "gateway", model: DEFAULT_MODEL.id, host: null, input_usd_per_mtok: 0.3, output_usd_per_mtok: 1.2, cache_read_usd_per_mtok: 0.007, source: "test", fetched_at: "2026-12-20T00:00:00Z", recorded_at: "2026-12-20T00:00:00Z" }];
const runnerEnv = () => {
  const env = { ...process.env, NO_PROXY: "127.0.0.1,localhost", no_proxy: "127.0.0.1,localhost" };
  delete env.DATABASE_URL;
  delete env.KARANT_MODEL_ROUTE;
  return env;
};

test("the runner refuses items with no confirmed known verdict, before any call", async () => {
  const dir = mkdtempSync(join(tmpdir(), "grader-calibrations-"));
  const database = join(dir, "db");
  // Only the seed: the author's labels, which no one has confirmed.
  const { pg } = await calibrationDatabase({ dataDir: database });
  await pg.close();
  writeFileSync(join(dir, "prices.json"), JSON.stringify(PRICE_ROWS));
  const endpoint = await startScriptedEndpoint({ mode: "oracle", manifest });
  try {
    await assert.rejects(
      run(process.execPath, ["evals/grader-calibration/run.mjs", "--endpoint", endpoint.url, "--out", join(dir, "record.json"), "--vendor", "gateway", "--price-rows", join(dir, "prices.json"), "--pglite", database, "--sql-dir", join(dir, "sql"), "--graders", "web-design-spec-grader"], { cwd: ROOT, env: runnerEnv() }),
      (error) => {
        assert.match(error.stderr, /No confirmed known verdict for web-spec-1-reference, .*trap-web-c-polished-contradiction\. A grader is calibrated only on items whose known verdict the owner, or a person the owner gave the known_verdict_confirmer role, has confirmed\./);
        return true;
      },
    );
    assert.equal(endpoint.requests.length, 0);
    assert.equal(existsSync(join(dir, "sql")), false);
  } finally {
    await endpoint.close();
  }
});

test("the runner writes its calibration as SQL that starts with the role switch; applied, it lets the step use the grader", async () => {
  const dir = mkdtempSync(join(tmpdir(), "grader-calibrations-"));
  const database = await confirmedDatabase(join(dir, "db"));
  writeFileSync(join(dir, "prices.json"), JSON.stringify(PRICE_ROWS));
  const endpoint = await startScriptedEndpoint({ mode: "oracle", manifest });
  try {
    await run(process.execPath, ["evals/grader-calibration/run.mjs", "--endpoint", endpoint.url, "--out", join(dir, "record.json"), "--vendor", "gateway", "--price-rows", join(dir, "prices.json"), "--pglite", database, "--sql-dir", join(dir, "sql"), "--graders", "web-design-spec-grader", "--experiment", "e2-grader-calibration"], { cwd: ROOT, env: runnerEnv() });
  } finally {
    await endpoint.close();
  }
  const files = readdirSync(join(dir, "sql"));
  assert.equal(files.length, 1);
  assert.match(files[0], /^\d{4}-\d{2}-\d{2}-web-design-spec-grader\.sql$/);
  const sql = readFileSync(join(dir, "sql", files[0]), "utf8");
  assert.ok(sql.startsWith(`${ROLE_SWITCH}\n`), "the first statement is the role switch");
  assert.equal(ROLE_SWITCH, "set local role calibration_price_writer;");
  const record = JSON.parse(readFileSync(join(dir, "record.json"), "utf8"));
  const [outcome] = record.outcomes;
  assert.equal(outcome.status, "calibrated");
  // The fingerprint is the one a step computes for the grader now.
  const variant = resolved.steps.specification.variants.find((entry) => entry.layers.at(-1) === 'platform: workflowSteps["uiux/srs"]');
  const fingerprint = graderFingerprint({ grader: "web-design-spec-grader", texts: await textsOf("web-design-spec-grader"), model: graderModel("web-design-spec-grader", { variant, env: {}, defaultModel: DEFAULT_MODEL }) });
  assert.equal(outcome.fingerprint, fingerprint);
  assert.equal(record.knownVerdicts["web-spec-1-reference"].rater, `person:${OWNER.slack}`);

  const pg = new PGlite(database);
  const { platformStore } = await import("../lib/platform-store.mjs");
  const store = platformStore({ query: (text, params = []) => pg.query(text, params) });
  assert.deepEqual(await requireCalibratedGraders(store, [{ name: "web-design-spec-grader", fingerprint }], { log: { warn() {} } }), [], "never calibrated: recorded, not refused");
  await applySql(pg, sql);
  const [row] = await requireCalibratedGraders(store, [{ name: "web-design-spec-grader", fingerprint }]);
  assert.equal(row.outcome, "calibrated");
  assert.equal(row.experiment_id, "e2-grader-calibration");
  assert.deepEqual(row.rule, { minCorrectRepeats: 2, repeats: 3, minConsistentArtifacts: 5, artifacts: 6 });
  const graded = await store.calibrationVerdicts({ role: "grading" });
  assert.equal(graded.length, 27, "9 items x 3 repeats");
  assert.ok(graded.every((entry) => entry.rater_kind === "grader" && entry.rater_id === "web-design-spec-grader" && entry.harness_fingerprint === fingerprint && entry.model === DEFAULT_MODEL.id && entry.calibration_run_id === row.id));
  await pg.close();
});

// --- label.mjs and the taste report -------------------------------------------------

test("label.mjs writes a rater's label as SQL that starts with the role switch, and refuses an incomplete one", async () => {
  const args = labelArgs(["--item", "srs-2-twin", "--verdict", "fail", "--rater-kind", "delegate_agent", "--rater-id", "agent-1", "--model", "anthropic/claude-opus-5.5", "--reasoning", "high", "--fingerprint", "sha256:1234", "--reason", "FR-014 contradicts section 4's 200 characters."]);
  const row = labelRow(args, manifest);
  assert.equal(row.harness_fingerprint, "sha256:1234");
  const sql = labelSql([row]);
  assert.ok(sql.startsWith(`${ROLE_SWITCH}\n`));
  const { pg, store } = await calibrationDatabase();
  await applySql(pg, sql);
  const stored = (await store.calibrationVerdicts({ role: "label", itemIds: ["srs-2-twin"] })).find((entry) => entry.rater_kind === "delegate_agent");
  assert.equal(stored.model, "anthropic/claude-opus-5.5");
  assert.deepEqual(stored.detail, { reason: "FR-014 contradicts section 4's 200 characters." });
  await pg.close();
  const refused = (extra) => assert.throws(() => labelRow(labelArgs(extra), manifest));
  refused(["--item", "no-such-item", "--verdict", "pass", "--rater-kind", "person", "--rater-id", "U1", "--slack-team", "T1", "--reason", "why"]);
  refused(["--item", "srs-1-twin", "--verdict", "maybe", "--rater-kind", "person", "--rater-id", "U1", "--slack-team", "T1", "--reason", "why"]);
  refused(["--item", "srs-1-twin", "--verdict", "pass", "--rater-kind", "person", "--rater-id", "U1", "--reason", "why"]);
  refused(["--item", "srs-1-twin", "--verdict", "pass", "--rater-kind", "platform_agent", "--rater-id", "zoe", "--reason", "why"]);
  refused(["--item", "srs-1-twin", "--verdict", "pass", "--rater-kind", "grader", "--rater-id", "srs-verifier", "--model", "m", "--fingerprint", "f", "--reason", "why"]);
  refused(["--item", "srs-1-twin", "--verdict", "pass", "--rater-kind", "person", "--rater-id", "U1", "--slack-team", "T1", "--model", "m", "--reason", "why"]);
  // Quotes in a reason stay text.
  assert.equal(literal("it's"), "'it''s'");
});

test("the taste report compares raters with each other and with the confirmed known verdicts", () => {
  const row = (rater, item, verdict, extra = {}) => ({ item_id: item, verdict, rater_kind: rater.kind, rater_id: rater.id, rater_tenant: rater.tenant ?? null, model: rater.model ?? null, reasoning: rater.reasoning ?? null, harness_fingerprint: rater.harness ?? null, ...extra });
  const owner = { kind: "person", id: OWNER.slack, tenant: OWNER.team };
  const opus = { kind: "platform_agent", id: "zoe", model: "anthropic/claude-opus-5.5", reasoning: "high", harness: "h1" };
  const sonnet = { kind: "platform_agent", id: "zoe", model: "anthropic/claude-sonnet-5.5", reasoning: "high", harness: "h1" };
  const grader = { kind: "grader", id: "srs-verifier", model: DEFAULT_MODEL.id, reasoning: "high", harness: fp("a") };
  const rows = [
    row(owner, "a", "pass"), row(owner, "b", "fail"),
    row(opus, "a", "pass"), row(opus, "b", "fail"),
    row(sonnet, "a", "pass"), row(sonnet, "b", "pass"),
    row(grader, "a", "pass"), row(grader, "a", "pass"), row(grader, "a", "fail"), row(grader, "b", "pass"), row(grader, "b", "fail"),
  ];
  const report = taste(rows, new Map([["a", { verdict: "pass" }], ["b", { verdict: "fail" }]]));
  assert.equal(report.raters.length, 4, "the same platform agent on another model is another rater");
  const withKnown = Object.fromEntries(report.withKnown.map((entry) => [entry.rater.split("@")[0] + (entry.rater.includes("sonnet") ? "/sonnet" : ""), entry.share]));
  assert.equal(withKnown[`person:${OWNER.team}/${OWNER.slack}`], 1);
  assert.equal(withKnown["platform_agent:zoe"], 1);
  assert.equal(withKnown["platform_agent:zoe/sonnet"], 0.5);
  assert.equal(withKnown["grader:srs-verifier"], 0.5, "item a by majority; item b is split, which agrees with nothing");
  const pair = report.pairs.find((entry) => entry.a.includes("opus") && entry.b.includes("sonnet") || entry.b.includes("opus") && entry.a.includes("sonnet"));
  assert.deepEqual([pair.shared, pair.agree], [2, 1]);
});

// --- migration 050 -------------------------------------------------------------------

test("migration 050: append-only tables, the seeded items, and grants to the limited role only", async () => {
  const migration = MIGRATIONS.find((entry) => entry.id === "050-grader-calibrations");
  assert.ok(migration);
  assert.ok(MIGRATIONS.findIndex((entry) => entry.id === "050-grader-calibrations") > MIGRATIONS.findIndex((entry) => entry.id === "049-model-prices"));
  // The seed is the manifest's items, with the sha256 of each artifact file.
  assert.deepEqual(SEED_CALIBRATION_ITEMS.map((item) => [item.id, item.domain, item.kind, item.authorVerdict]), manifest.items.map((item) => [item.id, item.domain, item.kind, item.expected]));
  for (const item of manifest.items) assert.equal(SEED_CALIBRATION_ITEMS.find((entry) => entry.id === item.id).artifactSha256, sha(read(`evals/grader-calibration/${item.artifact}`)), item.id);

  const { pg, store } = await calibrationDatabase();
  assert.equal((await store.calibrationItems()).length, manifest.items.length);
  const grants = (await pg.query("select table_name, privilege_type from information_schema.role_table_grants where grantee = $1 order by table_name, privilege_type", [CALIBRATION_WRITER_ROLE])).rows;
  // Migration 050's grants, and 051's for the command layer: INSERT on
  // acted_for_records, SELECT and INSERT on retirements (CD-059).
  const expected = ["model_prices", "retirements", ...CALIBRATION_TABLES].flatMap((table) => [{ table_name: table, privilege_type: "INSERT" }, { table_name: table, privilege_type: "SELECT" }]);
  expected.push({ table_name: "acted_for_records", privilege_type: "INSERT" });
  // CD-061 (migration 052): workflow findings, read and added only, and the
  // view of their current state.
  for (const table of ["workflow_findings", "workflow_finding_events"]) expected.push({ table_name: table, privilege_type: "INSERT" }, { table_name: table, privilege_type: "SELECT" });
  expected.push({ table_name: "workflow_findings_current", privilege_type: "SELECT" });
  // CD-063 (migration 053): a finding's project is added, never changed; the
  // Closure Agent's proposals are only read.
  expected.push({ table_name: "workflow_finding_projects", privilege_type: "INSERT" }, { table_name: "workflow_finding_projects", privilege_type: "SELECT" }, { table_name: "workflow_finding_proposals", privilege_type: "SELECT" });
  // Migration 055 (CD-071): decisions are imported, never changed.
  for (const table of ["decisions", "decision_versions"]) expected.push({ table_name: table, privilege_type: "INSERT" }, { table_name: table, privilege_type: "SELECT" });
  expected.push({ table_name: "decisions_current", privilege_type: "SELECT" });
  // Migration 063: the journal platform agents keep, written only through `ob journal`.
  expected.push({ table_name: "journal_entries", privilege_type: "INSERT" }, { table_name: "journal_entries", privilege_type: "SELECT" });
  assert.deepEqual(grants, expected.sort((a, b) => a.table_name.localeCompare(b.table_name) || a.privilege_type.localeCompare(b.privilege_type)));
  // Through the role: inserting works, changing does not.
  await applySql(pg, labelSql([ownerLabel("srs-1-reference", "pass")]));
  await assert.rejects(pg.exec(`begin; ${ROLE_SWITCH} update calibration_verdicts set verdict = 'fail'; commit;`), /permission denied/);
  await pg.exec("rollback").catch(() => undefined);
  await assert.rejects(pg.exec(`begin; ${ROLE_SWITCH} select * from users; commit;`), /permission denied/);
  await pg.exec("rollback").catch(() => undefined);
  // Not even the owner of the tables changes a row (each table holds one by now).
  await applySql(pg, calibrationSql({ calibration: calibrationRow({}), verdicts: [] }));
  for (const table of CALIBRATION_TABLES) {
    await assert.rejects(pg.query(`update ${table} set id = id`), /append-only/, table);
    await assert.rejects(pg.query(`delete from ${table}`), /append-only/, table);
  }
  // A label is pass or fail, a grading belongs to a run, a person has no model.
  await assert.rejects(pg.query("insert into calibration_verdicts (item_id, verdict, role, rater_kind, rater_id) values ('srs-1-reference', 'none', 'label', 'person', 'U1')"));
  await assert.rejects(pg.query("insert into calibration_verdicts (item_id, verdict, role, rater_kind, rater_id, model, harness_fingerprint) values ('srs-1-reference', 'pass', 'grading', 'grader', 'srs-verifier', 'm', 'f')"));
  await assert.rejects(pg.query("insert into calibration_verdicts (item_id, verdict, role, rater_kind, rater_id, model) values ('srs-1-reference', 'pass', 'label', 'person', 'U1', 'm')"));
  // Applied again, nothing changes.
  for (const statement of migration.statements) await pg.query(statement);
  assert.equal((await store.calibrationVerdicts({ role: "label" })).length, SEED_CALIBRATION_ITEMS.length + 1);
  await pg.close();

  // Where the role does not exist, the migration creates it, unable to log in,
  // with read and add on model_prices and the calibration tables only.
  const bare = await calibrationDatabase({ role: false });
  const [made] = (await bare.pg.query("select rolcanlogin from pg_roles where rolname = $1", [CALIBRATION_WRITER_ROLE])).rows;
  assert.equal(made.rolcanlogin, false);
  const granted = (await bare.pg.query("select table_name || ':' || privilege_type as g from information_schema.role_table_grants where grantee = $1 order by 1", [CALIBRATION_WRITER_ROLE])).rows.map((row) => row.g);
  assert.deepEqual(granted, ["acted_for_records:INSERT", "decisions_current:SELECT", "workflow_findings_current:SELECT", "workflow_finding_proposals:SELECT", "workflow_finding_projects:INSERT", "workflow_finding_projects:SELECT", ...["model_prices", "retirements", "workflow_findings", "workflow_finding_events", "decisions", "decision_versions", "journal_entries", ...CALIBRATION_TABLES].flatMap((table) => [`${table}:INSERT`, `${table}:SELECT`])].sort());
  await bare.pg.exec(`begin; set local role ${CALIBRATION_WRITER_ROLE};`);
  await assert.rejects(bare.pg.query("select 1 from runs limit 1"));
  await bare.pg.exec("rollback");
  await bare.pg.close();
});
