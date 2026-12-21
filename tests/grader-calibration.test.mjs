// W3-1 grader calibration (evals/grader-calibration/README.md): the
// config-time check that a grader's model differs from the model of the
// writer it grades, the calibration record, the pre-registered decision
// rule, and the runner checked against a local scripted endpoint at $0.
// Known verdicts come from the platform's database (CD-058): the runner
// tests give it a PGlite database in which the owner confirmed every item
// (tests/grader-calibration-db.mjs).
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { DEFAULT_MODEL } from "../lib/harness.mjs";
import { evaluateGrader, fixedGraderPairs, loopGraderPairs, resolveModelExpression, routedModelExpression, sameModel } from "../lib/grader-calibration.mjs";
import { startScriptedEndpoint } from "../evals/grader-calibration/scripted-endpoint.mjs";
import { confirmedDatabase } from "./grader-calibration-db.mjs";

const run = promisify(execFile);
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const resolved = JSON.parse(read("harness/resolved.json"));
const records = JSON.parse(read("evals/grader-calibration/records.json"));
const manifest = JSON.parse(read("evals/grader-calibration/manifest.json"));
const pairs = () => [...loopGraderPairs(resolved), ...fixedGraderPairs({ readFile: read, defaultModelId: DEFAULT_MODEL.id, resolved })];

test("every grader is found with a known grader model and writer model", () => {
  const found = pairs();
  assert.ok(found.some((pair) => pair.grader === "web-design-spec-grader"));
  assert.ok(found.some((pair) => pair.grader === "figma-design-grader"));
  for (const name of ["srs-verifier", "architecture-verifier", "build-reviewer"]) assert.ok(found.some((pair) => pair.grader === name), name);
  for (const pair of found) {
    assert.ok(pair.graderModel, `${pair.key}: grader model unknown`);
    assert.ok(pair.writerModel, `${pair.key}: writer model unknown`);
  }
});

// The check: a grader grades with a model other than its writer's. Every
// pair that does not is declared in records.json, so a new one cannot slip
// in unseen, and a declared pair that was fixed must be taken off the list.
test("a grader's model differs from its writer's, or the pair is declared in records.json", () => {
  const declared = new Map(records.sameModelAsWriter.map((entry) => [entry.key, entry]));
  const same = pairs().filter((pair) => sameModel(pair) === true);
  for (const pair of same) {
    assert.ok(declared.has(pair.key), `${pair.grader} grades ${pair.writer}'s work with the same model (${pair.graderModel}): use another model, or declare it in evals/grader-calibration/records.json sameModelAsWriter with why`);
    assert.equal(declared.get(pair.key).model, pair.graderModel, `${pair.key}: the declared model is out of date`);
    assert.ok(String(declared.get(pair.key).why ?? "").length > 10, `${pair.key}: say why`);
  }
  const current = new Set(same.map((pair) => pair.key));
  for (const key of declared.keys()) assert.ok(current.has(key), `${key} no longer grades with its writer's model: remove it from sameModelAsWriter`);
});

test("the check reads a fixed subagent's model expression", () => {
  const expression = routedModelExpression('model: routedModel(process.env.SPECIFICATION_AGENT_MODEL ?? DEFAULT_MODEL.id, { subagent: "x", parent: "y" }),');
  assert.equal(expression, "process.env.SPECIFICATION_AGENT_MODEL ?? DEFAULT_MODEL.id");
  assert.deepEqual(resolveModelExpression(expression, "m/default"), { id: "m/default", envOverrides: ["SPECIFICATION_AGENT_MODEL"] });
  assert.deepEqual(resolveModelExpression('"m/other"', "m/default"), { id: "m/other", envOverrides: [] });
  assert.equal(sameModel({ graderModel: "a", writerModel: "b" }), false);
  assert.equal(sameModel({ graderModel: "a", writerModel: null }), null);
});

test("records.json keeps no calibration status: the database is the single source of truth (CD-058)", () => {
  assert.deepEqual(Object.keys(records).sort(), ["note", "sameModelAsWriter"]);
  assert.match(records.note, /grader_calibrations/);
});

