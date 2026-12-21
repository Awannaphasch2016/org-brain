// Grader prompts (CD-078; owner, 21 Dec 2026: "store each review (grader) prompt
// version"; plan docs/grader-prompt-versions.md): each exact text given to a
// grader is stored once in the experiments database, named by its own
// sha256, and a scored run names the one that scored it
// (`ob experiments runs`, grader_prompt). The database checks that the hash
// is the text's own and keeps every row as it was written.
//
//   ob prompts record --name <name> --file <path>   store a text; prints its hash
//   ob prompts show <hash>                          print a stored text
import { createHash } from "node:crypto";
import { CommandError } from "./db.mjs";

export const HASH = /^[0-9a-f]{64}$/;
const PREFIX = /^[0-9a-f]{12,64}$/;
const NAME_LIMIT = 200;
const TEXT_LIMIT = 200000;

const bad = (message) => new CommandError("invalid_input", message);

// The hash a grader prompt is named by: sha256 of its UTF-8 text, in hex.
export const promptHash = (text) => createHash("sha256").update(String(text), "utf8").digest("hex");

export const promptsRecord = Object.freeze({
  name: "prompts record",
  summary: "Store the exact text a grader is given, named by its sha256, and print the hash. The same text again is the same row. Adds only.",
  write: true,
  external: "experiments",
  options: [
    { name: "name", help: "what the prompt is, such as srs-verifier or claim-attack-v1/gap-grader", required: true },
    { name: "file", help: "the prompt's exact text, as the grader receives it", required: true },
    { name: "dry-run", help: "check the text and print its hash; write nothing", flag: true },
  ],
  parse(raw, { readFile }) {
    const name = String(raw.options.name ?? "").trim();
    if (!name) throw bad("--name is required: what the prompt is, such as srs-verifier");
    if (name.length > NAME_LIMIT) throw bad(`--name is longer than ${NAME_LIMIT} characters`);
    const path = String(raw.options.file ?? "").trim();
    if (!path) throw bad("--file is required: the prompt's exact text");
    let text;
    try {
      text = readFile(path);
    } catch (error) {
      throw bad(`--file could not be read: ${error instanceof Error ? error.message : error}`);
    }
    if (typeof text !== "string" || text.length === 0) throw bad("--file is empty: a grader prompt has text");
    if (text.length > TEXT_LIMIT) throw bad(`--file is longer than ${TEXT_LIMIT} characters`);
    if (text.includes("\u0000")) throw bad("--file holds a NUL character, which cannot be stored");
    return { name, text, hash: promptHash(text), dryRun: raw.options["dry-run"] === true };
  },
  preview: (args) => ({ prompt: { hash: args.hash, name: args.name, chars: args.text.length } }),
  action: () => "experiments.record",
  permission: () => "platform.record_experiment",
  subject: (args) => ({ grader_prompt: args.hash, name: args.name }),
  effect: "the grader prompt is added to grader_prompts, unless the same text is already there",
  async apply(external, args) {
    // The same text is the same row: it keeps the name it was first stored under.
    await external.query("insert into grader_prompts (hash, name, text) values ($1, $2, $3) on conflict (hash) do nothing", [args.hash, args.name, args.text]);
  },
  result: (args) => ({ prompt: { hash: args.hash, name: args.name, chars: args.text.length } }),
});

export const promptsShow = Object.freeze({
  name: "prompts show",
  summary: "Show a stored grader prompt: its name, when it was stored, its text, and how many runs it scored.",
  write: false,
  external: "experiments",
  positional: ["hash (or its first 12 or more characters)"],
  options: [],
  parse(raw) {
    const given = String(raw.positional?.[0] ?? "").trim().toLowerCase();
    if (!PREFIX.test(given)) throw bad(`name the prompt by its hash, or its first 12 or more characters, as ob prompts record printed it (got "${given}")`);
    return { prefix: given };
  },
  async read(_db, args, { external }) {
    const { rows } = await external.query(
      `select p.hash, p.name, p.text, p.created_at, (select count(*) from experiment_runs r where r.grader_prompt = p.hash) as runs
         from grader_prompts p where p.hash like $1 || '%' order by p.hash limit 2`,
      [args.prefix],
    );
    if (rows.length === 0) throw new CommandError("not_found", `no grader prompt has a hash starting ${args.prefix}`);
    if (rows.length > 1) throw new CommandError("invalid_input", `more than one grader prompt has a hash starting ${args.prefix}: give more characters`);
    const row = rows[0];
    return { prompt: { hash: row.hash, name: row.name, createdAt: new Date(row.created_at).toISOString(), runs: Number(row.runs), text: row.text } };
  },
});
