// One record of what happened in a workflow run, for people and agents who
// have to find out why a run failed (owner, 18 Dec 2026: "every failure
// should produce actionable information"). Every record is appended, never
// overwritten, to run_events and also written to the log as one JSON line
// ("event": "karant.run-event"), so the Vercel logs and the database say the
// same thing.
//
// A record says what happened (kind, name, outcome), where it belongs
// (project, stage, step run, eve session and its root session, the agent and
// its parent agent, the trace), what it cost (tokens, cost, duration), where a
// loop stood (round, rounds allowed), and why it failed (error type and
// message). Content too large for a field (a model's last output, a grader's
// verdict) goes in `payload`, kept up to PAYLOAD_MAX characters. Long-form
// model content lives in Vercel's traces (Agent Runs); the trace and session
// ids here lead there.
//
// Names follow OpenTelemetry's GenAI conventions where one exists (operation
// names invoke_agent, chat, execute_tool; usage as input and output tokens),
// so the records can be sent to any OTel destination later.
//
// Recording never fails or slows the work it describes: a record that cannot
// be stored is reported in the log and dropped.
//
// This module imports nothing at load time, so a workflow body can import it;
// the database is loaded only when a record is stored.

export const PAYLOAD_MAX = 64_000;
const TEXT_MAX = 2_000;

// The same secret shapes lib/trace.mjs removes: GitHub, Slack and bearer
// tokens, plus OpenRouter and other sk- keys.
const SECRET = /(ghs_[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}|xox[a-z]-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9-_]{16,}|Bearer\s+[A-Za-z0-9._~+/=-]{10,})/g;

export function redactSecrets(text) {
  return String(text).replace(SECRET, "[redacted]");
}

export function clip(value, max = TEXT_MAX) {
  if (value === undefined || value === null) return "";
  const text = redactSecrets(typeof value === "string" ? value : safeJson(value));
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function safeJson(value) {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

// An error, thrown or recorded, as { type, message }.
export function errorFields(error) {
  if (error === undefined || error === null) return { errorType: "", errorMessage: "" };
  if (typeof error === "string") return { errorType: "", errorMessage: clip(error) };
  const type = String(error.code ?? error.name ?? error.type ?? "");
  const message = error.message ?? error.detail ?? error.value ?? error;
  return { errorType: clip(type, 100), errorMessage: clip(message) };
}

const number = (value) => (Number.isFinite(Number(value)) && value !== null && value !== "" ? Number(value) : null);
const text = (value, max = 200) => (value === undefined || value === null ? "" : clip(value, max));

// The record as stored and logged. Unknown fields go in attrs.
export function runEvent(fields = {}) {
  const {
    kind = "event", name = "", outcome = "", projectKey = "", stage = "", stepRunId = null, runId = null, requestTraceId = null,
    sessionId = "", rootSessionId = "", parentSessionId = "", eveTraceId = "", eveSpanId = "",
    agent = "", parentAgent = "", round = null, maxRounds = null,
    inputTokens = null, outputTokens = null, cachedTokens = null, costUsd = null, durationMs = null,
    error, errorType, errorMessage, payload, attrs = {}, at = null, ...rest
  } = fields;
  const failure = error === undefined ? { errorType: text(errorType, 100), errorMessage: text(errorMessage, TEXT_MAX) } : errorFields(error);
  return {
    event: "karant.run-event",
    kind: text(kind, 50),
    name: text(name, 200),
    outcome: text(outcome, 50),
    projectKey: text(projectKey, 100),
    stage: text(stage, 50),
    stepRunId: stepRunId || null,
    // W1-5: the run (runs.id) and the request trace id of what started it;
    // null when not known. A step run's id is its run's id.
    runId: runId || null,
    requestTraceId: requestTraceId ? text(requestTraceId, 200) : null,
    sessionId: text(sessionId, 100),
    rootSessionId: text(rootSessionId, 100),
    parentSessionId: text(parentSessionId, 100),
    // Eve's own trace of the session (event.traceSeed), not the request
    // trace id above (CD-056).
    eveTraceId: text(eveTraceId, 64),
    eveSpanId: text(eveSpanId, 32),
    agent: text(agent, 100),
    parentAgent: text(parentAgent, 100),
    round: number(round),
    maxRounds: number(maxRounds),
    inputTokens: number(inputTokens),
    outputTokens: number(outputTokens),
    cachedTokens: number(cachedTokens),
    costUsd: number(costUsd),
    durationMs: number(durationMs),
    ...failure,
    payload: payload === undefined || payload === null ? "" : clip(payload, PAYLOAD_MAX),
    attrs: { ...attrs, ...rest },
    at: at ?? new Date().toISOString(),
  };
}

// Where records go in production: the log, and run_events when the platform
// has a database. The log line leaves out the payload (it can be 64k), and
// says how long it was.
export function defaultEventSink({ env = process.env, store = null } = {}) {
  return async (record) => {
    const { payload, ...line } = record;
    console.log(JSON.stringify(payload ? { ...line, payloadChars: payload.length } : line));
    if (store) return store.recordRunEvent(record);
    const { databaseConfigured, platform } = await import("./platform-db.mjs");
    if (!databaseConfigured(env)) return;
    await (await platform({ env })).recordRunEvent(record);
  };
}

let sink = null;
export function setEventSink(next) {
  sink = typeof next === "function" ? next : null;
}

// Records one event. Never throws.
export async function emit(fields) {
  let record;
  try {
    record = runEvent(fields);
    await (sink ?? defaultEventSink())(record);
  } catch (error) {
    try {
      console.error(`[run-event] not stored: ${record?.kind ?? "?"} ${record?.name ?? ""}: ${error instanceof Error ? error.message : error}`);
    } catch {
      // Logging never stops the work it describes.
    }
  }
}

// Fire and forget, for code that must not wait (a channel handler, a hook).
export function emitSoon(fields) {
  void emit(fields);
}
