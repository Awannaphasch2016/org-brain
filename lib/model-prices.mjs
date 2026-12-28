// Model prices (CD-057): what a model call costs per million tokens, read
// from the platform's database (model_prices, migration 049) and nowhere
// else. The owner, 20 Dec 2026 (CD-057): if the database has no price for a
// model, fail fast with a clear error; no fallback logic and no extra state
// that could silently lead to unexpected costs. The database is the single
// source of truth for pricing. Prices are refreshed by hand
// (scripts/prices.mjs refresh), never by a scheduled job.
//
// A price belongs to a vendor (the platform the call goes through:
// MODEL_ROUTES in lib/model-route.mjs) and a model (the AI Gateway-style id
// karant.ai calls with). The current price of (vendor, model) is its newest
// row; rows are never changed or deleted.
import { MODEL_ROUTES, routeFromEnv } from "./model-route.mjs";
import { TEST_MODEL_PREFIX } from "./model-test-arms.mjs";

// The vendors' public price lists, read by scripts/prices.mjs and by the
// seed of migration 049. Neither needs a key.
export const PRICE_SOURCES = Object.freeze({
  openrouter: (model) => `https://openrouter.ai/api/v1/models/${model}/endpoints`,
  gateway: () => "https://ai-gateway.vercel.sh/v1/models",
});

// The text a person reads (in Slack, in a script's output) when a price is missing.
export function missingPriceText({ vendor, model }) {
  return `No price for ${model} on ${vendor} in model_prices. Run \`node scripts/prices.mjs refresh\`, or add the price.`;
}

// A call refused because its model has no price: it is not sent.
export class ModelPriceMissing extends Error {
  constructor({ vendor, model }) {
    super(missingPriceText({ vendor, model }));
    this.name = "ModelPriceMissing";
    this.vendor = vendor;
    this.model = model;
  }
}

// The current price of a model on a vendor: the newest model_prices row, or
// ModelPriceMissing. store: anything with modelPrice({ vendor, model }) (the
// platform store, or a test's). Never a default price.
export async function currentPrice(store, { vendor, model }) {
  const row = store && typeof store.modelPrice === "function" ? await store.modelPrice({ vendor, model }) : null;
  if (!row) throw new ModelPriceMissing({ vendor, model });
  return row;
}

// A row as the cost arithmetic reads it: US dollars per million tokens.
// A row with no cache-read price charges cached tokens at the input price
// (the cache is never cheaper than nothing, and never billed as free).
export function perMillion(row) {
  const input = Number(row.input_usd_per_mtok);
  const output = Number(row.output_usd_per_mtok);
  const cacheRead = row.cache_read_usd_per_mtok === null || row.cache_read_usd_per_mtok === undefined ? input : Number(row.cache_read_usd_per_mtok);
  return { input, output, cacheRead };
}

// Which price a model id is charged at. A UI/UX model test id
// ("openrouter:<model>", lib/model-test.mjs) always goes through OpenRouter;
// any other id goes through the route the process uses (KARANT_MODEL_ROUTE).
export function priceKeyOf(modelId, { route = routeFromEnv() } = {}) {
  const id = String(modelId ?? "");
  if (id.startsWith(TEST_MODEL_PREFIX)) return { vendor: "openrouter", model: id.slice(TEST_MODEL_PREFIX.length) };
  return { vendor: route, model: id };
}

export const isVendor = (vendor) => MODEL_ROUTES.includes(vendor);

// When a row was recorded, as text that sorts by time: a database gives a
// Date, whose own text would sort by weekday name.
const recordedAt = (row) => (row.recorded_at instanceof Date ? row.recorded_at.toISOString() : String(row.recorded_at ?? ""));

// A store with only the price lookup, over a list of rows in model_prices'
// shape: for the evaluations' harness tests, which run at $0 with no
// database. The newest row of each (vendor, model) is its price, as in the
// database.
export function priceRowsStore(rows) {
  const list = [...(rows ?? [])];
  return Object.freeze({
    async modelPrice({ vendor, model }) {
      const matching = list.filter((row) => row.vendor === vendor && row.model === model);
      matching.sort((a, b) => recordedAt(a).localeCompare(recordedAt(b)));
      return matching.at(-1) ?? null;
    },
  });
}
