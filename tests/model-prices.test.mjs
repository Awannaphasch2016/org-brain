// Model prices live in the platform's database (model_prices, migration
// 049), the single source of truth for pricing (the owner's decision of
// 20 Dec 2026, in knowledge/decisions). The current price
// is the newest row; a model with no row fails fast with a clear error and
// no default price; prices are refreshed by hand (scripts/prices.mjs). The
// database is PGlite; the vendors' price lists are faked.
import assert from "node:assert/strict";
import test from "node:test";
import { currentPrice, missingPriceText, ModelPriceMissing, perMillion, priceKeyOf, priceRowsStore } from "../lib/model-prices.mjs";
import { MODEL_ROUTES, OPENROUTER_MODELS } from "../lib/model-route.mjs";
import { ARMS, testModelId } from "../lib/model-test-arms.mjs";
import { MIGRATIONS, SEED_MODEL_PRICES } from "../lib/platform-schema.mjs";
import harnessModels from "../harness/models.mjs";
import { describe, openRouterPin, parseArgs, refreshPrices } from "../scripts/prices.mjs";
import { platformFixture } from "./platform-harness.mjs";

const DEEPSEEK = "deepseek/deepseek-v4.1-flash-1017";
const OPUS = "anthropic/claude-opus-5.5";
// Published on neither vendor's list on 20 Dec 2026: left out of the seed.
const UNLISTED = new Set(["meta/muse-spark-1.3-contributor"]);
const rows = async (db, sql, params = []) => (await db.query(sql, params)).rows;

test("migration 049 makes model_prices append-only and seeds every model karant.ai calls, on both vendors", async () => {
  const migration = MIGRATIONS.find((entry) => entry.id === "049-model-prices");
  assert.ok(migration);
  assert.equal(MIGRATIONS.filter((entry) => entry.id.startsWith("049-")).length, 1);
  const create = migration.statements.find((statement) => /create table if not exists model_prices/.test(statement));
  assert.match(create, /vendor text not null check \(vendor in \('gateway', 'openrouter'\)\)/);
  assert.deepEqual([...MODEL_ROUTES], ["gateway", "openrouter"], "the table's vendors are the routes");

  const models = new Set([...Object.keys(OPENROUTER_MODELS), ...Object.values(harnessModels.aliases), ...ARMS.map((arm) => arm.model)]);
  for (const vendor of MODEL_ROUTES) {
    for (const model of models) {
      const seeded = SEED_MODEL_PRICES.filter((row) => row.vendor === vendor && row.model === model);
      assert.equal(seeded.length, UNLISTED.has(model) ? 0 : 1, `${vendor} ${model}`);
    }
  }
  for (const row of SEED_MODEL_PRICES) {
    assert.ok(row.input > 0 && row.output > 0 && row.cacheRead >= 0, `${row.vendor} ${row.model}`);
    assert.match(row.source, /^https:\/\/(openrouter\.ai\/api\/v1\/models\/.+\/endpoints|ai-gateway\.vercel\.sh\/v1\/models)$/);
    if (row.vendor === "openrouter") assert.equal(row.host, openRouterPin(row.model).host, `${row.model} is priced at the host it is pinned to`);
    else assert.equal(row.host, null);
  }

  const { db, store } = await platformFixture();
  const stored = await rows(db, "select vendor, model, host, input_usd_per_mtok::float8 as input, output_usd_per_mtok::float8 as output, cache_read_usd_per_mtok::float8 as cache_read, source, fetched_at from model_prices order by seq");
  assert.deepEqual(
    stored.map((row) => [row.vendor, row.model, row.host, row.input, row.output, row.cache_read, row.source, new Date(row.fetched_at).toISOString()]),
    SEED_MODEL_PRICES.map((row) => [row.vendor, row.model, row.host, row.input, row.output, row.cacheRead, row.source, new Date(row.fetchedAt).toISOString()]),
  );
  await assert.rejects(db.query("update model_prices set input_usd_per_mtok = 0", []), /append-only/);
  await assert.rejects(db.query("delete from model_prices", []), /append-only/);
  await assert.rejects(db.query("truncate model_prices", []), /append-only/);
  await assert.rejects(store.recordModelPrice({ vendor: "elsewhere", model: OPUS, input: 1, output: 1, source: "x", fetchedAt: new Date() }), "a vendor that is not a route is refused");
  await assert.rejects(store.recordModelPrice({ vendor: "gateway", model: OPUS, input: -1, output: 1, source: "x", fetchedAt: new Date() }), "a negative price is refused");

  // Applying the statements again changes nothing: the seed goes only into an empty table.
  for (const statement of migration.statements) await db.query(statement, []);
  assert.equal((await rows(db, "select count(*)::int as n from model_prices"))[0].n, SEED_MODEL_PRICES.length);
});