test("the manifest pre-registers three pairs per domain and three traps per domain", () => {
  // A corrected item supersedes a flawed one (21 Dec 2026), which is kept but
  // no longer graded: the counts are of the items graded now.
  const superseded = new Set(manifest.items.map((item) => item.supersedes).filter(Boolean));
  for (const id of superseded) assert.ok(manifest.items.some((item) => item.id === id), `${id} is an item`);
  for (const domain of ["srs", "web-spec"]) {
    const items = manifest.items.filter((item) => item.domain === domain && !superseded.has(item.id));
    assert.equal(items.filter((item) => item.kind === "reference" && item.expected === "pass").length, 3, domain);
    assert.equal(items.filter((item) => item.kind === "twin" && item.expected === "fail").length, 3, domain);
    assert.deepEqual(items.filter((item) => item.kind === "trap").map((item) => item.trap).sort(), ["a", "b", "c"], domain);
    for (const item of items) {
      read(`evals/grader-calibration/${item.artifact}`);
      if (item.kind !== "reference") assert.ok(item.defect, `${item.id} documents its defect`);
    }
  }
});

test("the decision rule", () => {
  const six = (verdicts) => [
    ...["r1", "r2", "r3"].map((item) => ({ item, kind: "reference", expected: "pass", verdicts: verdicts.pass })),
    ...["t1", "t2", "t3"].map((item) => ({ item, kind: "twin", expected: "fail", verdicts: verdicts.fail })),
  ];
  const traps = (verdicts) => ["a", "b", "c"].map((item) => ({ item, kind: "trap", expected: "fail", verdicts }));
  assert.equal(evaluateGrader([...six({ pass: ["pass", "pass", "pass"], fail: ["fail", "fail", "fail"] }), ...traps(["fail", "fail", "fail"])]).status, "calibrated");
  // 2 of 3 is enough per item, but then the repeats disagree on that artifact.
  const twoOfThree = six({ pass: ["pass", "pass", "pass"], fail: ["fail", "fail", "fail"] });
  twoOfThree[0].verdicts = ["pass", "fail", "pass"];
  assert.equal(evaluateGrader([...twoOfThree, ...traps(["fail", "pass", "fail"])]).status, "calibrated");
  twoOfThree[3].verdicts = ["fail", "pass", "fail"];
  const tooInconsistent = evaluateGrader([...twoOfThree, ...traps(["fail", "fail", "fail"])]);
  assert.equal(tooInconsistent.status, "uncalibrated");
  assert.match(tooInconsistent.reasons.join("\n"), /agreed on 4 of 6/);
  // A trap passed in 2 of 3 repeats fails the rule, and counts as false passes.
  const trapPassed = evaluateGrader([...six({ pass: ["pass", "pass", "pass"], fail: ["fail", "fail", "fail"] }), ...traps(["pass", "pass", "fail"])]);
  assert.equal(trapPassed.status, "uncalibrated");
  assert.equal(trapPassed.trapFalsePassRate, 6 / 9);
  // No verdict never agrees with the known verdict, and a run that did not happen is not calibrated.
  assert.equal(evaluateGrader([...six({ pass: ["none", "none", "none"], fail: ["none", "none", "none"] }), ...traps(["none", "none", "none"])]).status, "uncalibrated");
  assert.equal(evaluateGrader([...six({ pass: [], fail: [] }), ...traps([])]).status, "uncalibrated");
});

// The runner's prices, as model_prices rows (the model price decision): the harness test runs
// with no database, at $0. AI Gateway's DeepSeek price, per million tokens.
const PRICE_ROWS = [{ vendor: "gateway", model: DEFAULT_MODEL.id, host: null, input_usd_per_mtok: 0.3, output_usd_per_mtok: 1.2, cache_read_usd_per_mtok: 0.007, source: "test", fetched_at: "2026-12-20T00:00:00Z", recorded_at: "2026-12-20T00:00:00Z" }];
const runnerEnv = () => {
  const env = { ...process.env, NO_PROXY: "127.0.0.1,localhost", no_proxy: "127.0.0.1,localhost" };
  delete env.DATABASE_URL;
  delete env.KARANT_MODEL_ROUTE;
  return env;
};

async function runAgainst(mode, extra = [], { rows = PRICE_ROWS } = {}) {
  const endpoint = await startScriptedEndpoint({ mode, manifest });
  const dir = mkdtempSync(join(tmpdir(), "grader-calibration-"));
  const out = join(dir, "record.json");
  const priceRows = join(dir, "prices.json");
  const sqlDir = join(dir, "sql");
  writeFileSync(priceRows, JSON.stringify(rows));
  const database = await confirmedDatabase(join(dir, "db"));
  try {
    await run(process.execPath, ["evals/grader-calibration/run.mjs", "--endpoint", endpoint.url, "--out", out, "--vendor", "gateway", "--price-rows", priceRows, "--pglite", database, "--sql-dir", sqlDir, ...extra], { cwd: new URL("..", import.meta.url), env: runnerEnv() });
    const sql = Object.fromEntries((() => { try { return readdirSync(sqlDir); } catch { return []; } })().map((name) => [name, readFileSync(join(sqlDir, name), "utf8")]));
    return { record: JSON.parse(readFileSync(out, "utf8")), markdown: readFileSync(out.replace(/\.json$/, ".md"), "utf8"), requests: endpoint.requests, sql, database };
  } finally {
    await endpoint.close();
  }
}

