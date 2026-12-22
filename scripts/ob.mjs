#!/usr/bin/env node
// ob (Org Brain): the command line of the command layer (lib/commands/, plan
// W2-5). Platform agents change the platform's data through it, never with
// open SQL. Its commands come from the registry; `ob help` lists them.
//
//   node scripts/ob.mjs help
//   node scripts/ob.mjs prices list
//   node scripts/ob.mjs prices add --vendor openrouter --model <id> --input 0.1 --output 0.5 --source <url> --fetched-at <time>
//   node scripts/ob.mjs experiments record --file <record.json> [--dry-run]
//   node scripts/ob.mjs hypotheses new --id <id> --statement <claim> --subject <what> --scope '{"model":"<id>"}' --predicts <metric moves> --refuted-if <line>
//   node scripts/ob.mjs hypotheses link <id> --finding <n> --stance supports
//   node scripts/ob.mjs hypotheses list [--status stale]
//   node scripts/ob.mjs decisions import [--dry-run]
//   node scripts/ob.mjs decisions list [--phase planning]
//   node scripts/ob.mjs decisions add --file <draft.md>                 a new decision, its file written from the database (CD-071)
//   node scripts/ob.mjs decisions revise --file <draft.md>              a new version of a decision, and its file
//   node scripts/ob.mjs decisions supersede <CD-nnn> --file <draft.md>  a new decision that replaces CD-nnn, and both files
//   node scripts/ob.mjs findings list [--status open|closed]
//   node scripts/ob.mjs findings record --file <findings.json> [--dry-run]
//   node scripts/ob.mjs findings mark F-050 --disposition fixed --status closed --pull-request 702
//   node scripts/ob.mjs journal add --kind lesson --title <one line> --body <text> --why <why kept> [--checked <who>] [--about <path or link>]... [--session <id>]
//   node scripts/ob.mjs journal list [--of <name>|all] [--kind <kind>] [--limit 10]
//   node scripts/ob.mjs journal import --file <entries.jsonl> [--dry-run]
//   node scripts/ob.mjs retire model_price <vendor>:<model> --reason <why>
//   node scripts/ob.mjs spend show [--estimate <usd>]   what the OpenRouter key has spent and has left (CD-074)
//
// Who runs it (CD-073, CD-075): a key in OB_KEY says both who acts and for
// whom. ob accepts only account keys (kob_…, minted on the person's account
// page under Keys, kept in Doppler): one is named for the platform agent that
// uses it and acts for the person whose account it is on. A delegate agent's
// key (kag_…) is refused.
// CD-077: a call without a key is refused as unauthenticated, reads included;
// only help needs none. --agent (or AGENTCTL_AGENT) and --for (or OB_FOR),
// when given, must be the key's own. The key is read only from the environment,
// never from the command line, and never printed. --request-trace <id> carries the request
// trace id of the work it belongs to; without one, a new cli:<id> is made.
//
// It connects only with CALIBRATION_WRITER_DATABASE_URL (the limited login),
// and for experiments EXPERIMENTS_DATABASE_URL; never DATABASE_URL. Neither
// value is ever printed. Every answer is one JSON envelope on stdout:
//   { "ok": true, "command": ..., "result": ... }
//   { "ok": false, "command": ..., "error": { "code": ..., "message": ... } }
// The exit code is 0 when ok, else 1.
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { COMMANDS, commandList, parsePerson, runCommand } from "../lib/commands/index.mjs";

const GLOBAL = new Set(["agent", "for", "request-trace"]);

// argv -> { name, positional, options, global }. The command is the longest
// run of leading words the registry knows.
export function parseArgv(argv) {
  const words = [];
  let i = 0;
  while (i < argv.length && !argv[i].startsWith("--")) words.push(argv[i++]);
  let name = null;
  for (let n = Math.min(words.length, 2); n >= 1; n -= 1) {
    const candidate = words.slice(0, n).join(" ");
    if (Object.hasOwn(COMMANDS, candidate)) {
      name = candidate;
      break;
    }
  }
  name ??= words.slice(0, 2).join(" ");
  const positional = words.slice(name.split(" ").length);
  const flags = new Set((COMMANDS[name]?.options ?? []).filter((option) => option.flag).map((option) => option.name));
  // An option a command may be given several times (--about) is kept as a list.
  const many = new Set((COMMANDS[name]?.options ?? []).filter((option) => option.many).map((option) => option.name));
  const options = {};
  const global = {};
  for (; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) {
      positional.push(arg);
      continue;
    }
    const key = arg.slice(2);
    if (flags.has(key)) {
      options[key] = true;
      continue;
    }
    const value = argv[i + 1];
    if (value === undefined || value.startsWith("--")) {
      options[key] = "";
      continue;
    }
    i += 1;
    if (GLOBAL.has(key)) global[key] = value;
    else if (many.has(key)) options[key] = [...(options[key] ?? []), value];
    else options[key] = value;
  }
  return { name, positional, options, global };
}

// Runs one ob command line. Returns the envelope.
export async function runOb(argv, { env = process.env, connect, now, readFile, writeFile, fetch } = {}) {
  const parsed = parseArgv(argv);
  if (parsed.name === "" || parsed.name.split(" ")[0] === "help") {
    return { ok: true, command: "help", result: { commands: commandList(), actor: "OB_KEY=<account key>: it says who acts and for whom, and every command needs it (CD-077). Load yours from Doppler (project karant, config karant-token, secret OB_KEY_<YOUR NAME>)." } };
  }
  const unknownOption = Object.keys(parsed.options).find((key) => !(COMMANDS[parsed.name]?.options ?? []).some((option) => option.name === key));
  if (COMMANDS[parsed.name] && unknownOption) return { ok: false, command: parsed.name, error: { code: "invalid_input", message: `--${unknownOption} is not an option of ${parsed.name}` } };
  const forRef = parsed.global.for ?? env.OB_FOR ?? null;
  const person = forRef ? parsePerson(forRef) : null;
  if (forRef && !person) return { ok: false, command: parsed.name, error: { code: "unknown_actor", message: "--for is slack:<team>:<user> or orgbrain:<user id>" } };
  return runCommand(parsed.name, { positional: parsed.positional, options: parsed.options }, {
    env,
    connect,
    now,
    readFile,
    writeFile,
    fetch,
    channel: "cli",
    actor: { platformAgent: parsed.global.agent ?? env.AGENTCTL_AGENT ?? null, person, key: env.OB_KEY || null },
    requestTraceId: parsed.global["request-trace"] ?? null,
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const envelope = await runOb(process.argv.slice(2));
  console.log(JSON.stringify(envelope, null, 2));
  process.exitCode = envelope.ok ? 0 : 1;
}
