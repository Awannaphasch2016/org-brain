// Which platform serves karant.ai's model calls (decision CD-048). One
// platform at a time, chosen by KARANT_MODEL_ROUTE:
//   unset or "gateway"  Vercel AI Gateway, as before.
//   "openrouter"        OpenRouter (key: OPENROUTER_API_KEY). Claude models
//                       are served by Anthropic only, other models by the
//                       one host OPENROUTER_HOSTS names.
// There is no automatic fallback. A call that fails on the chosen platform
// fails, and the person is told why. Nothing retries it on the other
// platform or with another host of the same model (owner, 2026-12-10:
// "No fallback on credit. If u don't switch from one route to another in
// time, it will fail honestly.").
//
// How it works: every model in karant.ai is an AI Gateway id string, the
// keys of OPENROUTER_MODELS below. The AI SDK resolves a string model through
// globalThis.AI_SDK_DEFAULT_PROVIDER when it is set, and through AI Gateway
// otherwise. eve steps aside when it is set. installModelRoute sets it for
// "openrouter" and leaves it alone for "gateway". lib/harness-runtime.ts
// calls installModelRoute when it loads. Every agent's and subagent's model
// is a dynamic model from that file, so eve loads it, and with it the
// route, before a process makes its first model call.
import { customProvider, wrapLanguageModel } from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { callingAgent, callScope, defaultCallSink, deliver, modelCallRecord } from "./model-usage.mjs";

export const MODEL_ROUTES = Object.freeze(["gateway", "openrouter"]);

// AI Gateway id -> OpenRouter model name. A model without a name here does
// not run on OpenRouter: the call fails and says so.
export const OPENROUTER_MODELS = Object.freeze({
  "anthropic/claude-opus-5.5": "anthropic/claude-opus-5.5",
  "anthropic/claude-sonnet-5.5": "anthropic/claude-sonnet-5.5",
  "anthropic/claude-haiku-5.5": "anthropic/claude-haiku-5.5",
  // Owner, 2026-12-10: the UI/UX design step's model, chosen by the UI/UX
  // model test (#426).
  "deepseek/deepseek-v4.1-flash-1017": "deepseek/deepseek-v4.1-flash-1017",
});

// The one host that serves each model on OpenRouter, as in the UI/UX model
// test. A model not listed here is a Claude model, served by Anthropic.
export const OPENROUTER_HOSTS = Object.freeze({
  "deepseek/deepseek-v4.1-flash-1017": Object.freeze({ only: ["deepinfra"], quantizations: ["fp8"] }),
});

// Sent with every OpenRouter call. provider: the model's one host serves
// the call and no other host may take it over. cache_control (Claude
// models): Anthropic's automatic prompt caching, in place of AI Gateway's
// (eve asks AI Gateway to cache automatically and adds no cache breakpoints
// for a Gateway model id). usage: OpenRouter reports each call's cost, which
// lib/model-usage.mjs records (cost-optimizer, issue #453).
export function openRouterSettings(id = "anthropic/claude-opus-5.5") {
  const host = OPENROUTER_HOSTS[id];
  if (host) return { provider: { ...host, allow_fallbacks: false }, usage: { include: true } };
  return {
    provider: { only: ["anthropic"], allow_fallbacks: false },
    cache_control: { type: "ephemeral" },
    usage: { include: true },
  };
}

// eve sets no output limit, and AI Gateway applied its own. OpenRouter's
// default for a call without one is not something karant.ai controls, so
// each call asks for this many tokens at most. Every Claude model karant.ai
// uses allows up to 128,000, and eve streams every call.
export const MAX_OUTPUT_TOKENS = 64_000;


// eve adds these to every call for AI Gateway's usage reports. OpenRouter
// would list the app under its title and production URL in its public app
// rankings, so they are not sent there.
const ATTRIBUTION_HEADERS = new Set(["x-title", "http-referer", "x-openrouter-title"]);

// Tools AI Gateway runs itself, such as eve's default web search (Exa,
// "gateway.exa_search"). OpenRouter cannot run them, so a call through
// OpenRouter goes without them and the log says so once per tool.
function gatewayHosted(tool) {
  return tool?.type === "provider" && typeof tool.id === "string" && tool.id.startsWith("gateway.");
}

const leftOut = new Set();

// The step's reasoning effort goes to OpenRouter as reasoning.effort, as it
// is. "provider-default" (or none set) sends no effort, so the model's own
// default applies, as on AI Gateway. Whether a model takes an effort is the
// model's rule (Claude's Opus and Sonnet models always think, so they refuse
// "none"); a refused call fails with OpenRouter's reason.
function reasoningEffort(reasoning) {
  return reasoning === undefined || reasoning === null || reasoning === "provider-default" ? null : reasoning;
}

