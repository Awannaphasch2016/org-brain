// The UI/UX model test (owner, 2026-12-10; lib/model-test.mjs): four UI/UX
// workflows, each with one model in every step and subagent, served through
// OpenRouter by one pinned host each, together spending at most $5 (raised from $2), each
// retried at most twice. No test here reaches a network: OpenRouter is a
// fake fetch, and the ledger is a real Postgres in the process (PGlite).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { generateText, streamText } from "ai";
import { resolveHarness } from "../lib/harness.mjs";
import { loadRegistry } from "../scripts/prepare-harness.mjs";
import {
  ARMS,
  armOfModelId,
  CAP_USD,
  callCost,
  claimRetry,
  createTestModel,
  EXPERIMENT,
  isTestModelId,
  MAX_RETRIES,
  platformLedger,
  reservationFor,
  TEST_MAX_OUTPUT_TOKENS,
  TEST_WORKFLOWS,
  testModelId,
} from "../lib/model-test.mjs";
import { BRIEF_WORKFLOWS } from "../lib/brief-start.mjs";
import { ONBOARDING } from "../lib/onboarding.mjs";
import { definitionOf, WORKFLOW_DEFINITIONS } from "../lib/workflows.mjs";
import { authorRevisionMessage, specGraderMessage } from "../lib/web-spec-step.mjs";
import { builderMessage, uiGraderMessage } from "../lib/uiux-step.mjs";
import { ModelPriceMissing } from "../lib/model-prices.mjs";
import { platformFixture } from "./platform-harness.mjs";

// The arms' seeded OpenRouter prices (migration 049), per million tokens.
const SEEDED = {
  "deepseek/deepseek-v4.1-flash-1017": { input: 0.098, output: 0.294, cacheRead: 0.00294 },
  "meta/muse-ember": { input: 0.1, output: 0.5, cacheRead: 0.004 },
  "anthropic/claude-haiku-5.5": { input: 0.1, output: 0.5, cacheRead: 0.01 },
};

// replies: one fake OpenRouter answer per call.
function openRouterFake({ cost = 0.0123, stream = false } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    const body = JSON.parse(String(init?.body ?? "{}"));
    calls.push({ url: String(url), body });
    const usage = { prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1200, ...(cost === null ? {} : { cost }) };
    if (stream) {
      const chunks = [
        { id: "gen-test", provider: "Test", model: body.model, object: "chat.completion.chunk", created: 1765000000, choices: [{ index: 0, delta: { role: "assistant", content: "ok" }, finish_reason: null }] },
        { id: "gen-test", provider: "Test", model: body.model, object: "chat.completion.chunk", created: 1765000000, choices: [{ index: 0, delta: {}, finish_reason: "stop" }], usage },
      ];
      const text = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") + "data: [DONE]\n\n";
      return new Response(text, { status: 200, headers: { "content-type": "text/event-stream" } });
    }
    const reply = {
      id: "gen-test",
      provider: "Test",
      model: body.model,
      object: "chat.completion",
      created: 1765000000,
      choices: [{ index: 0, finish_reason: "stop", message: { role: "assistant", content: "ok" } }],
      usage,
    };
    return new Response(JSON.stringify(reply), { status: 200, headers: { "content-type": "application/json" } });
  };
  return { fetch, calls };
}

// A ledger that records what it is asked, and refuses once refuse is true.
function fakeLedger({ refuse = false } = {}) {
  const reserved = [];
  const settled = [];
  return {
    reserved,
    settled,
    async price(arm) {
      return SEEDED[arm.model] ?? { input: 0.1, output: 0.2, cacheRead: 0.002 };
    },
    async reserve(amount) {
      reserved.push(amount);
      return refuse ? { ok: false, reason: "The UI/UX model test may spend at most $5.00 on OpenRouter across its four workflows." } : { ok: true, budget: {} };
    },
    async settle(entry) {
      settled.push(entry);
    },
  };
}

test("four workflows: three design models and Claude Haiku 5.5 as the reference, each a UI/UX v2 that ends at UI/UX design", () => {
  assert.equal(ARMS.length, 4);
  assert.deepEqual(ARMS.map((arm) => arm.model), ["deepseek/deepseek-v4.1-flash-1017", "meta/muse-spark-1.3-contributor", "meta/muse-ember", "anthropic/claude-haiku-5.5"]);
  assert.equal(CAP_USD, 5);
  assert.equal(MAX_RETRIES, 2);
  for (const arm of ARMS) {
    const definition = WORKFLOW_DEFINITIONS[arm.workflow];
    assert.ok(definition, arm.workflow);
    assert.equal(definition.briefFirst, true);
    assert.deepEqual([...definition.phases], ["srs", "uiux"], "no Release or Closure: the test ends once the screens are in Figma");
    assert.deepEqual(definitionOf({ workflowDefinition: arm.workflow }).phases.map((phase) => phase.agent), ["specification", "uiux"]);
    assert.ok(BRIEF_WORKFLOWS.includes(arm.workflow));
    assert.equal(ONBOARDING[arm.workflow].adminOnly, true, "a platform test is offered to admins only");
    assert.ok(ONBOARDING[arm.workflow].short.length <= 75, "fits a Slack option");
    assert.equal(arm.provider.only.length, 1, "one host per model: no fallback to another");
  }
});

