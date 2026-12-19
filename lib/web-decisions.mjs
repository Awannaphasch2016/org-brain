// The Decisions page (first release, step 5): the choices recorded in Org
// Brain that change what happens next, newest first, each saying who made it,
// what it covers, whether it still holds and, for a grant, what it has done
// so far. The owner's seventh day-one expectation: "See which decisions were
// made without me" (withoutYou).
//
// Read from audit_events, which every one of these actions writes. Decisions
// that phase agents record in their documents (method, product, resources)
// are not in the audit log, so they are not listed yet.
import { stepTitle } from "./phases.mjs";

// The audit actions the page reads.
export const DECISION_ACTIONS = Object.freeze([
  "gate.decision",
  "agent.grant",
  "agent.revoke",
  "agent.decision",
  "agent.decision.refused",
  "project.approvals",
  // CD-049 (owner, 19 Dec 2026): one step's approvers replaced (lib/project-access.mjs).
  "project.approvers",
  "project.setup",
  "member.role",
]);

// The gate actions a delegate agent takes are also written as gate.decision,
// which is the one listed.
const GATE_ACTIONS = new Set(["approve", "reject", "revise", "reject-draft", "phase.approve", "phase.reject", "phase.request_revision"]);

const VERBS = {
  "phase.approve": "approve",
  "phase.reject": "reject",
  "phase.request_revision": "send back",
  "run.answer": "answer phase agents' questions",
  "run.check": "check runs",
  "run.retry": "start runs again",
  "design.restart": "start design runs again",
  "project.create": "set up new projects",
  "*": "take every decision",
};

const RUN_DONE = {
  "run.answer": "answered a phase agent's question",
  "run.check": "checked the run",
  "run.retry": "started the run again",
  "design.restart": "started the design run again",
  "project.create": "set up a new project",
};

const BANGKOK_MS = 7 * 3600 * 1000;
export const bangkokDay = (at) => new Date(new Date(at).getTime() + BANGKOK_MS).toISOString().slice(0, 10);
const bangkokDate = (at) => {
  const shifted = new Date(new Date(at).getTime() + BANGKOK_MS);
  return `${shifted.getUTCDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][shifted.getUTCMonth()]}`;
};

function parsed(detail) {
  if (detail && typeof detail === "object") return detail;
  try {
    const value = JSON.parse(String(detail ?? ""));
    return value && typeof value === "object" ? value : { text: String(detail ?? "") };
  } catch {
    return { text: String(detail ?? "") };
  }
}

function list(words) {
  const unique = [...new Set(words.filter(Boolean))];
  if (unique.length <= 1) return unique[0] ?? "";
  return `${unique.slice(0, -1).join(", ")} and ${unique.at(-1)}`;
}

// A list that an older row may hold as one string ("phase.approve, run.answer").
const listOf = (value) => (Array.isArray(value) ? value : value == null || value === "" ? [] : String(value).split(/\s*,\s*/)).map(String);
const stepName = (stage) => (stage ? stepTitle({ stage }) : "a step");
const steps = (phases) => (listOf(phases).length === 0 || listOf(phases).includes("*") ? "every step" : list(listOf(phases).map(stepName)));
const verbs = (actions) => list(listOf(actions).map((action) => VERBS[action] ?? action));
// Rows Claude Code wrote at the owner's request say so in their reason.
const byClaudeCode = (detail) => /Claude Code/.test(`${detail.why ?? ""} ${detail.note ?? ""}`);

