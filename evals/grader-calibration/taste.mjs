#!/usr/bin/env node
// CD-058 ("so at least we can track taste of each model + harness that decide
// verdict"): how far raters agree, read only from calibration_verdicts.
// Needs only SELECT.
//
// A rater is who gave a verdict, and for a model also its model, reasoning
// effort and harness fingerprint: the same platform agent on another model is
// another rater. A rater's verdict on an item is the verdict it gave most
// often there (a grader grades each item several times; a tie is "split").
//
//   node evals/grader-calibration/taste.mjs [--raters <key>,<key>] [--json]
//   --pglite <dir>   the database from a PGlite directory instead of DATABASE_URL (the tests)
//
// Prints, for each pair of raters, the share of items both judged on which
// they agree; for each rater, its agreement with the confirmed known
// verdicts; and the verdicts item by item.
import { fileURLToPath } from "node:url";
import { knownVerdicts } from "../../lib/known-verdicts.mjs";
import { databaseConfigured, existingPlatform } from "../../lib/platform-db.mjs";

// A rater's key: who, and for a model which model and harness.
export function raterOf(row) {
  const who = `${row.rater_kind}:${row.rater_tenant ? `${row.rater_tenant}/` : ""}${row.rater_id}`;
  if (row.rater_kind === "person") return who;
  return `${who}@${row.model ?? "unknown model"}${row.reasoning ? `/${row.reasoning}` : ""}#${row.harness_fingerprint ? String(row.harness_fingerprint).slice(0, 12) : "unknown harness"}`;
}

function modal(verdicts) {
  const counts = new Map();
  for (const verdict of verdicts) counts.set(verdict, (counts.get(verdict) ?? 0) + 1);
  const top = Math.max(...counts.values());
  const best = [...counts].filter(([, n]) => n === top).map(([verdict]) => verdict);
  return best.length === 1 ? best[0] : "split";
}

// rows: calibration_verdicts rows; known: Map item -> { verdict } (confirmed
// known verdicts). -> { raters, items, pairs, withKnown }.
export function taste(rows, known = new Map(), { raters: only = null } = {}) {
  const byRater = new Map();
  for (const row of rows) {
    const key = raterOf(row);
    if (only && !only.includes(key)) continue;
    if (!byRater.has(key)) byRater.set(key, new Map());
    const items = byRater.get(key);
    if (!items.has(row.item_id)) items.set(row.item_id, []);
    items.get(row.item_id).push(row.verdict);
  }
  const verdictOf = new Map([...byRater].map(([key, items]) => [key, new Map([...items].map(([item, verdicts]) => [item, modal(verdicts)]))]));
  const raters = [...verdictOf.keys()].sort();
  const items = [...new Set([...verdictOf.values()].flatMap((map) => [...map.keys()]))].sort();
  const agreement = (a, b) => {
    const shared = [...a.keys()].filter((item) => b.has(item));
    const same = shared.filter((item) => a.get(item) === b.get(item) && a.get(item) !== "split" && a.get(item) !== "none");
    return { shared: shared.length, agree: same.length, share: shared.length ? same.length / shared.length : null };
  };
  const pairs = [];
  for (let i = 0; i < raters.length; i += 1) for (let j = i + 1; j < raters.length; j += 1) pairs.push({ a: raters[i], b: raters[j], ...agreement(verdictOf.get(raters[i]), verdictOf.get(raters[j])) });
  const knownMap = new Map([...known].filter(([, entry]) => entry?.verdict).map(([item, entry]) => [item, entry.verdict]));
  const withKnown = raters.map((rater) => ({ rater, ...agreement(verdictOf.get(rater), knownMap) }));
  const perItem = items.map((item) => ({ item, known: knownMap.get(item) ?? null, verdicts: Object.fromEntries(raters.map((rater) => [rater, verdictOf.get(rater).get(item) ?? null])) }));
  return { raters, items: perItem, pairs, withKnown };
}

const pct = (share) => (share === null ? "no shared items" : `${Math.round(share * 100)}%`);

export function renderTaste(report) {
  const lines = ["# Raters' agreement (taste)", "", "## With the confirmed known verdicts", "", "| Rater | Items | Agree |", "| --- | --- | --- |"];
  for (const row of report.withKnown) lines.push(`| ${row.rater} | ${row.shared} | ${pct(row.share)} |`);
  lines.push("", "## Between raters", "", "| Rater | Rater | Shared items | Agree |", "| --- | --- | --- | --- |");
  for (const pair of report.pairs) lines.push(`| ${pair.a} | ${pair.b} | ${pair.shared} | ${pct(pair.share)} |`);
  lines.push("", "## Item by item", "", `| Item | Known | ${report.raters.join(" | ")} |`, `| --- | --- | ${report.raters.map(() => "---").join(" | ")} |`);
  for (const row of report.items) lines.push(`| ${row.item} | ${row.known ?? "unconfirmed"} | ${report.raters.map((rater) => row.verdicts[rater] ?? "").join(" | ")} |`);
  return `${lines.join("\n")}\n`;
}

async function main() {
  const argv = process.argv.slice(2);
  let only = null;
  let json = false;
  let pglite = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--raters") only = argv[++i].split(",");
    else if (argv[i] === "--json") json = true;
    else if (argv[i] === "--pglite") pglite = argv[++i];
    else throw new Error(`unknown argument ${argv[i]}`);
  }
  let store;
  if (pglite) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { platformStore } = await import("../../lib/platform-store.mjs");
    const pg = new PGlite(pglite);
    store = { ...platformStore({ query: (text, params = []) => pg.query(text, params) }), close: () => pg.close() };
  } else if (databaseConfigured()) store = await existingPlatform();
  else throw new Error("DATABASE_URL is not set: the verdicts are read from the platform's database.");
  const rows = await store.calibrationVerdicts();
  const known = await knownVerdicts(store, [...new Set(rows.map((row) => row.item_id))]);
  const report = taste(rows, known, { raters: only });
  await store.close?.();
  process.stdout.write(json ? `${JSON.stringify(report, null, 2)}\n` : renderTaste(report));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