test("every step and every subagent of a test workflow runs on that workflow's model, at high effort", async () => {
  const registry = await loadRegistry();
  for (const arm of ARMS) {
    for (const [step, grader] of [["srs", "web-design-spec-grader"], ["uiux", "figma-design-grader"]]) {
      const config = resolveHarness(registry, { step, workflow: arm.workflow });
      assert.deepEqual(config.model, { id: testModelId(arm), reasoning: "high" }, `${arm.workflow}/${step}`);
      assert.ok(config.subagents.includes(grader));
      assert.ok(config.subagents.length >= 3, "the coders and the grader");
      for (const name of config.subagents) assert.deepEqual(config.subagentModels[name], { id: testModelId(arm), reasoning: "high" }, `${arm.workflow}/${step}: ${name}`);
      assert.equal(config.loop.grader, grader);
    }
    // The SRS is UI/UX v2's web design specification, not the ISO SRS.
    assert.equal(resolveHarness(registry, { step: "srs", workflow: arm.workflow }).core, "web-design-spec-lead");
  }
  // UI/UX v2 itself: its design step runs on the model the test chose
  // (owner, 2026-12-10), on the platform's route, not the test's.
  assert.equal(resolveHarness(registry, { step: "uiux", workflow: "uiux" }).model.id, "deepseek/deepseek-v4.1-flash-1017");
  // Owner, 2026-12-11: DeepSeek is the default of every step.
  assert.equal(resolveHarness(registry, { step: "srs", workflow: "uiux" }).model.id, "deepseek/deepseek-v4.1-flash-1017");
});

test("a test model id names its arm; any other id is not one", () => {
  for (const arm of ARMS) {
    assert.equal(isTestModelId(testModelId(arm)), true);
    assert.equal(armOfModelId(testModelId(arm)), arm);
  }
  assert.equal(isTestModelId("anthropic/claude-opus-5.5"), false);
  assert.equal(armOfModelId("openrouter:somebody/else"), null);
  assert.equal(createTestModel("anthropic/claude-haiku-5.5", { ledger: fakeLedger() }), null);
});

test("a test call goes to OpenRouter's model on its one host, with no fallback, reserves first and records its reported cost", async () => {
  const arm = ARMS[0];
  const fake = openRouterFake({ cost: 0.0123 });
  const ledger = fakeLedger();
  const model = createTestModel(testModelId(arm), { projectKey: "shop-1", ledger, apiKey: "test-key", fetch: fake.fetch });
  const result = await generateText({ model, prompt: "Say ok.", reasoning: "high" });
  assert.equal(result.text, "ok");
  assert.equal(fake.calls.length, 1);
  const sent = fake.calls[0].body;
  assert.equal(sent.model, arm.model);
  assert.deepEqual(sent.provider, { only: ["deepinfra"], quantizations: ["fp8"], allow_fallbacks: false });
  assert.deepEqual(sent.reasoning, { effort: "high" });
  assert.equal(sent.max_tokens, TEST_MAX_OUTPUT_TOKENS);
  assert.equal(ledger.reserved.length, 1);
  assert.ok(ledger.reserved[0] >= reservationFor(SEEDED[arm.model], { inputTokens: 0, maxOutputTokens: TEST_MAX_OUTPUT_TOKENS }), "every token the call may write is reserved");
  assert.equal(ledger.settled.length, 1);
  assert.equal(ledger.settled[0].cost, 0.0123);
  assert.equal(ledger.settled[0].estimated, false);
  assert.equal(ledger.settled[0].projectKey, "shop-1");
  assert.equal(ledger.settled[0].arm, arm);
});

