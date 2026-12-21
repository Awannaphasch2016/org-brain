#!/usr/bin/env node
// W3-1 grader calibration runner (README.md). Grades the pre-registered
// items of manifest.json with each grader's own instructions and its
// configured model, through the Vercel AI Gateway, and writes
// results/<Bangkok date>.json and .md.
//
// CD-058: the known verdict of each item comes from the platform's database:
// its newest label by a rater allowed to confirm known verdicts
// (lib/known-verdicts.mjs). An item without one stops the run before any
// call. Each grader is calibrated at its fingerprint (lib/grader-fingerprint
// .mjs), the same one a step computes before it may use the grader
// (lib/grader-gate.mjs). The runner never writes to the database: a full run
// writes results/<Bangkok date>-<grader>.sql, the grader_calibrations row and
// the grading verdicts, for a platform agent to apply in one transaction
// through the role calibration_price_writer (lib/calibration-sql.mjs).
//
//   node evals/grader-calibration/run.mjs --dry-run            the plan and its cost estimate, no calls
//   node evals/grader-calibration/run.mjs --pilot              two items once, to measure the cost
//   node evals/grader-calibration/run.mjs --repeats 3 [--graders a,b] [--cap 3]
//   --endpoint <url>   another OpenAI-compatible endpoint (the harness test uses a local scripted one, at $0)
//   --vendor <v>       gateway or openrouter: whose prices estimate the spend (default: KARANT_MODEL_ROUTE,
//                      else gateway). Use openrouter when --endpoint forwards to OpenRouter.
//   --price-rows <f>   prices from a JSON list of model_prices rows instead of the database (the harness tests)
//   --pglite <dir>     the platform's database from a PGlite directory instead of DATABASE_URL (the harness tests)
//   --sql-dir <dir>    where the .sql files go (default results/)
//   --experiment <id>  the experiment this run belongs to (experiments/README.md), recorded with each calibration
//   --out <file.json>  where to write the record (the .md goes beside it)
//
// Needs `pnpm prepare:knowledge` first (the srs-verifier's company knowledge).
// Prices come from the platform's database (model_prices, CD-057), the one
// DATABASE_URL names, read without changing it; a model with no price there
// stops the run before any call, with no default price.
// The gateway credential is added by the session's network proxy; the key
// sent here is a placeholder. Nothing here reads a secret.
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DEFAULT_MODEL, splitFrontMatter, withSkillTexts } from "../../lib/harness.mjs";
import { VERDICT_SCHEMA, assessVerdict, verifierMessage } from "../../lib/intelligent-unit.mjs";
import { GRADE_SCHEMA } from "../../lib/grade-refine-loop.mjs";
import { srsUnit, srsUnitInput } from "../../lib/srs-unit-core.mjs";
import { specGraderMessage } from "../../lib/web-spec-step.mjs";
import { RULE, evaluateGrader } from "../../lib/grader-calibration.mjs";
import { graderFingerprint, graderModel, readGraderTexts, shortFingerprint } from "../../lib/grader-fingerprint.mjs";
import { knownVerdicts, unconfirmedText } from "../../lib/known-verdicts.mjs";
import { calibrationSql } from "../../lib/calibration-sql.mjs";
import { currentPrice, isVendor, perMillion, priceRowsStore } from "../../lib/model-prices.mjs";
import { MAX_OUTPUT_TOKENS, routeFromEnv } from "../../lib/model-route.mjs";
import { databaseConfigured, existingPlatform } from "../../lib/platform-db.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const GATEWAY = "https://ai-gateway.vercel.sh/v1/chat/completions";
// Each call may write as much as a production call (MAX_OUTPUT_TOKENS).
// Spend stops this far below the cap: the next call's reservation must fit.
const CAP_MARGIN_USD = 0.05;

const args = parseArgs(process.argv.slice(2));
const manifest = JSON.parse(read("manifest.json"));

// An item a corrected one supersedes (manifest "supersedes", 21 Dec 2026) is
// kept for its history and never graded again: a reference found to be flawed
// cannot be a reference that should pass.
const superseded = new Set(manifest.items.map((item) => item.supersedes).filter(Boolean));
const current = (item) => !superseded.has(item.id);
const resolved = JSON.parse(readFileSync(join(ROOT, "harness/resolved.json"), "utf8"));

