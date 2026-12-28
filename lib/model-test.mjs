// The UI/UX model test (owner, 2026-12-10): can a model far cheaper than
// Opus 5.5 at high effort design screens of a similar quality? Four UI/UX
// workflows run side by side from the same brief, each with ONE model for
// every step and every subagent (the spec writer, its coders and graders, the
// designer, its coders and graders). The four models: the three best design
// models that fit the budget, and Claude Haiku 5.5 as the reference.
//
// The owner's rules for the test:
//   - All four together may spend at most CAP_USD on OpenRouter. A call is
//     sent only after it has reserved what it could cost within the cap
//     (lib/platform-store.mjs reserveModelTest); once the cap is reached, no
//     call is sent and the step fails, saying why.
//   - Each workflow's step is re-run automatically when it fails, at most
//     MAX_RETRIES times per workflow, while the budget lasts.
//   - The test ends when the cap is reached, or when each workflow has put
//     its screens into Figma (its last step is UI/UX design: no Release or
//     Closure).
//   - The test's model calls always go through OpenRouter, whatever
//     KARANT_MODEL_ROUTE says, each pinned to one host of its model with no
//     fallback (lib/model-route.mjs: there is still no automatic switch of
//     platform or host). Every other workflow keeps the route it has.
//
// A test model is named in harness/bindings.mjs by an id that starts with
// "openrouter:", which only this file resolves (lib/harness-runtime.ts).
import { wrapLanguageModel } from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { creditError, MAX_OUTPUT_TOKENS, openRouterCallParams } from "./model-route.mjs";
import { armOfModelId, armOfWorkflow, CAP_USD, EXPERIMENT, MAX_RETRIES } from "./model-test-arms.mjs";
import { currentPrice, perMillion } from "./model-prices.mjs";

export { ARMS, armOfModelId, armOfWorkflow, CAP_USD, EXPERIMENT, isTestModelId, isTestWorkflow, MAX_RETRIES, TEST_MODEL_PREFIX, TEST_WORKFLOWS, testModelId } from "./model-test-arms.mjs";

// The most one call may write: the same as every other karant.ai call
// (MAX_OUTPUT_TOKENS in lib/model-route.mjs), so the test models get the
// room the production model gets. Live 2026-12-10 (#426): at 32,000 the
// Haiku SRS step's last call was cut off at the limit (its thinking counts
// too), and the thread got no reply and no card. A reservation for 64,000
// tokens is at most $0.03 for these models.
export const TEST_MAX_OUTPUT_TOKENS = MAX_OUTPUT_TOKENS;

// Roughly four characters per token: enough to reserve for the prompt
// before it is sent. The reservation is replaced by the call's real cost.
export function estimateInputTokens(prompt) {
  try {
    return Math.ceil(JSON.stringify(prompt ?? "").length / 4);
  } catch {
    return 0;
  }
}

function usd(tokens, pricePerMillion) {
  return (Number(tokens) || 0) * (Number(pricePerMillion) || 0) / 1e6;
}

// An arm's prices are its model's current price on OpenRouter, from the
// platform's database (model_prices; lib/model-prices.mjs, CD-057), in US
// dollars per million tokens: { input, output, cacheRead }.

// What a call could cost at most: its prompt at the input price and every
// token it may write at the output price.
export function reservationFor(price, { inputTokens, maxOutputTokens }) {
  return usd(inputTokens, price.input) + usd(maxOutputTokens, price.output);
}

// A call's cost from its token counts, when OpenRouter's response does not
// say it: cached prompt tokens at the cache price, the rest at the input
// price, output at the output price.
export function estimatedCost(price, { inputTokens = 0, cachedTokens = 0, outputTokens = 0 }) {
  const cached = Math.min(Number(cachedTokens) || 0, Number(inputTokens) || 0);
  return usd((Number(inputTokens) || 0) - cached, price.input) + usd(cached, price.cacheRead) + usd(outputTokens, price.output);
}