function withoutAttribution(headers) {
  if (!headers) return headers;
  return Object.fromEntries(Object.entries(headers).filter(([name]) => !ATTRIBUTION_HEADERS.has(name.toLowerCase())));
}

// The call as OpenRouter's provider should see it. The AI SDK's own
// reasoning setting is passed on as OpenRouter's reasoning.effort, because
// OpenRouter's provider reads it only from providerOptions.openrouter.
export function openRouterCallParams(params) {
  const effort = reasoningEffort(params.reasoning);
  const tools = params.tools?.filter((tool) => {
    if (!gatewayHosted(tool)) return true;
    if (!leftOut.has(tool.id)) {
      leftOut.add(tool.id);
      console.warn(`[model-route] ${tool.name ?? tool.id} runs only on AI Gateway (${tool.id}); calls through OpenRouter go without it`);
    }
    return false;
  });
  const openrouter = { ...params.providerOptions?.openrouter, ...(effort ? { reasoning: { effort } } : {}) };
  return {
    ...params,
    maxOutputTokens: params.maxOutputTokens ?? MAX_OUTPUT_TOKENS,
    headers: withoutAttribution(params.headers),
    ...(params.tools ? { tools } : {}),
    providerOptions: { ...params.providerOptions, openrouter },
  };
}

