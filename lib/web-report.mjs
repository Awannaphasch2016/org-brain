// Owner, 2026-12-15 (org-brain#584, goal 5): the Report page in Org Brain UI,
// redesigned goal-first (Figma DAH5IhsHvgvFHPNayzKgew, page "R2 · Goal-first").
// This is the read behind it: GET /web/report?since=&until=.
//
// It answers four questions in one call:
//   - what needs the owner: tasks platform agents put on hold for the owner
//     (the agent bus, the same rows as GET /web/platform-agents);
//   - the owner's goals and how close each is: the newest goal reading, which
//     the reporter platform agent takes from GitHub (report_goal_readings);
//   - where model spend went: model_calls in the period, per agent, with
//     each subagent under the phase agent it belongs to;
//   - how the platform agents stand right now: a count per state.
//
// Who may read: platform owners (platform.read_report). The page covers the
// whole company, every organisation's spend included.
import { authorizer } from "./authorize.mjs";
import { fail } from "./web-api.mjs";
import { NEEDS_OWNER_SQL, AGENTS_SQL, UNCLAIMED_SQL, platformAgentsView } from "./web-platform-agents.mjs";

const TEST_AGENT = "lt-%";
// The period read when the page names no start.
const DEFAULT_PERIOD_MS = 3 * 24 * 3600 * 1000;
// How many open items of a goal the page lists.
const OPEN_ITEMS_SHOWN = 5;

// Which phase agent each subagent belongs to, from agents/*/agent/subagents/
// on 15 Dec 2026. The calls record does not store the parent, so the report
// groups by this map. A subagent that two phase agents share is shown under
// "shared". Keep in step when a subagent is added (tests/web-report.test.mjs).
export const SUBAGENT_PARENTS = Object.freeze({
  "architecture-verifier": ["architecture"],
  "architecture-writer": ["architecture"],
  "build-reviewer": ["implementation"],
  "figma-design-grader": ["uiux"],
  "haiku-coder": ["specification", "uiux"],
  "sonnet-coder": ["specification", "uiux"],
  "srs-verifier": ["specification"],
  "srs-writer": ["specification"],
  "web-design-spec-grader": ["specification"],
});

export function parentOf(agent) {
  const parents = SUBAGENT_PARENTS[agent];
  if (!parents) return null;
  return parents.length === 1 ? parents[0] : "shared";
}

const round = (value, places = 4) => Math.round(Number(value ?? 0) * 10 ** places) / 10 ** places;

// model_calls rows, one per agent, grouped into phase agents with their subagents.
export function spendView(rows = []) {
  const groups = new Map();
  let total = 0;
  let calls = 0;
  let subagentUsd = 0;
  for (const row of rows) {
    const usd = round(row.cost_usd);
    const parent = parentOf(row.agent);
    const key = parent ?? (row.agent || "unknown");
    const group = groups.get(key) ?? { agent: key, costUsd: 0, ownUsd: 0, subagentUsd: 0, calls: 0, subagents: [] };
    const entry = {
      agent: row.agent || "unknown",
      calls: Number(row.calls ?? 0),
      inputTokens: Number(row.input_tokens ?? 0),
      cachedTokens: Number(row.cached_tokens ?? 0),
      outputTokens: Number(row.output_tokens ?? 0),
      costUsd: usd,
      pricedCalls: Number(row.priced_calls ?? 0),
    };
    group.costUsd = round(group.costUsd + usd);
    group.calls += entry.calls;
    if (parent) {
      group.subagentUsd = round(group.subagentUsd + usd);
      group.subagents.push(entry);
      subagentUsd += usd;
    } else {
      group.ownUsd = round(group.ownUsd + usd);
      group.own = entry;
    }
    groups.set(key, group);
    total += usd;
    calls += entry.calls;
  }
  const byPhaseAgent = [...groups.values()].sort((a, b) => b.costUsd - a.costUsd);
  for (const group of byPhaseAgent) group.subagents.sort((a, b) => b.costUsd - a.costUsd);
  const drivers = rows.map((row) => ({ agent: row.agent || "unknown", costUsd: round(row.cost_usd), calls: Number(row.calls ?? 0), inputTokens: Number(row.input_tokens ?? 0), cachedTokens: Number(row.cached_tokens ?? 0) })).sort((a, b) => b.costUsd - a.costUsd).slice(0, 3);
  return {
    totalUsd: round(total),
    calls,
    subagentUsd: round(subagentUsd),
    subagentShare: total > 0 ? round(subagentUsd / total, 3) : 0,
    byPhaseAgent,
    drivers,
    // Said on the page, so a missing source is never read as zero.
    notCounted: ["Claude Code sessions of platform agents", "Vercel hosting", "Tool use per call"],
  };
}

