// What each model call costs (cost-optimizer, issue #453). Every call that
// goes through the OpenRouter route (lib/model-route.mjs) leaves one record:
// which agent made it, the model, its tokens, its cost as OpenRouter reports
// it, how long it took, and whether it ended well. The record is written to
// the log as a JSON line ("event": "karant.model-call") and, when the
// platform has a database, kept in model_calls, so a workflow run can be
// priced per step afterwards. Recording never fails or slows the call: a
// record that cannot be stored is reported in the log and dropped.
import { databaseConfigured, platform } from "./platform-db.mjs";

// A count the provider reported, or null when it reported none: an unknown
// count is not 0 (W0-4).
const number = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);

// Tokens and cost from what the AI SDK returned for a call: { usage,
// providerMetadata }. costUsd, and each token count, is null when it was not
// reported.
export function callUsage({ usage, providerMetadata } = {}) {
  const reported = providerMetadata?.openrouter?.usage ?? {};
  const first = (...values) => values.map(number).find((value) => value !== null) ?? null;
  const inputTokens = first(usage?.inputTokens?.total, usage?.inputTokens, reported.promptTokens);
  const outputTokens = first(usage?.outputTokens?.total, usage?.outputTokens, reported.completionTokens);
  const cachedTokens = first(usage?.inputTokens?.cacheRead, reported.promptTokensDetails?.cachedTokens);
  const costUsd = typeof reported.cost === "number" && Number.isFinite(reported.cost) ? reported.cost : null;
  return { inputTokens, outputTokens, cachedTokens, costUsd };
}

// The agent that made the call, from the attribution header eve sends with
// every call (x-title: the agent's name). "" when there is none.
export function callingAgent(headers) {
  for (const [name, value] of Object.entries(headers ?? {})) {
    if (name.toLowerCase() === "x-title" && typeof value === "string") return value.trim().slice(0, 100);
  }
  return "";
}

// What a call was for (issue #465): the project (one workflow run), its
// workflow and organisation. An Eve agent's process sets where this comes
// from once (lib/harness-runtime.ts: the session's harness scope); it is
// read when the call starts, inside the agent's turn. Empty when unknown.
const NO_SCOPE = Object.freeze({ projectKey: "", workflow: "", organization: "" });
let scopeSource = null;
export function setCallScope(source) {
  scopeSource = typeof source === "function" ? source : null;
}
export function callScope() {
  let scope = null;
  try {
    scope = scopeSource?.() ?? null;
  } catch {
    return NO_SCOPE;
  }
  if (!scope) return NO_SCOPE;
  const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  return { projectKey: text(scope.project ?? scope.projectKey, 100), workflow: text(scope.workflow, 100), organization: text(scope.organization, 100) };
}

// The agent each subagent belongs to (lib/harness-runtime.ts registers it
// when the agent's process loads its subagents). eve gives a subagent's
// session no harness scope, so the store finds a subagent call's project
// from its parent agent's recent calls (issue #465).
const subagentParents = new Map();
export function setSubagentParent(subagent, parent) {
  if (subagent && parent && subagent !== parent) subagentParents.set(String(subagent), String(parent));
}
export function parentAgentOf(agent) {
  return subagentParents.get(agent) ?? "";
}

export function modelCallRecord({ agent = "", model = "", result = null, startedAt, endedAt = Date.now(), status = "unknown", scope = NO_SCOPE, architecture = "v2-eve" }) {
  return {
    event: "karant.model-call",
    agent,
    model,
    status,
    ...NO_SCOPE,
    ...scope,
    architecture,
    parentAgent: parentAgentOf(agent),
    basis: "measured",
    ...callUsage(result ?? {}),
    durationMs: Number.isFinite(startedAt) ? Math.max(0, endedAt - startedAt) : null,
    at: new Date(endedAt).toISOString(),
  };
}

// Where records go in production: the log, and model_calls when the platform
// has a database.
export function defaultCallSink({ env = process.env, store = null } = {}) {
  return async (record) => {
    console.log(JSON.stringify(record));
    if (!store && !databaseConfigured(env)) return;
    try {
      await (store ?? (await platform({ env }))).recordModelCall(record);
    } catch (error) {
      console.error(`[model-usage] a model call's usage could not be stored: ${error instanceof Error ? error.message : error}`);
    }
  };
}

// Hands a record to the sink without letting the sink fail the call.
export async function deliver(sink, record) {
  try {
    await sink?.(record);
  } catch (error) {
    console.error(`[model-usage] a model call's usage could not be recorded: ${error instanceof Error ? error.message : error}`);
  }
}