test("the current price is the newest row", async () => {
  const { store } = await platformFixture();
  const seeded = await currentPrice(store, { vendor: "openrouter", model: DEEPSEEK });
  assert.equal(seeded.host, "deepinfra");
  assert.deepEqual(perMillion(seeded), { input: 0.098, output: 0.294, cacheRead: 0.00294 });
  await store.recordModelPrice({ vendor: "openrouter", model: DEEPSEEK, host: "deepinfra", input: 0.1, output: 0.3, cacheRead: null, source: "https://openrouter.ai/api/v1/models/x/endpoints", fetchedAt: "2026-12-21T00:00:00Z" });
  const newer = await currentPrice(store, { vendor: "openrouter", model: DEEPSEEK });
  assert.deepEqual(perMillion(newer), { input: 0.1, output: 0.3, cacheRead: 0.1 }, "no cache price: cached tokens at the input price, never free");
  assert.deepEqual(perMillion(await currentPrice(store, { vendor: "gateway", model: DEEPSEEK })), { input: 0.3, output: 1.2, cacheRead: 0.007 }, "each vendor has its own price");
  assert.equal((await store.currentModelPrices()).length, SEED_MODEL_PRICES.length);
});

test("a missing price throws, with the message a person reads in Slack; there is no default", async () => {
  const { store } = await platformFixture();
  const text = "No price for acme/new-model on openrouter in model_prices. Run `node scripts/prices.mjs refresh`, or add the price.";
  assert.equal(missingPriceText({ vendor: "openrouter", model: "acme/new-model" }), text);
  await assert.rejects(currentPrice(store, { vendor: "openrouter", model: "acme/new-model" }), (error) => error instanceof ModelPriceMissing && error.message === text);
  await assert.rejects(currentPrice(null, { vendor: "gateway", model: OPUS }), (error) => error instanceof ModelPriceMissing && error.message === `No price for ${OPUS} on gateway in model_prices. Run \`node scripts/prices.mjs refresh\`, or add the price.`);
  await assert.rejects(currentPrice(store, { vendor: "openrouter", model: "meta/muse-spark-1.3-contributor" }), ModelPriceMissing);
});

test("a call's price key: the route's vendor, and OpenRouter for the model test's ids", () => {
  assert.deepEqual(priceKeyOf(OPUS, { route: "gateway" }), { vendor: "gateway", model: OPUS });
  assert.deepEqual(priceKeyOf(OPUS, { route: "openrouter" }), { vendor: "openrouter", model: OPUS });
  assert.deepEqual(priceKeyOf(testModelId(ARMS[0]), { route: "gateway" }), { vendor: "openrouter", model: ARMS[0].model });
});

test("a list of rows works as a price store: the newest row of each model", async () => {
  const store = priceRowsStore([
    { vendor: "gateway", model: OPUS, input_usd_per_mtok: 5, output_usd_per_mtok: 25, cache_read_usd_per_mtok: 0.5, recorded_at: "2026-12-21T00:00:00Z" },
    { vendor: "gateway", model: OPUS, input_usd_per_mtok: 4, output_usd_per_mtok: 20, cache_read_usd_per_mtok: 0.2, recorded_at: "2026-12-20T00:00:00Z" },
  ]);
  assert.equal(perMillion(await currentPrice(store, { vendor: "gateway", model: OPUS })).input, 5);
  await assert.rejects(currentPrice(store, { vendor: "openrouter", model: OPUS }), ModelPriceMissing);
});

// --- the refresh (scripts/prices.mjs) ------------------------------------------

// The vendors' public lists, per token, as they answer. prices: overrides.
function vendorFake({ openrouter = {}, gateway = {} } = {}) {
  const asked = [];
  const perToken = (perMillionValue) => String(perMillionValue / 1e6);
  const fetchImpl = async (url) => {
    asked.push(String(url));
    const json = (body) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    if (String(url) === "https://ai-gateway.vercel.sh/v1/models") {
      return json({ data: SEED_MODEL_PRICES.filter((row) => row.vendor === "gateway").map((row) => ({ id: row.model, pricing: { input: perToken(gateway[row.model]?.input ?? row.input), output: perToken(row.output), input_cache_read: perToken(row.cacheRead) } })) });
    }
    const model = String(url).match(/models\/(.+)\/endpoints$/)?.[1];
    const seeded = SEED_MODEL_PRICES.find((row) => row.vendor === "openrouter" && row.model === model);
    const extra = openrouter[model];
    if (!seeded && !extra) return new Response(JSON.stringify({ error: { message: "Not Found", code: 404 } }), { status: 404 });
    const base = { ...seeded, ...extra };
    const pin = openRouterPin(model, base.host ?? null);
    const tag = pin.quantizations.length ? `${pin.host}/${pin.quantizations[0]}` : pin.host;
    return json({
      data: {
        id: model,
        endpoints: [
          // Another host and a faster variant of the pinned one: never chosen.
          { tag: "cheaphost", quantization: "fp4", pricing: { prompt: "0.00000001", completion: "0.00000001", input_cache_read: "0" } },
          { tag: `${pin.host}/fast`, quantization: "unknown", pricing: { prompt: perToken(base.input * 2), completion: perToken(base.output * 2), input_cache_read: perToken(base.cacheRead * 2) } },
          { tag, quantization: pin.quantizations[0] ?? "unknown", pricing: { prompt: perToken(base.input), completion: perToken(base.output), input_cache_read: perToken(base.cacheRead) } },
        ],
      },
    });
  };
  return { fetchImpl, asked };
}