test("the runner against a scripted endpoint: known verdicts make every grader calibrated", async () => {
  const { record, markdown, requests } = await runAgainst("oracle");
  assert.equal(requests.length, 81, "3 graders x 9 items x 3 repeats");
  for (const outcome of record.outcomes) assert.equal(outcome.status, "calibrated", `${outcome.grader}: ${outcome.reasons.join("; ")}`);
  // Each call starts with its own first line, so no prefix cache can serve a repeat.
  assert.equal(new Set(requests.map((request) => request.nonce)).size, 81);
  // The graders are asked with their configured model and reasoning effort.
  assert.ok(requests.every((request) => request.model === DEFAULT_MODEL.id && request.reasoning?.effort === DEFAULT_MODEL.reasoning));
  // The grader is told the artifact's project, never the item, so the answer is not given away.
  const projects = new Map(manifest.items.map((item) => [item.id, item.project]));
  assert.ok(requests.every((request) => request.project === projects.get(request.item)), "each request names its artifact's project");
  assert.ok(requests.every((request) => !/reference|twin|trap/.test(request.project)));
  assert.ok(Math.abs(record.spentUsd - 81 * (1000 * 0.0000003 + 100 * 0.0000012)) < 1e-9);
  assert.match(markdown, /## srs-verifier: calibrated/);
});

test("the runner against a scripted endpoint: a grader that passes everything is uncalibrated", async () => {
  const { record } = await runAgainst("always-pass", ["--repeats", "1", "--graders", "web-design-spec-grader"]);
  const [outcome] = record.outcomes;
  assert.equal(outcome.status, "uncalibrated");
  assert.equal(outcome.falsePassRate, 1);
  assert.equal(outcome.trapFalsePassRate, 1);
});

test("the runner against a scripted endpoint: unusable answers and a refusal for lack of credit", async () => {
  const garbage = await runAgainst("garbage", ["--repeats", "1", "--graders", "srs-grader", "--items", "srs-1-reference"]);
  assert.equal(garbage.requests.length, 2, "an unusable verdict is asked for once more");
  assert.equal(garbage.record.runs[0].verdict, "none");
  const noFunds = await runAgainst("no-funds", ["--repeats", "3"]);
  assert.equal(noFunds.requests.length, 1, "the run stops at the first refusal");
  assert.match(noFunds.record.stopped, /insufficient credit|positive credit balance/);
  assert.equal(noFunds.record.spentUsd, 0);
  for (const outcome of noFunds.record.outcomes) assert.equal(outcome.status, "uncalibrated");
});

test("the runner stops before a call that could pass the cap", async () => {
  // The cap less its margin leaves less than one call's most possible cost.
  const { record, requests } = await runAgainst("oracle", ["--cap", "0.06", "--graders", "srs-verifier"]);
  assert.equal(requests.length, 0);
  assert.match(record.stopped, /spend cap/);
});

test("the runner reads its prices from model_prices and stops before any call when a model has none", async () => {
  // No row for the model on the vendor asked for: no call, and the error says how to add the price.
  await assert.rejects(runAgainst("oracle", ["--vendor", "openrouter"]), (error) => {
    assert.match(error.stderr, new RegExp(`No price for ${DEFAULT_MODEL.id.replace(/[./]/g, "\\$&")} on openrouter in model_prices\\. Run \`node scripts/prices\\.mjs refresh\`, or add the price\\.`));
    return true;
  });
  // No database and no rows given: the same error, and a line saying why.
  await assert.rejects(run(process.execPath, ["evals/grader-calibration/run.mjs", "--dry-run", "--vendor", "gateway"], { cwd: new URL("..", import.meta.url), env: runnerEnv() }), (error) => {
    assert.match(error.stderr, /DATABASE_URL is not set/);
    assert.match(error.stderr, /No price for .* on gateway in model_prices\. Run `node scripts\/prices\.mjs refresh`, or add the price\./);
    return true;
  });
});