// The page's rows from the audit rows of a period.
//   rows: [{ action, target, detail, actor_user_id, at }]
//   youId: the signed-in person's user id
//   names: Map(user id -> display name); agents: Map(agent id -> name)
//   projects: Map(project key -> name); grants: [agent_grants rows]
//   uses: audit rows of agent.decision for the grants listed, any period
//   later: gate.decision rows after the period, to tell what no longer holds
export function decisionFeed({ rows = [], youId = null, names = new Map(), agents = new Map(), projects = new Map(), grants = [], uses = [], later = [], now = new Date() }) {
  const grantById = new Map(grants.map((grant) => [String(grant.id), grant]));
  const findGrant = (id) => (id ? grantById.get(String(id)) ?? grants.find((grant) => String(grant.id).startsWith(String(id))) ?? null : null);
  const agentName = (id) => (id ? agents.get(String(id)) ?? null : null);
  const scopeOf = (key, covers = null) =>
    covers === "new-projects" ? { kind: "new-projects", projectKey: null, name: "All new projects" } : key ? { kind: "project", projectKey: key, name: projects.get(key) ?? key } : { kind: "organization", projectKey: null, name: null };
  const person = (id, detail) => {
    if (byClaudeCode(detail)) return { kind: "claude-code", name: "Claude Code" };
    if (id && id === youId) return { kind: "you", name: null };
    return { kind: "person", name: id ? names.get(id) ?? null : null };
  };
  // Gate decisions after each one, for "no longer holds".
  const gateRows = [...rows, ...later].filter((row) => row.action === "gate.decision").map((row) => ({ at: new Date(row.at).getTime(), detail: parsed(row.detail) }));
  const supersededAt = (detail, at) => gateRows.some((other) => other.at > at && other.detail.project === detail.project && other.detail.stage === detail.stage && other.detail.decided !== false);
  const effectOf = (grant) => {
    const id = String(grant?.id ?? "");
    const used = uses.map((row) => ({ at: row.at, detail: parsed(row.detail) })).filter((row) => id && String(row.detail.grant ?? "") === id && Number(row.detail.status ?? 200) < 400);
    const count = (outcome) => used.filter((row) => row.detail.outcome === outcome || row.detail.action === outcome).length;
    const last = used.map((row) => new Date(row.at).getTime()).sort((a, b) => b - a)[0];
    return { used: used.length, approved: count("approved"), sentBack: count("revise"), rejected: count("rejected"), answered: count("run.answer"), lastUsedAt: last ? new Date(last).toISOString() : null };
  };
  const held = (grant) => {
    if (!grant) return "holds";
    if (grant.revoked_at) return "no-longer-holds";
    if (grant.expires_at && new Date(grant.expires_at).getTime() <= now.getTime()) return "no-longer-holds";
    return "holds";
  };

  const out = [];
  for (const row of rows) {
    const detail = parsed(row.detail);
    const at = new Date(row.at).toISOString();
    const agentId = String(row.target ?? "").startsWith("agent:") ? String(row.target).slice(6) : detail.agentId ?? null;
    const base = { id: `${row.action}:${at}:${out.length}`, at, day: bangkokDay(at) };
    let entry = null;
    if (row.action === "gate.decision") {
      if (detail.decided === false) continue;
      const delegate = detail.by === "delegate-agent";
      const by = delegate ? { kind: "delegate-agent", name: agentName(detail.agentId) } : person(row.actor_user_id, detail);
      const pr = detail.pr ? ` (pull request #${detail.pr})` : "";
      const what = { approve: "Approved", reject: "Rejected", revise: "Sent back for revision", "reject-draft": "Rejected the draft of" }[detail.action] ?? `Decided (${detail.action})`;
      const text = detail.action === "revise" ? `Sent ${stepName(detail.stage)} back for revision${pr}.` : `${what} ${stepName(detail.stage)}${pr}.`;
      entry = { text, type: "acceptance", scope: scopeOf(detail.project), by, effect: null, mark: supersededAt(detail, new Date(at).getTime()) ? "no-longer-holds" : "holds" };
    } else if (row.action === "agent.grant") {
      const grant = findGrant(detail.grant);
      const who = agentName(agentId) ?? "a delegate agent";
      const until = detail.expiresAt ? ` until ${bangkokDate(detail.expiresAt)}` : grant?.expires_at ? ` until ${bangkokDate(grant.expires_at)}` : detail.expires ? ` for ${detail.expires}` : "";
      const covers = detail.covers === "new-projects" || (grant && !grant.project_id && listOf(grant.actions).includes("project.create"));
      const where = covers ? "every new project" : detail.project ?? "the organization";
      const text = detail.added
        ? `Also let ${who} ${verbs(detail.added)}${covers ? "" : ` on ${where}`}${until}.`
        : covers
          ? `Let ${who} ${verbs(detail.actions)} on ${where}${until}.`
          : `Let ${who} ${verbs(detail.actions)} on ${steps(detail.phases)} of ${where}${until}.`;
      entry = { text, type: "authority", scope: scopeOf(detail.project ?? null, covers ? "new-projects" : null), by: person(row.actor_user_id, detail), effect: grant ? effectOf(grant) : null, mark: held(grant) };
    } else if (row.action === "agent.revoke") {
      const who = agentName(agentId) ?? "a delegate agent";
      entry = { text: `Took back ${who}'s grant on ${detail.project ?? "the organization"}.`, type: "authority", scope: scopeOf(detail.project ?? null), by: person(row.actor_user_id, detail), effect: null, mark: "holds" };
    } else if (row.action === "agent.decision") {
      if (GATE_ACTIONS.has(String(detail.action)) || Number(detail.status ?? 200) >= 400) continue;
      const who = agentName(agentId) ?? "A delegate agent";
      const done = RUN_DONE[detail.action] ?? `took the action ${detail.action}`;
      const where = detail.stage ? ` in ${stepName(detail.stage)}` : "";
      entry = { text: `${who} ${done}${where}.`, type: detail.action === "run.answer" ? "product" : "recovery", scope: scopeOf(detail.project ?? null), by: { kind: "delegate-agent", name: agentName(agentId) }, effect: null, mark: "holds" };
    } else if (row.action === "agent.decision.refused") {
      const who = agentName(agentId) ?? "A delegate agent";
      const tried = VERBS[detail.action] ?? detail.action ?? "act";
      entry = { text: `${who} tried to ${tried} and was refused: ${String(detail.reason ?? "no reason recorded").replace(/\.$/, "")}.`, type: detail.action === "project.create" ? "authority" : "acceptance", scope: scopeOf(detail.project ?? null), by: { kind: "delegate-agent", name: agentName(agentId) }, effect: null, mark: "did-not-take" };
    } else if (row.action === "project.approvals" || row.action === "project.approvers" || row.action === "project.setup") {
      const key = String(row.target ?? "").replace(/^project:/, "") || detail.project || null;
      const said = String(detail.text ?? "").trim();
      const text = row.action === "project.setup" ? `Set up ${key ?? "a project"}${said ? `: ${said}` : ""}.` : `Changed who approves steps of ${key ?? "a project"}${said ? `: ${said}` : ""}.`;
      entry = { text, type: "people", scope: scopeOf(key), by: person(row.actor_user_id, detail), effect: null, mark: "holds" };
    } else if (row.action === "member.role") {
      const said = String(detail.text ?? "").trim();
      entry = { text: `Changed a member's job role${said ? `: ${said}` : ""}.`, type: "people", scope: scopeOf(null), by: person(row.actor_user_id, detail), effect: null, mark: "holds" };
    }
    if (entry) out.push({ ...base, ...entry, withoutYou: entry.by.kind !== "you" });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}