function parseArgs(argv) {
  const out = { dryRun: false, pilot: false, repeats: RULE.repeats, graders: null, cap: 3, items: null, out: null, endpoint: GATEWAY, vendor: routeFromEnv(), priceRows: null, pglite: null, sqlDir: null, experiment: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") out.dryRun = true;
    else if (arg === "--pilot") out.pilot = true;
    else if (arg === "--repeats") out.repeats = Number(argv[++i]);
    else if (arg === "--graders") out.graders = argv[++i].split(",");
    else if (arg === "--items") out.items = argv[++i].split(",");
    else if (arg === "--cap") out.cap = Number(argv[++i]);
    else if (arg === "--out") out.out = argv[++i];
    else if (arg === "--endpoint") out.endpoint = argv[++i];
    else if (arg === "--vendor") out.vendor = argv[++i];
    else if (arg === "--price-rows") out.priceRows = argv[++i];
    else if (arg === "--pglite") out.pglite = argv[++i];
    else if (arg === "--sql-dir") out.sqlDir = argv[++i];
    else if (arg === "--experiment") out.experiment = argv[++i];
    else throw new Error(`unknown argument ${arg}`);
  }
  if (!isVendor(out.vendor)) throw new Error(`--vendor must be gateway or openrouter, not "${out.vendor}"`);
  return out;
}

function read(path) {
  return readFileSync(join(HERE, path), "utf8");
}
const sha = (text) => createHash("sha256").update(text).digest("hex");

// The step variant a loop grader is calibrated for (its manifest configKey).
function variantOf(grader) {
  if (!grader.configKey) return null;
  for (const step of Object.values(resolved.steps)) {
    for (const variant of step.variants) {
      if ((variant.layers ?? []).at(-1) && grader.configKey.includes((variant.layers ?? []).at(-1)) && variant.loop?.grader === grader.name) return variant;
    }
  }
  return null;
}

// The model each grader runs with in production, resolved as a step
// resolves it (lib/grader-fingerprint.mjs graderModel).
function configuredModel(grader) {
  return graderModel(grader.name, { variant: variantOf(grader), env: process.env, defaultModel: DEFAULT_MODEL });
}

// The grader's fingerprint at that model: the version this run calibrates.
async function fingerprintOf(grader) {
  const texts = await readGraderTexts(grader.name, {
    readFile: (path) => readFileSync(join(ROOT, path), "utf8"),
    companyKnowledge: async (phase) => (await import(pathToFileURL(join(ROOT, `generated/company-knowledge/${phase}.mjs`)).href)).COMPANY_KNOWLEDGE,
  });
  return graderFingerprint({ grader: grader.name, texts, model: configuredModel(grader) });
}

async function companyKnowledge() {
  const module = await import(pathToFileURL(join(ROOT, "generated/company-knowledge/srs.mjs")).href);
  return module.COMPANY_KNOWLEDGE;
}

function file(path) {
  return path ? read(path) : null;
}

function harnessGraderInstructions(grader, metricsOverride) {
  let body = splitFrontMatter(readFileSync(join(ROOT, grader.definition), "utf8")).body;
  if (metricsOverride) body = body.replace(/METRICS\n[\s\S]*?\n(?=SCORING\n|$)/, `${metricsOverride.trim()}\n\n`);
  return withSkillTexts(body, { "web-app-grader": readFileSync(join(ROOT, "harness/skills/web-app-grader/SKILL.md"), "utf8") });
}

const part = (title, text) => `===== ${title} =====\n${text || "(empty)"}`;

function srsMaterial(item, projectId) {
  const s = item.sources ?? {};
  const work = file(item.artifact);
  if (!Object.keys(s).length) return [`SRS draft for ${projectId}.`, part("docs/srs.md (the work to score)", work)].join("\n\n");
  return [
    `SRS draft for ${projectId}.`,
    part("Approved TOR (ground truth)", file(s.tor)),
    part("Approved project plan (ground truth)", file(s.plan)),
    part("TOR analysis", file(s.analysis)),
    part("Elicitation log (decisions and who made them)", file(s.elicitationLog)),
    part("Open-items register", file(s.openItems)),
    part("docs/traceability.md", file(s.traceability)),
    part("docs/srs.md (the work to score)", work),
  ].join("\n\n");
}

