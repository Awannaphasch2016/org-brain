// The model route (decision CD-048; owner, 2026-12-10): karant.ai's model
// calls go to one platform at a time, AI Gateway or OpenRouter, chosen by
// KARANT_MODEL_ROUTE. Through OpenRouter only Anthropic serves a call, and
// a call that fails is not retried on another platform or host. No test
// here reaches a network: OpenRouter is a fake fetch.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { generateText } from "ai";
import models from "../harness/models.mjs";
import { createModelRoute, creditError, IN_FLIGHT_TRIES, installModelRoute, MAX_OUTPUT_TOKENS, OPENROUTER_MODELS, openRouterCallParams, routeFromEnv } from "../lib/model-route.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

// replies: one { status, body, headers } per call, the last one repeating.
function openRouterFake({ status = 200, body, replies = [{ status, body }] } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url: String(url), headers: new Headers(init?.headers), body: JSON.parse(String(init?.body ?? "{}")) });
    const answer = replies[Math.min(calls.length, replies.length) - 1];
    const reply = answer.body ?? {
      id: "gen-test",
      provider: "Anthropic",
      model: calls.at(-1).body.model,
      object: "chat.completion",
      created: 1765000000,
      choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "ok" } }],
      usage: { prompt_tokens: 12, completion_tokens: 1, total_tokens: 13 },
    };
    return new Response(JSON.stringify(reply), { status: answer.status ?? 200, headers: { "content-type": "application/json", ...answer.headers } });
  };
  return { fetch, calls };
}

const prompt = [{ role: "user", content: [{ type: "text", text: "Say ok." }] }];

function model(id, fake, options = {}) {
  return createModelRoute({ route: "openrouter", apiKey: "test-key", fetch: fake.fetch, ...options }).languageModel(id);
}

test("KARANT_MODEL_ROUTE: unset means AI Gateway; the value is read without case or spaces", () => {
  assert.equal(routeFromEnv({}), "gateway");
  assert.equal(routeFromEnv({ KARANT_MODEL_ROUTE: "" }), "gateway");
  assert.equal(routeFromEnv({ KARANT_MODEL_ROUTE: " OpenRouter " }), "openrouter");
  assert.equal(createModelRoute({ route: "gateway" }), null);
});

test("through OpenRouter a call names the OpenRouter model, lets only Anthropic serve it, caches, and sends no attribution", async () => {
  const fake = openRouterFake();
  const result = await model("anthropic/claude-opus-5.5", fake).doGenerate({
    prompt,
    headers: { "x-title": "specification", "HTTP-Referer": "https://example.vercel.app", "user-agent": "eve" },
  });
  assert.equal(fake.calls.length, 1);
  const [call] = fake.calls;
  assert.equal(call.url, "https://openrouter.ai/api/v1/chat/completions");
  assert.equal(call.body.model, OPENROUTER_MODELS["anthropic/claude-opus-5.5"]);
  assert.deepEqual(call.body.provider, { only: ["anthropic"], allow_fallbacks: false });
  assert.equal(call.body.models, undefined, "no list of other models to fall back to");
  assert.deepEqual(call.body.cache_control, { type: "ephemeral" });
  assert.equal(call.body.max_tokens, MAX_OUTPUT_TOKENS);
  assert.equal(call.body.reasoning, undefined, "no effort set: the model's own default applies");
  assert.equal(call.headers.get("authorization"), "Bearer test-key");
  assert.equal(call.headers.get("x-title"), null);
  assert.equal(call.headers.get("http-referer"), null);
  assert.equal(call.headers.get("user-agent")?.includes("eve"), true);
  assert.deepEqual(result.content.filter((part) => part.type === "text").map((part) => part.text), ["ok"]);
});