// OpenRouter answers HTTP 402 when it won't take a call for money reasons,
// and its error's metadata.limit_source says which
// (https://openrouter.ai/docs/api_reference/limits):
//   openrouter_in_flight_budget  the calls already running hold all that the
//                                account may spend at once (a share of a
//                                small balance); it names a wait in
//                                Retry-After.
//   openrouter_credits           the balance can't cover the call, or (reason
//                                weight_exceeds_budget) this one call's
//                                estimated cost is more than that at-once
//                                limit, so waiting won't help.
//   openrouter_key_limit         the API key's own credit limit is used up.
// eve shows the error's message in Slack, so it says what happened and what
// to do, in place of the bare API error.
export function creditError(error, { tries = 1 } = {}) {
  if (error?.statusCode !== 402) return null;
  const body = errorBody(error);
  const said = String(body?.message ?? error?.message ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  const status = `HTTP 402${said ? `: ${said}` : ""}`;
  const source = body?.metadata?.limit_source;
  const what =
    source === "openrouter_in_flight_budget"
      ? `OpenRouter refused this call because the calls already running hold all that karant.ai's OpenRouter account may spend at once (${status}), and it was still full after ${tries} tries. Add credit to raise that limit, or try again in a few minutes.`
      : source === "openrouter_credits" && body?.metadata?.reason === "weight_exceeds_budget"
        ? `OpenRouter refused this call because its estimated cost (its prompt plus the most output it may write) is more than karant.ai's OpenRouter account may spend at once with its current balance (${status}). Add credit to raise that limit, then try again.`
        : source === "openrouter_key_limit"
          ? `OpenRouter refused this call because its API key's own credit limit is used up (${status}). Raise the key's limit in OpenRouter, or wait for it to reset, then try again.`
          : `OpenRouter has no credit left for this call (${status}). Add credit to karant.ai's OpenRouter account, then try again.`;
  return new Error(`${what} karant.ai does not move model calls to another platform on its own.`, { cause: error });
}

function errorBody(error) {
  if (error?.data?.error) return error.data.error;
  try {
    return JSON.parse(error?.responseBody ?? "")?.error ?? null;
  } catch {
    return null;
  }
}

// A call refused for the in-flight budget is sent again to OpenRouter, the
// same model and host, after the wait OpenRouter names: OpenRouter's own
// advice for that case. This is waiting, not a fallback. After
// IN_FLIGHT_TRIES tries, or for any other refusal, the call fails.
export const IN_FLIGHT_TRIES = 6;
const IN_FLIGHT_WAIT_MAX_SECONDS = 30;

function inFlightWait(error) {
  if (error?.statusCode !== 402 || errorBody(error)?.metadata?.limit_source !== "openrouter_in_flight_budget") return null;
  const header = String(error?.responseHeaders?.["retry-after"] ?? "").trim();
  const seconds = header === "" ? Number.NaN : Number(header);
  return Number.isFinite(seconds) && seconds >= 0 ? Math.min(seconds, IN_FLIGHT_WAIT_MAX_SECONDS) : 5;
}

async function honest(call) {
  for (let tries = 1; ; tries++) {
    try {
      return await call();
    } catch (error) {
      const wait = tries < IN_FLIGHT_TRIES ? inFlightWait(error) : null;
      if (wait === null) throw creditError(error, { tries }) ?? error;
      console.warn(`[model-route] OpenRouter's in-flight budget is full (calls already running hold all the account may spend at once); sending the call again in ${wait}s, try ${tries + 1} of ${IN_FLIGHT_TRIES}`);
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    }
  }
}

// The route's middleware for one model. Each call also leaves a usage
// record (lib/model-usage.mjs) with the agent that made it, taken from the
// attribution header before it is removed, and the project, workflow and
// organisation the call was for (callScope, read as the call starts).
// sink: where records go.
export function openRouterMiddleware({ model = "", sink = null } = {}) {
  const calls = new WeakMap();
  const record = (params, startedAt, result, status) => {
    const call = calls.get(params);
    return deliver(sink, modelCallRecord({ agent: call?.agent ?? "", scope: call?.scope, model, result, startedAt, status }));
  };
  return Object.freeze({
    specificationVersion: "v4",
    transformParams: async ({ params }) => {
      const sent = openRouterCallParams(params);
      calls.set(sent, { agent: callingAgent(params.headers), scope: callScope() });
      return sent;
    },
    wrapGenerate: async ({ doGenerate, params }) => {
      const startedAt = Date.now();
      let result;
      try {
        result = await honest(doGenerate);
      } catch (error) {
        await record(params, startedAt, null, "failed");
        throw error;
      }
      await record(params, startedAt, result, "ok");
      return result;
    },
    wrapStream: async ({ doStream, params }) => {
      const startedAt = Date.now();
      let streamed;
      try {
        streamed = await honest(doStream);
      } catch (error) {
        await record(params, startedAt, null, "failed");
        throw error;
      }
      let finish = null;
      let recorded = false;
      const done = async (status) => {
        if (recorded) return;
        recorded = true;
        await record(params, startedAt, finish, status);
      };
      const stream = streamed.stream.pipeThrough(
        new TransformStream({
          transform(part, controller) {
            if (part?.type === "finish") finish = { usage: part.usage, providerMetadata: part.providerMetadata };
            controller.enqueue(part);
          },
          async flush() {
            await done(finish ? "ok" : "ended without a finish");
          },
          async cancel() {
            await done("cancelled");
          },
        }),
      );
      return { ...streamed, stream };
    },
  });
}

// A provider that refuses every model with one reason.
function refusing(reason) {
  const refuse = (modelId) => {
    throw new Error(reason(modelId));
  };
  return { specificationVersion: "v4", languageModel: refuse, embeddingModel: refuse, imageModel: refuse };
}

// The provider for a route, or null for "gateway" (AI Gateway resolves the
// ids itself). An unknown route refuses every call rather than quietly
// using AI Gateway.
export function createModelRoute({ route, apiKey, fetch, sink = defaultCallSink() } = {}) {
  if (route === "gateway") return null;
  if (route !== "openrouter") {
    return refusing(() => `KARANT_MODEL_ROUTE is "${route}", which karant.ai does not know. Set it to "gateway" (Vercel AI Gateway) or "openrouter" in Vercel; until then no model call runs.`);
  }
  const openrouter = createOpenRouter({ ...(apiKey ? { apiKey } : {}), ...(fetch ? { fetch } : {}) });
  const languageModels = Object.fromEntries(
    Object.entries(OPENROUTER_MODELS).map(([id, name]) => [id, wrapLanguageModel({ model: openrouter.chat(name, openRouterSettings(id)), middleware: openRouterMiddleware({ model: id, sink }) })]),
  );
  return customProvider({
    languageModels,
    fallbackProvider: refusing((modelId) => `Model "${modelId}" has no OpenRouter name, so it can't run while KARANT_MODEL_ROUTE is "openrouter". Add it to OPENROUTER_MODELS in lib/model-route.mjs.`),
  });
}

export function routeFromEnv(env = process.env) {
  const value = String(env.KARANT_MODEL_ROUTE ?? "").trim().toLowerCase();
  return value || "gateway";
}

const INSTALLED = Symbol.for("karant.modelRoute");

// Points string model ids at the route's platform for this process, and
// returns the route. Safe to call more than once.
export function installModelRoute({ env = process.env, fetch } = {}) {
  const route = routeFromEnv(env);
  const provider = createModelRoute({ route, fetch });
  if (provider) {
    if (globalThis[INSTALLED] !== route) console.log(`[model-route] model calls go to ${route === "openrouter" ? "OpenRouter (Anthropic only, no fallback)" : `nowhere: unknown route "${route}"`}`);
    globalThis.AI_SDK_DEFAULT_PROVIDER = provider;
    globalThis[INSTALLED] = route;
  } else if (globalThis[INSTALLED] !== undefined) {
    delete globalThis.AI_SDK_DEFAULT_PROVIDER;
    delete globalThis[INSTALLED];
  }
  return route;
}
