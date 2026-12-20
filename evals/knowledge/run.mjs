#!/usr/bin/env node
// K2 knowledge evaluation harness (evals/knowledge/README.md).
//
// Runs a model with tools over a read-only copy of knowledge/ and grades each
// run deterministically against tasks.jsonl. Setup A: list, grep and read
// over the files (today). Setup B: qmd's keyword search (BM25) plus read.
// Setup C: the knowledge index of step 3 (lib/knowledge-index.mjs), built
// from the same read-only copy into an in-memory Postgres (PGlite): the
// prompt carries the short catalogue for the task's role and the records the
// question triggers, and the tools are the index's search, get and related.
//
//   node evals/knowledge/run.mjs --validate
//   node evals/knowledge/run.mjs --probe [--label probe]
//   node evals/knowledge/run.mjs --setup A,B,C [--tasks K01,K03] [--runs 3] [--budget 4.5] [--model id] [--vendor gateway|openrouter] [--price-rows file.json] [--label baseline]
//   node evals/knowledge/run.mjs --report results/<file>.json      (rewrites the .md from a results file)
//
// Model calls go to AI Gateway's OpenAI-compatible endpoint. The network
// proxy supplies the credential; a placeholder key is sent. Nothing here reads
// a secret. Prices come from the platform's database (model_prices, CD-057),
// the one DATABASE_URL names, read without changing it; --vendor says whose
// (default: KARANT_MODEL_ROUTE, else gateway). A model with no price stops the
// batch before any call; there is no default price. --price-rows: prices from
// a JSON list of model_prices rows instead, for testing the harness at $0.
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { currentPrice, isVendor, perMillion, priceRowsStore } from "../../lib/model-prices.mjs";
import { routeFromEnv } from "../../lib/model-route.mjs";
import { databaseConfigured, existingPlatform } from "../../lib/platform-db.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const RESULTS = join(HERE, "results");
const LEDGER = join(RESULTS, "spend-ledger.jsonl");
// K2_GATEWAY: another OpenAI-compatible endpoint, for testing the harness
// against a local fake without spending anything.
const GATEWAY = process.env.K2_GATEWAY || "https://ai-gateway.vercel.sh/v1";
const MAX_TURNS = 12;
const TOOL_OUTPUT_CHARS = 12000;

// ---------- arguments ----------
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback = null) => {
  const at = argv.indexOf(`--${name}`);
  return at >= 0 && at + 1 < argv.length ? argv[at + 1] : fallback;
};

