// CD-083 (owner, 23 Dec 2026): keys for platform work, behind one command. A
// key reaches a command and never the platform agent's shell or screen, and
// "the only touch point that agent can use is the tool that we already encapsulated". vocab-lint: ignore (the owner's words are quoted as said)
//
// The keys are kept in Doppler, in the two configs CONFIGS names. This file is
// the one place that asks Doppler for a value:
//   - `ob` reads its own keys through ownKeys(), inside its own process;
//   - `ob keys run --keys A,B -- <command>` hands the named keys to one
//     command as environment variables (runWithKeys), and replaces any of
//     their values in what the command prints with the key's name;
//   - `ob keys has NAME` reads names only, never a value.
// No function here returns a value to a caller that prints it, and no value
// is written to a file, an argument or a log.
//
// What this is not: containment. The session's connection to Doppler can read
// every key of both configs, and a command given a key can do anything with
// it. This makes the mistake of printing a key hard to make by accident; it
// does not stop a deliberate act.
import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export const DOPPLER_API = "https://api.doppler.com/v3";
// The session's connection to api.doppler.com is signed by the proxy; this
// placeholder is replaced there and is not a key.
const PLACEHOLDER = "proxyinjected";
// Where keys for platform work are kept, in the order they are looked in.
export const CONFIGS = Object.freeze([
  Object.freeze({ project: "karant", config: "platform-defaults" }),
  Object.freeze({ project: "karant", config: "karant-token" }),
]);
const NAME = /^[A-Z][A-Z0-9_]{1,79}$/;
const ACCOUNT_KEY = /^OB_KEY_[A-Z0-9_]+$/;
// The keys `ob` needs for its own commands, beside the caller's account key.
export const OB_KEYS = Object.freeze(["CALIBRATION_WRITER_DATABASE_URL", "EXPERIMENTS_DATABASE_URL", "OPENROUTER_API_KEY"]);
// A value shorter than this is not replaced in output: it would match by chance.
const SHORTEST_REPLACED = 8;

export class KeyError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const where = ({ project, config }) => `${project}/${config}`;

export function checkName(name) {
  const text = String(name ?? "").trim();
  if (!NAME.test(text)) throw new KeyError("invalid_input", `a key's name is capital letters, digits and underscores, such as OPENROUTER_API_KEY (not "${text}")`);
  return text;
}

/** The account key's name for a platform agent: zoe -> OB_KEY_ZOE. */
export function accountKeyName(agent) {
  const text = String(agent ?? "").trim();
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(text)) throw new KeyError("unknown_actor", `"${text}" is not a platform agent's name`);
  return `OB_KEY_${text.toUpperCase().replace(/-/g, "_")}`;
}

/** Which platform agent this session is on the agent bus, or null: the preset
 * name, the session's binding, or the one agent this machine has state for. */
export function busName({ env = process.env, home = homedir() } = {}) {
  if (env.AGENTCTL_AGENT) return String(env.AGENTCTL_AGENT);
  const dir = env.AGENTCTL_STATE_DIR || join(home, ".agentctl");
  const session = env.AGENTCTL_CLAUDE_SESSION || env.CLAUDE_CODE_SESSION_ID || env.CLAUDE_SESSION_ID || "";
  if (session) {
    const file = join(dir, "sessions", `${String(session).replace(/[^A-Za-z0-9_.-]/g, "_")}.json`);
    if (existsSync(file)) {
      const agent = JSON.parse(readFileSync(file, "utf8"))?.agent;
      if (agent) return String(agent);
    }
  }
  if (!existsSync(dir)) return null;
  const states = readdirSync(dir).filter((file) => /^[a-z][a-z0-9-]*\.json$/.test(file));
  return states.length === 1 ? states[0].replace(/\.json$/, "") : null;
}

async function ask(fetch, path, params) {
  let response;
  try {
    response = await fetch(`${DOPPLER_API}${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${PLACEHOLDER}`, Accept: "application/json" } });
  } catch (error) {
    throw new KeyError("could_not_look", `Doppler could not be reached: ${error instanceof Error ? error.message : error}`);
  }
  if (!response.ok) throw new KeyError("could_not_look", `Doppler answered ${response.status} for ${params.project}/${params.config}`);
  return response.json();
}

/** The names each config holds: [{ project, config, names }]. Names only. */
export async function keyNames({ fetch = globalThis.fetch, configs = CONFIGS } = {}) {
  return Promise.all(configs.map(async (config) => ({ ...config, names: (await ask(fetch, "/configs/config/secrets/names", config)).names ?? [] })));
}

/** Whether a key is there, and where it was looked for. Never reads a value. */
export async function hasKey(name, options = {}) {
  const key = checkName(name);
  const held = await keyNames(options);
  return { name: key, present: held.some((config) => config.names.includes(key)), in: held.filter((config) => config.names.includes(key)).map(where), lookedIn: held.map(where) };
}