test("refresh writes a new row only where a price changed, and a dry run writes nothing", async () => {
  const { db, store } = await platformFixture();
  const count = async () => (await rows(db, "select count(*)::int as n from model_prices"))[0].n;
  const now = () => new Date("2026-12-21T03:00:00Z");

  const same = await refreshPrices({ store, fetchImpl: vendorFake().fetchImpl, now });
  assert.deepEqual([same.changes.length, same.unchanged.length, same.missing.length], [0, SEED_MODEL_PRICES.length, 0], "the seed is what the lists say");
  assert.equal(await count(), SEED_MODEL_PRICES.length);

  const moved = vendorFake({ openrouter: { [DEEPSEEK]: { input: 0.11 } }, gateway: { [OPUS]: { input: 4.5 } } });
  const dry = await refreshPrices({ store, fetchImpl: moved.fetchImpl, dryRun: true, now });
  assert.deepEqual(dry.changes.map((c) => [c.vendor, c.model, c.input]), [["gateway", OPUS, 4.5], ["openrouter", DEEPSEEK, 0.11]]);
  assert.equal(await count(), SEED_MODEL_PRICES.length, "a dry run writes nothing");
  assert.match(describe(dry, { dryRun: true }), /would change openrouter deepseek\/deepseek-v4\.1-flash-1017 \(host deepinfra\): input \$0\.11, output \$0\.294, cache read \$0\.00294 per million tokens; was input \$0\.098/);

  const wet = await refreshPrices({ store, fetchImpl: moved.fetchImpl, now });
  assert.equal(wet.changes.length, 2);
  assert.equal(await count(), SEED_MODEL_PRICES.length + 2, "one new row per changed price");
  const newest = await currentPrice(store, { vendor: "openrouter", model: DEEPSEEK });
  assert.equal(perMillion(newest).input, 0.11);
  assert.equal(newest.source, "https://openrouter.ai/api/v1/models/deepseek/deepseek-v4.1-flash-1017/endpoints");
  assert.equal(new Date(newest.fetched_at).toISOString(), "2026-12-21T03:00:00.000Z");
  assert.equal((await refreshPrices({ store, fetchImpl: moved.fetchImpl, now })).changes.length, 0, "running it again changes nothing");
});

test("refresh adds a model asked for, and says which prices it could not read", async () => {
  const { store } = await platformFixture();
  const fake = vendorFake({ openrouter: { "acme/new-model": { host: "acme-host", input: 1, output: 2, cacheRead: 0.1 } } });
  const result = await refreshPrices({
    store,
    fetchImpl: fake.fetchImpl,
    asked: [
      { vendor: "openrouter", model: "acme/new-model", host: "acme-host" },
      { vendor: "openrouter", model: "meta/muse-spark-1.3-contributor" },
      { vendor: "gateway", model: "acme/not-listed" },
    ],
  });
  assert.deepEqual(result.changes.map((c) => [c.vendor, c.model, c.host, c.input, c.output, c.cacheRead, c.was]), [["openrouter", "acme/new-model", "acme-host", 1, 2, 0.1, null]]);
  assert.deepEqual(result.missing.map((m) => [m.vendor, m.model]), [["openrouter", "meta/muse-spark-1.3-contributor"], ["gateway", "acme/not-listed"]]);
  assert.equal(perMillion(await currentPrice(store, { vendor: "openrouter", model: "acme/new-model" })).output, 2);
  assert.match(describe(result), /no price read for acme\/not-listed on gateway: AI Gateway's model list has no price for it/);
  await assert.rejects(refreshPrices({ store, fetchImpl: fake.fetchImpl, asked: [{ vendor: "nowhere", model: "x" }] }), /--vendor must be gateway or openrouter/);
});

test("the refresh command's arguments", () => {
  assert.deepEqual(parseArgs(["refresh", "--dry-run"]), { command: "refresh", dryRun: true, asked: [] });
  assert.deepEqual(parseArgs(["refresh", "--model", "acme/x", "--vendor", "openrouter", "--host", "acme"]).asked, [{ model: "acme/x", vendor: "openrouter", host: "acme" }]);
  assert.throws(() => parseArgs(["refresh", "--model", "acme/x"]), /needs --vendor/);
  assert.throws(() => parseArgs(["refresh", "--vendor", "gateway"]), /goes after --model/);
});
