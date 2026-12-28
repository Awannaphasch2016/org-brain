// W3-3 (owner-approved foundations plan, 19 Dec 2026): one request trace id
// follows a piece of work from what started it, through its runs, to each
// decision about it and each effect of those decisions.
//
// It is the request trace id W1-5 gave runs, run_events and model_calls
// (migration 041); migration 046 adds it to acted_for_records and gate_cards.
// Migration 048 renamed it from correlation id to request trace id (owner,
// 20 Dec 2026, CD-056), so that it does not clash with the Eve trace id,
// Eve's own per-session trace (run_events.eve_trace_id, lib/obs.mjs).
// There is no second request trace id. It is made once, where the work enters karant.ai,
// and handed on through function arguments, never through a global:
//
//   slack:<team>:<channel>:<ts>   a Slack message or button press (the ts of
//                                 the message, or of the press)
//   web:<id>                      an Org Brain UI request
//   agent-api:<id>                a delegate agent's API call
//   cli:<id>                      a command of the ob command line (plan W2-5)
//   <acted-for record id>         work a decision started with nothing before
//                                 it: the decision's own acted-for record
//
// How it is handed on:
//   - a run carries the id of what started it; a restart or continue, its
//     parent run's (lib/run-outcome.mjs syncRunSql);
//   - a gate card carries the id of the run whose work it shows
//     (lib/platform-store.mjs recordGateCard);
//   - a gate decision carries its card's id, else the id of what started the
//     decision, else its own record's id (lib/gate-decision-audit.mjs);
//   - an effect of a decision (the merge, the close) carries its decision's;
//     the decision comment and the card's update are run events with it;
//   - a Request revision is the same piece of work: the revised run carries
//     the decision's request trace id. An approval ends the piece of work: the
//     next step's run is new work that the approval started, so it carries
//     the approval's own acted-for record id, and the story of the approval
//     lists it under "started next".
//
// Rows written before migration 046 (acted-for records, gate cards) and runs
// whose start was not known have no request trace id. They stay valid and are
// read as they are; nothing is invented for them (W1-5).
import { randomUUID } from "node:crypto";

export const REQUEST_TRACE_MAX = 200;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const part = (value) => String(value ?? "").replace(/[:\s]+/g, "-").slice(0, 60);

// A Slack message or press. ts: the message's or the press's ts; the
// thread's when that is all the caller has. null when the place is unknown.
export function slackRequestTrace({ teamId = "", channelId = "", ts = "" } = {}) {
  if (!channelId || !ts) return null;
  return `slack:${part(teamId)}:${part(channelId)}:${part(ts)}`.slice(0, REQUEST_TRACE_MAX);
}

// An Org Brain UI request or a delegate agent's API call. id: the request's
// own id where the platform gives one, else a new one.
export function channelRequestTrace(channel, id = null) {
  if (!["web", "agent-api", "cli"].includes(channel)) throw new Error(`request trace: no request channel ${channel}`);
  const own = String(id ?? "").trim();
  return `${channel}:${own ? part(own).slice(0, 120) : randomUUID()}`;
}

// What started the work a request trace id names, read from the id alone:
// { kind: slack | web | agent-api | cli | decision | unknown, ... }. An id nobody
// made this way is unknown, never guessed.
export function startedBy(requestTraceId) {
  const id = String(requestTraceId ?? "");
  if (!id) return { kind: "unknown" };
  const slack = id.match(/^slack:([^:]*):([^:]+):(.+)$/);
  if (slack) return { kind: "slack", teamId: slack[1] || null, channelId: slack[2], ts: slack[3] };
  const request = id.match(/^(web|agent-api|cli):(.+)$/);
  if (request) return { kind: request[1], request: request[2] };
  if (UUID.test(id)) return { kind: "decision", actedFor: id.toLowerCase() };
  return { kind: "unknown" };
}

// The request trace id a gate decision carries: the work its card shows, else
// what started the decision. null: the database then gives the record its
// own id (lib/platform-store.mjs addActedFor).
export function decisionRequestTrace({ card = null, started = null } = {}) {
  return card?.request_trace_id || started || null;
}

// The request trace id of work a decision starts: a revision stays in the
// decision's piece of work; anything else (the next step after an
// approval) is new work, started by the decision's own record.
export function startedByDecision(actedFor, { revision = false } = {}) {
  if (!actedFor?.id) return null;
  return revision ? actedFor.requestTraceId || actedFor.id : actedFor.id;
}

// --- the story of one request trace id ------------------------------------------

const iso = (value) => (value instanceof Date ? value.toISOString() : value ? new Date(value).toISOString() : null);
const json = (value) => {
  if (typeof value !== "string") return value ?? {};
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
};

