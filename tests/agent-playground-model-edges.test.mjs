// The Agent Playground's paid calls (lib/agent-playground-model.ts): what
// each call holds from the cap and what it settles, with a fake provider and
// a fake store. No call leaves the process.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { PLAYGROUND_EXPERIMENT, PLAYGROUND_MODELS } from "../lib/agent-playground.mjs";

// The module names ./harness-runtime.js only to load the production provider,
// which this test replaces with its own.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./harness-runtime.js") return { url: "data:text/javascript,export const DEFAULT_MODEL = null;", shortCircuit: true };
    if (specifier.startsWith(".") && specifier.endsWith(".js")) {
      const typed = new URL(specifier.replace(/\.js$/, ".ts"), context.parentURL);
      if (existsSync(typed)) return next(typed.href, context);
    }
    return next(specifier, context);
  },
});
const { reservedCallModel } = await import("../lib/agent-playground-model.ts");

const MODEL = Object.keys(PLAYGROUND_MODELS)[0];
const CALL = { agent: "srs-writer", model: MODEL, system: "s", messages: [{ role: "user", content: "hello" }] };

function setup(t, { answer, budget = {}, price = { input_usd_per_mtok: 1, output_usd_per_mtok: 2, cache_read_usd_per_mtok: null }, settle = () => {} } = {}) {
  const log = { reserved: [], settled: [], calls: [] };
  const store = {
    modelPrice: async () => price,
    reserveModelTest: async (entry) => (log.reserved.push(entry), budget),
    modelTestBudget: async () => ({ committed_usd: 9.5, reserved_usd: 0.25 }),
    settleModelTest: async (entry) => {
      log.settled.push(entry);
      settle(log.settled.length);
    },
  };
  const before = globalThis.AI_SDK_DEFAULT_PROVIDER;
  t.after(() => { globalThis.AI_SDK_DEFAULT_PROVIDER = before; });
  globalThis.AI_SDK_DEFAULT_PROVIDER = {
    languageModel: (modelId) => ({
      specificationVersion: "v4", provider: "fake", modelId, supportedUrls: {},
      doGenerate: async (params) => (log.calls.push({ modelId, params }), answer()),
    }),
  };
  return { call: reservedCallModel({ store }), log };
}
const answered = (cost) => () => ({
  content: [{ type: "text", text: "done" }],
  finishReason: { unified: "stop", raw: "stop" },
  usage: { inputTokens: { total: 1000, noCache: 1000, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 500, text: 500, reasoning: 0 } },
  warnings: [],
  ...(cost === undefined ? {} : { providerMetadata: { openrouter: { usage: { cost } } } }),
});

test("a call holds what it could cost, then settles with the cost the provider reported", async (t) => {
  const { call, log } = setup(t, { answer: answered(0.03) });
  assert.deepEqual(await call(CALL), { text: "done", costUsd: 0.03, inputTokens: 1000, outputTokens: 500 });
  assert.equal(log.reserved.length, 1);
  assert.ok(log.reserved[0].amount > 0);
  assert.deepEqual(log.settled, [{ experiment: PLAYGROUND_EXPERIMENT, reserved: log.reserved[0].amount, cost: 0.03 }]);
  assert.equal(log.calls[0].modelId, PLAYGROUND_MODELS[MODEL].model);
  assert.equal(log.calls[0].params.headers["x-title"], "playground:srs-writer", "the cost report tells playground calls apart by this name");
});

test("a call whose cost was not reported settles with the cost of its tokens", async (t) => {
  const { call, log } = setup(t, { answer: answered() });
  assert.equal((await call(CALL)).costUsd, 0.002);
  assert.equal(log.settled[0].cost, 0.002);
});

test("a call over the cap is not sent and settles nothing", async (t) => {
  const { call, log } = setup(t, { answer: answered(0.03), budget: null });
  await assert.rejects(call(CALL), /\$9\.50 is spent and \$0\.25 is held/);
  assert.deepEqual([log.calls.length, log.settled.length], [0, 0]);
});

test("a call that failed releases what it held", async (t) => {
  const { call, log } = setup(t, { answer: () => { throw new Error("refused"); } });
  await assert.rejects(call(CALL), /refused/);
  assert.deepEqual(log.settled.map(({ reserved, cost }) => [reserved, cost]), [[log.reserved[0].amount, 0]]);
});

test("a paid call whose cost could not be recorded is never released as free", async (t) => {
  const { call, log } = setup(t, { answer: answered(0.03), settle: (time) => { if (time === 1) throw new Error("database down"); } });
  await assert.rejects(call(CALL), /database down/);
  assert.deepEqual(log.settled.map((entry) => entry.cost), [0.03], "its reservation stays held");
});

test("an unknown model, a model without a price and a missing provider each send nothing", async (t) => {
  const unknown = setup(t, { answer: answered(0) });
  await assert.rejects(unknown.call({ ...CALL, model: "none" }), /no playground model none/);
  const unpriced = setup(t, { answer: answered(0), price: null });
  await assert.rejects(unpriced.call(CALL), { name: "ModelPriceMissing" });
  const bare = setup(t, { answer: answered(0) });
  globalThis.AI_SDK_DEFAULT_PROVIDER = undefined;
  await assert.rejects(bare.call(CALL), /provider is not installed/);
  for (const { log } of [unknown, unpriced, bare]) assert.deepEqual([log.calls.length, log.reserved.length], [0, 0]);
});
