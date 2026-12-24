#!/usr/bin/env node
// The Agent Playground from the command line (lib/agent-playground.mjs).
//   node scripts/agent-playground.mjs run --input <file> [--model deepseek] [--writer-model m] [--verifier-model m]
//        [--threshold 8] [--rounds 2] [--extra "<writer instructions>"] [--verifier-extra "<text>"] [--label "<name>"]
//        [--refusals inputCheck,consistencyPass,personQuote]   each off unless named (lib/srs-refusals.mjs)
//        [--judges 3]   that many fresh verifiers a round, medians per criterion; not set: one verifier, as before
//   node scripts/agent-playground.mjs runs                 the recorded runs, newest first
//   node scripts/agent-playground.mjs compare <id> <id>    two runs side by side: settings, scores, findings, cost
// With DATABASE_URL the runs are recorded in the platform's run_events and
// model_calls and the calls go through the platform's reserved model provider,
// within the platform's spend cap and the playground's $2 cap. --fake answers with a stand-in model and keeps the
// records in a local file (--store, default .playground-local.json), for
// trying it without a database or model keys.
import { readFileSync } from "node:fs";
import { CAP_USD, PLAYGROUND_PROJECT, playgroundBudget, playgroundLedger, playgroundRuns, runPlayground } from "../lib/agent-playground.mjs";
import { SRS_PAIR } from "../generated/playground-srs-pair.mjs";

const args = process.argv.slice(2);
const command = args[0];
const flag = (name, fallback = undefined) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 ? args[at + 1] : fallback;
};
const fake = args.includes("--fake");
// --refusals inputCheck,consistencyPass,personQuote  (lib/srs-refusals.mjs; none is on unless named)
function refusalsFlag() {
  const named = flag("refusals");
  return named ? Object.fromEntries(named.split(",").map((name) => [name.trim(), true])) : undefined;
}

async function setup() {
  if (fake) {
    const { localStore, fakeCallModel } = await import("../lib/agent-playground-local.mjs");
    const store = localStore(flag("store", ".playground-local.json"));
    const { runEvent } = await import("../lib/obs.mjs");
    return { store, callModel: fakeCallModel({ ledger: playgroundLedger({ store }), rubric: SRS_PAIR.rubric }), record: (fields) => store.recordRunEvent(runEvent(fields)) };
  }
  const { databaseConfigured, platform } = await import("../lib/platform-db.mjs");
  if (!databaseConfigured()) throw new Error("No DATABASE_URL: the playground keeps its cap and its runs in the platform's database. Use --fake to try it locally.");
  const store = await platform();
  const { reservedCallModel } = await import("../lib/agent-playground-model.ts");
  const { emit, setEventSink, defaultEventSink } = await import("../lib/obs.mjs");
  setEventSink(defaultEventSink({ store }));
  return { store, callModel: reservedCallModel({ store }), record: emit };
}

const money = (value) => (value === null || value === undefined ? "-" : `$${Number(value).toFixed(4)}`);

function sideBySide(runs) {
  const rows = [
    ["run", ...runs.map((run) => run.id.slice(0, 8))],
    ["label", ...runs.map((run) => run.settings?.label || "-")],
    ["models (writer / verifier)", ...runs.map((run) => `${run.settings?.writerModel} / ${run.settings?.verifierModel}`)],
    ["threshold, rounds", ...runs.map((run) => `${run.settings?.threshold}, ${run.rounds?.length ?? "?"} of ${run.settings?.maxRounds}`)],
    ["extra instructions", ...runs.map((run) => (run.settings?.extraInstructions || "-").slice(0, 40))],
    ["status", ...runs.map((run) => run.status)],
    ...[...new Set(runs.flatMap((run) => (run.scores ?? []).map((s) => s.criterion)))].map((criterion) => [criterion, ...runs.map((run) => String(run.scores?.find((s) => s.criterion === criterion)?.score ?? "-"))]),
    ["findings", ...runs.map((run) => String(run.findings?.length ?? 0))],
    ["cost", ...runs.map((run) => money(run.costUsd))],
    ["duration", ...runs.map((run) => (run.durationMs === null || run.durationMs === undefined ? "-" : `${(run.durationMs / 1000).toFixed(1)}s`))],
  ];
  const widths = rows[0].map((_, col) => Math.max(...rows.map((row) => String(row[col]).length)));
  return rows.map((row) => row.map((cell, col) => String(cell).padEnd(widths[col])).join("  ")).join("\n");
}

async function main() {
  const { store, callModel, record } = await setup();
  if (command === "run") {
    const input = readFileSync(flag("input") ?? "/dev/stdin", "utf8");
    const settings = { model: flag("model"), writerModel: flag("writer-model"), verifierModel: flag("verifier-model"), threshold: flag("threshold"), maxRounds: flag("rounds"), extraInstructions: flag("extra"), verifierInstructions: flag("verifier-extra"), refusals: refusalsFlag(), judges: flag("judges"), label: flag("label") };
    for (const key of Object.keys(settings)) if (settings[key] === undefined) delete settings[key];
    const result = await runPlayground({ input, settings, texts: SRS_PAIR, callModel, record });
    if (!result.ok) throw new Error(result.error);
    console.log(`run ${result.run.id}: ${result.run.status}, ${result.run.rounds.length} round(s), ${money(result.run.costUsd)}`);
    console.log(result.run.summary);
  } else if (command === "runs") {
    for (const run of playgroundRuns(await store.runEventsOf({ projectKey: PLAYGROUND_PROJECT }))) console.log(`${run.id}  ${run.startedAt}  ${run.status}  ${run.settings?.label ?? ""}  ${money(run.costUsd)}`);
  } else if (command === "compare") {
    const ids = args.slice(1).filter((arg) => !arg.startsWith("--") && arg !== flag("store"));
    const all = playgroundRuns(await store.runEventsOf({ projectKey: PLAYGROUND_PROJECT }), { withOutput: true });
    const runs = ids.map((id) => all.find((run) => run.id.startsWith(id))).filter(Boolean);
    if (runs.length < 2) throw new Error("Name two recorded runs (see: runs).");
    console.log(sideBySide(runs));
  } else {
    throw new Error("Use: run | runs | compare <id> <id> (see the top of scripts/agent-playground.mjs)");
  }
  const budget = await playgroundBudget(store);
  console.log(`\nPlayground spend: ${money(budget.spentUsd)} of $${CAP_USD.toFixed(2)} (${money(budget.leftUsd)} left)`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
