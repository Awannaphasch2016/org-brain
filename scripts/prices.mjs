#!/usr/bin/env node
// Refreshes the model prices in the platform's database (model_prices,
// CD-057), by hand: there is no scheduled job (owner, 20 Dec 2026, CD-057).
//
//   node scripts/prices.mjs refresh [--dry-run] [--model <id> --vendor <gateway|openrouter> [--host <host>]]...
//   pnpm prices:refresh [-- --dry-run]
//
// Reads the vendors' public price lists for every model already in
// model_prices, plus each --model asked for, and writes a new row only where
// a price differs from the current one. Prints what changed. --dry-run
// prints the changes and writes nothing (a read-only database role is
// enough). The database is the one DATABASE_URL names (lib/platform-db.mjs);
// its value is never printed. No migration is applied here: the deployed
// app makes the table (migration 049).
//
// Which price is read:
//   openrouter  https://openrouter.ai/api/v1/models/<id>/endpoints, the
//               endpoint of the one host the model is pinned to
//               (lib/model-route.mjs OPENROUTER_HOSTS, the model test's arms,
//               Anthropic for Claude), at its pinned quantization when it has
//               one. Prices there are per token.
//   gateway     https://ai-gateway.vercel.sh/v1/models, the model's list
//               price (pricing.input, output, input_cache_read; per token).
// Both are stored per million tokens.
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existingPlatform } from "../lib/platform-db.mjs";
import { isVendor, PRICE_SOURCES } from "../lib/model-prices.mjs";
import { OPENROUTER_HOSTS } from "../lib/model-route.mjs";
import { ARMS } from "../lib/model-test-arms.mjs";

// Per token -> per million tokens, without float dust (0.0000003 * 1e6).
// null when the list gives no usable price: Number() reads null and "" as 0,
// and a price nobody listed is not a price of $0.
const toPerMillion = (perToken) => {
  if (perToken === null || perToken === "") return null;
  const value = Number(perToken);
  return Number.isFinite(value) && value >= 0 ? Number((value * 1e6).toPrecision(12)) : null;
};
const same = (a, b) => (a === null || a === undefined ? b === null || b === undefined : b !== null && b !== undefined && Number(a) === Number(b));

// The host a model is pinned to on OpenRouter and its quantizations.
export function openRouterPin(model, host = null) {
  const route = OPENROUTER_HOSTS[model];
  if (route && (!host || route.only[0] === host)) return { host: route.only[0], quantizations: [...(route.quantizations ?? [])] };
  const arm = ARMS.find((entry) => entry.model === model && (!host || entry.provider.only[0] === host));
  if (arm) return { host: arm.provider.only[0], quantizations: [...(arm.provider.quantizations ?? [])] };
  if (host) return { host, quantizations: [] };
  if (model.startsWith("anthropic/")) return { host: "anthropic", quantizations: [] };
  return null;
}

// The pinned host's price from OpenRouter's endpoint list, or null. The
// endpoint whose tag is the host itself ("anthropic"), or the host at its
// pinned quantization ("deepinfra/fp8"); a host listed only under one other
// tag ("google-vertex/global") is that one. Variants such as "/fast" or
// "/flex" are never chosen for a plain host, and two candidates with no
// exact match are not guessed between.
export function openRouterPrice(list, { host, quantizations = [] }) {
  const endpoints = list?.data?.endpoints ?? [];
  const tags = quantizations.length ? quantizations.map((q) => `${host}/${q}`) : [host];
  let endpoint = endpoints.find((entry) => tags.includes(entry.tag));
  if (!endpoint) {
    const others = endpoints.filter((entry) => String(entry.tag ?? "").startsWith(`${host}/`) && (!quantizations.length || quantizations.includes(entry.quantization)));
    endpoint = others.length === 1 ? others[0] : null;
  }
  if (!endpoint?.pricing) return null;
  const p = endpoint.pricing;
  const input = toPerMillion(p.prompt);
  const output = toPerMillion(p.completion);
  if (input === null || output === null) return null;
  return { host, input, output, cacheRead: p.input_cache_read === undefined ? null : toPerMillion(p.input_cache_read) };
}

// A model's list price from AI Gateway's model list, or null.
export function gatewayPrice(list, model) {
  const entry = (list?.data ?? []).find((m) => m.id === model);
  const p = entry?.pricing;
  if (!p) return null;
  const input = toPerMillion(p.input);
  const output = toPerMillion(p.output);
  if (input === null || output === null) return null;
  return { host: null, input, output, cacheRead: p.input_cache_read === undefined ? null : toPerMillion(p.input_cache_read) };
}

async function getJson(fetchImpl, url) {
  const response = await fetchImpl(url, { headers: { accept: "application/json" } });
  if (!response.ok) return { ok: false, status: response.status };
  return { ok: true, body: await response.json() };
}

