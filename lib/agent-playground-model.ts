// The Agent Playground's model calls in production (lib/agent-playground.mjs).
// A call goes through the one place every paid model call of karant.ai
// passes: the AI SDK's default provider, which lib/harness-runtime.ts installs
// with the route (lib/model-route.mjs) and the platform's spend reservation
// (lib/spend-reservation.mjs). On top of that, the call reserves what
// it could cost within the playground's own cap (CAP_USD across all its runs)
// before it is sent, and settles with what it cost. The route records each
// call in model_calls with the agent "playground:<subagent>", which the cost
// report leaves out of workflow-run costs (lib/platform-store.mjs costReport).
import { generateText, wrapLanguageModel } from "ai";
import { DEFAULT_MODEL } from "./harness-runtime.js";
import { estimatedCost, estimateInputTokens, reservationFor, TEST_MAX_OUTPUT_TOKENS } from "./model-test.mjs";
import { callUsage } from "./model-usage.mjs";
import { currentPrice, perMillion, priceKeyOf } from "./model-prices.mjs";
import { PLAYGROUND_AGENT_PREFIX, PLAYGROUND_MODELS, playgroundLedger } from "./agent-playground.mjs";

// Loading harness-runtime installs the reserved provider; DEFAULT_MODEL is
// named so the import is kept.
void DEFAULT_MODEL;

// temperature: for a trial of a steadier verifier (24 Dec 2026). Not sent unless a caller gives it.
type Call = { agent: string; model: string; system: string; messages: { role: "user" | "assistant"; content: string }[]; signal?: AbortSignal; temperature?: number };
type Provider = { languageModel(id: string): unknown };

type Price = { input: number; output: number; cacheRead: number };

function costOf(price: Price, result: any) {
  const usage = callUsage(result);
  const costUsd = usage.costUsd ?? estimatedCost(price, { inputTokens: usage.inputTokens ?? 0, cachedTokens: usage.cachedTokens ?? 0, outputTokens: usage.outputTokens ?? 0 });
  return { costUsd, inputTokens: usage.inputTokens, outputTokens: usage.outputTokens };
}

// The playground's cap, kept as the UI/UX model test keeps its own: reserve,
// send, then settle with the real cost (or release when the call failed).
function playgroundCap(price: Price, ledger: ReturnType<typeof playgroundLedger>) {
  return {
    specificationVersion: "v4" as const,
    wrapGenerate: async ({ doGenerate, params }: { doGenerate: () => Promise<any>; params: any }) => {
      const reserved = reservationFor(price, { inputTokens: estimateInputTokens(params.prompt), maxOutputTokens: params.maxOutputTokens ?? TEST_MAX_OUTPUT_TOKENS });
      const held = await ledger.reserve(reserved);
      if (!held.ok) throw new Error(held.reason);
      try {
        const result = await doGenerate();
        await ledger.settle({ reserved, cost: costOf(price, result).costUsd });
        return result;
      } catch (error) {
        await ledger.settle({ reserved, cost: 0 });
        throw error;
      }
    },
  };
}

// callModel for runPlayground. store: the platform store.
export function reservedCallModel({ store }: { store: any }) {
  const ledger = playgroundLedger({ store });
  return async ({ agent, model: name, system, messages, signal, temperature }: Call) => {
    const arm = PLAYGROUND_MODELS[name];
    if (!arm) throw new Error(`no playground model ${name}`);
    // The model's current price (model_prices, lib/model-prices.mjs): a
    // model with no price is not called.
    const price = perMillion(await currentPrice(store, priceKeyOf(arm.model)));
    const provider = (globalThis as Record<PropertyKey, unknown>).AI_SDK_DEFAULT_PROVIDER as Provider | undefined;
    if (!provider) throw new Error("the reserved model provider is not installed, so no call is sent");
    const model = wrapLanguageModel({ model: provider.languageModel(arm.model) as any, middleware: playgroundCap(price, ledger) as any });
    const result = await generateText({ model, system, messages, maxOutputTokens: TEST_MAX_OUTPUT_TOKENS, abortSignal: signal, ...(typeof temperature === "number" ? { temperature } : {}), headers: { "x-title": `${PLAYGROUND_AGENT_PREFIX}${agent}` } });
    return { text: result.text, ...costOf(price, result) };
  };
}
