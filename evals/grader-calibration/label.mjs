#!/usr/bin/env node
// CD-058: records one rater's verdict on one calibration item as a label, the
// rater's known verdict, by writing the SQL for a platform agent to apply in
// one transaction through the role calibration_price_writer
// (lib/calibration-sql.mjs). It never writes to the database itself.
//
// A label counts as the item's known verdict only when its rater may confirm
// known verdicts (lib/known-verdicts.mjs): the owner, or a person the owner
// gave the known_verdict_confirmer role. Every other rater's label (a
// delegate agent, a platform agent) is recorded all the same, so its verdicts
// can be compared with the others' (taste.mjs).
//
//   node evals/grader-calibration/label.mjs --item <id> --verdict pass|fail \
//     --rater-kind person|delegate_agent|platform_agent --rater-id <id> \
//     [--slack-team <T…>]                      a person named by Slack user id: their workspace
//     [--model <id> --reasoning <effort> --fingerprint <harness fingerprint>]   a model's verdict
//     --reason "..." [--out <file.sql>]
//
// The rater id: a person's Slack user id (with --slack-team) or Org Brain user
// id; a delegate agent's id; a platform agent's name. A model (delegate agent
// or platform agent) gives its model and its harness fingerprint, so its
// verdicts can be told apart from another model's or harness's.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labelSql } from "../../lib/calibration-sql.mjs";
import { MODEL_RATERS } from "../../lib/known-verdicts.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const LABEL_RATERS = Object.freeze(["person", "delegate_agent", "platform_agent"]);

export function parseArgs(argv) {
  const out = { item: null, verdict: null, raterKind: null, raterId: null, slackTeam: null, model: null, reasoning: null, fingerprint: null, reason: null, out: null };
  const flags = { "--item": "item", "--verdict": "verdict", "--rater-kind": "raterKind", "--rater-id": "raterId", "--slack-team": "slackTeam", "--model": "model", "--reasoning": "reasoning", "--fingerprint": "fingerprint", "--reason": "reason", "--out": "out" };
  for (let i = 0; i < argv.length; i += 1) {
    const key = flags[argv[i]];
    if (!key) throw new Error(`unknown argument ${argv[i]}`);
    const value = argv[i + 1];
    if (value === undefined || value.startsWith("--")) throw new Error(`${argv[i]} needs a value`);
    out[key] = value;
    i += 1;
  }
  return out;
}

// The label row, checked. manifest: the calibration's items.
export function labelRow(args, manifest) {
  const errors = [];
  if (!manifest.items.some((item) => item.id === args.item)) errors.push(`--item must be one of the manifest's items, not "${args.item}"`);
  if (!["pass", "fail"].includes(args.verdict)) errors.push("--verdict must be pass or fail");
  if (!LABEL_RATERS.includes(args.raterKind)) errors.push(`--rater-kind must be one of ${LABEL_RATERS.join(", ")} (a grader's verdicts come from run.mjs)`);
  if (!args.raterId) errors.push("--rater-id is needed");
  if (!args.reason || args.reason.trim().length < 3) errors.push("--reason is needed: why this is the item's verdict");
  if (args.raterKind === "person") {
    if (args.model || args.reasoning || args.fingerprint) errors.push("a person has no model, reasoning or fingerprint");
    if (/^[UW][A-Z0-9]+$/.test(String(args.raterId ?? "")) && !args.slackTeam) errors.push("a person named by Slack user id needs --slack-team, their workspace");
  } else {
    if (args.slackTeam) errors.push("--slack-team is for a person");
    if (MODEL_RATERS.includes(args.raterKind) && (!args.model || !args.fingerprint)) errors.push(`a ${args.raterKind.replace("_", " ")} gives --model and --fingerprint, so its verdicts can be told apart`);
  }
  if (errors.length) throw new Error(errors.join("\n"));
  return {
    item_id: args.item,
    verdict: args.verdict,
    role: "label",
    rater_kind: args.raterKind,
    rater_id: args.raterId,
    rater_tenant: args.raterKind === "person" ? args.slackTeam : null,
    model: args.model,
    reasoning: args.reasoning,
    harness_fingerprint: args.fingerprint,
    detail: { reason: args.reason.trim() },
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const manifest = JSON.parse(readFileSync(join(HERE, "manifest.json"), "utf8"));
  const sql = labelSql([labelRow(args, manifest)]);
  if (args.out) {
    writeFileSync(args.out, sql);
    console.error(`wrote ${args.out}; a platform agent applies it with psql --single-transaction -f`);
  } else process.stdout.write(sql);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