test("a reasoning effort goes to OpenRouter as reasoning.effort, as it is; provider-default sends none", async () => {
  const fake = openRouterFake();
  for (const effort of ["high", "xhigh", "none"]) {
    await model("anthropic/claude-sonnet-5.5", fake).doGenerate({ prompt, reasoning: effort });
    assert.deepEqual(fake.calls.at(-1).body.reasoning, { effort });
  }
  await model("anthropic/claude-sonnet-5.5", fake).doGenerate({ prompt, reasoning: "provider-default", maxOutputTokens: 2000 });
  assert.equal(fake.calls.at(-1).body.reasoning, undefined);
  assert.equal(fake.calls.at(-1).body.max_tokens, 2000, "a limit the caller sets is kept");
});

function refusal(limitSource, message = "Insufficient credits. Add more using https://openrouter.ai/settings/credits", reason) {
  return { error: { code: 402, message, metadata: limitSource ? { limit_source: limitSource, ...(reason ? { reason } : {}) } : undefined } };
}

test("out of credit on OpenRouter: the call fails with a plain reason and nothing retries it anywhere else", async () => {
  for (const source of [undefined, "openrouter_credits"]) {
    const fake = openRouterFake({ status: 402, body: refusal(source) });
    await assert.rejects(model("anthropic/claude-haiku-5.5", fake).doGenerate({ prompt }), (error) => {
      assert.match(error.message, /^OpenRouter has no credit left for this call \(HTTP 402: Insufficient credits/);
      assert.match(error.message, /does not move model calls to another platform/);
      assert.equal(error.cause?.statusCode, 402);
      return true;
    });
    assert.equal(fake.calls.length, 1);
    assert.ok(fake.calls.every((call) => call.url.startsWith("https://openrouter.ai/")));
  }
  const keyLimit = openRouterFake({ status: 402, body: refusal("openrouter_key_limit", "Key limit exceeded") });
  await assert.rejects(model("anthropic/claude-haiku-5.5", keyLimit).doGenerate({ prompt }), /API key's own credit limit is used up \(HTTP 402: Key limit exceeded\)/);
  assert.equal(keyLimit.calls.length, 1);
  const tooBig = openRouterFake({ status: 402, body: refusal("openrouter_credits", "This request's estimated cost exceeds your in-flight budget.", "weight_exceeds_budget") });
  await assert.rejects(model("anthropic/claude-opus-5.5", tooBig).doGenerate({ prompt }), /its estimated cost \(its prompt plus the most output it may write\) is more than karant\.ai's OpenRouter account may spend at once/);
  assert.equal(tooBig.calls.length, 1, "waiting can't help, so the call is not sent again");
  assert.equal(creditError(Object.assign(new Error("rate limited"), { statusCode: 429 })), null, "only a credit failure is reworded");
});

test("OpenRouter's in-flight budget full: the same call goes to OpenRouter again after its wait, and fails plainly if it stays full", async () => {
  const full = { status: 402, headers: { "retry-after": "0" }, body: refusal("openrouter_in_flight_budget", "This request would exceed your available credits given your current in-flight requests.") };
  const settles = openRouterFake({ replies: [full, { status: 200 }] });
  const result = await model("anthropic/claude-opus-5.5", settles).doGenerate({ prompt });
  assert.deepEqual(result.content.filter((part) => part.type === "text").map((part) => part.text), ["ok"]);
  assert.equal(settles.calls.length, 2);
  assert.deepEqual(settles.calls.map((call) => call.body.model), ["anthropic/claude-opus-5.5", "anthropic/claude-opus-5.5"], "the same model, never another");
  const stays = openRouterFake({ replies: [full] });
  await assert.rejects(model("anthropic/claude-opus-5.5", stays).doGenerate({ prompt }), new RegExp(`account may spend at once \\(HTTP 402: .*\\), and it was still full after ${IN_FLIGHT_TRIES} tries`));
  assert.equal(stays.calls.length, IN_FLIGHT_TRIES);
  assert.ok(stays.calls.every((call) => call.url === "https://openrouter.ai/api/v1/chat/completions"));
});

test("a model or route karant.ai has no OpenRouter setting for fails and says what to change", () => {
  const fake = openRouterFake();
  assert.throws(() => model("openai/gpt-5", fake), /Model "openai\/gpt-5" has no OpenRouter name.*OPENROUTER_MODELS in lib\/model-route\.mjs/);
  const unknown = createModelRoute({ route: "openroutr" });
  assert.throws(() => unknown.languageModel("anthropic/claude-opus-5.5"), /KARANT_MODEL_ROUTE is "openroutr", which karant\.ai does not know/);
});

test("tools only AI Gateway runs (eve's default web search) are left out of OpenRouter calls", () => {
  const readFile = { type: "function", name: "read_file", description: "Read a file", inputSchema: { type: "object" } };
  const exa = { type: "provider", id: "gateway.exa_search", name: "web_search", args: {} };
  const params = openRouterCallParams({ prompt, tools: [readFile, exa] });
  assert.deepEqual(params.tools, [readFile]);
  assert.equal(openRouterCallParams({ prompt }).tools, undefined);
});

test("a string model id reaches OpenRouter once the route is installed, and AI Gateway again once it is unset", async (t) => {
  const fake = openRouterFake();
  const key = process.env.OPENROUTER_API_KEY;
  process.env.OPENROUTER_API_KEY = "test-key";
  t.after(() => {
    installModelRoute({ env: {} });
    if (key === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = key;
  });
  assert.equal(installModelRoute({ env: { KARANT_MODEL_ROUTE: "openrouter" }, fetch: fake.fetch }), "openrouter");
  const result = await generateText({ model: "anthropic/claude-opus-5.5", prompt: "Say ok.", reasoning: "high" });
  assert.equal(result.text, "ok");
  assert.equal(fake.calls.length, 1);
  assert.equal(fake.calls[0].body.model, "anthropic/claude-opus-5.5");
  assert.deepEqual(fake.calls[0].body.reasoning, { effort: "high" });
  assert.equal(installModelRoute({ env: {} }), "gateway");
  assert.equal(globalThis.AI_SDK_DEFAULT_PROVIDER, undefined);
});

function files(dir, pattern, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files(path, pattern, out);
    else if (pattern.test(name)) out.push(path);
  }
  return out;
}

test("every model karant.ai names has an OpenRouter name", () => {
  const named = new Set(Object.values(models.aliases));
  for (const path of [...files(join(root, "agents"), /^agent\.ts$/), join(root, "harness", "bindings.mjs"), ...files(join(root, "harness", "subagents"), /\.md$/)]) {
    for (const [, id] of readFileSync(path, "utf8").matchAll(/["'\s]((?:anthropic|openai|google|xai|mistral|meta|deepseek)\/[a-z0-9][a-z0-9.:-]*)/g)) named.add(id);
  }
  assert.ok(named.has("anthropic/claude-opus-5.5"));
  const missing = [...named].filter((id) => !OPENROUTER_MODELS[id]);
  assert.deepEqual(missing, [], "add these to OPENROUTER_MODELS in lib/model-route.mjs");
});

// Owner, 2026-12-10: DeepSeek V4.1 Flash runs the UI/UX design step (#426).
// Through OpenRouter it is served only by the host the model test used,
// with no fallback to another host and no Anthropic cache settings.
test("through OpenRouter DeepSeek is served only by its one host", async () => {
  const fake = openRouterFake();
  await model("deepseek/deepseek-v4.1-flash-1017", fake).doGenerate({ prompt });
  const [call] = fake.calls;
  assert.equal(call.body.model, "deepseek/deepseek-v4.1-flash-1017");
  assert.deepEqual(call.body.provider, { only: ["deepinfra"], quantizations: ["fp8"], allow_fallbacks: false });
  assert.equal(call.body.cache_control, undefined);
});
