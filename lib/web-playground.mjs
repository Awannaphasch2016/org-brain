// The Agent Playground's web API (Ivy, 18 Dec 2026), for the page Org Brain UI
// will build (docs/agent-playground.md):
//   GET  /web/playground/catalog         every phase agent and subagent (generated/agent-catalog.mjs)
//   GET  /web/playground/runs?ids=a,b    recorded runs, newest first; with ids, those runs with their input and output, for side by side
//   POST /web/playground/runs            start a run of a pair alone: { pair, input, model, writerModel?, verifierModel?, threshold, maxRounds, extraInstructions?, verifierInstructions?, label? }
// Reads: a platform owner (platform.read_report). A run: platform.run_playground.
import { authorizer } from "./authorize.mjs";
import { fail } from "./web-api.mjs";
import { AGENT_CATALOG } from "../generated/agent-catalog.mjs";
import { currentPrice, perMillion, priceKeyOf } from "./model-prices.mjs";
import { CAP_USD, PLAYGROUND_MODELS, PLAYGROUND_PROJECT, checkInput, playgroundBudget, playgroundRuns, playgroundSettings } from "./agent-playground.mjs";

// With this much of the cap left, or less, no run is started.
const SPENT_BELOW_USD = 0.01;

async function allowed(store, person, action) {
  const decision = await authorizer(store)({ identity: person.identity, action }).catch(() => ({ allowed: false }));
  return decision.allowed === true;
}

// A model's current price per million tokens, or null when model_prices has
// none (the page then shows it as unpriced; a run with it is refused).
async function priceOf(store, model) {
  try {
    return perMillion(await currentPrice(store, priceKeyOf(model)));
  } catch {
    return null;
  }
}

export async function getPlaygroundCatalog(store, person) {
  if (!(await allowed(store, person, "platform.read_report"))) return fail(403, "permission", "Only a platform owner can open the Agent Playground.");
  return {
    status: 200,
    body: {
      ...AGENT_CATALOG,
      playground: {
        pairs: [{ pair: "srs", agent: "specification", writer: "srs-writer", verifier: "srs-verifier" }],
        models: await Promise.all(Object.entries(PLAYGROUND_MODELS).map(async ([name, arm]) => ({ name, model: arm.model, host: arm.provider.only[0], prices: await priceOf(store, arm.model) }))),
        defaults: { model: "deepseek", threshold: 8, maxRounds: 2 },
        capUsd: CAP_USD,
        budget: await playgroundBudget(store),
      },
    },
  };
}

export async function getPlaygroundRuns(store, person, { ids = null } = {}) {
  if (!(await allowed(store, person, "platform.read_report"))) return fail(403, "permission", "Only a platform owner can read the Agent Playground's runs.");
  const wanted = ids ? String(ids).split(",").map((id) => id.trim()).filter(Boolean).slice(0, 4) : null;
  const rows = await store.runEventsOf({ projectKey: PLAYGROUND_PROJECT });
  return { status: 200, body: { runs: playgroundRuns(rows, { ids: wanted, withOutput: Boolean(wanted) }), budget: await playgroundBudget(store) } };
}

// start({ input, settings, runId }) runs the pair in the background (the
// channel passes it waitUntil); the answer comes at once with the run's id.
export async function postPlaygroundRun(store, person, { body, start, newId = () => globalThis.crypto.randomUUID() }) {
  if (!(await allowed(store, person, "platform.run_playground"))) return fail(403, "permission", "Only a platform owner can run agents in the Agent Playground.");
  const settings = playgroundSettings(body ?? {});
  if (!settings.ok) return fail(400, "validation", settings.error);
  const input = checkInput(body?.input);
  if (!input.ok) return fail(400, "validation", input.error);
  const budget = await playgroundBudget(store);
  if (budget.leftUsd <= SPENT_BELOW_USD) return fail(409, "cap_reached", `The Agent Playground's $${CAP_USD.toFixed(2)} is spent; no run is started.`);
  const runId = newId();
  start({ input: input.input, settings: settings.settings, runId });
  return { status: 202, body: { run: { id: runId, status: "running", settings: settings.settings }, budget } };
}