function money(value) {
  return `$${(Number(value) || 0).toFixed(2)}`;
}

// What the person reads when the cap stops a call.
export function capReachedText(budget, amount) {
  const spent = Number(budget?.committed_usd ?? 0);
  const reserved = Number(budget?.reserved_usd ?? 0);
  return `The UI/UX model test may spend at most ${money(CAP_USD)} on OpenRouter across its four workflows. ${money(spent)} is spent and ${money(reserved)} is held by calls still running, so this call (which could cost up to ${money(amount)}) was not sent. The test stops here for this workflow; nothing retries it.`;
}

// A call's cost and token counts from what the AI SDK returned: { usage,
// providerMetadata } of a generate result, or a stream's finish part.
export function callCost(price, { usage, providerMetadata } = {}) {
  const reported = providerMetadata?.openrouter?.usage ?? {};
  const inputTokens = Number(usage?.inputTokens?.total ?? usage?.inputTokens ?? reported.promptTokens ?? 0) || 0;
  const outputTokens = Number(usage?.outputTokens?.total ?? usage?.outputTokens ?? reported.completionTokens ?? 0) || 0;
  const cachedTokens = Number(usage?.inputTokens?.cacheRead ?? reported.promptTokensDetails?.cachedTokens ?? 0) || 0;
  if (typeof reported.cost === "number" && Number.isFinite(reported.cost)) return { cost: reported.cost, estimated: false, inputTokens, outputTokens };
  return { cost: estimatedCost(price, { inputTokens, cachedTokens, outputTokens }), estimated: true, inputTokens, outputTokens };
}

// The ledger on the platform's database. Without a database the cap cannot
// be kept, so every call is refused: never sent unchecked.
// price(arm): the arm's model's current price on OpenRouter, or
// ModelPriceMissing: a model with no price is not called.
export function platformLedger({ platform, databaseConfigured }) {
  return {
    async price(arm) {
      if (!databaseConfigured()) throw new Error("The UI/UX model test reads its models' prices from the platform's database, which is not connected here (DATABASE_URL), so no call of the test is sent.");
      return perMillion(await currentPrice(await platform(), { vendor: "openrouter", model: arm.model }));
    },
    async reserve(amount) {
      if (!databaseConfigured()) return { ok: false, reason: "The UI/UX model test keeps its spending cap in the platform's database, which is not connected here (DATABASE_URL), so no call of the test is sent." };
      const store = await platform();
      const budget = await store.reserveModelTest({ experiment: EXPERIMENT, capUsd: CAP_USD, amount });
      if (budget) return { ok: true, budget };
      return { ok: false, reason: capReachedText(await store.modelTestBudget(EXPERIMENT), amount) };
    },
    async settle({ arm, projectKey, reserved, cost, estimated, inputTokens, outputTokens, detail = "" }) {
      const store = await platform();
      await store.settleModelTest({ experiment: EXPERIMENT, reserved, cost });
      await store.recordModelTestEvent({ experiment: EXPERIMENT, workflow: arm.workflow, projectKey, kind: "call", model: arm.model, costUsd: cost, inputTokens, outputTokens, costEstimated: estimated, detail });
    },
  };
}

// OpenRouter's settings for an arm: its one host, no fallback to another,
// the cost in every response, and Anthropic's prompt caching for Claude
// (other hosts cache on their own).
export function testModelSettings(arm) {
  return {
    provider: { ...arm.provider, only: [...arm.provider.only], allow_fallbacks: false, ...(arm.provider.quantizations ? { quantizations: [...arm.provider.quantizations] } : {}) },
    usage: { include: true },
    ...(arm.model.startsWith("anthropic/") ? { cache_control: { type: "ephemeral" } } : {}),
  };
}