// A goal reading as stored (report_goal_readings.goals): checked here, so the
// page never shows a malformed one.
export function goalsView(reading) {
  if (!reading) return { takenAt: null, active: [], done: [] };
  const list = Array.isArray(reading.goals?.goals) ? reading.goals.goals : Array.isArray(reading.goals) ? reading.goals : [];
  const goals = list
    .filter((goal) => goal && typeof goal.name === "string")
    .map((goal) => ({
      id: String(goal.id ?? goal.name),
      name: goal.name,
      priority: ["P1", "P2", "P3"].includes(goal.priority) ? goal.priority : null,
      deadline: typeof goal.deadline === "string" ? goal.deadline : null,
      closed: Number(goal.closed ?? 0),
      total: Number(goal.total ?? 0),
      status: { kind: String(goal.status?.kind ?? "unknown"), text: String(goal.status?.text ?? "") },
      lastActivityAt: goal.lastActivityAt ?? null,
      open: (Array.isArray(goal.open) ? goal.open : []).filter((item) => item && typeof item === "object").slice(0, OPEN_ITEMS_SHOWN).map((item) => ({ ref: String(item.ref ?? ""), title: String(item.title ?? ""), url: item.url ?? null })),
    }));
  const rank = (goal) => ({ P1: 1, P2: 2, P3: 3 })[goal.priority] ?? 4;
  const active = goals.filter((goal) => goal.status.kind !== "done").sort((a, b) => rank(a) - rank(b));
  const done = goals.filter((goal) => goal.status.kind === "done");
  return { takenAt: new Date(reading.taken_at).toISOString(), active, done };
}

const iso = (value) => (value == null || value === "" ? null : Number.isNaN(Date.parse(value)) ? undefined : new Date(value).toISOString());

// GET /web/report?since=&until=
//   sql: a read client on the agent bus, or null when it is not connected.
export async function getReport(store, person, { sql = null, since = null, until = null, now = new Date() }) {
  const allowed = await authorizer(store)({ identity: person.identity, action: "platform.read_report" });
  if (allowed.allowed !== true) return fail(403, "permission", "Only a platform owner can read the report.");
  const to = iso(until) ?? new Date(now).toISOString();
  const from = iso(since) ?? new Date(Date.parse(to) - DEFAULT_PERIOD_MS).toISOString();
  if (iso(since) === undefined || iso(until) === undefined) return fail(400, "validation", "since and until must be ISO dates, like 2026-12-12T00:00:00Z.");
  if (from >= to) return fail(400, "validation", "since must be before until.");
  const [spendRows, reading, bus] = await Promise.all([
    store.modelSpendByAgent({ since: from, until: to }),
    store.latestGoalReading(),
    sql ? Promise.all([sql.query(AGENTS_SQL, [TEST_AGENT]), sql.query(NEEDS_OWNER_SQL, [TEST_AGENT]), sql.query(UNCLAIMED_SQL, [TEST_AGENT])]) : null,
  ]);
  const team = bus ? platformAgentsView({ agents: bus[0], needsOwner: bus[1], unclaimed: bus[2][0] }, now) : null;
  const states = { working: 0, idle: 0, silent: 0, no_session: 0 };
  for (const agent of team?.agents ?? []) states[agent.state] = (states[agent.state] ?? 0) + 1;
  return {
    status: 200,
    body: {
      updatedAt: new Date(now).toISOString(),
      since: from,
      until: to,
      needsYou: team ? team.needsYou : null,
      platformAgents: team ? { states, unclaimed: team.unclaimed } : null,
      goals: goalsView(reading),
      spend: spendView(spendRows),
    },
  };
}