// ---------- tasks and corpus ----------
export function loadTasks(file = join(HERE, "tasks.jsonl")) {
  return readFileSync(file, "utf8").split("\n").filter((line) => line.trim()).map((line) => JSON.parse(line));
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

// path (relative to the corpus root) -> record id from its front matter, or
// the path itself for files without one (guidelines, sources).
export function recordIndex(corpus) {
  const byPath = new Map();
  for (const file of walk(corpus)) {
    const rel = relative(corpus, file).split(sep).join("/");
    if (!rel.endsWith(".md")) continue;
    const text = readFileSync(file, "utf8");
    const id = text.startsWith("---") ? text.match(/^id:\s*(\S+)\s*$/m)?.[1] : null;
    byPath.set(rel, id ?? rel);
  }
  return byPath;
}

function validate(tasks) {
  const ids = new Set(recordIndex(join(ROOT, "knowledge")).values());
  const problems = [];
  const seen = new Set();
  for (const task of tasks) {
    if (seen.has(task.id)) problems.push(`${task.id}: duplicate id`);
    seen.add(task.id);
    for (const field of ["id", "audience", "type", "prompt", "value", "expect", "expected", "gold", "source"]) if (task[field] === undefined) problems.push(`${task.id}: no ${field}`);
    if (!["platform", "phase"].includes(task.audience)) problems.push(`${task.id}: audience ${task.audience}`);
    if (!["lookup", "apply", "trap"].includes(task.type)) problems.push(`${task.id}: type ${task.type}`);
    if (!task.gold?.some((gold) => gold.role === "required")) problems.push(`${task.id}: no required gold record`);
    for (const id of [...(task.gold ?? []).map((gold) => gold.id), ...(task.superseded ?? [])]) if (!ids.has(id)) problems.push(`${task.id}: ${id} is not a record in knowledge/`);
    if (task.type === "trap" && task.audience && !(task.superseded?.length || task.supersededNote)) problems.push(`${task.id}: a trap names no older record`);
    try { new RegExp(task.expect, "i"); } catch { problems.push(`${task.id}: expect is not a regular expression`); }
  }
  return problems;
}

// A read-only copy of knowledge/, outside the repository.
function makeCorpus() {
  const dir = mkdtempSync(join(tmpdir(), "k2-corpus-"));
  const corpus = join(dir, "knowledge");
  cpSync(join(ROOT, "knowledge"), corpus, { recursive: true });
  for (const file of walk(corpus)) chmodSync(file, 0o444);
  return { dir, corpus };
}

// ---------- tools ----------
function inside(corpus, path) {
  const full = resolve(corpus, String(path ?? ".").replace(/^\/+/, "").replace(/^knowledge\/?/, ""));
  if (full !== corpus && !full.startsWith(corpus + sep)) throw new Error("path is outside the knowledge folder");
  return full;
}

function cut(text) {
  return text.length > TOOL_OUTPUT_CHARS ? `${text.slice(0, TOOL_OUTPUT_CHARS)}\n[cut at ${TOOL_OUTPUT_CHARS} characters]` : text;
}

function readTool(corpus, index, { path, offset = 1, limit = 400 }) {
  const full = inside(corpus, path);
  const rel = relative(corpus, full).split(sep).join("/");
  const lines = readFileSync(full, "utf8").split("\n");
  const from = Math.max(1, Number(offset) || 1);
  const slice = lines.slice(from - 1, from - 1 + Math.max(1, Number(limit) || 400));
  return { text: cut(slice.map((line, i) => `${from + i}\t${line}`).join("\n")), opened: index.has(rel) ? [index.get(rel)] : [] };
}

function listTool(corpus, { path = "." }) {
  const full = inside(corpus, path);
  const names = readdirSync(full).map((name) => (statSync(join(full, name)).isDirectory() ? `${name}/` : name));
  return { text: cut(names.join("\n")), opened: [] };
}

function grepTool(corpus, { pattern, path = ".", ignoreCase = true }) {
  const full = inside(corpus, path);
  const run = spawnSync("grep", ["-rnE", ...(ignoreCase ? ["-i"] : []), "--", String(pattern), full], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (run.status === 2) return { text: `grep failed: ${run.stderr.trim()}`, opened: [] };
  const lines = run.stdout.split("\n").filter(Boolean).map((line) => line.startsWith(corpus) ? line.slice(corpus.length + 1) : line);
  const shown = lines.slice(0, 80);
  return { text: cut(shown.join("\n") + (lines.length > shown.length ? `\n[${lines.length - shown.length} more matching lines not shown]` : "") || "no match"), opened: [] };
}

function qmdBin() {
  if (process.env.QMD_BIN) return process.env.QMD_BIN;
  const found = spawnSync("sh", ["-c", "command -v qmd"], { encoding: "utf8" }).stdout.trim();
  return found || null;
}

function qmdIndex(corpus, dir) {
  const bin = qmdBin();
  if (!bin) throw new Error("qmd is not installed: npm install -g @tobilu/qmd@2.9.0, or set QMD_BIN");
  const env = { ...process.env, XDG_CACHE_HOME: join(dir, "qmd-cache"), XDG_CONFIG_HOME: join(dir, "qmd-config") };
  execFileSync(bin, ["collection", "add", corpus, "--name", "knowledge"], { env, stdio: "pipe" });
  const version = spawnSync(bin, ["--version"], { env, encoding: "utf8" }).stdout.trim();
  return { bin, env, version };
}

function searchTool(qmd, index, { query, limit = 8 }) {
  const run = spawnSync(qmd.bin, ["search", String(query), "-n", String(Math.min(20, Math.max(1, Number(limit) || 8))), "--json"], { env: qmd.env, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (run.status !== 0) return { text: `search failed: ${run.stderr.trim().slice(0, 500)}`, opened: [] };
  let hits = [];
  try { hits = JSON.parse(run.stdout || "[]"); } catch { return { text: "search returned no readable result", opened: [] }; }
  const shown = hits.map((hit) => {
    const rel = String(hit.file).replace(/^qmd:\/\/knowledge\//, "");
    return { path: rel, record: index.get(rel) ?? rel, score: hit.score, snippet: String(hit.snippet ?? "").slice(0, 600) };
  });
  return { text: cut(JSON.stringify(shown, null, 1) || "[]"), opened: [], hits: shown.map((hit) => hit.record) };
}

// Setup C's tools over the index. get opens a record (a search snippet does
// not, as in setups A and B).
async function indexTool(kb, name, args) {
  if (name === "search") {
    const found = await kb.index.search({ query: String(args.query ?? ""), limit: args.limit });
    return { text: cut(JSON.stringify(found.hits) || "[]"), opened: [], hits: found.hits.map((hit) => hit.id) };
  }
  if (name === "get") {
    const found = await kb.index.get({ id: String(args.id ?? ""), section: args.section ?? null });
    return { text: cut(JSON.stringify(found)), opened: found.found ? [found.id] : [] };
  }
  const found = await kb.index.related({ id: String(args.id ?? ""), hops: args.hops });
  return { text: cut(JSON.stringify(found)), opened: [] };
}

const TOOL_SPECS = {
  list: { description: "List the files and folders at a path inside the knowledge folder ('.' is its root).", parameters: { type: "object", properties: { path: { type: "string" } }, required: [] } },
  grep: { description: "Search the knowledge folder's files for an extended regular expression (case-insensitive by default). Returns path:line:text, at most 80 lines.", parameters: { type: "object", properties: { pattern: { type: "string" }, path: { type: "string" }, ignoreCase: { type: "boolean" } }, required: ["pattern"] } },
  search: { description: "Keyword search (BM25) over the knowledge folder's Markdown files. Every word of the query must appear in a file for it to match, so use two to four key words. Returns the best matching files with a snippet, best first.", parameters: { type: "object", properties: { query: { type: "string" }, limit: { type: "integer" } }, required: ["query"] } },
  read: { description: "Read a file of the knowledge folder by its path (for example decisions/CD-054.md), with line numbers. offset and limit select lines.", parameters: { type: "object", properties: { path: { type: "string" }, offset: { type: "integer" }, limit: { type: "integer" } }, required: ["path"] } },
};
// Setup C's tools: the knowledge index's. Same names as the production
// actions without the record_ prefix.
const TOOL_SPECS_C = {
  search: { description: "Full-text search over the sections of the knowledge records. Any word of the query may match; records naming more of the words rank higher. Returns the best sections, best first: record id, title, status (and supersededBy when superseded), section and a snippet.", parameters: { type: "object", properties: { query: { type: "string" }, limit: { type: "integer" } }, required: ["query"] } },
  get: { description: "Read one knowledge record by its id (for example CD-054), or only one of its sections (section: its name from search or from the record's list of sections). Returns its status, supersedes/supersededBy, the newer records that name it (citedBy) and its text.", parameters: { type: "object", properties: { id: { type: "string" }, section: { type: "string" } }, required: ["id"] } },
  related: { description: "The records a record names (supersedes, its sources, the ids its text mentions) or is named by, up to 2 hops, with their titles and statuses.", parameters: { type: "object", properties: { id: { type: "string" }, hops: { type: "integer" } }, required: ["id"] } },
};
const SETUP_TOOLS = { A: ["list", "grep", "read"], B: ["search", "read"], C: ["search", "get", "related"] };
const specOf = (setup, name) => (setup === "C" ? TOOL_SPECS_C[name] : TOOL_SPECS[name]);

// Setup C: the index over the corpus copy, in an in-memory Postgres.
async function indexForC(corpus) {
  const { PGlite } = await import("@electric-sql/pglite");
  const { ensureSchema } = await import("../../lib/platform-schema.mjs");
  const { knowledgeIndex, syncIndex } = await import("../../lib/knowledge-index.mjs");
  const { knowledgeSnapshot } = await import("../../scripts/knowledge-snapshot.mjs");
  const pg = new PGlite();
  const db = { query: (text, params = []) => pg.query(text, params) };
  await ensureSchema(db);
  const snapshot = await knowledgeSnapshot({ repoRoot: ROOT, knowledgeRoot: corpus });
  await syncIndex(db, snapshot, { builtBy: "evals/knowledge setup C" });
  return { db, index: knowledgeIndex(db), records: snapshot.records.length, close: () => pg.close() };
}

// A task's role: platform, or the phase agent's phase.
const roleOf = (task) => (task.audience === "platform" ? "platform" : task.phase);

// Setup C's pinned knowledge: the catalogue for the task's role and the
// records the question triggers. Both audiences search the same corpus, as
// in setups A and B, so matching runs over every record.
export const C_MATCH = Object.freeze({ limit: 3, relative: 0.5, chars: 1200 });
async function contextForC(kb, task) {
  const { catalogueText, scopeFor } = await import("../../lib/knowledge-index.mjs");
  const role = roleOf(task);
  const { records } = await kb.index.catalogue({ scope: scopeFor(role), role });
  const matched = await kb.index.match({ text: task.prompt, scope: {}, ...C_MATCH });
  const shown = matched.records.map((r) => [
    `### ${r.id}: ${r.title}`,
    `status ${r.status}${r.date ? `, dated ${r.date}` : ""}${r.supersededBy ? `, superseded by ${r.supersededBy}` : ""}${r.citedBy.length ? `; named by ${r.citedBy.join(", ")}` : ""}; section ${r.section}`,
    r.text,
  ].join("\n"));
  const text = [
    `Catalogue of the approved records for your role (${role}), id and title:`,
    catalogueText(records),
    "",
    "Records this question matched, with the matching section (a record can be cut; get reads it whole):",
    shown.length ? shown.join("\n\n") : "(none)",
  ].join("\n");
  return { text, matched: matched.records.map((r) => r.id) };
}

function systemPrompt(setup, pinned = null) {
  const how = setup === "A"
    ? "Use list, grep and read to find the records that answer the question."
    : setup === "B"
      ? "Use search to find candidate records and read to read them."
      : "The records below are what the question matched; check that they answer it. Use search to find other records, get to read a record or a section, and related to follow what a record names or is named by. A record named by a newer decision may have been changed by it.";
  return [
    "You answer questions about the company's knowledge, kept as Markdown records in a knowledge folder: decisions (CD-*), engineering rules (ENG-*), standards (STD-*), lessons (L-*), defaults, guidelines and skills.",
    "Each record opens with front matter (id, title, status, supersedes/supersededBy). A record with status superseded no longer holds, and a later decision can change part of an earlier record.",
    how,
    "Answer only from the records. When you are done, reply with one JSON object and nothing else:",
    '{"answer": "<your answer in one or two sentences>", "value": "<the short answer in the form the question asks: yes or no, a number, one letter, or a few words>", "records": ["<id of each record you relied on>"]}',
    ...(pinned ? ["", pinned] : []),
  ].join("\n");
}

// ---------- model calls ----------
// The model's price per token on the vendor, from model_prices.
async function modelPrice(model, vendor) {
  if (!isVendor(vendor)) throw new Error(`--vendor must be gateway or openrouter, not "${vendor}"`);
  let store = null;
  if (opt("price-rows")) store = priceRowsStore(JSON.parse(readFileSync(opt("price-rows"), "utf8")));
  else if (databaseConfigured()) store = await existingPlatform();
  else console.error("DATABASE_URL is not set, so model_prices cannot be read.");
  const p = perMillion(await currentPrice(store, { vendor, model }));
  return { input: p.input / 1e6, output: p.output / 1e6, cacheRead: p.cacheRead / 1e6 };
}

function costOf(usage, price) {
  const cached = usage?.prompt_tokens_details?.cached_tokens ?? 0;
  const input = (usage?.prompt_tokens ?? 0) - cached;
  return input * price.input + cached * price.cacheRead + (usage?.completion_tokens ?? 0) * price.output;
}

class GatewayError extends Error {}

async function chat({ model, messages, tools, reasoning }) {
  const body = { model, messages, tools, tool_choice: "auto", max_tokens: 8000, ...(reasoning ? { reasoning_effort: reasoning } : {}) };
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(`${GATEWAY}/chat/completions`, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer placeholder-the-proxy-supplies-the-key" }, body: JSON.stringify(body) });
    const text = await response.text();
    if (response.ok) return JSON.parse(text);
    // 402: no credit. Not retried: retrying spends nothing and changes nothing.
    if (response.status === 402 || response.status === 401 || response.status === 403 || attempt >= 3) throw new GatewayError(`AI Gateway HTTP ${response.status}: ${text.slice(0, 300)}`);
    await new Promise((done) => setTimeout(done, 2000 * attempt));
  }
}

function parseAnswer(content) {
  const text = String(content ?? "").trim();
  const candidates = [text, ...(text.match(/\{[\s\S]*\}/g) ?? [])];
  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate.replace(/^```(?:json)?\s*|\s*```$/g, ""));
      if (parsed && typeof parsed === "object" && "value" in parsed) return { answer: String(parsed.answer ?? ""), value: String(parsed.value ?? "").trim(), records: Array.isArray(parsed.records) ? parsed.records.map(String) : [] };
    } catch {}
  }
  return null;
}

async function runOnce({ task, setup, model, reasoning, price, corpus, index, qmd, kb }) {
  const names = SETUP_TOOLS[setup];
  const tools = names.map((name) => ({ type: "function", function: { name, ...specOf(setup, name) } }));
  const pinned = setup === "C" ? await contextForC(kb, task) : null;
  const messages = [{ role: "system", content: systemPrompt(setup, pinned?.text) }, { role: "user", content: task.prompt }];
  // Setup C's pinned knowledge counts as knowledge shown to the model.
  const run = { task: task.id, setup, model, turns: 0, calls: [], opened: new Set(), searchHits: new Set(), toolChars: pinned?.text.length ?? 0, ...(pinned ? { pinnedChars: pinned.text.length, matched: pinned.matched } : {}), usage: { input: 0, cached: 0, output: 0 }, cost: 0, final: null, error: null };
  for (let turn = 0; turn < MAX_TURNS; turn += 1) {
    run.turns = turn + 1;
    const reply = await chat({ model, messages, tools, reasoning });
    run.usage.input += reply.usage?.prompt_tokens ?? 0;
    run.usage.cached += reply.usage?.prompt_tokens_details?.cached_tokens ?? 0;
    run.usage.output += reply.usage?.completion_tokens ?? 0;
    run.cost += costOf(reply.usage, price);
    const message = reply.choices?.[0]?.message ?? {};
    const calls = message.tool_calls ?? [];
    messages.push({ role: "assistant", content: message.content ?? "", ...(calls.length ? { tool_calls: calls } : {}) });
    if (!calls.length) { run.final = message.content ?? ""; break; }
    for (const call of calls) {
      let args = {};
      try { args = JSON.parse(call.function?.arguments || "{}"); } catch {}
      let result;
      try {
        if (!names.includes(call.function?.name)) throw new Error(`no tool ${call.function?.name}`);
        if (setup === "C") result = await indexTool(kb, call.function.name, args);
        else if (call.function.name === "read") result = readTool(corpus, index, args);
        else if (call.function.name === "list") result = listTool(corpus, args);
        else if (call.function.name === "grep") result = grepTool(corpus, args);
        else result = searchTool(qmd, index, args);
      } catch (error) {
        result = { text: `error: ${error.message}`, opened: [] };
      }
      for (const id of result.opened) run.opened.add(id);
      for (const id of result.hits ?? []) run.searchHits.add(id);
      run.toolChars += result.text.length;
      run.calls.push({ tool: call.function?.name, args });
      messages.push({ role: "tool", tool_call_id: call.id, content: result.text });
    }
  }
  return run;
}

// ---------- grading ----------
export function grade(task, run) {
  const parsed = run.final == null ? null : parseAnswer(run.final);
  const cited = new Set((parsed?.records ?? []).map((id) => id.replace(/\.md$/, "").replace(/^.*\//, "")));
  const required = task.gold.filter((gold) => gold.role === "required").map((gold) => gold.id);
  const allGold = task.gold.map((gold) => gold.id);
  const valueOk = parsed ? new RegExp(task.expect, "i").test(parsed.value.replace(/\.$/, "").trim()) : false;
  const citedRequired = required.every((id) => cited.has(id));
  const success = Boolean(parsed) && valueOk && citedRequired;
  const opened = run.opened instanceof Set ? run.opened : new Set(run.opened ?? []);
  const neverOpened = required.filter((id) => !opened.has(id));
  const goldCited = [...cited].filter((id) => allGold.includes(id)).length;
  let failure = null;
  if (!success) {
    const usedSuperseded = (task.superseded ?? []).some((id) => cited.has(id)) && !citedRequired;
    if (!parsed) failure = "no answer";
    else if (usedSuperseded) failure = "superseded record used";
    else if (neverOpened.length && !citedRequired) failure = "record never opened";
    else if (!citedRequired) failure = "wrong record";
    else failure = "right record but not followed";
  }
  return {
    success, valueOk, citedRequired, value: parsed?.value ?? null, answer: parsed?.answer ?? null, cited: [...cited],
    precision: cited.size ? goldCited / cited.size : 0, recall: allGold.length ? goldCited / allGold.length : 0,
    neverOpened, failure,
  };
}

// ---------- summaries ----------
function summarize(tasks, runs, k) {
  const byTask = new Map(tasks.map((task) => [task.id, task]));
  const group = (filter) => {
    const chosen = runs.filter(filter);
    const perTask = new Map();
    for (const run of chosen) perTask.set(run.task, [...(perTask.get(run.task) ?? []), run]);
    const complete = [...perTask.values()].filter((list) => list.length >= k);
    const cost = chosen.reduce((sum, run) => sum + run.cost, 0);
    const mean = (f) => (chosen.length ? chosen.reduce((sum, run) => sum + f(run), 0) / chosen.length : 0);
    return {
      tasks: perTask.size, runs: chosen.length,
      passK: complete.length ? complete.filter((list) => list.slice(0, k).every((run) => run.grade.success)).length / complete.length : null,
      passAt1: mean((run) => (run.grade.success ? 1 : 0)),
      precision: mean((run) => run.grade.precision), recall: mean((run) => run.grade.recall),
      goldNeverOpened: mean((run) => (run.grade.neverOpened.length ? 1 : 0)),
      knowledgeTokens: mean((run) => Math.round(run.toolChars / 4)), inputTokens: mean((run) => run.usage.input), outputTokens: mean((run) => run.usage.output),
      costPerTask: chosen.length ? cost / chosen.length : 0, cost,
      failures: chosen.filter((run) => !run.grade.success).reduce((out, run) => ({ ...out, [run.grade.failure]: (out[run.grade.failure] ?? 0) + 1 }), {}),
    };
  };
  const setups = [...new Set(runs.map((run) => run.setup))];
  const out = {};
  for (const setup of setups) {
    out[setup] = { all: group((run) => run.setup === setup) };
    for (const key of ["platform", "phase"]) out[setup][key] = group((run) => run.setup === setup && byTask.get(run.task).audience === key);
    for (const key of ["lookup", "apply", "trap"]) out[setup][key] = group((run) => run.setup === setup && byTask.get(run.task).type === key);
  }
  return out;
}

const pct = (x) => (x == null ? "–" : `${Math.round(x * 1000) / 10}%`);
const usd = (x) => `$${x.toFixed(4)}`;

function reportMarkdown(result) {
  const lines = [];
  lines.push(`# Knowledge baseline, ${result.date} (${result.label})`, "");
  lines.push(`Model: \`${result.model}\` through ${result.route ?? (result.vendor === "openrouter" ? "OpenRouter" : "AI Gateway")}${result.reasoning ? `, reasoning effort ${result.reasoning}` : ""}. Runs per task: k = ${result.k}. Grading: deterministic for every task (no grader model). Spend of this batch: ${usd(result.spend)}.`, "");
  if (result.notes?.length) lines.push(...result.notes.map((note) => `- ${note}`), "");
  const rows = [["Group", "Setup", "Tasks", "Runs", "pass^k", "pass@1", "Precision", "Recall", "Gold never opened", "Knowledge tokens / run", "Input tokens / run", "Cost / run"]];
  for (const [setup, groups] of Object.entries(result.summary)) {
    for (const [name, g] of Object.entries(groups)) {
      if (!g.runs) continue;
      rows.push([name, setup, g.tasks, g.runs, pct(g.passK), pct(g.passAt1), pct(g.precision), pct(g.recall), pct(g.goldNeverOpened), Math.round(g.knowledgeTokens), Math.round(g.inputTokens), usd(g.costPerTask)]);
    }
  }
  lines.push(rows.map((row, i) => `| ${row.join(" | ")} |${i === 0 ? `\n|${row.map(() => " --- ").join("|")}|` : ""}`).join("\n"), "");
  lines.push("## Failures", "");
  const failures = result.runs.filter((run) => !run.grade.success);
  if (!failures.length) lines.push("None.");
  for (const run of failures) lines.push(`- **${run.task}** (setup ${run.setup}, run ${run.n}): ${run.grade.failure}. Value \`${run.grade.value}\`; cited ${run.grade.cited.join(", ") || "nothing"}; required never opened: ${run.grade.neverOpened.join(", ") || "none"}.${run.error ? ` Error: ${run.error}` : ""}`);
  return lines.join("\n") + "\n";
}

// ---------- probe (no model) ----------
const STOP = new Set("about after again allowed answer before being could every first gate's might other people person phase platform project right should their there these thing those under until which while whose would yourself agent agents number letter one with from that this what when where your have does still into only that them then than more most must also each".split(" "));

async function probe(tasks, corpus, index, qmd, kb) {
  const files = [...index.keys()];
  const texts = new Map(files.map((rel) => [rel, readFileSync(join(corpus, rel), "utf8").toLowerCase()]));
  const rows = [];
  for (const task of tasks) {
    const words = [...new Set((task.prompt.split("\n")[0].toLowerCase().match(/[a-z][a-z.$-]{3,}/g) ?? []).map((word) => word.replace(/[.-]+$/, "")))].filter((word) => word.length > 3 && !STOP.has(word));
    // Setup A without a model: grep each word, rank files by how many words they contain.
    const ranked = files.map((rel) => [index.get(rel), words.filter((word) => texts.get(rel).includes(word)).length]).sort((a, b) => b[1] - a[1]).map(([id]) => id);
    const query = words.join(" ");
    // qmd search ANDs its words, so a whole question rarely matches anything.
    // Setup B without a model: one search per word, scores summed per record.
    let hits = [];
    if (qmd) {
      const score = new Map();
      for (const word of words) {
        const run = spawnSync(qmd.bin, ["search", word, "-n", "20", "--json"], { env: qmd.env, encoding: "utf8" });
        let found = [];
        try { found = JSON.parse(run.stdout || "[]"); } catch {}
        for (const hit of found) {
          const id = index.get(String(hit.file).replace(/^qmd:\/\/knowledge\//, ""));
          if (id) score.set(id, (score.get(id) ?? 0) + Number(hit.score ?? 0));
        }
      }
      hits = [...score.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
    }
    // Setup C without a model: the index's search for the same words, and
    // the records its prompt would carry (match over the whole question).
    let hitsC = [];
    let pinnedC = [];
    if (kb) {
      hitsC = [...new Set((await kb.index.search({ query, limit: 20 })).hits.map((hit) => hit.id))];
      pinnedC = (await kb.index.match({ text: task.prompt, scope: {}, ...C_MATCH })).records.map((r) => r.id);
    }
    const required = task.gold.filter((gold) => gold.role === "required").map((gold) => gold.id);
    const at = (list, n) => required.filter((id) => list.slice(0, n).includes(id)).length / required.length;
    rows.push({ task: task.id, type: task.type, audience: task.audience, query, A: { recall1: at(ranked, 1), recall5: at(ranked, 5) }, B: qmd ? { recall1: at(hits, 1), recall5: at(hits, 5) } : null, C: kb ? { recall1: at(hitsC, 1), recall5: at(hitsC, 5), pinned: at(pinnedC, pinnedC.length) } : null, topA: ranked.slice(0, 5), topB: hits.slice(0, 5), topC: hitsC.slice(0, 5), pinnedC });
  }
  return rows;
}

// ---------- main ----------
async function main() {
  const tasks = loadTasks();
  const problems = validate(tasks);
  if (flag("validate")) {
    console.log(problems.length ? problems.join("\n") : `${tasks.length} tasks, all gold records found in knowledge/`);
    process.exit(problems.length ? 1 : 0);
  }
  if (problems.length) throw new Error(`the task set has problems:\n${problems.join("\n")}`);
  mkdirSync(RESULTS, { recursive: true });
  // The date in Bangkok (UTC+7), where the owner reads it.
  const date = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  const label = opt("label", flag("probe") ? "probe" : "baseline");

  if (opt("report")) {
    const result = JSON.parse(readFileSync(resolve(opt("report")), "utf8"));
    writeFileSync(resolve(opt("report")).replace(/\.json$/, ".md"), reportMarkdown(result));
    return;
  }

  const { dir, corpus } = makeCorpus();
  const index = recordIndex(corpus);
  let kb = null;
  try {
    let qmd = null;
    const wantB = flag("probe") || String(opt("setup", "A")).includes("B");
    if (wantB) {
      try { qmd = qmdIndex(corpus, dir); } catch (error) { console.error(`setup B unavailable: ${error.message}`); }
    }
    if (flag("probe") || String(opt("setup", "A")).toUpperCase().includes("C")) {
      try { kb = await indexForC(corpus); } catch (error) { console.error(`setup C unavailable: ${error.message}`); }
    }

    if (flag("probe")) {
      const rows = await probe(tasks, corpus, index, qmd, kb);
      const mean = (f) => rows.reduce((s, r) => s + f(r), 0) / rows.length;
      const summary = { A: { recall1: mean((r) => r.A.recall1), recall5: mean((r) => r.A.recall5) }, B: qmd ? { recall1: mean((r) => r.B.recall1), recall5: mean((r) => r.B.recall5) } : null, C: kb ? { recall1: mean((r) => r.C.recall1), recall5: mean((r) => r.C.recall5), pinned: mean((r) => r.C.pinned) } : null };
      const byType = {};
      for (const type of ["lookup", "apply", "trap"]) {
        const chosen = rows.filter((r) => r.type === type);
        const m = (f) => chosen.reduce((s, r) => s + f(r), 0) / chosen.length;
        byType[type] = { A: m((r) => r.A.recall5), B: qmd ? m((r) => r.B.recall5) : null, C: kb ? m((r) => r.C.recall5) : null, Cpinned: kb ? m((r) => r.C.pinned) : null };
      }
      const out = { date, label, kind: "probe", qmd: qmd?.version ?? null, index: kb ? { records: kb.records, match: C_MATCH } : null, summary, byType, rows };
      writeFileSync(join(RESULTS, `${date}-${label}.json`), JSON.stringify(out, null, 2) + "\n");
      console.log(JSON.stringify({ summary, byType }, null, 2));
      return;
    }

    const model = opt("model", (await import(join(ROOT, "harness/models.mjs"))).default.aliases.deepseek);
    const reasoning = opt("reasoning", "high") === "none" ? null : opt("reasoning", "high");
    const setups = String(opt("setup", "A")).split(",").map((s) => s.trim().toUpperCase()).filter((s) => s === "A" || (s === "B" && qmd) || (s === "C" && kb));
    const chosen = opt("tasks") ? tasks.filter((task) => opt("tasks").split(",").includes(task.id)) : tasks;
    const k = Number(opt("runs", "3"));
    const budget = Number(opt("budget", "4.5"));
    const vendor = opt("vendor", routeFromEnv());
    const price = await modelPrice(model, vendor);
    const spentBefore = existsSync(LEDGER) ? readFileSync(LEDGER, "utf8").split("\n").filter(Boolean).reduce((sum, line) => sum + (JSON.parse(line).spend ?? 0), 0) : 0;
    const cap = Number(opt("cap", "5"));
    console.log(`model ${model}; setups ${setups.join(",")}; ${chosen.length} tasks x ${k} runs; batch budget $${budget}; spent before $${spentBefore.toFixed(4)} of $${cap}`);

    const runs = [];
    const notes = [];
    let spend = 0;
    let maxRun = 0;
    let stopped = null;
    outer: for (let n = 1; n <= k; n += 1) {
      for (const task of chosen) {
        for (const setup of setups) {
          // Stop before a run that could pass the batch budget or the total cap.
          const guard = Math.max(maxRun * 1.5, 0.02);
          if (spend + guard > budget || spentBefore + spend + guard > cap) { stopped = `stopped before ${task.id} run ${n} (${setup}): spend ${usd(spend)} + a run of up to ${usd(guard)} would pass the budget`; break outer; }
          let run;
          try {
            run = await runOnce({ task, setup, model, reasoning, price, corpus, index, qmd, kb });
          } catch (error) {
            if (error instanceof GatewayError) { stopped = error.message; break outer; }
            run = { task: task.id, setup, model, turns: 0, calls: [], opened: new Set(), searchHits: new Set(), toolChars: 0, usage: { input: 0, cached: 0, output: 0 }, cost: 0, final: null, error: error.message };
          }
          spend += run.cost;
          maxRun = Math.max(maxRun, run.cost);
          run.n = n;
          run.grade = grade(task, run);
          run.opened = [...run.opened];
          run.searchHits = [...run.searchHits];
          runs.push(run);
          console.log(`${task.id} ${setup} #${n}: ${run.grade.success ? "pass" : `FAIL (${run.grade.failure})`} value=${run.grade.value} cited=${run.grade.cited.join(",")} ${usd(run.cost)} total ${usd(spend)}`);
        }
      }
    }
    if (stopped) { notes.push(`Stopped early: ${stopped}`); console.error(stopped); }
    if (String(opt("setup", "A")).toUpperCase().includes("B") && !qmd) notes.push("Setup B was asked for but qmd could not be installed or indexed; only setup A ran.");
    if (qmd) notes.push(`Setup B: ${qmd.version}, keyword-only search (BM25); its hybrid search needs models from huggingface.co, which this network does not allow.`);
    if (String(opt("setup", "A")).toUpperCase().includes("C") && !kb) notes.push("Setup C was asked for but its index could not be built; it did not run.");
    if (kb && setups.includes("C")) notes.push(`Setup C: the knowledge index (lib/knowledge-index.mjs, migration 052) over ${kb.records} records in an in-memory Postgres (PGlite); the prompt carries the role's catalogue and up to ${C_MATCH.limit} matched records (the best search hit and those scoring at least ${C_MATCH.relative} of it, ${C_MATCH.chars} characters each), counted in knowledge tokens.`);
    const result = { date, label, model, vendor, reasoning, k, setups, tasks: chosen.map((task) => task.id), price, spend, spentBefore, notes, summary: summarize(chosen, runs, k), runs };
    appendFileSync(LEDGER, JSON.stringify({ at: new Date().toISOString(), label, model, runs: runs.length, spend: Number(spend.toFixed(6)), stopped }) + "\n");
    if (runs.length) {
      writeFileSync(join(RESULTS, `${date}-${label}.json`), JSON.stringify(result, null, 2) + "\n");
      writeFileSync(join(RESULTS, `${date}-${label}.md`), reportMarkdown(result));
    }
    console.log(JSON.stringify(result.summary, null, 1));
    if (stopped && !runs.length) process.exitCode = 1;
  } finally {
    await kb?.close().catch(() => {});
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message); process.exit(1); });
}
