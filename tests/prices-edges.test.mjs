// The edges of the price refresh (scripts/prices.mjs): which endpoint is read,
// a price a list leaves empty, a list that does not answer, and arguments that
// leave a value out. No network and no database: both are faked.
import assert from "node:assert/strict";
import test from "node:test";
import { describe, gatewayPrice, openRouterPin, openRouterPrice, parseArgs, refreshPrices } from "../scripts/prices.mjs";

const endpoint = (tag, prompt, extra = {}) => ({ tag, quantization: "unknown", pricing: { prompt, completion: "0.000002", input_cache_read: "0.0000001" }, ...extra });
const listOf = (...endpoints) => ({ data: { endpoints } });
const row = (values) => ({ vendor: "gateway", model: "acme/x", host: null, input_usd_per_mtok: "1", output_usd_per_mtok: "2", cache_read_usd_per_mtok: "0.1", ...values });

function fakeStore(rows) {
  const written = [];
  return { written, currentModelPrices: async () => rows, recordModelPrice: async (price) => void written.push(price) };
}
const answers = (body, status = 200) => {
  const asked = [];
  return { asked, fetchImpl: async (url) => (asked.push(url), { ok: status === 200, status, json: async () => body }) };
};

test("the pinned host's own endpoint is read, and two other variants are not guessed between", () => {
  const pin = { host: "acme", quantizations: [] };
  assert.equal(openRouterPrice(listOf(endpoint("acme/fast", "0.000009"), endpoint("acme", "0.000001")), pin).input, 1);
  assert.equal(openRouterPrice(listOf(endpoint("acme/global", "0.000003"), endpoint("other", "0.000001")), pin).input, 3, "one variant only: that one");
  assert.equal(openRouterPrice(listOf(endpoint("acme/fast", "0.000009"), endpoint("acme/flex", "0.000001")), pin), null);
  assert.equal(openRouterPrice(listOf(endpoint("acmecorp/global", "0.000003")), pin), null, "a host whose name only starts the same is another host");
  assert.equal(openRouterPrice({}, pin), null);
});

test("a pinned quantization is never priced at another one", () => {
  const pin = { host: "acme", quantizations: ["fp8"] };
  assert.equal(openRouterPrice(listOf(endpoint("acme/fp4", "0.000001", { quantization: "fp4" }), endpoint("acme/fp8", "0.000005", { quantization: "fp8" })), pin).input, 5);
  assert.equal(openRouterPrice(listOf(endpoint("acme/fp4", "0.000001", { quantization: "fp4" })), pin), null);
});

test("a price the list leaves empty is no price, and a price of 0 is one", () => {
  const priced = (pricing) => gatewayPrice({ data: [{ id: "acme/x", pricing }] }, "acme/x");
  assert.deepEqual(priced({ input: "0.000001", output: "0.000002", input_cache_read: null }), { host: null, input: 1, output: 2, cacheRead: null });
  assert.deepEqual(priced({ input: "0.000001", output: "0.000002", input_cache_read: "" }), { host: null, input: 1, output: 2, cacheRead: null });
  assert.deepEqual(priced({ input: "0", output: "0", input_cache_read: "0" }), { host: null, input: 0, output: 0, cacheRead: 0 });
  for (const bad of [null, "", undefined, "-0.1", "free"]) {
    assert.equal(priced({ input: bad, output: "0.000002" }), null, `input ${bad}`);
    assert.equal(openRouterPrice(listOf(endpoint("acme", bad)), { host: "acme" }), null, `prompt ${bad}`);
  }
});

test("a model nobody pinned has no host unless one is named", () => {
  assert.equal(openRouterPin("nobody/unknown"), null);
  assert.deepEqual(openRouterPin("nobody/unknown", "acme"), { host: "acme", quantizations: [] });
  assert.deepEqual(openRouterPin("anthropic/not-in-any-list"), { host: "anthropic", quantizations: [] });
});

test("a price list that does not answer writes nothing, is asked once, and says why", async () => {
  const store = fakeStore([row(), row({ model: "acme/y" })]);
  const { asked, fetchImpl } = answers(null, 503);
  const result = await refreshPrices({ store, fetchImpl });
  assert.deepEqual(result.missing.map((entry) => [entry.model, entry.why]), [["acme/x", "AI Gateway's model list answered HTTP 503"], ["acme/y", "AI Gateway's model list answered HTTP 503"]]);
  assert.deepEqual([result.changes, result.unchanged, store.written, asked.length], [[], [], [], 1]);
  assert.match(describe(result), /0 change\(s\) written; 0 unchanged; 2 not read\.$/);
});

test("a model with no pinned host is reported without asking OpenRouter", async () => {
  const { asked, fetchImpl } = answers({});
  const result = await refreshPrices({ store: fakeStore([]), fetchImpl, asked: [{ vendor: "openrouter", model: "nobody/unknown" }] });
  assert.deepEqual(result.missing, [{ vendor: "openrouter", model: "nobody/unknown", why: "no OpenRouter host is pinned for it; name one with --host" }]);
  assert.deepEqual(asked, []);
});

test("a cache price that disappears is a change, and the row keeps what it was", async () => {
  const store = fakeStore([row()]);
  const { fetchImpl } = answers({ data: [{ id: "acme/x", pricing: { input: "0.000001", output: "0.000002" } }] });
  const { changes } = await refreshPrices({ store, fetchImpl, now: () => new Date("2026-12-28T00:00:00Z") });
  assert.deepEqual(changes.map(({ cacheRead, was, fetchedAt }) => ({ cacheRead, was, fetchedAt })), [{ cacheRead: null, was: { host: null, input: 1, output: 2, cacheRead: 0.1 }, fetchedAt: "2026-12-28T00:00:00.000Z" }]);
  assert.deepEqual(store.written, changes);
});

test("an option that swallowed the next one is refused, so --dry-run is never lost", () => {
  assert.throws(() => parseArgs(["refresh", "--model", "acme/x", "--vendor", "openrouter", "--host", "--dry-run"]), /--host needs a value/);
  assert.throws(() => parseArgs(["refresh", "--model", "--dry-run", "--vendor", "gateway"]), /--model needs a value/);
  assert.throws(() => parseArgs(["refresh", "--model"]), /--model needs a model id/);
  assert.throws(() => parseArgs(["refresh", "--dryrun"]), /unknown argument --dryrun/);
});
