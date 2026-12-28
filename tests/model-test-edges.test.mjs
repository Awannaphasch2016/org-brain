// The UI/UX model test's spending rules at their edges (lib/model-test.mjs):
// a call that fails, a ledger that cannot be reached, odd token counts.
import assert from "node:assert/strict";
import test from "node:test";
import { ARMS, armOfWorkflow, CAP_USD, budgetMiddleware, callCost, claimRetry, createTestModel, estimatedCost, estimateInputTokens, EXPERIMENT, MAX_RETRIES, platformLedger, reservationFor, TEST_MAX_OUTPUT_TOKENS } from "../lib/model-test.mjs";

const PRICE = { input: 1, output: 10, cacheRead: 0.1 };
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

function ledgerOf({ ok = true, settle = null } = {}) {
  const log = [];
  return {
    log,
    price: async () => PRICE,
    reserve: async (amount) => (log.push(["reserve", amount]), ok ? { ok: true } : { ok: false, reason: "the cap is reached" }),
    settle: async (entry) => {
      log.push(["settle", entry]);
      if (settle) throw settle;
    },
  };
}
const middleware = (ledger) => budgetMiddleware({ arm: ARMS[0], projectKey: "shop-1", ledger });

test("a call that fails gives its reservation back and passes the failure on", async () => {
  const ledger = ledgerOf();
  const params = { prompt: "x", maxOutputTokens: 100 };
  const fail = async () => { throw new Error("host is down"); };
  await assert.rejects(middleware(ledger).wrapGenerate({ doGenerate: fail, params }), /host is down/);
  await assert.rejects(middleware(ledger).wrapStream({ doStream: fail, params }), /host is down/);
  assert.deepEqual(ledger.log.map(([kind]) => kind), ["reserve", "settle", "reserve", "settle"]);
  for (const index of [1, 3]) {
    assert.equal(ledger.log[index][1].reserved, ledger.log[index - 1][1], "exactly what was reserved is given back");
    assert.equal(ledger.log[index][1].cost, 0);
    assert.equal(ledger.log[index][1].detail, "failed");
  }
});

test("a refused reservation sends no call, streamed or not, and settles nothing", async () => {
  const ledger = ledgerOf({ ok: false });
  const never = () => assert.fail("no call may be sent");
  await assert.rejects(middleware(ledger).wrapGenerate({ doGenerate: never, params: { prompt: "x" } }), /the cap is reached/);
  await assert.rejects(middleware(ledger).wrapStream({ doStream: never, params: { prompt: "x" } }), /the cap is reached/);
  assert.deepEqual(ledger.log.map(([kind]) => kind), ["reserve", "reserve"]);
});

test("a finished call's answer is kept when its cost cannot be recorded", async (t) => {
  const logged = t.mock.method(console, "error", () => undefined);
  const result = { usage: { inputTokens: { total: 1 }, outputTokens: { total: 1 } } };
  assert.equal(await middleware(ledgerOf({ settle: new Error("database gone") })).wrapGenerate({ doGenerate: async () => result, params: { prompt: "x" } }), result);
  assert.equal(logged.mock.callCount(), 1);
  assert.match(logged.mock.calls[0].arguments[0], /database gone/);
});

test("a call may ask for fewer output tokens than the limit, never for more", async () => {
  const { transformParams } = middleware(ledgerOf());
  const sent = async (maxOutputTokens) => (await transformParams({ params: { prompt: [], maxOutputTokens } })).maxOutputTokens;
  assert.equal(await sent(10), 10);
  assert.equal(await sent(TEST_MAX_OUTPUT_TOKENS + 1), TEST_MAX_OUTPUT_TOKENS);
  assert.equal(await sent(undefined), TEST_MAX_OUTPUT_TOKENS);
});

test("costs: cached tokens are never more than the prompt's, and a reported cost of 0 is a real cost", () => {
  near(reservationFor(PRICE, { inputTokens: 1e6, maxOutputTokens: 1e5 }), 2);
  near(estimatedCost(PRICE, { inputTokens: 1e6, cachedTokens: 5e6 }), 0.1);
  near(estimatedCost(PRICE, {}), 0);
  assert.deepEqual(callCost(PRICE, { usage: { inputTokens: 1e6, outputTokens: 5 }, providerMetadata: { openrouter: { usage: { cost: 0 } } } }), { cost: 0, estimated: false, inputTokens: 1e6, outputTokens: 5 });
  const counted = callCost(PRICE, { providerMetadata: { openrouter: { usage: { promptTokens: 1e6, completionTokens: 1e5, promptTokensDetails: { cachedTokens: 1e6 } } } } });
  near(counted.cost, 1.1);
  assert.deepEqual([counted.estimated, counted.inputTokens, counted.outputTokens], [true, 1e6, 1e5]);
});

test("a prompt that cannot be written as JSON does not stop the estimate", () => {
  assert.equal(estimateInputTokens("123456"), 2, "8 characters with the quotes");
  const loop = {};
  loop.self = loop;
  assert.equal(estimateInputTokens(loop), 0);
});

test("without a database nothing is reserved and the store is never asked for", async () => {
  const ledger = platformLedger({ platform: async () => assert.fail("no store"), databaseConfigured: () => false });
  const held = await ledger.reserve(1);
  assert.equal(held.ok, false);
  assert.match(held.reason, /not connected here/);
});

test("the ledger records a call under the experiment, with the arm's workflow and model", async () => {
  const seen = [];
  const store = { settleModelTest: async (input) => seen.push(input), recordModelTestEvent: async (input) => seen.push(input) };
  await platformLedger({ platform: async () => store, databaseConfigured: () => true }).settle({ arm: ARMS[0], projectKey: "p", reserved: 2, cost: 0.5, estimated: true, inputTokens: 3, outputTokens: 4 });
  assert.deepEqual(seen, [
    { experiment: EXPERIMENT, reserved: 2, cost: 0.5 },
    { experiment: EXPERIMENT, workflow: ARMS[0].workflow, projectKey: "p", kind: "call", model: ARMS[0].model, costUsd: 0.5, inputTokens: 3, outputTokens: 4, costEstimated: true, detail: "" },
  ]);
});

test("a retry counts money held by running calls against the cap, and a refused one is not recorded", async () => {
  const recorded = [];
  const storeWith = (used, committed_usd, reserved_usd) => ({ modelTestRetries: async () => used, modelTestBudget: async () => ({ committed_usd, reserved_usd }), recordModelTestEvent: async (event) => recorded.push(event) });
  const claim = (store) => claimRetry({ store, workflow: ARMS[0].workflow, projectKey: "p", reason: null });
  assert.equal((await claim(storeWith(0, CAP_USD - 1, 1))).retry, false);
  assert.equal((await claim(storeWith(MAX_RETRIES, 0, 0))).retry, false);
  assert.deepEqual(recorded, []);
  // Postgres numerics arrive as text.
  assert.deepEqual(await claim(storeWith(0, String(CAP_USD - 1), "0.5")), { retry: true, attempt: 2, of: MAX_RETRIES + 1 });
  assert.deepEqual(recorded, [{ experiment: EXPERIMENT, workflow: ARMS[0].workflow, projectKey: "p", kind: "retry", model: ARMS[0].model, detail: "" }]);
});

test("any other model id or workflow is not the test's", () => {
  assert.equal(createTestModel("claude-anything", { ledger: ledgerOf() }), null);
  assert.equal(createTestModel("openrouter:unknown/model", { ledger: ledgerOf() }), null);
  assert.equal(armOfWorkflow("uiux"), null);
});
