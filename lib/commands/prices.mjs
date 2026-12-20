// Plan W2-5: the model price commands. A price is only ever added: a changed
// price is a new row, and no command changes or deletes one (model_prices is
// append-only, and the limited login may not UPDATE or DELETE it). A model's
// price is taken away only by retiring it (lib/commands/retire.mjs).
import { isVendor } from "../model-prices.mjs";
import { modelPriceInsert, platformStore } from "../platform-store.mjs";
import { CommandError } from "./db.mjs";

const text = (raw, name, { required = true, max = 500 } = {}) => {
  const value = raw.options[name];
  if (value === undefined || value === null || String(value).trim() === "") {
    if (required) throw new CommandError("invalid_input", `--${name} is required`);
    return null;
  }
  const out = String(value).trim();
  if (out.length > max) throw new CommandError("invalid_input", `--${name} is longer than ${max} characters`);
  return out;
};

const price = (raw, name, { required = true } = {}) => {
  const value = text(raw, name, { required, max: 40 });
  if (value === null) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new CommandError("invalid_input", `--${name} must be a number of US dollars per million tokens, 0 or more`);
  return number;
};

// How far ahead of now a fetched_at may be (clocks differ a little).
const FUTURE_SLACK_MS = 5 * 60 * 1000;

export const pricesAdd = Object.freeze({
  name: "prices add",
  summary: "Add a model price: a new record. A price is never changed or deleted.",
  write: true,
  options: [
    { name: "vendor", help: "gateway or openrouter", required: true },
    { name: "model", help: "the model id karant.ai calls with, such as anthropic/claude-haiku-5.5", required: true },
    { name: "host", help: "the one host the vendor is pinned to, if any" },
    { name: "input", help: "US dollars per million input tokens", required: true },
    { name: "output", help: "US dollars per million output tokens", required: true },
    { name: "cache-read", help: "US dollars per million cached input tokens (none: charged at the input price)" },
    { name: "source", help: "where the price was read (its URL)", required: true },
    { name: "fetched-at", help: "when it was read (ISO time)", required: true },
  ],
  parse(raw, { now = () => new Date() } = {}) {
    const vendor = text(raw, "vendor", { max: 20 });
    if (!isVendor(vendor)) throw new CommandError("invalid_input", "--vendor must be gateway or openrouter");
    const fetchedAt = new Date(text(raw, "fetched-at", { max: 40 }));
    if (Number.isNaN(fetchedAt.getTime())) throw new CommandError("invalid_input", "--fetched-at must be a time, such as 2026-12-20T08:00:00Z");
    if (fetchedAt.getTime() > now().getTime() + FUTURE_SLACK_MS) throw new CommandError("invalid_input", "--fetched-at is in the future");
    return {
      vendor,
      model: text(raw, "model", { max: 200 }),
      host: text(raw, "host", { required: false, max: 100 }),
      input: price(raw, "input"),
      output: price(raw, "output"),
      cacheRead: price(raw, "cache-read", { required: false }),
      source: text(raw, "source"),
      fetchedAt: fetchedAt.toISOString(),
    };
  },
  action: () => "prices.add",
  permission: () => "platform.add_model_price",
  subject: (args) => ({ vendor: args.vendor, model: args.model }),
  effect: "a new row in model_prices; the model's current price becomes it",
  // The same price again is no change, and is not recorded twice.
  async check({ db }, args) {
    const current = await platformStore(db).modelPrice({ vendor: args.vendor, model: args.model });
    const same = (a, b) => (a === null || a === undefined ? b === null || b === undefined : b !== null && b !== undefined && Number(a) === Number(b));
    if (current && same(current.input_usd_per_mtok, args.input) && same(current.output_usd_per_mtok, args.output) && same(current.cache_read_usd_per_mtok, args.cacheRead) && (current.host ?? null) === args.host) {
      return { code: "unchanged", message: `the current price of ${args.model} on ${args.vendor} is already this one` };
    }
    return null;
  },
  statements: (args) => [modelPriceInsert(args)],
  result: (args) => ({ added: { vendor: args.vendor, model: args.model, host: args.host, input: args.input, output: args.output, cacheRead: args.cacheRead, source: args.source, fetchedAt: args.fetchedAt } }),
});

export const pricesList = Object.freeze({
  name: "prices list",
  summary: "List every model's current price (a retired price is not listed).",
  write: false,
  options: [],
  parse: () => ({}),
  async read(db) {
    const rows = await platformStore(db).currentModelPrices();
    return { prices: rows.map((row) => ({ vendor: row.vendor, model: row.model, host: row.host ?? null, input: Number(row.input_usd_per_mtok), output: Number(row.output_usd_per_mtok), cacheRead: row.cache_read_usd_per_mtok === null ? null : Number(row.cache_read_usd_per_mtok), source: row.source, fetchedAt: new Date(row.fetched_at).toISOString() })) };
  },
});
