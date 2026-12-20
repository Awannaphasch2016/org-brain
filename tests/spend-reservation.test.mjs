// W2-3: spend reservation in production (lib/spend-reservation.mjs); the cap is CD-052.
// Acceptance: no paid call without a reservation id; unknown cost is null,
// not 0. Model prices: every call is priced from model_prices; a model with no
// price is refused before it is sent. The ledger is a real Postgres in the process (PGlite); model calls
// go to a fake OpenRouter through its real AI SDK provider.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { generateText, streamText } from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import {
  capReached,
  chargeOf,
  estimateCall,
  isReserved,
  periodEnd,
  RESERVED_OUTPUT_TOKENS,
  reservedModel,
  reservingProvider,
  SPEND_CAP_USD,
  spendCapKey,
  SpendCapReached,
  spendLedger,
  spendPeriodOf,
  SpendReservationRefused,
} from "../lib/spend-reservation.mjs";
import { MAX_OUTPUT_TOKENS } from "../lib/model-route.mjs";
import { ModelPriceMissing } from "../lib/model-prices.mjs";
import { ARMS, testModelId } from "../lib/model-test-arms.mjs";
import { startStepRun } from "../lib/step-runs.mjs";
import { startDesignRun } from "../lib/design-runs.mjs";
import { getWaiting } from "../lib/web-waiting.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const NOW = new Date("2026-12-19T12:00:00Z");
const PERIOD = "2026-12";
const DEEPSEEK = "deepseek/deepseek-v4.1-flash-1017";
const OPUS = "anthropic/claude-opus-5.5";
const UNPRICED = "acme/unpriced-1";
// The seeded OpenRouter prices (migration 049), per million tokens.
const DEEPSEEK_PRICE = { input: 0.098, output: 0.294, cacheRead: 0.00294 };
const OPUS_PRICE = { input: 4, output: 20, cacheRead: 0.2 };
// A ledger for tests that do not reach the database: every model priced as DeepSeek.
const pricedAsDeepseek = async () => DEEPSEEK_PRICE;

// One fake OpenRouter answer per call. cost: what OpenRouter reports, or null for none.
function openRouterFake({ cost = 0.0123, stream = false, status = 200 } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    const body = JSON.parse(String(init?.body ?? "{}"));
    calls.push({ url: String(url), body });
    if (status !== 200) return new Response(JSON.stringify({ error: { message: "upstream down", code: status } }), { status, headers: { "content-type": "application/json" } });
    const usage = { prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1200, ...(cost === null ? {} : { cost }) };
    if (stream) {
      const chunks = [
        { id: "gen-test", provider: "Test", model: body.model, object: "chat.completion.chunk", created: 1765000000, choices: [{ index: 0, delta: { role: "assistant", content: "ok" }, finish_reason: null }] },
        { id: "gen-test", provider: "Test", model: body.model, object: "chat.completion.chunk", created: 1765000000, choices: [{ index: 0, delta: {}, finish_reason: "stop" }], usage },
      ];
      return new Response(chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") + "data: [DONE]\n\n", { status: 200, headers: { "content-type": "text/event-stream" } });
    }
    const reply = { id: "gen-test", provider: "Test", model: body.model, object: "chat.completion", created: 1765000000, choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "ok" } }], usage };
    return new Response(JSON.stringify(reply), { status: 200, headers: { "content-type": "application/json" } });
  };
  return { fetch, calls };
}

async function setUp() {
  const fixture = await platformFixture();
  const ledger = spendLedger({ store: async () => fixture.store, databaseConfigured: () => true, now: () => NOW, route: () => "openrouter", log: () => {} });
  return { ...fixture, ledger };
}

const openRouterModel = (id, fake) => createOpenRouter({ apiKey: "test-key", fetch: fake.fetch }).chat(id);
const rows = async (db, sql, params = []) => (await db.query(sql, params)).rows;

// --- the rules -----------------------------------------------------------------

