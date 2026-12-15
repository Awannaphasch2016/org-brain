#!/usr/bin/env node
// secrets: one command for how platform agents find and use credentials.
// Doppler is where secrets are managed (docs/secrets/README.md); the registry
// in secrets/registry.json says, without any value, what exists and where it
// is delivered. This command never prints a secret's value.
//
//   node scripts/secrets.mjs check                 CLI, token, connectivity, config, missing secrets
//   node scripts/secrets.mjs registry [name]       what exists and how to use it
//   node scripts/secrets.mjs where <NAME or host>  how one credential reaches you
//   node scripts/secrets.mjs names                 secret names in this machine's Doppler config
//   node scripts/secrets.mjs missing               registry names the config lacks, and extras
//   node scripts/secrets.mjs run [--only A,B] -- <command...>   run a command with the secrets in its environment
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function loadRegistry(path = join(root, "secrets", "registry.json")) {
  return JSON.parse(readFileSync(path, "utf8"));
}

// Which Doppler project and config this machine reads. A service token is tied
// to one config, so these only matter for other kinds of token.
export function target(registry, env = process.env) {
  return {
    project: env.DOPPLER_PROJECT || registry.doppler.defaultProject,
    config: env.DOPPLER_CONFIG || registry.doppler.defaultConfig,
  };
}

// Registry secrets that should be readable from <project>/<config>.
export function expectedNames(registry, { project, config }) {
  const key = `${project}/${config}`;
  return registry.secrets.filter((s) => (s.doppler || []).includes(key)).map((s) => s.name).sort();
}

// Doppler adds these to every config; they are not ours.
const DOPPLER_OWN = /^DOPPLER_(PROJECT|CONFIG|ENVIRONMENT)$/;

export function compare(expected, present) {
  const have = new Set(present.filter((n) => !DOPPLER_OWN.test(n)));
  const want = new Set(expected);
  return {
    missing: [...want].filter((n) => !have.has(n)).sort(),
    unregistered: [...have].filter((n) => !want.has(n)).sort(),
  };
}

// How one credential reaches a platform agent, by secret name or host.
export function where(registry, query) {
  const q = String(query).toLowerCase();
  const out = [];
  for (const i of registry.integrations) {
    if ((i.host || "").toLowerCase() === q || i.service.toLowerCase().includes(q)) {
      out.push({ kind: "integration", name: i.service, host: i.host, delivery: i.delivery, how: registry.delivery[i.delivery], for: i.for, environments: i.environments, status: i.status });
    }
  }
  for (const s of registry.secrets) {
    if (s.name.toLowerCase() === q) {
      out.push({ kind: "secret", name: s.name, doppler: s.doppler, delivery: s.delivery, how: s.delivery.map((d) => registry.delivery[d]), for: s.for, usedBy: s.usedBy, note: s.note });
    }
  }
  return out;
}