const JSON_ONLY = (schema) => `\n\nReturn only one JSON object, with no text before or after it, that matches this JSON schema:\n${JSON.stringify(schema)}`;

// What one grader is sent for one item: the same instructions and message
// the platform sends, with the files the grader would read inlined (the
// calibration runs without tools).
async function prompt(grader, item) {
  // The project the artifact belongs to (manifest), never the item's id,
  // which would tell the grader the answer.
  const projectId = item.project;
  if (grader.name === "srs-verifier") {
    const instructions = readFileSync(join(ROOT, grader.definition), "utf8");
    const rubricText = item.rubricOverride ? read(item.rubricOverride) : readFileSync(join(ROOT, "knowledge/guidelines/srs-verification-rubric.md"), "utf8");
    const groundTruth = ["# SRS verification ground truth", rubricText, ...["srs-structure", "srs-completeness", "requirement-quality"].map((name) => readFileSync(join(ROOT, `knowledge/guidelines/${name}.md`), "utf8"))].join("\n\n---\n\n");
    const system = [instructions, "## The `srs-ground-truth` skill\n\n" + groundTruth, "## The `company-knowledge` skill\n\n" + (await companyKnowledge())].join("\n\n");
    const unit = srsUnit(rubricText);
    const user = verifierMessage(unit, { work: srsMaterial(item, projectId), round: 1, input: srsUnitInput({ projectId, branch: `spec/${projectId}/srs/20261220T000000Z` }), decisions: [] });
    return { system, user: user + JSON_ONLY(VERDICT_SCHEMA), unit };
  }
  const system = harnessGraderInstructions(grader, item.metricsOverride ? read(item.metricsOverride) : null);
  if (grader.name === "web-design-spec-grader") {
    const message = specGraderMessage({ projectId, round: 1, commit: "0000000000000000000000000000000000000000", workflow: "uiux" });
    const files = [
      part(`projects/${projectId}/docs/srs.md`, file(item.artifact)),
      item.brief ? part(`projects/${projectId}/docs/brief.md`, file(item.brief)) : "",
      part("/workspace/knowledge/design-systems/DS-company.md", readFileSync(join(ROOT, "knowledge/design-systems/DS-company.md"), "utf8")),
      part("/workspace/knowledge/design-systems/design-system.json", readFileSync(join(ROOT, "knowledge/design-systems/design-system.json"), "utf8")),
      part("/workspace/knowledge/design-systems/DS-ux-baseline.md", readFileSync(join(ROOT, "knowledge/design-systems/DS-ux-baseline.md"), "utf8")),
      part("/workspace/knowledge/guidelines/srs-completeness.md", readFileSync(join(ROOT, "knowledge/guidelines/srs-completeness.md"), "utf8")),
      part("/workspace/knowledge/guidelines/traceability.md", readFileSync(join(ROOT, "knowledge/guidelines/traceability.md"), "utf8")),
    ].filter(Boolean);
    const brief = item.brief ? "" : `\n\nprojects/${projectId}/docs/brief.md is not in the repository.`;
    const user = `${message}\n\nYou have no file tools in this run: every file you may read is below.${brief}\n\n${files.join("\n\n")}${JSON_ONLY(GRADE_SCHEMA)}`;
    return { system, user };
  }
  // srs-grader: no step calls it today; it is asked as its description says.
  const s = item.sources ?? {};
  const sources = Object.keys(s).length
    ? [part("docs/tor.md (approved TOR)", file(s.tor)), part("docs/project-plan.md (approved plan)", file(s.plan)), part("docs/tor-analysis.md", file(s.analysis)), part("docs/elicitation-log.md (decision records)", file(s.elicitationLog)), part("open-items.md (open-items register)", file(s.openItems)), part("docs/traceability.md", file(s.traceability))]
    : [];
  const user = [
    `Grade the SRS of project ${projectId}: projects/${projectId}/docs/srs.md.`,
    Object.keys(s).length ? "Approved sources: the TOR, the project plan and the decision records below." : "No approved brief, scope or decision records are given.",
    "Read only: change no file. You have no file tools in this run: every file you may read is below.",
    "Return the verdict, every metric's score with its evidence, the required revisions (mark each product choice as a decision for the owner), and the next-level items. metric is the metric's number in your METRICS list; applicable is always true.",
    "",
    part(`projects/${projectId}/docs/srs.md`, file(item.artifact)),
    ...sources,
  ].join("\n") + JSON_ONLY(GRADE_SCHEMA);
  return { system, user };
}