// The middleware that keeps the cap: reserve, send, then settle with the
// real cost (or release the reservation when the call fails).
export function budgetMiddleware({ arm, projectKey = "", ledger }) {
  async function reserveFor(params) {
    const price = await ledger.price(arm);
    const amount = reservationFor(price, { inputTokens: estimateInputTokens(params.prompt), maxOutputTokens: params.maxOutputTokens ?? TEST_MAX_OUTPUT_TOKENS });
    const held = await ledger.reserve(amount);
    if (!held.ok) throw new Error(held.reason);
    return { amount, price };
  }
  async function settle({ amount: reserved, price }, result, detail = "") {
    const spent = result ? callCost(price, result) : { cost: 0, estimated: true, inputTokens: 0, outputTokens: 0 };
    try {
      await ledger.settle({ arm, projectKey, reserved, ...spent, detail });
    } catch (error) {
      console.error(`[model-test] ${arm.workflow}: the call's cost could not be recorded: ${error instanceof Error ? error.message : error}`);
    }
  }
  return {
    specificationVersion: "v4",
    transformParams: async ({ params }) => ({ ...openRouterCallParams({ ...params, maxOutputTokens: Math.min(params.maxOutputTokens ?? TEST_MAX_OUTPUT_TOKENS, TEST_MAX_OUTPUT_TOKENS) }) }),
    wrapGenerate: async ({ doGenerate, params }) => {
      const reserved = await reserveFor(params);
      try {
        const result = await doGenerate();
        await settle(reserved, result);
        return result;
      } catch (error) {
        await settle(reserved, null, "failed");
        throw creditError(error) ?? error;
      }
    },
    wrapStream: async ({ doStream, params }) => {
      const reserved = await reserveFor(params);
      let streamed;
      try {
        streamed = await doStream();
      } catch (error) {
        await settle(reserved, null, "failed");
        throw creditError(error) ?? error;
      }
      let finish = null;
      let settled = false;
      const done = async (detail) => {
        if (settled) return;
        settled = true;
        await settle(reserved, finish, detail);
      };
      const stream = streamed.stream.pipeThrough(
        new TransformStream({
          transform(part, controller) {
            if (part?.type === "finish") finish = { usage: part.usage, providerMetadata: part.providerMetadata };
            controller.enqueue(part);
          },
          async flush() {
            await done(finish ? "" : "ended without a finish");
          },
          async cancel() {
            await done("cancelled");
          },
        }),
      );
      return { ...streamed, stream };
    },
  };
}

// The language model for a test model id, or null for any other id.
export function createTestModel(id, { projectKey = "", ledger, apiKey, fetch } = {}) {
  const arm = armOfModelId(id);
  if (!arm) return null;
  const openrouter = createOpenRouter({ ...(apiKey ? { apiKey } : {}), ...(fetch ? { fetch } : {}) });
  return wrapLanguageModel({ model: openrouter.chat(arm.model, testModelSettings(arm)), middleware: budgetMiddleware({ arm, projectKey, ledger }) });
}

// Whether a failed step of a test workflow is run again: only while the
// workflow has retries left and the budget is not used up. Records the
// retry when it is. store: the platform store, or null without a database.
export async function claimRetry({ store, workflow, projectKey, reason }) {
  const arm = armOfWorkflow(workflow);
  if (!arm) return { retry: false, why: "not a model test workflow" };
  if (!store) return { retry: false, why: "the platform's database is not connected, so retries cannot be counted" };
  const used = await store.modelTestRetries({ experiment: EXPERIMENT, workflow });
  if (used >= MAX_RETRIES) return { retry: false, why: `this workflow has used its ${MAX_RETRIES} retries` };
  const budget = await store.modelTestBudget(EXPERIMENT);
  if (budget && Number(budget.committed_usd) + Number(budget.reserved_usd) >= CAP_USD) return { retry: false, why: capReachedText(budget, 0) };
  await store.recordModelTestEvent({ experiment: EXPERIMENT, workflow, projectKey, kind: "retry", model: arm.model, detail: String(reason ?? "") });
  return { retry: true, attempt: used + 2, of: MAX_RETRIES + 1 };
}