// The refresh itself. store: currentModelPrices(), recordModelPrice() (the
// platform store). asked: [{ vendor, model, host? }] to add. Returns
// { changes, unchanged, missing }, each a list of { vendor, model, ... };
// writes the changes unless dryRun.
export async function refreshPrices({ store, fetchImpl = fetch, asked = [], dryRun = false, now = () => new Date() }) {
  const current = await store.currentModelPrices();
  const wanted = new Map();
  for (const row of current) wanted.set(`${row.vendor} ${row.model}`, { vendor: row.vendor, model: row.model, host: row.host ?? null, current: row });
  for (const entry of asked) {
    if (!isVendor(entry.vendor)) throw new Error(`--vendor must be gateway or openrouter, not "${entry.vendor}"`);
    const key = `${entry.vendor} ${entry.model}`;
    const found = wanted.get(key);
    if (found) {
      if (entry.host) found.host = entry.host;
    } else {
      wanted.set(key, { vendor: entry.vendor, model: entry.model, host: entry.host ?? null, current: null });
    }
  }
  let gatewayList = null;
  const changes = [];
  const unchanged = [];
  const missing = [];
  for (const item of wanted.values()) {
    let price = null;
    let source;
    const fetchedAt = now().toISOString();
    if (item.vendor === "gateway") {
      source = PRICE_SOURCES.gateway();
      gatewayList ??= await getJson(fetchImpl, source);
      price = gatewayList.ok ? gatewayPrice(gatewayList.body, item.model) : null;
      if (!price) {
        missing.push({ vendor: item.vendor, model: item.model, why: gatewayList.ok ? "AI Gateway's model list has no price for it" : `AI Gateway's model list answered HTTP ${gatewayList.status}` });
        continue;
      }
    } else {
      const pin = openRouterPin(item.model, item.host);
      if (!pin) {
        missing.push({ vendor: item.vendor, model: item.model, why: "no OpenRouter host is pinned for it; name one with --host" });
        continue;
      }
      source = PRICE_SOURCES.openrouter(item.model);
      const list = await getJson(fetchImpl, source);
      price = list.ok ? openRouterPrice(list.body, pin) : null;
      if (!price) {
        missing.push({ vendor: item.vendor, model: item.model, why: list.ok ? `OpenRouter lists no price for host ${pin.host}${pin.quantizations.length ? ` (${pin.quantizations.join(", ")})` : ""}` : `OpenRouter answered HTTP ${list.status}` });
        continue;
      }
    }
    const was = item.current;
    if (was && same(was.input_usd_per_mtok, price.input) && same(was.output_usd_per_mtok, price.output) && same(was.cache_read_usd_per_mtok, price.cacheRead) && (was.host ?? null) === price.host) {
      unchanged.push({ vendor: item.vendor, model: item.model });
      continue;
    }
    const change = { vendor: item.vendor, model: item.model, host: price.host, input: price.input, output: price.output, cacheRead: price.cacheRead, source, fetchedAt, was: was ? { host: was.host ?? null, input: Number(was.input_usd_per_mtok), output: Number(was.output_usd_per_mtok), cacheRead: was.cache_read_usd_per_mtok === null ? null : Number(was.cache_read_usd_per_mtok) } : null };
    if (!dryRun) await store.recordModelPrice(change);
    changes.push(change);
  }
  return { changes, unchanged, missing };
}

const show = (value) => (value === null || value === undefined ? "none" : `$${value}`);

export function describe({ changes, unchanged, missing }, { dryRun = false } = {}) {
  const lines = [];
  for (const c of changes) {
    const where = `${c.vendor} ${c.model}${c.host ? ` (host ${c.host})` : ""}`;
    const now = `input ${show(c.input)}, output ${show(c.output)}, cache read ${show(c.cacheRead)} per million tokens`;
    lines.push(c.was ? `${dryRun ? "would change" : "changed"} ${where}: ${now}; was input ${show(c.was.input)}, output ${show(c.was.output)}, cache read ${show(c.was.cacheRead)}${(c.was.host ?? null) !== c.host ? `, host ${c.was.host ?? "none"}` : ""}` : `${dryRun ? "would add" : "added"} ${where}: ${now}`);
  }
  for (const m of missing) lines.push(`no price read for ${m.model} on ${m.vendor}: ${m.why}. Its current row, if any, stays.`);
  lines.push(`${changes.length} ${dryRun ? "change(s) not written (dry run)" : "change(s) written"}; ${unchanged.length} unchanged; ${missing.length} not read.`);
  return lines.join("\n");
}

export function parseArgs(argv) {
  const [command, ...rest] = argv;
  const out = { command, dryRun: false, asked: [] };
  let pending = null;
  // A value that is itself an option means the real value was left out. Taking
  // it would swallow a --dry-run and write.
  const valueOf = (option, value) => {
    if (value?.startsWith("--")) throw new Error(`${option} needs a value, not ${value}`);
    return value;
  };
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    if (arg === "--dry-run") out.dryRun = true;
    else if (arg === "--model") {
      pending = { model: valueOf(arg, rest[++i]), vendor: null, host: null };
      out.asked.push(pending);
    } else if (arg === "--vendor" || arg === "--host") {
      if (!pending) throw new Error(`${arg} goes after --model <id>`);
      pending[arg.slice(2)] = valueOf(arg, rest[++i]);
    } else throw new Error(`unknown argument ${arg}`);
  }
  for (const entry of out.asked) {
    if (!entry.model) throw new Error("--model needs a model id");
    if (!isVendor(entry.vendor)) throw new Error(`--model ${entry.model} needs --vendor gateway or --vendor openrouter`);
  }
  return out;
}

// An error's text with the database's address taken out, so it is never printed.
const scrubbed = (text, env = process.env) => {
  const url = String(env.DATABASE_URL ?? "").trim();
  return url ? String(text).split(url).join("[DATABASE_URL]") : String(text);
};

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.command !== "refresh") {
    console.error("usage: node scripts/prices.mjs refresh [--dry-run] [--model <id> --vendor <gateway|openrouter> [--host <host>]]...");
    process.exit(2);
  }
  const store = await existingPlatform();
  const result = await refreshPrices({ store, asked: args.asked, dryRun: args.dryRun });
  console.log(describe(result, { dryRun: args.dryRun }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(scrubbed(error instanceof Error ? error.message : error));
    process.exit(1);
  });
}