test("the cap is the owner's $40 per calendar month (UTC), one number", () => {
  assert.equal(SPEND_CAP_USD, 40);
  assert.equal(spendPeriodOf(new Date("2026-12-31T23:59:59Z")), "2026-12");
  assert.equal(spendPeriodOf(new Date("2027-01-01T00:00:00Z")), "2027-01");
  assert.equal(periodEnd("2026-12"), "2027-01-01T00:00:00.000Z");
  assert.equal(capReached({ opening_usd: 5, charged_usd: 30, held_usd: 4.99 }), false);
  assert.equal(capReached({ opening_usd: 5, charged_usd: 30, held_usd: 5 }), true);
});

test("a call reserves every token it may write at its model's price; there is no estimate without a price", () => {
  assert.equal(RESERVED_OUTPUT_TOKENS, MAX_OUTPUT_TOKENS, "one number for the most a call may write");
  const priced = estimateCall(DEEPSEEK_PRICE, { prompt: "x".repeat(4000) }); // 4,002 characters with its quotes: 1,001 tokens
  assert.equal(priced.basis, "price_table");
  assert.ok(Math.abs(priced.estimateUsd - (1001 * DEEPSEEK_PRICE.input + RESERVED_OUTPUT_TOKENS * DEEPSEEK_PRICE.output) / 1e6) < 1e-12);
  assert.throws(() => estimateCall(null, { prompt: "hi" }), /needs its model's price/);
  assert.throws(() => estimateCall({ input: Number.NaN, output: 1 }, {}), /needs its model's price/);
});

test("the ledger prices a call from model_prices on the route's vendor; a model test id on OpenRouter", async () => {
  const { store } = await setUp();
  const on = (route) => spendLedger({ store: async () => store, databaseConfigured: () => true, route: () => route, log: () => {} });
  assert.deepEqual(await on("openrouter").price(DEEPSEEK), DEEPSEEK_PRICE);
  assert.deepEqual(await on("gateway").price(DEEPSEEK), { input: 0.3, output: 1.2, cacheRead: 0.007 });
  assert.deepEqual(await on("gateway").price(testModelId(ARMS[0])), DEEPSEEK_PRICE, "the model test always goes through OpenRouter");
  await assert.rejects(on("openrouter").price(UNPRICED), (error) => {
    assert.ok(error instanceof ModelPriceMissing);
    assert.equal(error.message, `No price for ${UNPRICED} on openrouter in model_prices. Run \`node scripts/prices.mjs refresh\`, or add the price.`);
    return true;
  });
  await assert.rejects(spendLedger({ store: async () => assert.fail("no store"), databaseConfigured: () => false }).price(DEEPSEEK), SpendReservationRefused);
});

test("unknown cost is null, not 0: it is charged at an estimate from tokens, else at the whole reservation", () => {
  assert.deepEqual(chargeOf(DEEPSEEK_PRICE, { providerMetadata: { openrouter: { usage: { cost: 0.02 } } } }, 1), { actualUsd: 0.02, chargedUsd: 0.02, basis: "reported" });
  assert.deepEqual(chargeOf(OPUS_PRICE, { providerMetadata: { gateway: { cost: "0.5" } } }, 1), { actualUsd: 0.5, chargedUsd: 0.5, basis: "reported" });
  const byTokens = chargeOf(DEEPSEEK_PRICE, { usage: { inputTokens: { total: 1_000_000 }, outputTokens: { total: 1_000_000 } }, providerMetadata: {} }, 1);
  assert.equal(byTokens.actualUsd, null);
  assert.equal(byTokens.basis, "tokens");
  assert.ok(byTokens.chargedUsd > 0);
  assert.deepEqual(chargeOf(OPUS_PRICE, { usage: {} }, 1), { actualUsd: null, chargedUsd: 1, basis: "reservation" }, "no tokens reported: the whole reservation");
  assert.deepEqual(chargeOf(DEEPSEEK_PRICE, null, 0.07), { actualUsd: null, chargedUsd: 0.07, basis: "reservation" });
});

// --- the ledger ----------------------------------------------------------------

test("the ledger holds reservations within the cap, refuses past it, and settles each once", async () => {
  const { db, ledger } = await setUp();
  const first = await ledger.reserve({ model: OPUS, estimateUsd: 24, basis: "price_table", projectKey: "p1", orgKey: "acme" });
  assert.equal(first.ok, true);
  assert.match(first.reservationId, /^[0-9a-f-]{36}$/);
  const second = await ledger.reserve({ model: OPUS, estimateUsd: 16, basis: "price_table" });
  assert.equal(second.ok, true, "exactly the cap is allowed");
  const third = await ledger.reserve({ model: DEEPSEEK, estimateUsd: 0.01, basis: "price_table" });
  assert.equal(third.ok, false);
  assert.equal(third.capReached, true);
  assert.match(third.reason, /spend cap is reached.*\$40\.00 in 2026-12/);
  assert.deepEqual(await ledger.standing(), { period: PERIOD, opening_usd: 0, opening_unpriced_calls: 0, held_usd: 40, charged_usd: 0 });

  // Settled with a known cost, then with an unknown one, then released.
  assert.equal(await ledger.settle(first.reservationId, { actualUsd: 3, chargedUsd: 3, basis: "reported" }), true);
  assert.equal(await ledger.settle(first.reservationId, { actualUsd: 9, chargedUsd: 9, basis: "reported" }), false, "a reservation is settled once");
  assert.equal(await ledger.release(first.reservationId), false);
  const fourth = await ledger.reserve({ model: OPUS, estimateUsd: 1, basis: "price_table" });
  assert.equal(fourth.ok, true, "settling for less frees the rest");
  assert.equal(await ledger.settle(second.reservationId, { actualUsd: null, chargedUsd: 16, basis: "reservation" }), true);
  assert.equal(await ledger.release(fourth.reservationId, "failed"), true);
  assert.deepEqual(await ledger.standing(), { period: PERIOD, opening_usd: 0, opening_unpriced_calls: 0, held_usd: 0, charged_usd: 19 });

  const ledgerRows = await rows(db, "select kind, follows is not null as follows, estimate_usd::float8 as estimate, actual_usd::float8 as actual, charged_usd::float8 as charged, charge_basis from spend_reservations order by seq");
  assert.deepEqual(ledgerRows.map((row) => row.kind), ["reserve", "reserve", "refuse", "settle", "reserve", "settle", "release"]);
  const unknown = ledgerRows.find((row) => row.kind === "settle" && row.charge_basis === "reservation");
  assert.equal(unknown.actual, null, "an unknown cost is stored as null, never 0");
  assert.equal(unknown.charged, 16);
  // The running figures are the ledger's sums.
  const sums = (await rows(db, `select
      coalesce(sum(r.estimate_usd) filter (where r.kind = 'reserve' and not exists (select 1 from spend_reservations c where c.follows = r.id)), 0)::float8 as held,
      coalesce(sum(r.charged_usd) filter (where r.kind in ('settle', 'release')), 0)::float8 as charged
    from spend_reservations r where r.period = $1`, [PERIOD]))[0];
  assert.deepEqual(sums, { held: 0, charged: 19 });
});

test("the ledger is append-only", async () => {
  const { db, ledger } = await setUp();
  await ledger.reserve({ model: OPUS, estimateUsd: 1, basis: "price_table" });
  await assert.rejects(db.query("update spend_reservations set estimate_usd = 0", []), /append-only/);
  await assert.rejects(db.query("delete from spend_reservations", []), /append-only/);
  await assert.rejects(db.query("truncate spend_reservations cascade", []), /append-only/);
  await assert.rejects(db.query("insert into spend_reservations (kind, period, cap_usd) values ('reserve', $1, 20)", [PERIOD]), "a reservation needs its estimate");
  await assert.rejects(db.query("insert into spend_reservations (kind, period, cap_usd, charged_usd, charge_basis) values ('settle', $1, 20, 0, 'reported')", [PERIOD]), "a settlement follows a reservation");
});

test("the first period opens with the month's model calls recorded before the ledger, unpriced ones counted, not priced at 0", async () => {
  const { store, ledger } = await setUp();
  await store.recordModelCall({ agent: "specification", model: DEEPSEEK, status: "ok", costUsd: 35, at: "2026-12-03T00:00:00Z" });
  await store.recordModelCall({ agent: "specification", model: OPUS, status: "ok", costUsd: null, at: "2026-12-04T00:00:00Z" });
  await store.recordModelCall({ agent: "specification", model: DEEPSEEK, status: "ok", costUsd: 30, at: "2026-11-30T23:00:00Z" });
  const refused = await ledger.reserve({ model: OPUS, estimateUsd: 6, basis: "price_table" });
  assert.equal(refused.ok, false, "$35 spent before the ledger + $6 would pass $40");
  assert.deepEqual(await ledger.standing(), { period: PERIOD, opening_usd: 35, opening_unpriced_calls: 1, held_usd: 0, charged_usd: 0 });
  assert.equal((await ledger.reserve({ model: OPUS, estimateUsd: 5, basis: "price_table" })).ok, true);
});

test("without the platform's database no call gets a reservation (fail closed)", async () => {
  const ledger = spendLedger({ store: async () => assert.fail("no store without a database"), databaseConfigured: () => false });
  const held = await ledger.reserve({ model: DEEPSEEK, estimateUsd: 0.01, basis: "price_table" });
  assert.equal(held.ok, false);
  assert.match(held.reason, /not connected/);
  const refusedAmount = await (await setUp()).ledger.reserve({ model: OPUS, estimateUsd: Number.NaN, basis: "price_table" });
  assert.equal(refusedAmount.ok, false, "an unknown amount is not reserved as 0");
});

// --- every model call ---------------------------------------------------------------

test("a call is sent only with a reservation id, and is settled with its reported cost", async () => {
  const { db, ledger } = await setUp();
  const fake = openRouterFake({ cost: 0.0123 });
  const model = reservedModel(openRouterModel(DEEPSEEK, fake), { modelId: DEEPSEEK, ledger, scope: () => ({ organization: "acme", projectKey: "shop-1" }) });
  assert.equal(isReserved(model), true);
  assert.equal(reservedModel(model, { modelId: DEEPSEEK, ledger }), model, "never wrapped twice");
  const result = await generateText({ model, prompt: "Say ok." });
  assert.equal(result.text, "ok");
  assert.equal(fake.calls.length, 1);
  const ledgerRows = await rows(db, "select kind, model, org_key, project_key, estimate_basis, actual_usd::float8 as actual, charge_basis from spend_reservations order by seq");
  assert.deepEqual(ledgerRows.map((row) => [row.kind, row.model, row.org_key, row.project_key]), [["reserve", DEEPSEEK, "acme", "shop-1"], ["settle", DEEPSEEK, "acme", "shop-1"]]);
  assert.equal(ledgerRows[0].estimate_basis, "price_table");
  assert.deepEqual([ledgerRows[1].actual, ledgerRows[1].charge_basis], [0.0123, "reported"]);
  const standing = await ledger.standing();
  assert.equal(standing.held_usd, 0);
  assert.ok(Math.abs(standing.charged_usd - 0.0123) < 1e-9);
});

test("a streamed call is settled when its stream ends; one with no reported cost stays unknown and is charged an estimate", async () => {
  const { db, ledger } = await setUp();
  const fake = openRouterFake({ cost: null, stream: true });
  const model = reservedModel(openRouterModel(OPUS, fake), { modelId: OPUS, ledger });
  const result = streamText({ model, prompt: "Say ok." });
  assert.equal(await result.text, "ok");
  const settled = (await rows(db, "select actual_usd, charged_usd::float8 as charged, charge_basis from spend_reservations where kind = 'settle'"))[0];
  assert.equal(settled.actual_usd, null);
  assert.equal(settled.charge_basis, "tokens", "no reported cost: charged its tokens at its price");
  assert.ok(Math.abs(settled.charged - (1000 * OPUS_PRICE.input + 200 * OPUS_PRICE.output) / 1e6) < 1e-9);
});

test("a model with no price is refused before it is sent: no reservation, no model call, and the error says how to add the price", async () => {
  const { db, ledger } = await setUp();
  const fake = openRouterFake();
  const model = reservedModel(openRouterModel(UNPRICED, fake), { modelId: UNPRICED, ledger });
  const expected = `No price for ${UNPRICED} on openrouter in model_prices. Run \`node scripts/prices.mjs refresh\`, or add the price.`;
  const missing = (error) => [error, error?.cause, error?.lastError, error?.errors?.[0]].find((entry) => entry instanceof ModelPriceMissing);
  await assert.rejects(generateText({ model, prompt: "Say ok.", maxRetries: 0 }), (error) => {
    assert.ok(missing(error), `got ${error?.name}: ${error?.message}`);
    assert.equal(missing(error).message, expected);
    return true;
  });
  // A stream reports its error to onError (eve streams every call).
  let streamed = null;
  await streamText({ model, prompt: "Say ok.", maxRetries: 0, onError: ({ error }) => (streamed = error) }).consumeStream();
  assert.equal(missing(streamed)?.message, expected);
  assert.equal(fake.calls.length, 0, "nothing was sent");
  assert.equal((await rows(db, "select count(*)::int as n from spend_reservations"))[0].n, 0, "nothing was reserved, at no default amount");
});

test("a call that fails before the provider answers releases its reservation", async () => {
  const { db, ledger } = await setUp();
  const fake = openRouterFake({ status: 500 });
  const model = reservedModel(openRouterModel(DEEPSEEK, fake), { modelId: DEEPSEEK, ledger });
  await assert.rejects(generateText({ model, prompt: "Say ok.", maxRetries: 0 }));
  assert.deepEqual((await rows(db, "select kind from spend_reservations order by seq")).map((row) => row.kind), ["reserve", "release"]);
  assert.deepEqual(await ledger.standing(), { period: PERIOD, opening_usd: 0, opening_unpriced_calls: 0, held_usd: 0, charged_usd: 0 });
});

test("at the cap no call is sent: it fails with budget_exhausted, and the owner is asked once", async () => {
  const { store, db, ledger, internal } = await setUp();
  assert.equal((await ledger.reserve({ model: OPUS, estimateUsd: 39.99, basis: "price_table" })).ok, true);
  const fake = openRouterFake();
  const model = reservedModel(openRouterModel(OPUS, fake), { modelId: OPUS, ledger });
  for (let i = 0; i < 2; i++) {
    await assert.rejects(generateText({ model, prompt: "Say ok.", maxRetries: 0 }), (error) => {
      const cause = error instanceof SpendCapReached ? error : error?.cause ?? error?.lastError ?? error?.errors?.[0];
      assert.ok(cause instanceof SpendCapReached, `got ${error?.name}: ${error?.message}`);
      assert.equal(cause.stopReason, "budget_exhausted");
      return true;
    });
  }
  assert.equal(fake.calls.length, 0, "nothing was sent");
  const asked = await store.obligationsOf({ orgId: internal.id, state: "open" });
  assert.deepEqual(asked.map((o) => [o.key, o.kind, o.discharger_kind, o.claimant]), [[spendCapKey(PERIOD), "decision", "person", "platform:spend-cap"]]);
  assert.equal(new Date(asked[0].due_at).toISOString(), "2027-01-01T00:00:00.000Z");
  assert.equal((await rows(db, "select count(*)::int as n from spend_reservations where kind = 'refuse'"))[0].n, 2, "each refusal is in the ledger");
});

test("a ledger that cannot reserve refuses the call: it is never sent unchecked", async () => {
  const fake = openRouterFake();
  const broken = { price: pricedAsDeepseek, reserve: async () => { throw new Error("database down"); }, settle: async () => {}, release: async () => {} };
  const model = reservedModel(openRouterModel(DEEPSEEK, fake), { modelId: DEEPSEEK, ledger: broken });
  await assert.rejects(generateText({ model, prompt: "Say ok.", maxRetries: 0 }), /No spend reservation could be made/);
  const noId = { price: pricedAsDeepseek, reserve: async () => ({ ok: true }), settle: async () => {}, release: async () => {} };
  await assert.rejects(generateText({ model: reservedModel(openRouterModel(DEEPSEEK, fake), { modelId: DEEPSEEK, ledger: noId }), prompt: "Say ok.", maxRetries: 0 }), (error) => (error instanceof SpendReservationRefused || error?.cause instanceof SpendReservationRefused || /No spend reservation was made/.test(String(error?.message))));
  const unreadable = { price: async () => { throw new Error("database down"); }, reserve: async () => assert.fail("no reservation without a price"), settle: async () => {}, release: async () => {} };
  await assert.rejects(generateText({ model: reservedModel(openRouterModel(DEEPSEEK, fake), { modelId: DEEPSEEK, ledger: unreadable }), prompt: "Say ok.", maxRetries: 0 }), /price could not be read/);
  assert.equal(fake.calls.length, 0);
});

test("the default provider gives every model it resolves a reservation, the model test's included", async () => {
  const fake = openRouterFake();
  const base = { languageModel: (id) => openRouterModel(id, fake), textEmbeddingModel: () => "embedding" };
  const reserved = [];
  const ledger = { price: pricedAsDeepseek, reserve: async (call) => (reserved.push(call.model), { ok: true, reservationId: "00000000-0000-0000-0000-000000000001" }), settle: async () => true, release: async () => true };
  const testId = testModelId(ARMS[0]);
  const provider = reservingProvider(base, { ledger, resolve: (id) => (id === testId ? openRouterModel(ARMS[0].model, fake) : null) });
  assert.equal(reservingProvider(provider, { ledger }), provider, "never wrapped twice");
  assert.equal(provider.textEmbeddingModel(), "embedding", "everything else is as it was");
  assert.equal(isReserved(provider.languageModel(DEEPSEEK)), true);
  await generateText({ model: provider.languageModel(DEEPSEEK), prompt: "a" });
  await generateText({ model: provider.languageModel(testId), prompt: "b" });
  assert.deepEqual(reserved, [DEEPSEEK, testId]);
  const callable = Object.assign((id) => openRouterModel(id, fake), { languageModel: (id) => openRouterModel(id, fake) });
  assert.equal(isReserved(reservingProvider(callable, { ledger })(OPUS)), true, "AI Gateway's callable provider too");
});

// The one place: no code but these makes a model of its own, every file that
// calls a model does so in a process that installs the reserved provider,
// and lib/harness-runtime.ts installs it after the route.
const MODEL_MAKERS = /\b(createOpenRouter|createAnthropic|createOpenAI|createGateway|createGoogleGenerativeAI)\s*\(|\bgateway\s*\(\s*["'`]|\.chat\s*\(\s*(arm\.model|name)/;
const MODEL_CALLS = /\b(generateText|streamText|generateObject|streamObject)\s*\(/;
const MAY_MAKE_MODELS = new Set(["lib/model-route.mjs", "lib/model-test.mjs", "lib/spend-reservation.mjs"]);

async function sourceFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (["node_modules", ".eve", ".vercel", "generated", "dist"].includes(entry.name) || entry.name.startsWith(".")) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await sourceFiles(path)));
    else if (/\.(mjs|js|ts|tsx)$/.test(entry.name) && !/\.test\.mjs$/.test(entry.name)) out.push(path);
  }
  return out;
}

test("every paid model call path goes through the reserved provider (scan of the call sites)", async () => {
  const files = [];
  for (const dir of ["lib", "agents", "harness", "scripts", "platform"]) files.push(...(await sourceFiles(join(ROOT, dir)).catch(() => [])));
  assert.ok(files.length > 50);
  const makers = [];
  const callers = [];
  for (const file of files) {
    const text = await readFile(file, "utf8");
    const rel = relative(ROOT, file);
    if (MODEL_MAKERS.test(text) && !MAY_MAKE_MODELS.has(rel)) makers.push(rel);
    if (MODEL_CALLS.test(text.replace(/^\s*\/\/.*$/gm, ""))) callers.push({ rel, installs: /harness-runtime(\.js|\.ts)?["']/.test(text) });
  }
  assert.deepEqual(makers, [], "a model made outside the reserved provider would bypass the spend cap");
  assert.deepEqual(callers.filter((caller) => !caller.installs).map((caller) => caller.rel), [], "a file that calls a model loads lib/harness-runtime.ts, which installs the reserved provider");
  const runtime = await readFile(join(ROOT, "lib/harness-runtime.ts"), "utf8");
  assert.ok(runtime.indexOf("installModelRoute();") < runtime.indexOf("installReservedModels();"), "the route is installed first, then reserved");
  assert.match(runtime, /AI_SDK_DEFAULT_PROVIDER = reservingProvider\(/);
  assert.match(runtime, /return reservedModel\(testModel\(id\)/, "a test model selected directly is reserved too");
  const route = await readFile(join(ROOT, "lib/model-route.mjs"), "utf8");
  assert.equal((route.match(/AI_SDK_DEFAULT_PROVIDER = /g) ?? []).length, 1, "the route sets the provider in one place, which harness-runtime then wraps");
});

// --- runs ---------------------------------------------------------------------------

const settings = { task: "trig_0step", token: "start-key", base: "https://karant.example" };
const fixedRandom = (size) => Buffer.alloc(size, 9);

test("at the cap no step run or design run starts: each stops with budget_exhausted, and the routine is not fired", async () => {
  const { store, db } = await setUp();
  await store.reserveSpend({ period: spendPeriodOf(new Date()), capUsd: SPEND_CAP_USD, model: OPUS, estimateUsd: SPEND_CAP_USD, basis: "price_table" });
  let fired = 0;
  const fetchImpl = async () => (fired++, { ok: true, status: 200, json: async () => ({ claude_code_session_url: "https://claude.ai/code/session_1" }) });
  await assert.rejects(startStepRun({ store, settings, projectKey: "p1", stage: "srs", fetchImpl, random: fixedRandom }), SpendCapReached);
  await assert.rejects(startDesignRun({ store, settings, projectKey: "p1", fetchImpl, random: fixedRandom }), SpendCapReached);
  assert.equal(fired, 0);
  const runs = await rows(db, "select kind, status, stop_reason, legacy_status from runs order by kind");
  assert.deepEqual(runs.map((run) => [run.kind, run.status, run.stop_reason, run.legacy_status]), [["design", "stopped", "budget_exhausted", "over-budget"], ["step", "stopped", "budget_exhausted", "over-budget"]]);
});

test("with room under the cap a step run starts as before", async () => {
  const { store } = await setUp();
  let fired = 0;
  const fetchImpl = async () => (fired++, { ok: true, status: 200, json: async () => ({ claude_code_session_url: "https://claude.ai/code/session_1" }) });
  const run = await startStepRun({ store, settings, projectKey: "p1", stage: "srs", fetchImpl, random: fixedRandom });
  assert.equal(run.status, "started");
  assert.equal(fired, 1);
});

// --- what the owner sees ------------------------------------------------------------

test("the owner's Waiting on you lists the spend cap; a member does not see it", async () => {
  const { store, ledger, client } = await setUp();
  await store.linkIdentity({ userId: (await store.userByIdentity({ provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0CFRUV378D" })).id, provider: "clerk", tenant: "https://clerk.example", externalId: "user_owner" });
  await ledger.reserve({ model: OPUS, estimateUsd: 40, basis: "price_table" });
  await ledger.reserve({ model: OPUS, estimateUsd: 1, basis: "price_table" });
  const person = (id) => ({ identity: { provider: "clerk", tenant: "https://clerk.example", externalId: id } });
  const owner = await getWaiting(store, person("user_owner"), { now: NOW });
  assert.equal(owner.status, 200);
  const items = owner.body.items.filter((item) => item.kind === "spend_cap");
  assert.equal(items.length, 1);
  assert.match(items[0].summary, /spend cap of \$40 for 2026-12 is reached/);
  assert.equal(items[0].state, "open");
  const member = await store.createUser({ displayName: "Mali" });
  await store.linkIdentity({ userId: member.id, provider: "clerk", tenant: "https://clerk.example", externalId: "user_mali" });
  await store.addMember({ orgId: client.id, userId: member.id });
  assert.deepEqual((await getWaiting(store, person("user_mali"), { now: NOW })).body.items.filter((item) => item.kind === "spend_cap"), []);
});