// name -> value, for this file's own use and for ob's own process. A key that
// no config holds is an error that says where it was looked for.
async function values(names, { fetch = globalThis.fetch, configs = CONFIGS } = {}) {
  const held = await keyNames({ fetch, configs });
  const out = new Map();
  for (const name of names.map(checkName)) {
    const config = held.find((entry) => entry.names.includes(name));
    if (!config) throw new KeyError("absent", `${name} is in none of: ${held.map(where).join(", ")}. If it should be there, ask the owner to add it`);
    const raw = (await ask(fetch, "/configs/config/secret", { project: config.project, config: config.config, name })).value?.raw;
    if (typeof raw !== "string" || raw === "") throw new KeyError("absent", `${name} is named in ${where(config)} and holds no value`);
    out.set(name, raw);
  }
  return out;
}

/** For `ob` itself: the keys its own commands read, for the variables that
 * are not already set. The caller's account key goes into OB_KEY. Returns the
 * variables to add to the process's own environment; nothing is printed. */
export async function ownKeys({ env = process.env, agent = null, fetch = globalThis.fetch, wanted = OB_KEYS } = {}) {
  const added = {};
  const missing = wanted.filter((name) => !env[name]);
  const account = !env.OB_KEY && agent ? accountKeyName(agent) : null;
  const held = await keyNames({ fetch });
  const known = (name) => held.some((config) => config.names.includes(name));
  const got = await values([...missing.filter(known), ...(account && known(account) ? [account] : [])], { fetch });
  for (const name of missing) if (got.has(name)) added[name] = got.get(name);
  if (account && got.has(account)) added.OB_KEY = got.get(account);
  return added;
}

/** Replaces each value in text with [its name]. Text arrives in pieces, so
 * the end of a piece that could be the start of a value is kept for the next. */
export function replacer(valuesByName) {
  const pairs = [...valuesByName].filter(([, value]) => value.length >= SHORTEST_REPLACED).sort((a, b) => b[1].length - a[1].length);
  const longest = pairs.reduce((most, [, value]) => Math.max(most, value.length), 0);
  // Kept as it arrived: a longer value may still be growing at its end.
  let held = "";
  const clean = (text) => pairs.reduce((out, [name, value]) => out.split(value).join(`[${name}]`), text);
  return {
    write(piece) {
      held += piece;
      // Everything but the last (longest - 1) characters can no longer be
      // the start of a value that is not yet whole. A value that lies across
      // that line is kept back whole.
      let cut = Math.max(held.length - Math.max(longest - 1, 0), 0);
      for (const [, value] of pairs) {
        for (let at = held.indexOf(value); at >= 0; at = held.indexOf(value, at + 1)) {
          if (at < cut && at + value.length > cut) cut = at;
        }
      }
      const out = clean(held.slice(0, cut));
      held = held.slice(cut);
      return out;
    },
    end() {
      const text = clean(held);
      held = "";
      return text;
    },
  };
}

/** Runs one command with the named keys in its environment, each under its
 * own name. What the command prints passes through replacer(). Returns the
 * command's exit code. An account key is handed over only when it is the
 * caller's own: `ob` reads that one itself. */
export async function runWithKeys({ names, command, args = [], env = process.env, agent = null, fetch = globalThis.fetch, stdout = process.stdout, stderr = process.stderr, spawnChild = spawn }) {
  const wanted = [...new Set(names.map(checkName))];
  if (wanted.length === 0) throw new KeyError("invalid_input", "name the keys the command needs: --keys NAME[,NAME]");
  if (!command) throw new KeyError("invalid_input", "give the command after --, such as: ob keys run --keys OPENROUTER_API_KEY -- node scripts/probe.mjs");
  const others = wanted.filter((name) => ACCOUNT_KEY.test(name) && (!agent || name !== accountKeyName(agent)));
  if (others.length > 0) throw new KeyError("not_allowed", `${others.join(", ")}: an account key is used only by the platform agent it names`);
  const got = await values(wanted, { fetch });
  return new Promise((resolve, reject) => {
    const child = spawnChild(command, args, { env: { ...env, ...Object.fromEntries(got) }, stdio: ["inherit", "pipe", "pipe"] });
    for (const [stream, sink] of [[child.stdout, stdout], [child.stderr, stderr]]) {
      const out = replacer(got);
      stream.setEncoding("utf8");
      stream.on("data", (piece) => sink.write(out.write(piece)));
      stream.on("end", () => sink.write(out.end()));
    }
    child.on("error", (error) => reject(new KeyError("failed", `the command could not be started: ${error.message}`)));
    child.on("close", (code, signal) => resolve(code ?? (signal ? 1 : 0)));
  });
}