test("a streamed test call records its cost when the stream ends", async () => {
  const arm = ARMS[3];
  const fake = openRouterFake({ cost: 0.004, stream: true });
  const ledger = fakeLedger();
  const model = createTestModel(testModelId(arm), { ledger, apiKey: "test-key", fetch: fake.fetch });
  const result = streamText({ model, prompt: "Say ok." });
  assert.equal(await result.text, "ok");
  assert.deepEqual(fake.calls[0].body.provider, { only: ["anthropic"], allow_fallbacks: false });
  assert.deepEqual(fake.calls[0].body.cache_control, { type: "ephemeral" }, "Claude keeps Anthropic's prompt caching");
  assert.equal(ledger.settled.length, 1);
  assert.equal(ledger.settled[0].cost, 0.004);
});

test("once the cap is reached no call is sent, and the step is told why", async () => {
  const fake = openRouterFake();
  const model = createTestModel(testModelId(ARMS[1]), { ledger: fakeLedger({ refuse: true }), apiKey: "test-key", fetch: fake.fetch });
  await assert.rejects(generateText({ model, prompt: "Say ok.", maxRetries: 0 }), /may spend at most \$5\.00/);
  assert.equal(fake.calls.length, 0);
});

test("a response without its cost is priced from its tokens at the host's prices", () => {
  const arm = ARMS[2];
  const spent = callCost(SEEDED[arm.model], { usage: { inputTokens: { total: 1_000_000, cacheRead: 500_000 }, outputTokens: { total: 100_000 } }, providerMetadata: {} });
  assert.equal(spent.estimated, true);
  assert.ok(Math.abs(spent.cost - (0.5 * 0.1 + 0.5 * 0.004 + 0.1 * 0.5)) < 1e-9);
});

test("an arm's prices come from model_prices on OpenRouter; an arm whose model has none sends nothing", async () => {
  for (const arm of ARMS) assert.equal("prices" in arm, false, `${arm.workflow} carries no price of its own`);
  const { store } = await platformFixture();
  const ledger = platformLedger({ platform: async () => store, databaseConfigured: () => true });
  for (const arm of ARMS.filter((entry) => SEEDED[entry.model])) assert.deepEqual(await ledger.price(arm), SEEDED[arm.model], arm.workflow);
  const spark = ARMS.find((arm) => arm.model === "meta/muse-spark-1.3-contributor");
  await assert.rejects(ledger.price(spark), (error) => error instanceof ModelPriceMissing && error.message === "No price for meta/muse-spark-1.3-contributor on openrouter in model_prices. Run `node scripts/prices.mjs refresh`, or add the price.");
  const fake = openRouterFake();
  const model = createTestModel(testModelId(spark), { ledger, apiKey: "test-key", fetch: fake.fetch });
  await assert.rejects(generateText({ model, prompt: "Say ok.", maxRetries: 0 }), /No price for meta\/muse-spark-1\.3-contributor on openrouter/);
  assert.equal(fake.calls.length, 0);
  await assert.rejects(platformLedger({ platform: async () => assert.fail("no store"), databaseConfigured: () => false }).price(ARMS[0]), /not connected/);
});

test("the ledger keeps the cap across calls running at once, and settles reservations with real costs", async () => {
  const { store } = await platformFixture();
  // Three reservations of $2.00 against $5: two fit, the third does not.
  const held = await Promise.all([2, 2, 2].map((amount) => store.reserveModelTest({ experiment: EXPERIMENT, capUsd: CAP_USD, amount })));
  assert.equal(held.filter(Boolean).length, 2);
  const settled = await store.settleModelTest({ experiment: EXPERIMENT, reserved: 2, cost: 0.1 });
  assert.ok(Math.abs(settled.committed_usd - 0.1) < 1e-9);
  assert.ok(Math.abs(settled.reserved_usd - 2) < 1e-9);
  assert.ok(await store.reserveModelTest({ experiment: EXPERIMENT, capUsd: CAP_USD, amount: 2.5 }), "freed room is usable again");
  await store.recordModelTestEvent({ experiment: EXPERIMENT, workflow: ARMS[0].workflow, kind: "call", model: ARMS[0].model, costUsd: 0.1, inputTokens: 10, outputTokens: 2 });
  const summary = await store.modelTestSummary(EXPERIMENT);
  assert.deepEqual(summary.map((row) => [row.workflow, row.calls, row.retries]), [[ARMS[0].workflow, 1, 0]]);
});

