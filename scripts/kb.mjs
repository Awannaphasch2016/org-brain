#!/usr/bin/env node
// The knowledge index from the command line (lib/knowledge-index.mjs), for
// platform agents and people. To be folded into `ob kb` (scripts/ob.mjs is
// being built on another branch); the subcommands stay the same.
//
//   node scripts/kb.mjs search <words...>        [--role R] [--limit N]
//   node scripts/kb.mjs get <id> [--section S]   [--role R]
//   node scripts/kb.mjs related <id>             [--role R] [--hops 1|2]
//   node scripts/kb.mjs catalogue                [--role R] [--json]
//   node scripts/kb.mjs propose --kind new|change|retire [--record ID] --title T --body B --reason R --by NAME
//   node scripts/kb.mjs sync                     appends a build from knowledge/ in this working tree
//   node scripts/kb.mjs status                   the current build
//
// --role: platform (approved platform records), a phase id or phase agent's
// name (approved delivery records for that phase), or all (every record,
// superseded ones included; the default, as knowledge/ is to a platform
// agent in the repository).
//
// The database is the one DATABASE_URL names. Reads run on it as it is
// (no migration); sync and propose prepare it as the app does first. With
// --local, everything runs on an in-memory Postgres (PGlite, a development
// dependency) built from this working tree's knowledge/, and nothing is
// written anywhere: for trying the tools without a database.
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { catalogueText, scopeFor } from "../lib/knowledge-index.mjs";
import { databaseConfigured, existingPlatform, platform } from "../lib/platform-db.mjs";
import { knowledgeSnapshot } from "./knowledge-snapshot.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SUBCOMMANDS = ["search", "get", "related", "catalogue", "propose", "sync", "status"];

export function parseArgs(argv) {
  const positional = [];
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) options[key] = true;
      else {
        options[key] = next;
        i += 1;
      }
    } else positional.push(arg);
  }
  return { command: positional[0], args: positional.slice(1), options };
}

function gitRevision() {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

// An in-memory Postgres with the platform's schema and this tree's knowledge.
export async function localStore() {
  const { PGlite } = await import("@electric-sql/pglite");
  const { ensureSchema } = await import("../lib/platform-schema.mjs");
  const { platformStore } = await import("../lib/platform-store.mjs");
  const pg = new PGlite();
  const db = { query: (text, params = []) => pg.query(text, params) };
  await ensureSchema(db);
  const store = platformStore(db);
  await store.syncKnowledgeIndex(await knowledgeSnapshot({ repoRoot: ROOT }), { builtBy: "kb --local", gitRevision: gitRevision() });
  return store;
}

export async function runKb(argv, { store: given = null, out = (text) => console.log(text) } = {}) {
  const { command, args, options } = parseArgs(argv);
  if (!SUBCOMMANDS.includes(command)) throw new Error(`usage: node scripts/kb.mjs <${SUBCOMMANDS.join("|")}> … (see the head of scripts/kb.mjs)`);
  const writes = command === "sync" || command === "propose";
  let store = given;
  if (!store) {
    if (options.local) store = await localStore();
    else if (!databaseConfigured()) throw new Error("DATABASE_URL is not set. Use --local to try the tools on an in-memory copy of knowledge/.");
    else store = writes ? await platform() : await existingPlatform();
  }
  const print = (value) => out(typeof value === "string" ? value : JSON.stringify(value, null, 2));
  if (command === "sync") {
    if (options.local) return print({ built: true, note: "--local builds its own index each time; nothing was written" });
    return print(await store.syncKnowledgeIndex(await knowledgeSnapshot({ repoRoot: ROOT }), { builtBy: "kb sync", gitRevision: gitRevision() }));
  }
  const role = typeof options.role === "string" ? options.role : "all";
  const scope = scopeFor(role);
  const index = await store.knowledgeIndex({ log: { role, sessionId: process.env.CLAUDE_SESSION_ID ?? "" } });
  switch (command) {
    case "status":
      return print(await index.status());
    case "search":
      if (!args.length) throw new Error("search needs words");
      return print(await index.search({ query: args.join(" "), scope, limit: Number(options.limit) || 8 }));
    case "get":
      if (!args[0]) throw new Error("get needs a record id");
      return print(await index.get({ id: args[0], section: typeof options.section === "string" ? options.section : null, scope }));
    case "related":
      if (!args[0]) throw new Error("related needs a record id");
      return print(await index.related({ id: args[0], hops: Number(options.hops) || 2, scope }));
    case "catalogue": {
      const result = await index.catalogue({ scope, role });
      return print(options.json ? result : catalogueText(result.records));
    }
    case "propose":
      return print(await index.propose({ kind: options.kind, recordId: typeof options.record === "string" ? options.record : null, title: options.title, body: options.body, reason: options.reason, proposedBy: options.by, sessionId: process.env.CLAUDE_SESSION_ID ?? "" }));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runKb(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
