// The UI/UX model test's settings (lib/model-test.mjs says what the test
// is). Kept apart from the code that calls OpenRouter, so the workflow list
// and the Slack onboarding can read them without loading a model provider.
export const EXPERIMENT = "uiux-model-test-2026-12";
// Owner, 2026-12-10 18:25 UTC: raised from $2 to $5, after $1.97 was spent
// before any design step finished. The stored cap (model_test_budgets) was
// raised to match.
export const CAP_USD = 5;
export const MAX_RETRIES = 2;
export const TEST_MODEL_PREFIX = "openrouter:";

// Each arm: its workflow key, its model on OpenRouter, the one host that
// serves it (no fallback to another host), that host's prices in US dollars
// per million tokens on 2026-12-10 (for the reservation before a call, and
// for a call whose response does not say its cost), and the reasoning effort
// every step and subagent of the arm uses ("high", as the Opus steps do).
// contextWindow: the host's context window in tokens. eve needs it for a
// model that is not in AI Gateway's catalog (live 2026-12-10, #426: "Cannot
// select model ... has no context window for it").
export const ARMS = Object.freeze([
  Object.freeze({
    workflow: "uiux-test-deepseek",
    label: "DeepSeek V4.1 Flash",
    model: "deepseek/deepseek-v4.1-flash-1017",
    contextWindow: 1048576,
    provider: Object.freeze({ only: Object.freeze(["deepinfra"]), quantizations: Object.freeze(["fp8"]) }),
    prices: Object.freeze({ input: 0.098, output: 0.294, cacheRead: 0.00294 }),
    reasoning: "high",
  }),
  Object.freeze({
    workflow: "uiux-test-muse-spark",
    label: "Muse Spark 1.3 (contributor tier)",
    model: "meta/muse-spark-1.3-contributor",
    contextWindow: 1048576,
    provider: Object.freeze({ only: Object.freeze(["meta"]) }),
    prices: Object.freeze({ input: 0.1, output: 0.2, cacheRead: 0.002 }),
    reasoning: "high",
  }),
  Object.freeze({
    workflow: "uiux-test-muse-ember",
    label: "Muse Ember",
    model: "meta/muse-ember",
    contextWindow: 1048576,
    provider: Object.freeze({ only: Object.freeze(["google-vertex"]) }),
    prices: Object.freeze({ input: 0.1, output: 0.5, cacheRead: 0.004 }),
    reasoning: "high",
  }),
  Object.freeze({
    workflow: "uiux-test-haiku",
    label: "Claude Haiku 5.5 (reference)",
    model: "anthropic/claude-haiku-5.5",
    contextWindow: 1000000,
    provider: Object.freeze({ only: Object.freeze(["anthropic"]) }),
    prices: Object.freeze({ input: 0.1, output: 0.5, cacheRead: 0.01 }),
    reasoning: "high",
  }),
]);

export const TEST_WORKFLOWS = Object.freeze(ARMS.map((arm) => arm.workflow));

export function testModelId(arm) {
  return `${TEST_MODEL_PREFIX}${arm.model}`;
}

export function isTestModelId(id) {
  return typeof id === "string" && id.startsWith(TEST_MODEL_PREFIX);
}

export function armOfModelId(id) {
  return isTestModelId(id) ? ARMS.find((arm) => testModelId(arm) === id) ?? null : null;
}

export function armOfWorkflow(workflow) {
  return ARMS.find((arm) => arm.workflow === workflow) ?? null;
}

export function isTestWorkflow(workflow) {
  return TEST_WORKFLOWS.includes(workflow);
}