test("a failed step of a test workflow is retried at most twice, and never once the budget is used up", async () => {
  const { store } = await platformFixture();
  const workflow = ARMS[0].workflow;
  assert.deepEqual(await claimRetry({ store, workflow, projectKey: "shop-1", reason: "x" }), { retry: true, attempt: 2, of: 3 });
  assert.deepEqual(await claimRetry({ store, workflow, projectKey: "shop-1", reason: "x" }), { retry: true, attempt: 3, of: 3 });
  const third = await claimRetry({ store, workflow, projectKey: "shop-1", reason: "x" });
  assert.equal(third.retry, false);
  assert.match(third.why, /used its 2 retries/);
  // Another workflow keeps its own retries, until the budget is gone.
  assert.equal((await claimRetry({ store, workflow: ARMS[1].workflow, projectKey: "shop-2", reason: "x" })).retry, true);
  await store.reserveModelTest({ experiment: EXPERIMENT, capUsd: CAP_USD, amount: 0 });
  await store.settleModelTest({ experiment: EXPERIMENT, reserved: 0, cost: CAP_USD });
  const broke = await claimRetry({ store, workflow: ARMS[1].workflow, projectKey: "shop-2", reason: "x" });
  assert.equal(broke.retry, false);
  assert.match(broke.why, /at most \$5\.00/);
  assert.equal((await claimRetry({ store, workflow: "uiux", projectKey: "shop-3", reason: "x" })).retry, false, "UI/UX v2 is never retried");
  assert.equal((await claimRetry({ store: null, workflow, projectKey: "shop-1", reason: "x" })).retry, false);
});

test("the step's messages name the project's own workflow, so its sessions run with that workflow's settings", () => {
  const workflow = TEST_WORKFLOWS[2];
  for (const text of [
    builderMessage({ projectId: "shop-1", browser: true, workflow }),
    uiGraderMessage({ projectId: "shop-1", round: 1, grader: 1, commit: "abc", browser: true, workflow }),
    authorRevisionMessage({ projectId: "shop-1", round: 1, findings: "1.", first: true, workflow }),
    specGraderMessage({ projectId: "shop-1", round: 1, commit: "abc", workflow }),
  ]) {
    assert.match(text, new RegExp(`^Project shop-1\\. Workflow ${workflow}\\.`));
  }
  assert.match(builderMessage({ projectId: "shop-1", browser: true }), /^Project shop-1\. Workflow uiux\./, "UI/UX v2 as before");
  assert.throws(() => builderMessage({ projectId: "shop-1", browser: true, workflow: "Bad Key" }), /invalid workflow key/);
});

test("the run tools retry only through the model test's rules", () => {
  for (const path of ["agents/uiux/agent/tools/run_uiux_build.ts", "agents/specification/agent/tools/run_web_design_spec_loop.ts"]) {
    const source = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
    assert.match(source, /retryDecision\(\{ \.\.\.input, step: STEP \}\)/, path);
    assert.match(source, /workflow: start\.workflow/, path);
  }
});

// Live #426: eve refuses a dynamic model whose id is missing from the AI
// Gateway catalog unless the selection carries modelContextWindowTokens.
// lib/harness-runtime.ts passes each arm's contextWindow with its model.
test("every arm states its host's context window for eve", () => {
  for (const arm of ARMS) {
    assert.ok(Number.isInteger(arm.contextWindow) && arm.contextWindow >= 200000, arm.workflow);
  }
  const runtime = readFileSync(new URL("../lib/harness-runtime.ts", import.meta.url), "utf8");
  assert.match(runtime, /modelContextWindowTokens: arm\.contextWindow/);
});

// Live #426, second failure: eve refuses a subagent whose model is a dynamic
// model ("The returned "model" must be static"). A test subagent's model is
// its plain id with the host's context window, and the AI SDK's default
// provider is wrapped to resolve that id to the capped OpenRouter model.
test("test subagents get a static model id that the default provider resolves", () => {
  const runtime = readFileSync(new URL("../lib/harness-runtime.ts", import.meta.url), "utf8");
  const subagent = runtime.slice(runtime.indexOf("export function harnessSubagent"));
  assert.doesNotMatch(subagent.slice(0, subagent.indexOf("\n}\n")), /routedModel\(/);
  assert.match(subagent, /modelContextWindowTokens: armOfModelId\(id\)\?\.contextWindow/);
  // W2-3: the default provider resolves a test id to its capped model, with a
  // spend reservation on top (lib/spend-reservation.mjs reservingProvider).
  assert.match(runtime, /resolve: \(id: string\) => \(isTestModelId\(id\) \? testModel\(id\) : null\)/);
  assert.ok(runtime.indexOf("installReservedModels();") > runtime.indexOf("const SPEND_LEDGER"), "installed after its ledger exists");
});

// Live #426: at 32,000 the Haiku SRS step's last call was cut off and the
// thread got no card. Test calls get the same output room as production.
test("test calls may write as much as any karant.ai call", async () => {
  const { MAX_OUTPUT_TOKENS } = await import("../lib/model-route.mjs");
  assert.equal(TEST_MAX_OUTPUT_TOKENS, MAX_OUTPUT_TOKENS);
});