// Never let a value through: Doppler's own error text can echo a token.
export function scrub(text) {
  return String(text || "").replace(/dp\.[a-z]+\.[A-Za-z0-9]{8,}/g, "dp.***").replace(/(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, "$1 ***");
}

function doppler(args, { run = spawnSync, env = process.env, inherit = false } = {}) {
  const res = run("doppler", args, { env, encoding: "utf8", stdio: inherit ? "inherit" : ["ignore", "pipe", "pipe"] });
  if (res.error) return { ok: false, code: 127, out: "", err: res.error.code === "ENOENT" ? "the doppler CLI is not installed" : scrub(res.error.message) };
  return { ok: res.status === 0, code: res.status ?? 1, out: res.stdout || "", err: scrub(res.stderr || "") };
}

function scope({ project, config }) {
  return ["--project", project, "--config", config];
}

export function listNames(registry, deps = {}) {
  const res = doppler(["secrets", "--only-names", "--json", ...scope(target(registry, deps.env))], deps);
  if (!res.ok) return { ok: false, error: res.err.trim() || `doppler exited ${res.code}` };
  try {
    const parsed = JSON.parse(res.out);
    // Names only. Whatever shape Doppler answers in, values are dropped here.
    const names = Array.isArray(parsed) ? parsed.map((x) => (typeof x === "string" ? x : x.name)) : Object.keys(parsed);
    return { ok: true, names: names.filter(Boolean).sort() };
  } catch {
    return { ok: false, error: "could not read the list of names from doppler" };
  }
}

export function check(registry, deps = {}) {
  const env = deps.env || process.env;
  const lines = [];
  let ok = true;
  const add = (pass, label, detail) => { lines.push(`${pass ? "ok  " : "FAIL"} ${label}${detail ? `: ${detail}` : ""}`); if (!pass) ok = false; };

  const version = doppler(["--version"], deps);
  add(version.ok, "Doppler CLI", version.ok ? version.out.trim() : `${version.err}. Run: node scripts/agentctl.mjs env-apply`);
  if (!version.ok) return { ok, lines };

  add(Boolean(env.DOPPLER_TOKEN), "Token configured", env.DOPPLER_TOKEN ? "set (a placeholder when the network proxy adds the real one)" : "DOPPLER_TOKEN is not set. Run: node scripts/agentctl.mjs env-apply, then start a new shell");

  const me = doppler(["me", "--json"], deps);
  let who = "";
  if (me.ok) {
    try { const j = JSON.parse(me.out); who = [j.type, j.name, j.workplace?.name].filter(Boolean).join(", "); } catch { /* shape may differ */ }
  }
  add(me.ok, "Doppler reachable and token accepted", me.ok ? who : hint(me.err));
  if (!me.ok) return { ok, lines };

  const t = target(registry, env);
  const names = listNames(registry, deps);
  add(names.ok, `Config ${t.project}/${t.config} readable`, names.ok ? `${names.names.length} names` : hint(names.error));
  if (!names.ok) return { ok, lines };

  const diff = compare(expectedNames(registry, t), names.names);
  add(diff.missing.length === 0, "Registry secrets present", diff.missing.length ? `missing ${diff.missing.join(", ")}` : "all");
  if (diff.unregistered.length) lines.push(`note In Doppler but not in secrets/registry.json: ${diff.unregistered.join(", ")}`);
  return { ok, lines };
}

function hint(err = "") {
  if (/no rule or network setting allows this host|Forbidden \(agent proxy/i.test(err)) return "this environment's network rules do not allow api.doppler.com. The owner allows it in the environment's settings";
  if (/401|Unauthorized|Invalid.*token/i.test(err)) return "Doppler refused the token. The environment has no network secret for api.doppler.com, or it was revoked. Only the owner can save one";
  if (/403|permission|access/i.test(err)) return "this token may not read that config. Ask the owner for access; do not ask for the secret itself";
  return err.trim().split("\n").slice(-1)[0] || "unknown error";
}

// Runs a command with the config's secrets in its environment, and nowhere
// else. --no-fallback: nothing is written to disk and nothing stale is read, so
// a secret revoked in Doppler is gone from the next command.
export function runArgs(registry, { only = [], command }, env = process.env) {
  const args = ["run", "--no-fallback", ...scope(target(registry, env))];
  if (only.length) args.push("--only-secrets", only.join(","));
  return [...args, "--", ...command];
}

function main(argv) {
  const [cmd, ...rest] = argv;
  const registry = loadRegistry();
  if (cmd === "check") {
    const res = check(registry);
    console.log(res.lines.join("\n"));
    return res.ok ? 0 : 1;
  }
  if (cmd === "registry") {
    const filter = (rest[0] || "").toLowerCase();
    console.log(`Doppler: ${registry.doppler.dashboard}`);
    console.log("\nIntegrations (no key to fetch unless it says doppler):");
    for (const i of registry.integrations) {
      if (filter && !`${i.service} ${i.host || ""}`.toLowerCase().includes(filter)) continue;
      console.log(`- ${i.service}${i.host ? ` (${i.host})` : ""} | ${i.delivery}${i.status ? ` | ${i.status}` : ""} | ${i.for}`);
    }
    console.log("\nSecrets (names only):");
    for (const s of registry.secrets) {
      if (filter && !s.name.toLowerCase().includes(filter)) continue;
      console.log(`- ${s.name} | ${s.doppler.join(", ")} | ${s.delivery.join(", ")} | ${s.for}`);
    }
    return 0;
  }
  if (cmd === "where") {
    if (!rest[0]) { console.error("Usage: secrets where <NAME or host>"); return 2; }
    const found = where(registry, rest[0]);
    if (!found.length) { console.log(`Not in secrets/registry.json: ${rest[0]}. Check \`secrets names\`; if it is not in Doppler either, it does not exist yet.`); return 1; }
    console.log(JSON.stringify(found, null, 2));
    return 0;
  }
  if (cmd === "names" || cmd === "missing") {
    const names = listNames(registry);
    if (!names.ok) { console.error(hint(names.error)); return 1; }
    if (cmd === "names") { console.log(names.names.join("\n")); return 0; }
    const t = target(registry);
    const diff = compare(expectedNames(registry, t), names.names);
    console.log(`${t.project}/${t.config}`);
    console.log(`missing: ${diff.missing.join(", ") || "none"}`);
    console.log(`in Doppler but not in the registry: ${diff.unregistered.join(", ") || "none"}`);
    return diff.missing.length ? 1 : 0;
  }
  if (cmd === "run") {
    const split = rest.indexOf("--");
    const command = split === -1 ? [] : rest.slice(split + 1);
    if (!command.length) { console.error("Usage: secrets run [--only A,B] -- <command...>"); return 2; }
    const flags = rest.slice(0, split);
    const at = flags.indexOf("--only");
    const only = at === -1 ? [] : String(flags[at + 1] || "").split(",").filter(Boolean);
    return doppler(runArgs(registry, { only, command }), { inherit: true }).code;
  }
  console.error("Usage: secrets check | registry [name] | where <NAME or host> | names | missing | run [--only A,B] -- <command...>");
  return 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(main(process.argv.slice(2)));
