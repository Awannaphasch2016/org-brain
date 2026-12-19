// The Agent Playground's model calls in production (lib/agent-playground.mjs):
// each call goes through OpenRouter to its model's one host, after reserving
// what it could cost within the playground's cap (the UI/UX model test's
// middleware, lib/model-test.mjs budgetMiddleware), and leaves one record in
// model_calls. Kept apart so the run's loop and its tests load no provider.
import { generateText, wrapLanguageModel } from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { budgetMiddleware, callCost, testModelSettings, TEST_MAX_OUTPUT_TOKENS } from "./model-test.mjs";
import { PLAYGROUND_EXPERIMENT, PLAYGROUND_MODELS, PLAYGROUND_PROJECT, playgroundLedger } from "./agent-playground.mjs";

// callModel for runPlayground. store: the platform store.
export function openRouterCallModel({ store, apiKey, fetch } = {}) {
  const openrouter = createOpenRouter({ ...(apiKey ? { apiKey } : {}), ...(fetch ? { fetch } : {}) });
  const ledger = playgroundLedger({ store });
  return async ({ agent, model: name, system, messages, signal }) => {
    const arm = PLAYGROUND_MODELS[name];
    if (!arm) throw new Error(`no playground model ${name}`);
    const model = wrapLanguageModel({ model: openrouter.chat(arm.model, testModelSettings(arm)), middleware: budgetMiddleware({ arm, projectKey: PLAYGROUND_PROJECT, ledger }) });
    const startedAt = Date.now();
    let result = null;
    let status = "ok";
    try {
      result = await generateText({ model, system, messages, maxOutputTokens: TEST_MAX_OUTPUT_TOKENS, abortSignal: signal });
      return { text: result.text, ...usageOf(arm, result) };
    } catch (error) {
      status = "failed";
      throw error;
    } finally {
      const usage = result ? usageOf(arm, result) : { costUsd: 0, inputTokens: 0, outputTokens: 0 };
      try {
        await store?.recordModelCall({ agent, model: arm.model, status, ...usage, durationMs: Date.now() - startedAt, projectKey: PLAYGROUND_PROJECT, workflow: PLAYGROUND_EXPERIMENT, architecture: "playground", basis: "measured" });
      } catch (error) {
        console.error(`[playground] a model call's usage could not be stored: ${error instanceof Error ? error.message : error}`);
      }
    }
  };
}

function usageOf(arm, result) {
  const spent = callCost(arm, { usage: result.usage, providerMetadata: result.providerMetadata });
  return { costUsd: spent.cost, inputTokens: spent.inputTokens, outputTokens: spent.outputTokens };
}