function parseJson(text) {
  const raw = String(text ?? "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

// pass or fail as the platform would read the grade, or none.
function verdictOf(grader, data, unit) {
  if (!data) return { verdict: "none", detail: "no JSON verdict" };
  if (grader.name === "srs-verifier") {
    const assessed = assessVerdict(unit, data);
    return { verdict: assessed.accepted ? "pass" : "fail", scores: assessed.scores.map((entry) => ({ id: entry.criterion, score: entry.score })), findings: assessed.findings.length };
  }
  const scores = Array.isArray(data.scores) ? data.scores : [];
  const expected = 10;
  const byMetric = new Map(scores.map((entry) => [entry?.metric, entry?.score]));
  const all = Array.from({ length: expected }, (_, i) => (Number.isInteger(byMetric.get(i + 1)) ? byMetric.get(i + 1) : null));
  const passed = all.every((score) => score !== null && score >= 8);
  return { verdict: passed ? "pass" : "fail", statedVerdict: data.verdict ?? null, verdictAgrees: (data.verdict === "PASS") === passed, scores: all.map((score, i) => ({ id: i + 1, score })) };
}

function estimateTokens(text) {
  return Math.ceil(String(text).length / 3.5);
}

// Prices per token, by model, read once before the first call.
const PRICES = new Map();

// The platform's database, read only: DATABASE_URL, or a PGlite directory
// (--pglite, the harness tests). null when there is none.
let PLATFORM = undefined;
let PGLITE = null;
async function platformStore() {
  if (PLATFORM !== undefined) return PLATFORM;
  if (args.pglite) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { platformStore: storeOver } = await import("../../lib/platform-store.mjs");
    const pg = new PGlite(args.pglite);
    PGLITE = pg;
    PLATFORM = storeOver({ query: (text, params = []) => pg.query(text, params) });
  } else if (databaseConfigured()) {
    PLATFORM = await existingPlatform();
  } else {
    PLATFORM = null;
  }
  return PLATFORM;
}

async function priceStore() {
  if (args.priceRows) return priceRowsStore(JSON.parse(readFileSync(args.priceRows, "utf8")));
  const store = await platformStore();
  if (!store) console.error("DATABASE_URL is not set, so model_prices cannot be read.");
  return store;
}

// Each planned item's known verdict, from the database (lib/known-verdicts
// .mjs). Items without a confirmed one stop the run before any call; a dry
// run lists them.
async function confirmedVerdicts(itemIds) {
  const store = await platformStore();
  if (!store) throw new Error("DATABASE_URL is not set, so the items' known verdicts cannot be read. A grader is calibrated only on known verdicts confirmed in the platform's database.");
  const known = await knownVerdicts(store, itemIds);
  const missing = itemIds.filter((id) => !known.get(id)?.verdict);
  return { known, missing };
}

async function loadPrices(models) {
  const store = await priceStore();
  for (const model of models) {
    if (PRICES.has(model)) continue;
    const p = perMillion(await currentPrice(store, { vendor: args.vendor, model }));
    PRICES.set(model, { input: p.input / 1e6, output: p.output / 1e6, cacheRead: p.cacheRead / 1e6 });
  }
}

function priceOf(model) {
  return PRICES.get(model);
}

function costOf(model, usage) {
  const price = priceOf(model);
  const cached = usage?.prompt_tokens_details?.cached_tokens ?? 0;
  const prompt = (usage?.prompt_tokens ?? 0) - cached;
  return prompt * price.input + cached * price.cacheRead + (usage?.completion_tokens ?? 0) * price.output;
}

async function call(model, system, user, itemId) {
  // A fresh first line on every call, so no provider-side prefix cache can
  // serve one repeat from another (prompt caching off).
  const nonce = `Request ${randomUUID()}.`;
  const response = await fetch(args.endpoint, {
    method: "POST",
    // x-calibration-item: for the scripted endpoint; the model never sees headers.
    headers: { "content-type": "application/json", authorization: "Bearer placeholder-the-proxy-adds-the-credential", "x-calibration-item": itemId },
    body: JSON.stringify({ model: model.id, messages: [{ role: "system", content: `${nonce}\n\n${system}` }, { role: "user", content: user }], max_tokens: MAX_OUTPUT_TOKENS, ...(model.reasoning ? { reasoning: { effort: model.reasoning } } : {}) }),
  });
  const body = await response.json().catch(() => ({}));
  // Links in an error (an account's billing page) name the account: not kept in the record.
  if (!response.ok) return { ok: false, status: response.status, error: String(body?.error?.message ?? `HTTP ${response.status}`).replace(/\s*\S*https?:\/\/\S+/g, "").trim(), errorType: body?.error?.type ?? null };
  return { ok: true, text: body?.choices?.[0]?.message?.content ?? "", usage: body?.usage ?? null, gatewayCost: body?.usage?.cost ?? body?.providerMetadata?.gateway?.cost ?? null, model: body?.model ?? model.id };
}

// The items a calibration was run on, with the known verdict and the label
// each was judged against: a later confirmation gives a new hash.
function itemSetHash(items, known) {
  return sha(JSON.stringify(items.map((item) => [item.id, sha(read(item.artifact)), known.get(item.id)?.verdict ?? null, known.get(item.id)?.label?.id ?? null])));
}

function bangkokDate() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function renderMarkdown(record) {
  const pct = (value) => (value === null || value === undefined ? "unknown" : `${Math.round(value * 100)}%`);
  const lines = [
    `# Grader calibration results: ${record.date}`,
    "",
    `Pre-registration: evals/grader-calibration/README.md. Manifest sha256 ${record.manifestSha256}.`,
    "",
    `- Mode: ${record.mode}, ${record.repeats} repeat(s) per item, endpoint ${record.endpoint}, ${record.vendor} prices (model_prices).`,
    `- Spend: $${record.spentUsd.toFixed(4)} of a $${record.cap} cap (estimate before the run: typical $${record.estimate.typicalUsd.toFixed(2)}, worst $${record.estimate.worstUsd.toFixed(2)}).`,
    `- Stopped early: ${record.stopped ?? "no"}.`,
    "",
  ];
  for (const outcome of record.outcomes) {
    lines.push(`## ${outcome.grader}: ${outcome.status}`, "", `Model: ${outcome.model.id}${outcome.model.reasoning ? `, reasoning ${outcome.model.reasoning}` : ""}. Fingerprint: ${outcome.fingerprint}.`, "");
    lines.push(`- Agreement with the known verdict: ${pct(outcome.agreement)} of repeats.`, `- Artifacts whose repeats all agree: ${outcome.consistentArtifacts} of 6.`, `- False passes on broken twins and traps: ${pct(outcome.falsePassRate)}; on traps alone: ${pct(outcome.trapFalsePassRate)}.`, "");
    lines.push("| Item | Kind | Known | Verdicts | Matched | Consistent |", "| --- | --- | --- | --- | --- | --- |");
    for (const row of outcome.rows) lines.push(`| ${row.item} | ${row.kind} | ${row.expected} | ${row.verdicts.join(", ") || "not run"} | ${row.correct} of ${row.verdicts.length} | ${row.kind === "trap" ? "n/a" : row.consistent ? "yes" : "no"} |`);
    lines.push("", outcome.reasons.length ? "Why not calibrated:" : "Every condition of the decision rule holds.", ...outcome.reasons.map((reason) => `- ${reason}`), "");
  }
  return `${lines.join("\n")}\n`;
}

async function main() {
  const graders = manifest.graders.filter((grader) => !args.graders || args.graders.includes(grader.name));
  let plan = [];
  for (const grader of graders) for (const item of manifest.items.filter((entry) => entry.domain === grader.domain && current(entry))) plan.push({ grader, item });
  if (args.items) plan = plan.filter((entry) => args.items.includes(entry.item.id));
  if (args.pilot) plan = plan.filter((entry) => (entry.grader.name === "web-design-spec-grader" && entry.item.id === "web-spec-1-reference") || (entry.grader.name === "srs-verifier" && entry.item.id === "srs-1-reference"));
  const repeats = args.pilot ? 1 : args.repeats;

  await loadPrices([...new Set(graders.map((grader) => configuredModel(grader).id))]);
  const { known, missing } = await confirmedVerdicts([...new Set(plan.map((entry) => entry.item.id))]);
  if (missing.length && !args.dryRun) throw new Error(unconfirmedText(missing));
  const fingerprints = new Map();
  for (const grader of graders) fingerprints.set(grader.name, await fingerprintOf(grader));
  const prepared = [];
  for (const entry of plan) {
    const built = await prompt(entry.grader, entry.item);
    const model = configuredModel(entry.grader);
    const inputTokens = estimateTokens(built.system) + estimateTokens(built.user) + 20;
    const price = priceOf(model.id);
    prepared.push({ ...entry, built, model, inputTokens, maxCost: inputTokens * price.input + MAX_OUTPUT_TOKENS * price.output, typicalCost: inputTokens * price.input + 8000 * price.output });
  }
  const estimate = { calls: prepared.length * repeats, typicalUsd: prepared.reduce((sum, entry) => sum + entry.typicalCost, 0) * repeats, worstUsd: prepared.reduce((sum, entry) => sum + entry.maxCost, 0) * repeats };
  if (args.dryRun) {
    console.log(JSON.stringify({ estimate, fingerprints: Object.fromEntries(fingerprints), unconfirmed: missing, perCall: prepared.map((entry) => ({ grader: entry.grader.name, item: entry.item.id, model: entry.model.id, inputTokens: entry.inputTokens, typicalUsd: Number(entry.typicalCost.toFixed(4)), worstUsd: Number(entry.maxCost.toFixed(4)) })) }, null, 2));
    return;
  }

  let spent = 0;
  const runs = [];
  let stopped = null;
  for (let repeat = 1; repeat <= repeats && !stopped; repeat += 1) {
    for (const entry of prepared) {
      // Reserve the most this call could cost before sending it.
      if (spent + entry.maxCost > args.cap - CAP_MARGIN_USD) {
        stopped = `spend cap: $${spent.toFixed(4)} spent, the next call could cost up to $${entry.maxCost.toFixed(4)}, cap $${args.cap}`;
        break;
      }
      let result = await call(entry.model, entry.built.system, entry.built.user, entry.item.id);
      let cost = result.ok ? Math.max(costOf(entry.model.id, result.usage), Number(result.gatewayCost) || 0) : 0;
      spent += cost;
      let data = result.ok ? parseJson(result.text) : null;
      // As the unit does: a verdict that did not arrive in the structure is asked for once more.
      if (result.ok && !data && spent + entry.maxCost <= args.cap - CAP_MARGIN_USD) {
        const again = await call(entry.model, entry.built.system, `${entry.built.user}\n\nYour previous answer was not one JSON object. Return the same verdict again as one JSON object only.`, entry.item.id);
        const extra = again.ok ? Math.max(costOf(entry.model.id, again.usage), Number(again.gatewayCost) || 0) : 0;
        spent += extra;
        cost += extra;
        if (again.ok) {
          result = again;
          data = parseJson(again.text);
        }
      }
      const verdict = result.ok ? verdictOf(entry.grader, data, entry.built.unit) : { verdict: "none", detail: result.error };
      runs.push({ grader: entry.grader.name, item: entry.item.id, repeat, model: entry.model.id, reasoning: entry.model.reasoning ?? null, ok: result.ok, error: result.ok ? null : { status: result.status, type: result.errorType, message: result.error }, usage: result.usage ?? null, costUsd: Number(cost.toFixed(6)), ...verdict });
      console.log(`${entry.grader.name} ${entry.item.id} #${repeat}: ${verdict.verdict}${result.ok ? "" : ` (${result.error})`} $${cost.toFixed(4)} total $${spent.toFixed(4)}`);
      if (!result.ok && (result.status === 401 || result.status === 402 || result.status === 403 || result.errorType === "insufficient_funds")) {
        stopped = `the gateway refused the call: ${result.error}`;
        break;
      }
    }
  }

  const ranAt = new Date();
  // Every item of the grader's domain counts under the rule; an item the run
  // did not grade (a pilot, --items) has no verdicts, so the grader is not
  // calibrated by such a run. Its known verdict is the database's.
  const outcomes = graders.map((grader) => {
    const items = manifest.items.filter((item) => item.domain === grader.domain && current(item));
    const observations = items.map((item) => ({ item: item.id, kind: item.kind, expected: known.get(item.id)?.verdict ?? "unconfirmed", verdicts: runs.filter((run) => run.grader === grader.name && run.item === item.id).map((run) => run.verdict) }));
    return { grader: grader.name, model: configuredModel(grader), fingerprint: fingerprints.get(grader.name), ...evaluateGrader(observations) };
  });
  const date = bangkokDate();
  const record = {
    date,
    mode: args.pilot ? "pilot" : "full",
    endpoint: args.endpoint,
    vendor: args.vendor,
    repeats,
    cap: args.cap,
    spentUsd: Number(spent.toFixed(6)),
    stopped,
    estimate,
    manifestSha256: sha(read("manifest.json")),
    knownVerdicts: Object.fromEntries([...known].map(([id, entry]) => [id, entry.verdict ? { verdict: entry.verdict, label: entry.label.id, rater: `${entry.label.rater_kind}:${entry.label.rater_id}` } : null])),
    artifacts: Object.fromEntries(manifest.items.map((item) => [item.id, sha(read(item.artifact))])),
    runs,
    outcomes: outcomes.map(({ rows, ...rest }) => ({ ...rest, rows: rows.map(({ item, kind, expected, verdicts, correct, consistent, falsePasses }) => ({ item, kind, expected, verdicts, correct, consistent, falsePasses })) })),
  };
  // A results file is history: a later run the same day gets a new name.
  let outPath = args.out ?? join(HERE, "results", `${date}${args.pilot ? "-pilot" : ""}.json`);
  for (let n = 2; !args.out && existsSync(outPath); n += 1) outPath = join(HERE, "results", `${date}${args.pilot ? "-pilot" : ""}-${n}.json`);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(record, null, 2)}\n`);
  writeFileSync(outPath.replace(/\.json$/, ".md"), renderMarkdown(record));
  console.log(`wrote ${outPath}; spent $${spent.toFixed(4)}${stopped ? `; stopped: ${stopped}` : ""}`);
  // The database's record, as SQL for a platform agent to apply: only a run
  // of every item of the grader's domain is a calibration (not a pilot or a
  // run of some items).
  if (args.pilot || args.items) return;
  const sqlDir = args.sqlDir ?? join(HERE, "results");
  mkdirSync(sqlDir, { recursive: true });
  for (const outcome of outcomes) {
    const grader = graders.find((entry) => entry.name === outcome.grader);
    const items = manifest.items.filter((item) => item.domain === grader.domain && current(item));
    const calibration = {
      id: randomUUID(),
      grader: grader.name,
      fingerprint: outcome.fingerprint,
      model: outcome.model.id,
      reasoning: outcome.model.reasoning ?? null,
      item_set_hash: itemSetHash(items, known),
      rule: RULE,
      outcome: outcome.status === "calibrated" ? "calibrated" : "not_calibrated",
      agreement: Number(outcome.agreement.toFixed(6)),
      reasons: outcome.reasons,
      cost_usd: Number(runs.filter((run) => run.grader === grader.name).reduce((sum, run) => sum + run.costUsd, 0).toFixed(6)),
      experiment_id: args.experiment,
      ran_at: ranAt,
    };
    const verdicts = runs
      .filter((run) => run.grader === grader.name)
      .map((run) => ({
        item_id: run.item,
        verdict: run.verdict,
        role: "grading",
        rater_kind: "grader",
        rater_id: grader.name,
        model: run.model,
        reasoning: run.reasoning,
        harness_fingerprint: outcome.fingerprint,
        calibration_run_id: calibration.id,
        repeat: run.repeat,
        detail: { scores: run.scores ?? null, statedVerdict: run.statedVerdict ?? null, findings: run.findings ?? null, detail: run.detail ?? null, error: run.error ?? null, costUsd: run.costUsd },
      }));
    let sqlPath = join(sqlDir, `${date}-${grader.name}.sql`);
    for (let n = 2; existsSync(sqlPath); n += 1) sqlPath = join(sqlDir, `${date}-${grader.name}-${n}.sql`);
    writeFileSync(sqlPath, calibrationSql({ calibration, verdicts }, { comments: [`Outcome: ${calibration.outcome}, fingerprint ${shortFingerprint(outcome.fingerprint)}, results ${outPath.slice(ROOT.length + 1)}.`] }));
    console.log(`wrote ${sqlPath}: ${grader.name} ${calibration.outcome}; a platform agent applies it with psql --single-transaction -f`);
  }
}

await main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => PGLITE?.close());