// The whole chain for one decision (an acted-for record id) or one
// request trace id, from the platform's records, in one call:
//   { requestTraceId, startedBy, startedByDecision, runs, gateCards,
//     decisions, effects, obligations, events, modelCalls, startedNext }
// A decision written before migration 046 has no request trace id: its chain
// is the decision, its effects, its obligations and the runs it started
// (W1-5 gave those its id), and requestTraceId is null.
export async function requestTraceChain(store, { decision = null, requestTraceId = null } = {}) {
  let id = requestTraceId ? String(requestTraceId) : null;
  let row = null;
  if (decision) {
    row = await store.actedForById(String(decision));
    if (!row) return null;
    id = row.request_trace_id ?? null;
  }
  if (!id && !row) return null;
  const rows = await store.requestTraceRows({ requestTraceId: id, decisionIds: row && !id ? [row.id] : [] });
  const decisions = rows.actedFor.filter((entry) => entry.kind === "decision");
  const started = startedBy(id);
  return {
    requestTraceId: id,
    startedBy: started,
    // When the work was started by a decision of an earlier piece of work.
    startedByDecision: rows.startedByDecision ?? null,
    runs: rows.runs,
    gateCards: rows.gateCards,
    decisions,
    effects: rows.actedFor.filter((entry) => entry.kind === "effect"),
    obligations: rows.obligations,
    events: rows.events,
    modelCalls: rows.modelCalls,
    // Work the decisions of this chain started (the next step after an
    // approval), each its own chain.
    startedNext: rows.startedNext,
  };
}

// The chain as a timeline, oldest first: { at, source, what, detail }.
export function chainEntries(chain) {
  if (!chain) return [];
  const entries = [];
  const started = chain.startedBy ?? { kind: "unknown" };
  const opening = {
    slack: `a Slack message or press in ${started.channelId} at ${started.ts}`,
    web: `an Org Brain UI request (${started.request})`,
    "agent-api": `a delegate agent's API call (${started.request})`,
    cli: `a command of the ob command line (${started.request})`,
    decision: `decision ${started.actedFor}`,
    unknown: "unknown",
  }[started.kind] ?? "unknown";
  const first = [chain.startedByDecision?.created_at, ...chain.runs.map((run) => run.started_at), ...chain.decisions.map((row) => row.created_at)].map(iso).filter(Boolean).sort()[0] ?? null;
  entries.push({ at: first ?? "", source: "start", what: `started by ${opening}`, detail: chain.requestTraceId ? `request-trace=${chain.requestTraceId}` : "no request trace id (written before W3-3)" });
  for (const run of chain.runs) {
    entries.push({ at: iso(run.started_at), source: "run", what: `${run.kind} run ${run.started_as || ""} started`.replace(/\s+/g, " "), detail: `id=${run.id} stage=${run.stage}${run.parent_run_id ? ` after run ${run.parent_run_id}` : ""}` });
    if (run.status !== "running") entries.push({ at: iso(run.ended_at ?? run.started_at), source: "run", what: `${run.kind} run stopped: ${run.stop_reason ?? "unknown"}`, detail: `id=${run.id}` });
  }
  for (const card of chain.gateCards) entries.push({ at: iso(card.posted_at), source: "gate", what: `gate card PR #${card.pr} posted`, detail: `card=${card.id} stage=${card.stage} state=${card.state}${card.run_id ? ` run=${card.run_id}` : ""}` });
  for (const row of chain.decisions) {
    entries.push({ at: iso(row.created_at), source: "decision", what: `${row.action} ${row.outcome}`, detail: `acted-for=${row.id} by ${row.actor_kind === "person" ? `person ${row.actor_user_id}` : `delegate agent ${row.agent_id}`} for ${row.for_user_id} via ${row.channel}${row.refusal_code ? ` refused: ${row.refusal_code}` : ""}` });
  }
  for (const row of chain.effects) {
    const execution = json(row.execution);
    entries.push({ at: iso(row.created_at), source: "effect", what: `${execution.effect ?? row.action} ${row.effect_state}`, detail: `acted-for=${row.id} follows ${row.follows}${execution.detail ? ` — ${execution.detail}` : ""}` });
  }
  for (const row of chain.obligations) entries.push({ at: iso(row.created_at), source: "obligation", what: `${row.kind} obligation ${row.state}`, detail: `key=${row.key}` });
  for (const row of chain.events) {
    const attrs = json(row.attrs);
    entries.push({ at: iso(row.at), source: row.kind === "effect" ? "effect" : "event", what: `${row.name} ${row.outcome}`.trim(), detail: [row.run_id && `run=${row.run_id}`, attrs.what, attrs.actedFor && `acted-for=${attrs.actedFor}`, row.error_message && `error: ${row.error_message}`].filter(Boolean).join(" ") });
  }
  for (const run of chain.startedNext) entries.push({ at: iso(run.started_at), source: "next", what: `started next: ${run.kind} run of ${run.stage}`, detail: `id=${run.id} request-trace=${run.request_trace_id}` });
  return entries.sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

export function renderChain(chain) {
  if (!chain) return "No such decision or request trace id.\n";
  const lines = [`# Run story of request trace ${chain.requestTraceId ?? "(none)"}`, ""];
  for (const entry of chainEntries(chain)) lines.push(`- ${entry.at} [${entry.source}] ${entry.what}${entry.detail ? ` — ${entry.detail}` : ""}`);
  return `${lines.join("\n")}\n`;
}
