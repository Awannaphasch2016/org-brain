// What each model call costs (cost-optimizer, issue #453): every call through
// the OpenRouter route leaves one usage record with the calling agent, the
// model, tokens and OpenRouter's reported cost, and the platform database
// keeps it. No test reaches a network: OpenRouter is a fake fetch, and the
// database is PGlite.
import assert from "node:assert/strict";
import test from "node:test";
import { callingAgent, callUsage, defaultCallSink, deliver, modelCallRecord } from "../lib/model-usage.mjs";
import { createModelRoute } from "../lib/model-route.mjs";
import { platformFixture } from "./platform-harness.mjs";

const prompt = [{ role: "user", content: [{ type: "text", text: "Say ok." }] }];
const usage = { prompt_tokens: 1200, completion_tokens: 30, total_tokens: 1230, cost: 0.0123, prompt_tokens_details: { cached_tokens: 1000 } };

function openRouterFake({ stream = false, status = 200 } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    const body = JSON.parse(String(init?.body ?? "{}"));
    calls.push({ body, headers: new Headers(init?.headers) });
    if (status !== 200) return new Response(JSON.stringify({ error: { message: "bad", code: status } }), { status, headers: { "content-type": "application/json" } });
    if (!stream) {
      return Response.json({
        id: "gen-test", provider: "Anthropic", model: body.model, object: "chat.completion", created: 1765000000,
        choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "ok" } }],
        usage,
      });
    }
    const chunks = [
      { id: "gen-test", model: body.model, object: "chat.completion.chunk", created: 1765000000, choices: [{ index: 0, delta: { role: "assistant", content: "ok" } }] },
      { id: "gen-test", model: body.model, object: "chat.completion.chunk", created: 1765000000, choices: [{ index: 0, delta: {}, finish_reason: "stop" }], usage },
    ];
    const text = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") + "data: [DONE]\n\n";
    return new Response(text, { status: 200, headers: { "content-type": "text/event-stream" } });
  };
  return { fetch, calls };
}

function routed(fake, records) {
  return createModelRoute({ route: "openrouter", apiKey: "test-key", fetch: fake.fetch, sink: async (record) => records.push(record) }).languageModel("anthropic/claude-sonnet-5.5");
}

test("a call through OpenRouter asks for its cost and records the agent, model, tokens and cost", async () => {
  const fake = openRouterFake();
  const records = [];
  await routed(fake, records).doGenerate({ prompt, headers: { "x-title": "specification" } });
  assert.deepEqual(fake.calls[0].body.usage, { include: true }, "OpenRouter is asked to report the cost");
  assert.equal(fake.calls[0].headers.get("x-title"), null, "the attribution header is still not sent");
  assert.equal(records.length, 1);
  const [record] = records;
  assert.equal(record.event, "karant.model-call");
  assert.equal(record.agent, "specification");
  assert.equal(record.model, "anthropic/claude-sonnet-5.5");
  assert.equal(record.status, "ok");
  assert.equal(record.inputTokens, 1200);
  assert.equal(record.outputTokens, 30);
  assert.equal(record.cachedTokens, 1000);
  assert.equal(record.costUsd, 0.0123);
  assert.equal(typeof record.durationMs, "number");
});

test("a streamed call is recorded once, when its stream ends", async () => {
  const fake = openRouterFake({ stream: true });
  const records = [];
  const { stream } = await routed(fake, records).doStream({ prompt, headers: { "X-Title": "uiux" } });
  assert.equal(records.length, 0, "nothing is recorded before the stream is read");
  for await (const part of stream) void part;
  assert.equal(records.length, 1);
  assert.equal(records[0].agent, "uiux");
  assert.equal(records[0].status, "ok");
  assert.equal(records[0].costUsd, 0.0123);
  assert.equal(records[0].outputTokens, 30);
});

test("a call that fails is recorded as failed, and its error still reaches the caller", async () => {
  const records = [];
  await assert.rejects(routed(openRouterFake({ status: 400 }), records).doGenerate({ prompt }));
  assert.equal(records.length, 1);
  assert.equal(records[0].status, "failed");
  assert.equal(records[0].agent, "");
  assert.equal(records[0].costUsd, null);
});

test("a sink that fails never fails the call", async () => {
  const fake = openRouterFake();
  const model = createModelRoute({ route: "openrouter", apiKey: "test-key", fetch: fake.fetch, sink: async () => { throw new Error("database down"); } }).languageModel("anthropic/claude-sonnet-5.5");
  const errors = [];
  const original = console.error;
  console.error = (line) => errors.push(String(line));
  try {
    const result = await model.doGenerate({ prompt });
    assert.deepEqual(result.content.filter((part) => part.type === "text").map((part) => part.text), ["ok"]);
  } finally {
    console.error = original;
  }
  assert.match(errors.join("\n"), /could not be recorded: database down/);
  await deliver(null, {});
});

test("usage without a reported cost keeps the cost unknown; the agent comes only from x-title", () => {
  assert.deepEqual(callUsage({ usage: { inputTokens: { total: 5, cacheRead: 2 }, outputTokens: { total: 3 } } }), { inputTokens: 5, outputTokens: 3, cachedTokens: 2, costUsd: null });
  assert.deepEqual(callUsage(), { inputTokens: 0, outputTokens: 0, cachedTokens: 0, costUsd: null });
  assert.equal(callingAgent({ "user-agent": "eve" }), "");
  assert.equal(callingAgent(undefined), "");
  assert.equal(modelCallRecord({ startedAt: Number.NaN }).durationMs, null);
});

test("the database keeps each call, and sums calls, tokens and cost per agent and model", async () => {
  const { store } = await platformFixture();
  const lines = [];
  const original = console.log;
  console.log = (line) => lines.push(String(line));
  try {
    const sink = defaultCallSink({ store });
    await sink(modelCallRecord({ agent: "specification", model: "anthropic/claude-opus-5.5", startedAt: Date.now(), result: { providerMetadata: { openrouter: { usage: { promptTokens: 100, completionTokens: 10, cost: 0.5 } } } } }));
    await sink(modelCallRecord({ agent: "specification", model: "anthropic/claude-opus-5.5", startedAt: Date.now(), result: { providerMetadata: { openrouter: { usage: { promptTokens: 50, completionTokens: 5, cost: 0.25 } } } } }));
    await sink(modelCallRecord({ agent: "uiux", model: "anthropic/claude-sonnet-5.5", startedAt: Date.now(), status: "failed" }));
  } finally {
    console.log = original;
  }
  assert.equal(lines.filter((line) => line.includes('"event":"karant.model-call"')).length, 3, "each record is also logged");
  const summary = await store.modelCallSummary();
  assert.deepEqual(summary.map((row) => [row.agent, row.model, row.calls, row.input_tokens, row.output_tokens, row.cost_usd, row.calls_without_cost, row.failed_calls]), [
    ["specification", "anthropic/claude-opus-5.5", 2, 150, 15, 0.75, 0, 0],
    ["uiux", "anthropic/claude-sonnet-5.5", 1, 0, 0, 0, 1, 1],
  ]);
  assert.deepEqual(await store.modelCallSummary({ since: "2999-01-01T00:00:00Z" }), []);
});
