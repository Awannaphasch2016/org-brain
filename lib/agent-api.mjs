// Owner, 2026-12-13: the HTTP side of agent delegation (lib/agent-delegation.mjs).
//
// An AI agent calls with its key (Authorization: Bearer kag_...). It can
// read what it may decide and take a decision on an open card; nothing else.
// The organisation is the agent's own; every request is checked against the
// grants in force and the person who gave them (lib/authorize.mjs), and again
// right before the decision is written and merged (reauthorize).
//
// A person manages agents through the web API with their Clerk session
// (agents/specification/agent/channels/web.ts): register, issue a key,
// grant, take back, disable. Only an organisation admin may.
import { recordActedFor } from "./acted-for.mjs";
import { channelRequestTrace } from "./request-trace.mjs";
import { threadUrl } from "./agent-bus-notify.mjs";
import { AUDIT, SETUP_ACTION, agentFromKey, agentIdentity, createAgent, delegableOptions, disableAgent, grantDecisions, issueAgentKey, revokeGrant } from "./agent-delegation.mjs";
import { authorizer } from "./authorize.mjs";
import { isPersonOnlyLimited, recordOf } from "./control-records.mjs";
import { AGENT_PAUSED, PAUSED, activePausesOf, agentAuthority, agentPauseView, agentPausedRefusal, pauseTouches, pauseView, pausedRefusal } from "./delegation-controls.mjs";
import { GATE_ACTIONS } from "./permissions.mjs";
import { RESTARTABLE } from "./design-runs.mjs";
import { decisionAnswer, fail } from "./web-api.mjs";

const ok = (body, status = 200) => ({ status, body });
// How much of a delegate agent's reason the audit rows keep.
export const DECISION_REASON_LIMIT = 500;
const AGENT_ACTIONS = Object.freeze(["approve", "reject", "revise"]);

// The agent behind a request, or a failure. Never says why a key failed.
export async function agentOf(request, store) {
  // X-Agent-Key (Owner, 2026-12-14): a key saved as a network credential is
  // sent in its own header, so it never takes the place of a person's sign-in.
  const own = String(request?.headers?.get?.("x-agent-key") ?? "").trim();
  const header = String(request?.headers?.get?.("authorization") ?? "");
  const key = /^kag_\S+$/.test(own) ? own : header.match(/^Bearer\s+(kag_\S+)$/)?.[1] ?? "";
  if (!key) return { failure: fail(401, "unauthenticated", "Send the agent's key: X-Agent-Key: kag_... (or Authorization: Bearer kag_...)") };
  const agent = await agentFromKey(store, key);
  if (!agent) return { failure: fail(401, "unauthenticated", "This agent key is not accepted.") };
  const scope = runScopeOf(request);
  if (scope?.invalid) return { failure: fail(400, "validation", scope.invalid) };
  return { agent: scope ? { ...agent, run_scope: scope } : agent, key };
}

// Owner, 2026-12-15: a run of the agent may be narrowed when it starts. The
// caller sends X-Agent-Scope: {"projects":[...],"phases":[...],"actions":[...]},
// each list optional; the run may then do only what is inside every list
// given AND its grants allow. It can only narrow: nothing outside the grants
// is ever reachable. Without the header the grants alone decide.
export function runScopeOf(request) {
  const raw = String(request?.headers?.get?.("x-agent-scope") ?? "").trim();
  if (!raw) return null;
  const malformed = { invalid: 'X-Agent-Scope must be JSON: {"projects":[...],"phases":[...],"actions":[...]}.' };
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return malformed;
  }
  // A bare list or value names no field. Reading it as "no scope" would run
  // with every grant although the caller asked for less.
  if (parsed !== null && (typeof parsed !== "object" || Array.isArray(parsed))) return malformed;
  const scope = {};
  for (const field of ["projects", "phases", "actions"]) {
    if (parsed?.[field] == null) continue;
    const list = Array.isArray(parsed[field]) ? parsed[field].map((entry) => String(entry).trim()).filter(Boolean) : null;
    if (!list || list.length === 0) return { invalid: `X-Agent-Scope ${field} must be a list of names.` };
    scope[field] = list;
  }
  return Object.keys(scope).length ? scope : null;
}

// Why a request falls outside its run's scope, or null when it is inside.
export function outOfScope(agent, { project = null, phase = null, action = null }) {
  const scope = agent?.run_scope;
  if (!scope) return null;
  // A request on no project yet (finishing a setup) is inside a run narrowed
  // to some projects or steps only when the run names that action itself.
  if (project === null && (scope.projects || scope.phases) && !(action !== null && scope.actions?.includes(action))) return `this run is limited to ${scope.projects ? scope.projects.join(", ") : `the steps ${scope.phases.join(", ")}`}`;
  if (scope.projects && project !== null && !scope.projects.includes(project)) return `this run is limited to ${scope.projects.join(", ")}`;
  if (scope.phases && phase !== null && !scope.phases.includes(phase)) return `this run is limited to the steps ${scope.phases.join(", ")}`;
  if (scope.actions && action !== null && !scope.actions.includes(action)) return `this run is limited to ${scope.actions.join(", ")}`;
  return null;
}
const scopeRefusal = (reason) => fail(403, "permission", `Outside this run's scope: ${reason}.`);

// --- acted-for records (W1-3, owner 19 Dec 2026) ------------------------------
// Every delegate agent action of a control record writes its acted-for record
// (lib/acted-for.mjs): who acted (the delegate agent and the key it used), for
// whom (the person who gave the grant), on what authority (the grant), what
// it was about and what karant.ai did. An allowed action's record is written
// before karant.ai acts; if it cannot be written, nothing is done (503
// acted_for_not_written). A refusal's record is written too; the action is
// refused either way. A gate decision's record is written inside the gate,
// with the decision (lib/gate-decision-audit.mjs recordGateDecision).
const agentActor = (agent) => ({ kind: "delegate_agent", agentId: agent.id, agentKeyId: agent.key_id ?? null });
export const ACTED_FOR_NOT_WRITTEN = "acted_for_not_written";
const notWritten = () => ({ status: 503, body: { error: { code: "unavailable", reason: ACTED_FOR_NOT_WRITTEN, message: "Nothing was done: the record of who acted could not be saved. Try again in a minute." } } });

async function actedForAgent(store, agent, { action, projectKey = null, subject, allowed, reason = null, execution, outcome = "allowed", refusalCode = null, requestTraceId = null }) {
  const project = projectKey ? await store.projectByKey(agent.org_id, projectKey) : null;
  return recordActedFor(store, {
    action,
    orgId: agent.org_id,
    projectId: project?.id ?? null,
    projectKey,
    subject,
    actor: agentActor(agent),
    channel: "agent-api",
    // The person of record: the person who gave the grant; on a refusal that
    // found no grant, the person who registered the delegate agent.
    forWhom: allowed?.onBehalfOf?.id ?? agent.created_by ?? null,
    authority: allowed?.grant?.id ? { kind: "grant", grantId: allowed.grant.id } : { kind: "none" },
    producedStep: subject?.step ?? null,
    reason,
    execution,
    outcome,
    refusalCode,
    requestTraceId,
  });
}

// A refused delegate agent action's record. The action is refused whether or
// not it is written; a write that fails is logged.
async function refusedActedFor(store, agent, { action, projectKey = null, subject, allowed = null, code, reason = null, why = null, requestTraceId = null }) {
  try {
    await actedForAgent(store, agent, { action, projectKey, subject, allowed, reason, execution: { by: "karant.ai", effect: "nothing: the action was refused", check: "agentAuthority", ...(why ? { refusal: String(why).slice(0, 300) } : {}) }, outcome: "refused", refusalCode: code, requestTraceId });
  } catch (error) {
    console.error(`[acted-for] a refusal's record was not written: agent=${agent.id} action=${action} ${error instanceof Error ? error.message : "failed"}`);
  }
}
const refusalCodeOf = (allowed) => allowed?.code ?? "not_allowed";

const grantView = (grant, projectKey) => ({
  id: grant.id,
  agentId: grant.agent_id,
  grantorUserId: grant.grantor_user_id,
  project: projectKey,
  covers: grant.covers ?? "project",
  phases: grant.phases,
  actions: grant.actions,
  createdAt: new Date(grant.created_at).toISOString(),
  expiresAt: grant.expires_at ? new Date(grant.expires_at).toISOString() : null,
  revokedAt: grant.revoked_at ? new Date(grant.revoked_at).toISOString() : null,
});
// Owner, 19 Dec 2026: the steps of a grant's project marked "decided by a
// person only" that the grant would otherwise give gate decisions on. They
// stay excluded: the delegate agent may not decide them. Only for a grant on
// one project; null for any other.
async function excludedPersonOnly(store, grant) {
  if (!grant.project_id || typeof store.personOnlySteps !== "function") return null;
  if (!(grant.actions ?? []).some((action) => action === "*" || isPersonOnlyLimited(action))) return [];
  const marked = await store.personOnlySteps(grant.project_id);
  return (grant.phases ?? []).includes("*") ? marked : marked.filter((step) => grant.phases.includes(step));
}
async function grantWithExclusions(store, grant, projectKey) {
  const excluded = await excludedPersonOnly(store, grant);
  return { ...grantView(grant, projectKey), ...(excluded ? { excludedPersonOnly: excluded } : {}) };
}
const agentView = (agent) => ({ id: agent.id, name: agent.name, status: agent.status, createdBy: agent.created_by, createdAt: new Date(agent.created_at).toISOString() });

async function projectKeysOf(store, orgId) {
  return new Map((await store.projectsOf(orgId)).map((project) => [project.id, project.key]));
}

// The organisation's first Slack workspace, or null when none is connected.
async function slackWorkspaceOf(store, orgId) {
  return (await store.placesOf(orgId)).find((entry) => entry.kind === "slack")?.workspace_id ?? null;
}

// The person's Slack user in that workspace, or null when either is not known.
async function slackUserOf(store, userId, teamId) {
  return teamId ? (await store.identitiesOf(userId, { provider: "slack", tenant: teamId }))[0] ?? null : null;
}

// The projects a grant covers: its project, or for a standing grant every
// project of the organisation created from the grant on.
const coveredBy = (grant, projects) => grant.project_id
  ? projects.filter((project) => project.id === grant.project_id)
  : grant.covers === "all"
    ? projects
    : projects.filter((project) => new Date(project.created_at).getTime() >= new Date(grant.created_at).getTime());
const coversPhase = (grant, stage) => grant.phases.includes("*") || grant.phases.includes(stage);
const givesAction = (grant, action) => grant.actions.includes("*") || grant.actions.includes(action);

// GET /web/agent/me: the agent, the grants it holds now, and the open cards
// those grants cover (each with the decisions it may take on it).
// Owner, 19 Dec 2026: paused says whether the organisation's delegate agents
// are paused (lib/delegation-controls.mjs). While they are, no card or design
// run is offered, so a running delegate agent session knows to stop. A card
// on a step marked "decided by a person only" is not offered either.
export async function getAgentMe(store, agent) {
  const all = await store.projectsOf(agent.org_id);
  const keys = new Map(all.map((project) => [project.id, project.key]));
  const now = Date.now();
  const grants = (await store.agentGrantsOf(agent.id)).filter((grant) => !grant.revoked_at && (!grant.expires_at || new Date(grant.expires_at).getTime() > now));
  const pause = await store.delegationPause(agent.org_id);
  if (pause.paused) {
    const view = pauseView(pause);
    return ok({ agent: agentView(agent), organizationId: agent.org_id, paused: true, pausedReason: PAUSED, pausedBy: view.by, pausedAt: view.at, message: pausedRefusal(pause).body.error.message, grants: grants.map((grant) => grantView(grant, keys.get(grant.project_id) ?? null)), cards: [], designRuns: [] });
  }
  // CD-053 (owner, 19 Dec 2026, W2-7): a pause of this delegate agent (or of every
  // delegate agent its creator made) on no project stops it everywhere, as
  // the stop switch does; a pause on a project leaves that project's cards
  // and design runs out.
  const pauses = await activePausesOf(store, agent);
  const everywhere = pauses.find((row) => !row.project_id);
  if (everywhere) {
    const view = agentPauseView(everywhere);
    return ok({ agent: agentView(agent), organizationId: agent.org_id, paused: true, pausedReason: AGENT_PAUSED, pausedBy: view.pausedBy, pausedAt: view.pausedAt, message: agentPausedRefusal(everywhere).body.error.message, pauses: pauses.map(agentPauseView), grants: grants.map((grant) => grantView(grant, keys.get(grant.project_id) ?? null)), cards: [], designRuns: [] });
  }
  const pausedProjects = new Set(pauses.map((row) => row.project_key).filter(Boolean));
  const covered = new Map(grants.map((grant) => [grant.id, new Set(coveredBy(grant, all).map((project) => project.key))]));
  const projects = [...new Set([...covered.values()].flatMap((set) => [...set]))].filter((key) => !pausedProjects.has(key));
  const cards = [];
  for (const card of projects.length ? await store.openCardsOf(projects, { orgId: agent.org_id }) : []) {
    const covering = grants.filter((grant) => covered.get(grant.id).has(card.project_key) && coversPhase(grant, card.stage));
    if (covering.length === 0) continue;
    const projectId = all.find((project) => project.key === card.project_key)?.id ?? null;
    if (projectId && (await store.isPersonOnly({ projectId, phase: card.stage }))) continue;
    const actions = AGENT_ACTIONS.filter((action) => covering.some((grant) => givesAction(grant, GATE_ACTIONS[action])) && !outOfScope(agent, { project: card.project_key, phase: card.stage, action: GATE_ACTIONS[action] }));
    if (actions.length === 0) continue;
    // Owner, 2026-12-14: where a reviewer finds the card and its work, so an
    // agent outside karant.ai can read the thread and the pull request.
    const pullRequest = card.repo ? `https://github.com/${card.repo}/pull/${Number(card.pr)}` : null;
    const slack = card.channel_id ? { channelId: card.channel_id, threadTs: card.thread_ts, messageTs: card.message_ts, url: threadUrl(card.channel_id, card.message_ts, card.thread_ts) } : null;
    cards.push({ id: card.id, project: card.project_key, stage: card.stage, pr: Number(card.pr), headSha: card.head_sha, repo: card.repo || null, pullRequest, slack, actions });
  }
  // Owner, 2026-12-14: stopped UI/UX designs the agent may start again.
  const designRuns = [];
  for (const projectKey of projects) {
    const may = grants.some((grant) => covered.get(grant.id).has(projectKey) && coversPhase(grant, DESIGN_STAGE) && givesAction(grant, RESTART)) && !outOfScope(agent, { project: projectKey, phase: DESIGN_STAGE, action: RESTART });
    const run = may ? await store.latestDesignRun(projectKey) : null;
    if (run && RESTARTABLE.includes(run.status)) designRuns.push({ id: run.id, project: projectKey, status: run.status, kind: run.kind, error: run.error ?? null, startedAt: isoOrNull(run.started_at) });
  }
  return ok({ agent: agentView(agent), organizationId: agent.org_id, paused: false, pausedProjects: [...pausedProjects].sort(), pauses: pauses.map(agentPauseView), ...(agent.run_scope ? { runScope: agent.run_scope } : {}), grants: grants.map((grant) => grantView(grant, keys.get(grant.project_id) ?? null)), cards, designRuns });
}

// A time the web shows, or null when it is not known: never 1970 (W1-5).
function isoOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const time = new Date(value);
  return Number.isFinite(time.getTime()) ? time.toISOString() : null;
}

// POST /web/agent/projects/:id/cards/:cardId/decision
// body: { action: approve | reject | revise, reason?, idempotencyKey, expect?: { headSha } }
// expect.headSha: the commit the agent reviewed; a card on another commit is refused.
// decide(input): the gate's onWebDecision (lib/slack-gate.ts).
// requestTraceId (W3-3, lib/request-trace.mjs): this call's; a new one when the
// caller gives none.
export async function postAgentDecision(store, agent, { projectKey, cardId, body, decide, key, requestTraceId = channelRequestTrace("agent-api") }) {
  const orgId = agent.org_id;
  const action = String(body?.action ?? "");
  if (!AGENT_ACTIONS.includes(action)) return { answer: fail(400, "validation", `Choose one of ${AGENT_ACTIONS.join(", ")}.`) };
  // Owner, 19 Dec 2026: a delegate agent says why, for every decision,
  // approve included, so a decision can be traced to its reasoning.
  const reason = body?.reason == null ? "" : String(body.reason).trim().slice(0, 2000);
  if (!reason) return { answer: fail(400, "validation", `Give the reason for this decision: { "action": "${action}", "reason": "..." }. A delegate agent gives one for every decision, approve included.`) };
  const idempotencyKey = String(body?.idempotencyKey ?? "").trim();
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(idempotencyKey)) return { answer: fail(400, "validation", "Send an idempotencyKey (8 to 100 letters, digits, - or _), the same on a retry.") };
  const expected = body?.expect?.headSha == null ? null : String(body.expect.headSha);
  if (expected !== null && !/^[0-9a-f]{40}$/i.test(expected)) return { answer: fail(400, "validation", "expect.headSha must be a 40-character commit SHA.") };
  const project = await store.projectByKey(orgId, String(projectKey ?? ""));
  const card = await store.gateCardById(cardId);
  // A card outside the agent's organisation is answered as missing.
  if (!project || !card || card.project_key !== project.key) return { answer: fail(404, "not_found", "There is no such card in this project.") };
  // A card names its project by key only: a key another organisation also
  // uses cannot be told apart, so an agent does not decide it.
  if ((await store.projectsByKey(project.key)).length !== 1) return { answer: fail(409, "conflict", "This project's key is not unique across organizations, so an agent cannot decide its cards.") };
  const newest = async () => (await store.gateCardsOf(project.key)).filter((row) => row.stage === card.stage).at(-1)?.id ?? null;
  if (card.state !== "open") return { answer: { status: 409, body: { error: { code: "conflict", reason: card.state === "replaced" ? "card_replaced" : "card_closed", message: "This card is no longer open: it was decided or replaced.", newestCardId: await newest() } } } };
  if (expected !== null && expected.toLowerCase() !== String(card.head_sha).toLowerCase()) {
    return { answer: { status: 409, body: { error: { code: "conflict", reason: "head_moved", message: "The card is on another commit than the one you reviewed.", headSha: card.head_sha } } } };
  }
  const narrowed = outOfScope(agent, { project: project.key, phase: card.stage, action: GATE_ACTIONS[action] });
  if (narrowed) return { answer: scopeRefusal(narrowed) };
  // Owner, 19 Dec 2026: the stop switch and person-only steps are checked
  // here too, so a pause or a mark made while the decision is on its way
  // stops it before it is written or merged (lib/delegation-controls.mjs).
  const check = () => agentAuthority(store, agent, { identity: agentIdentity(agent.id), action: GATE_ACTIONS[action], projectKey: project.key, phase: card.stage });
  const allowed = await check();
  if (allowed.allowed !== true) {
    await store.audit({ orgId, actorUserId: null, action: AUDIT.decisionRefused, target: `agent:${agent.id}`, detail: JSON.stringify({ card: card.id, project: project.key, stage: card.stage, action, reason: allowed.reason ?? null }) });
    await refusedActedFor(store, agent, { action: GATE_ACTIONS[action], projectKey: project.key, subject: { card: card.id, step: card.stage, pr: Number(card.pr) || null, head: String(card.head_sha ?? "").slice(0, 12) }, allowed, code: refusalCodeOf(allowed), reason, why: allowed.reason, requestTraceId: card.request_trace_id || requestTraceId });
    return { answer: allowed.refusal ?? fail(403, "permission", allowed.reason ?? "This agent may not take this decision.") };
  }
  const grantor = allowed.onBehalfOf;
  // Right before the decision is written and before the merge: the key, the
  // agent, the grant and the person's own right, all again.
  const reauthorize = async () => {
    if (key && !(await agentFromKey(store, key))) return { allowed: false, reason: "the agent's key is no longer accepted" };
    const again = await check();
    // The record names this grant and this person: another grant is not this decision.
    if (again.allowed === true && (again.grant?.id !== allowed.grant.id || again.onBehalfOf?.id !== grantor.id)) return { allowed: false, reason: "the grant it was taken under is no longer the one in force" };
    return again;
  };
  const teamId = await slackWorkspaceOf(store, orgId);
  const slackUserId = await slackUserOf(store, grantor.id, teamId);
  const out = await decisionAnswer({
    card,
    action,
    newest,
    decide: () => decide({ card, person: { orgId, userId: grantor.id, name: grantor.display_name, slackUserId }, action, reason, idempotencyKey, teamId, agent: { id: agent.id, name: agent.name, grant: allowed.grant.id, keyId: agent.key_id ?? null }, reauthorize, requestTraceId }),
  });
  await store.audit({ orgId, actorUserId: grantor.id, action: AUDIT.decision, target: `agent:${agent.id}`, detail: JSON.stringify({ grant: allowed.grant.id, card: card.id, project: project.key, stage: card.stage, action, reason: reason.slice(0, DECISION_REASON_LIMIT), status: out.answer.status, outcome: out.answer.body?.status ?? out.answer.body?.error?.reason ?? null }) });
  return out;
}

const DESIGN_STAGE = "uiux";
const RESTART = "design.restart";

// POST /web/agent/projects/:id/design-runs/:runId/restart
// Owner, 2026-12-14: Start the design again, for the person who gave the
// grant. restart({ run, person }): starts it and tells the thread (the web
// channel); it throws with the reason when the run cannot be started again.
export async function postAgentRestart(store, agent, { projectKey, runId, restart, key }) {
  const orgId = agent.org_id;
  const project = await store.projectByKey(orgId, String(projectKey ?? ""));
  const run = await store.designRun(runId);
  if (!project || !run || run.project_key !== project.key) return fail(404, "not_found", "There is no such design run in this project.");
  if ((await store.projectsByKey(project.key)).length !== 1) return fail(409, "conflict", "This project's key is not unique across organizations, so an agent cannot act on it.");
  const narrowed = outOfScope(agent, { project: project.key, phase: DESIGN_STAGE, action: RESTART });
  if (narrowed) return scopeRefusal(narrowed);
  const allowed = await agentAuthority(store, agent, { identity: agentIdentity(agent.id), action: RESTART, projectKey: project.key, phase: DESIGN_STAGE });
  const subject = { designRun: run.id, step: DESIGN_STAGE, project: project.key };
  if (allowed.allowed !== true) {
    await store.audit({ orgId, actorUserId: null, action: AUDIT.decisionRefused, target: `agent:${agent.id}`, detail: JSON.stringify({ designRun: run.id, project: project.key, action: RESTART, reason: allowed.reason ?? null }) });
    await refusedActedFor(store, agent, { action: RESTART, projectKey: project.key, subject, allowed, code: refusalCodeOf(allowed), why: allowed.reason });
    return allowed.refusal ?? fail(403, "permission", allowed.reason ?? "This agent may not start this design again.");
  }
  if (key && !(await agentFromKey(store, key))) return fail(401, "unauthenticated", "This agent key is not accepted.");
  const grantor = allowed.onBehalfOf;
  try {
    await actedForAgent(store, agent, { action: RESTART, projectKey: project.key, subject, allowed, execution: { by: "karant.ai", effect: "a new UI/UX design run starts in the stopped run's place", check: "agentAuthority", guard: "restartDesignRun" } });
  } catch {
    return notWritten();
  }
  const teamId = run.workspace_id || (await slackWorkspaceOf(store, orgId));
  const slackUserId = await slackUserOf(store, grantor.id, teamId);
  let answer;
  try {
    const again = await restart({ run, person: { orgId, userId: grantor.id, name: grantor.display_name, slackUserId }, agent: { id: agent.id, name: agent.name, grant: allowed.grant.id } });
    answer = ok({ status: "restarted", designRun: { id: again.id, project: project.key, status: again.status } });
  } catch (error) {
    answer = fail(409, "conflict", `The design was not started again: ${error instanceof Error ? error.message : "it failed"}.`);
  }
  await store.audit({ orgId, actorUserId: grantor.id, action: AUDIT.decision, target: `agent:${agent.id}`, detail: JSON.stringify({ grant: allowed.grant.id, designRun: run.id, project: project.key, action: RESTART, status: answer.status, outcome: answer.body?.status ?? answer.body?.error?.message ?? null }) });
  return answer;
}

// POST /web/agent/projects/:id/runs/:kind (kind: check | retry | answer),
// body { phase } (answer: { phase, choice } or { phase, typed })
// Owner, 2026-12-15: a delegate agent presses Check now or Try again on a
// project's run, for the person who gave the grant, as that person would in
// the thread (lib/web-api.mjs postRunAction). phase: the step the run is on,
// as the thread's status line shows it; the grant must cover it.
// act(kind, at): the web channel's run actions (webRuns.check / .retry / .answer).
// answer (owner, 2026-12-15): choose one of the choices of the phase agent's
// open question, exactly as written. Owner, 17 Dec 2026 ("Allow typed
// answers"): when the open question offers no choices, the agent types the
// answer instead ({ typed }), as the person would on Waiting on you; a
// step-runner choice that asks for typing takes both ({ choice, typed }).
export const TYPED_ANSWER_LIMIT = 2000;
export const RUN_ACTIONS = Object.freeze({ check: "run.check", retry: "run.retry", answer: "run.answer" });

// currentStep(projectKey) -> the step the project's run is on now, or null
// (the web channel's webRuns.currentStep). Owner, 19 Dec 2026 (found by the
// control record pilot): Check now and Try again are checked against the step
// the run is actually on, read here, never the step the delegate agent says it
// is on. A step it names that is not that step is refused (409 step_mismatch);
// it may leave the step out. A run whose step cannot be read is refused
// (409 step_unknown): nothing is pressed on a guess.
const RESOLVED_STEP = Object.freeze(["check", "retry"]);
const STEP_NAME = /^[a-z][a-z-]{1,30}$/;

export async function postAgentRunAction(store, agent, { projectKey, kind, body = null, act, key, currentStep = null }) {
  const orgId = agent.org_id;
  const action = RUN_ACTIONS[kind];
  if (!action) return { answer: fail(404, "not_found", "There is no such run action.") };
  const claimed = String(body?.phase ?? "").trim();
  const resolved = RESOLVED_STEP.includes(kind);
  if (resolved ? claimed !== "" && !STEP_NAME.test(claimed) : !STEP_NAME.test(claimed)) return { answer: fail(400, "validation", "Name the step the run is on: { \"phase\": \"architecture\" }.") };
  let phase = claimed;
  const choice = kind === "answer" ? String(body?.choice ?? "").trim() : "";
  const typed = kind === "answer" ? String(body?.typed ?? "").trim() : "";
  if (kind === "answer" && (!(choice || typed) || choice.length > 200 || typed.length > TYPED_ANSWER_LIMIT)) return { answer: fail(400, "validation", `Give the choice, copied exactly from the question, or, when the question offers no choices or the choice asks for typing, the typed answer (at most ${TYPED_ANSWER_LIMIT} characters): { "phase": "architecture", "choice": "..." } or { "phase": "acceptance", "typed": "..." }.`) };
  const project = await store.projectByKey(orgId, String(projectKey ?? ""));
  if (!project) return { answer: fail(404, "not_found", "There is no such project.") };
  if ((await store.projectsByKey(project.key)).length !== 1) return { answer: fail(409, "conflict", "This project's key is not unique across organizations, so an agent cannot act on it.") };
  if (resolved) {
    const actual = typeof currentStep === "function" ? await currentStep(project.key).catch(() => null) : null;
    if (!actual) {
      await store.audit({ orgId, actorUserId: null, action: AUDIT.decisionRefused, target: `agent:${agent.id}`, detail: JSON.stringify({ project: project.key, stage: claimed || null, action, reason: "step_unknown" }) });
      await refusedActedFor(store, agent, { action, projectKey: project.key, subject: { project: project.key, ...(claimed ? { claimedStep: claimed } : {}) }, code: "step_unknown" });
      return { answer: { status: 409, body: { error: { code: "conflict", reason: "step_unknown", message: "karant.ai could not read which step this project's run is on, so nothing was done. Try again in a minute." } } } };
    }
    if (claimed && claimed !== actual) {
      await store.audit({ orgId, actorUserId: null, action: AUDIT.decisionRefused, target: `agent:${agent.id}`, detail: JSON.stringify({ project: project.key, stage: claimed, actual, action, reason: "step_mismatch" }) });
      await refusedActedFor(store, agent, { action, projectKey: project.key, subject: { project: project.key, step: actual, claimedStep: claimed }, code: "step_mismatch" });
      return { answer: { status: 409, body: { error: { code: "conflict", reason: "step_mismatch", message: `The run is on the ${actual} step, not ${claimed}. Nothing was done.`, stage: actual } } } };
    }
    phase = actual;
  }
  const narrowed = outOfScope(agent, { project: project.key, phase, action });
  if (narrowed) return { answer: scopeRefusal(narrowed) };
  const allowed = await agentAuthority(store, agent, { identity: agentIdentity(agent.id), action, projectKey: project.key, phase });
  if (allowed.allowed !== true) {
    await store.audit({ orgId, actorUserId: null, action: AUDIT.decisionRefused, target: `agent:${agent.id}`, detail: JSON.stringify({ project: project.key, stage: phase, action, reason: allowed.reason ?? null }) });
    await refusedActedFor(store, agent, { action, projectKey: project.key, subject: { project: project.key, step: phase }, allowed, code: refusalCodeOf(allowed), why: allowed.reason });
    return { answer: allowed.refusal ?? fail(403, "permission", allowed.reason ?? "This agent may not do this.") };
  }
  if (key && !(await agentFromKey(store, key))) return { answer: fail(401, "unauthenticated", "This agent key is not accepted.") };
  const grantor = allowed.onBehalfOf;
  const thread = await store.projectThread(project.key);
  if (!thread) return { answer: { status: 409, body: { error: { code: "conflict", reason: "no_thread", message: "This project has no thread yet, so nothing can run from here." } } } };
  try {
    await actedForAgent(store, agent, { action, projectKey: project.key, subject: { project: project.key, step: phase, ...(choice ? { choice } : {}), ...(typed ? { typed: true } : {}) }, allowed, execution: { by: "karant.ai", effect: recordOf(action)?.execution.effect ?? action, check: "agentAuthority", guard: recordOf(action)?.execution.guard.name ?? null } });
  } catch {
    return { answer: notWritten() };
  }
  const teamId = thread.workspace_id || (await slackWorkspaceOf(store, orgId));
  const slackUserId = teamId && !String(thread.channel_id).startsWith("web:") ? await slackUserOf(store, grantor.id, teamId) : null;
  const report = await act(kind, { teamId: teamId ?? "", channelId: thread.channel_id, threadTs: thread.thread_ts, slackUserId: slackUserId ?? `web:${orgId}:${grantor.id}`, name: `${agent.name} (AI agent for ${grantor.display_name})`, projectId: project.key, text: "", files: [], ...(kind === "answer" ? { choice, typed, phase } : {}) });
  const said = (report.said ?? []).join(" ").trim();
  let answer;
  let follow = null;
  if (report.cardWaiting) answer = { status: 409, body: { error: { code: "conflict", reason: "card_waiting", message: said || "A card is waiting for a decision. Use the card.", stage: report.cardWaiting.stage ?? null, pullRequest: report.cardWaiting.pr ?? null } } };
  else if (kind === "check") answer = ok({ checked: true, message: said || null });
  else if (report.started) {
    answer = ok({ started: true }, 202);
    follow = report.work ?? null;
  } else answer = { status: 409, body: { error: { code: "conflict", reason: "not_started", message: said || "Nothing was started." } } };
  await store.audit({ orgId, actorUserId: grantor.id, action: AUDIT.decision, target: `agent:${agent.id}`, detail: JSON.stringify({ grant: allowed.grant.id, project: project.key, stage: phase, action, ...(choice ? { choice } : {}), ...(typed ? { typed: typed.slice(0, 200) } : {}), status: answer.status, outcome: answer.body?.checked ? "checked" : answer.body?.started ? "started" : answer.body?.error?.reason ?? null }) });
  return { answer, follow };
}

// POST /web/agent/setups/complete, body { thread, workflow }
// Owner, 2026-12-15: a delegate agent finishes a project's setup in its
// Slack thread, for the person who gave it project.create on new projects:
// the workflow, the starting input already in the thread, the team as the
// setup proposes it, and Create. Each step is the press that person would
// make, checked as theirs (the channel's own handlers).
//   thread: the Slack link of the project's message, or "<channel>/<ts>".
//   complete(at, { workflow }): the Slack channel's agentSetup.complete.
export function setupThreadOf(thread) {
  const text = String(thread ?? "").trim();
  const link = text.match(/\/archives\/([A-Z0-9]+)\/p(\d{10})(\d{6})(?:[?#]|$)/);
  if (link) return { channelId: link[1], threadTs: `${link[2]}.${link[3]}` };
  const plain = text.match(/^([A-Z0-9]+)\/(\d{10}\.\d{6})$/);
  return plain ? { channelId: plain[1], threadTs: plain[2] } : null;
}

export async function postAgentSetup(store, agent, { body = null, complete, key }) {
  const orgId = agent.org_id;
  const at = setupThreadOf(body?.thread);
  const workflow = String(body?.workflow ?? "").trim();
  if (!at) return { answer: fail(400, "validation", "Name the setup's thread: { \"thread\": \"<Slack link of the project's message>\" }.") };
  if (!/^[a-z][a-z0-9-]{1,40}$/.test(workflow)) return { answer: fail(400, "validation", "Name the workflow by its key: { \"workflow\": \"uiux\" }.") };
  const subject = { thread: `${at.channelId}/${at.threadTs}`, workflow };
  const refusedAudit = async (reason, allowed = null, code = refusalCodeOf(allowed)) => {
    await store.audit({ orgId, actorUserId: null, action: AUDIT.decisionRefused, target: `agent:${agent.id}`, detail: JSON.stringify({ thread: `${at.channelId}/${at.threadTs}`, action: SETUP_ACTION, reason }) });
    await refusedActedFor(store, agent, { action: SETUP_ACTION, subject, allowed, code, why: reason });
  };
  const narrowed = outOfScope(agent, { action: SETUP_ACTION });
  if (narrowed) return { answer: scopeRefusal(narrowed) };
  const allowed = await agentAuthority(store, agent, { identity: agentIdentity(agent.id), action: SETUP_ACTION });
  if (allowed.allowed !== true) {
    await refusedAudit(allowed.reason ?? null, allowed);
    return { answer: allowed.refusal ?? fail(403, "permission", allowed.reason ?? "This agent may not set up a project.") };
  }
  if (key && !(await agentFromKey(store, key))) return { answer: fail(401, "unauthenticated", "This agent key is not accepted.") };
  const grantor = allowed.onBehalfOf;
  // The thread must be in a Slack channel of the agent's own organisation,
  // and the person must be known there: the presses are made as them.
  let teamId = null;
  for (const place of (await store.placesOf(orgId)).filter((entry) => entry.kind === "slack")) {
    const org = await store.organizationForPlace({ kind: "slack", workspaceId: place.workspace_id, channelId: at.channelId });
    if (org?.id === orgId) teamId = place.workspace_id;
  }
  const slackUserId = await slackUserOf(store, grantor.id, teamId);
  if (!teamId || !slackUserId) {
    await refusedAudit("thread not in the organisation's Slack, or the person has no Slack identity there", allowed, "thread_not_found");
    return { answer: fail(404, "not_found", "There is no such setup thread in this organization's Slack for the person this agent acts for.") };
  }
  try {
    await actedForAgent(store, agent, { action: SETUP_ACTION, subject, allowed, execution: { by: "karant.ai", effect: recordOf(SETUP_ACTION)?.execution.effect ?? SETUP_ACTION, check: "agentAuthority; each press is checked as the person's own", guard: "setupBlocker" } });
  } catch {
    return { answer: notWritten() };
  }
  const name = `${agent.name} (AI agent for ${grantor.display_name})`;
  let report;
  try {
    report = await complete({ teamId, channelId: at.channelId, threadTs: at.threadTs, slackUserId, name, projectId: "" }, { workflow });
  } catch (error) {
    report = { status: "failed", steps: [], reason: error instanceof Error ? error.message : "it failed" };
  }
  const done = report.status === "created" || report.status === "creating";
  const answer = done
    ? ok({ status: report.status, steps: report.steps, project: report.project ?? null }, report.status === "creating" ? 202 : 200)
    : { status: report.status === "unknown" ? 404 : 409, body: { error: { code: report.status === "unknown" ? "not_found" : "conflict", reason: report.status, message: report.reason ?? "The setup did not finish.", steps: report.steps ?? [] } } };
  await store.audit({ orgId, actorUserId: grantor.id, action: AUDIT.decision, target: `agent:${agent.id}`, detail: JSON.stringify({ grant: allowed.grant.id, thread: `${at.channelId}/${at.threadTs}`, action: SETUP_ACTION, workflow, status: answer.status, outcome: report.status, steps: report.steps ?? [] }) });
  return { answer, follow: report.work ?? null };
}

// --- a person managing agents (Clerk session) --------------------------------
const answerOf = (result, view) => {
  if (result.ok) return ok(view(result), 200);
  const status = { validation: 400, not_found: 404, conflict: 409 }[result.code] ?? 403;
  return fail(status, result.code, result.reason);
};

// One audit entry of an agent's decision, for the AI agents page.
function decisionView(row) {
  let detail = {};
  try {
    detail = JSON.parse(row.detail) ?? {};
  } catch {
    detail = {};
  }
  const pick = (key) => (detail[key] == null ? null : detail[key]);
  return { at: new Date(row.at).toISOString(), refused: row.action === "agent.decision.refused", project: pick("project"), stage: pick("stage"), card: pick("card"), designRun: pick("designRun"), action: pick("action"), outcome: pick("outcome"), reason: pick("reason"), grant: pick("grant") };
}

// GET /web/agents?org=: the organisation's agents, each with its grants and
// its last 20 decisions and refusals.
export async function listAgents(store, person, { orgId }) {
  const authorize = authorizer(store);
  const decided = await authorize({ place: { kind: "web", orgId }, identity: person.identity, action: "agent.own" });
  if (decided.allowed !== true) return fail(403, "permission", decided.reason ?? "Only a member of the organization has AI agents.");
  // Owner, 2026-12-14 (option B): an admin sees every agent; anyone else their own.
  const admin = (await authorize({ place: { kind: "web", orgId }, identity: person.identity, action: "agent.manage" })).allowed === true;
  const keys = await projectKeysOf(store, orgId);
  // CD-053 (owner, 19 Dec 2026, W2-7): each delegate agent's active pauses.
  const active = await store.delegationPausesOf(orgId, { activeOnly: true });
  const agents = [];
  for (const agent of await store.agentsOf(orgId)) {
    if (!admin && agent.created_by !== decided.user?.id) continue;
    const grants = [];
    for (const grant of await store.agentGrantsOf(agent.id)) grants.push(await grantWithExclusions(store, grant, keys.get(grant.project_id) ?? null));
    const decisions = typeof store.agentDecisions === "function" ? (await store.agentDecisions({ orgId, agentId: agent.id })).map(decisionView) : [];
    // Who registered it (owner 2026-12-14, the Delegate agents page): an
    // admin sees every member's delegate agents and needs their names.
    const creator = await store.userById(agent.created_by);
    const pauses = active.filter((row) => pauseTouches(row, agent)).map(agentPauseView);
    agents.push({ ...agentView(agent), owner: { id: agent.created_by, name: creator?.display_name ?? null }, grants, decisions, pauses });
  }
  return ok({ agents });
}

// POST /web/agents?org=  body: { name, keyExpiresAt? } -> the agent and its key (shown once).
export async function postAgent(store, person, { orgId, body }) {
  return answerOf(await createAgent(store, { orgId, identity: person.identity, name: body?.name, keyExpiresAt: body?.keyExpiresAt ?? null }), (result) => ({ agent: agentView(result.agent), key: result.key }));
}

// POST /web/agents/:agentId/keys?org=  body: { expiresAt?, replace? } -> a new key (shown once).
export async function postAgentKey(store, person, { orgId, agentId, body }) {
  return answerOf(await issueAgentKey(store, { orgId, identity: person.identity, agentId, expiresAt: body?.expiresAt ?? null, replace: body?.replace !== false }), (result) => ({ agent: agentView(result.agent), key: result.key }));
}

// POST /web/agents/:agentId/disable?org=
export async function postAgentDisable(store, person, { orgId, agentId }) {
  return answerOf(await disableAgent(store, { orgId, identity: person.identity, agentId }), (result) => ({ agent: agentView(result.agent) }));
}

// GET /web/agents/:agentId/delegable?org=&project=KEY&phases=a,b  or  ?org=&newProjects=1
// (owner, 2026-12-19): what the person may delegate to their own agent, each
// action (per named phase, with a project and phases) as { action, phase?,
// eligible, reason? }. phases defaults to every step ("*"). A form's "Select
// all" ticks the eligible ones; there is no "everything" grant.
export async function getDelegable(store, person, { orgId, agentId, query }) {
  const read = (name) => (typeof query?.get === "function" ? query.get(name) : query?.[name]) ?? null;
  const newProjects = ["1", "true"].includes(String(read("newProjects") ?? ""));
  const phases = String(read("phases") ?? "*").split(",").map((phase) => phase.trim()).filter(Boolean);
  return answerOf(await delegableOptions(store, { orgId, identity: person.identity, agentId, projectKey: read("project"), phases, newProjects }), (result) => ({ options: result.options }));
}

// POST /web/agents/:agentId/grants?org=  body: { project, phases, actions, expiresAt? }
//   or { newProjects: true, phases: ["*"] or some, actions, expiresAt? }: every project created from now on.
// actions: approve | reject | revise (or the catalogue's phase.* names), and
// the other DELEGABLE_ACTIONS, each named. { everything: true } is refused
// (owner, 2026-12-19): "Select all" sends every eligible action instead.
export async function postAgentGrant(store, person, { orgId, agentId, body }) {
  if (body?.everything != null && body.everything !== false) return fail(400, "validation", 'There is no "everything" grant: name the actions. GET /web/agents/:agentId/delegable lists the ones you may delegate; "Select all" ticks every eligible one.');
  const actions = (Array.isArray(body?.actions) ? body.actions : []).map((action) => GATE_ACTIONS[action] ?? String(action));
  const result = await grantDecisions(store, { orgId, identity: person.identity, agentId, projectKey: body?.project, phases: body?.phases, actions, expiresAt: body?.expiresAt ?? null, newProjects: body?.newProjects === true });
  // The grant's view, with the person-only steps it leaves out (owner, 19 Dec 2026).
  const view = result.ok ? await grantWithExclusions(store, result.grant, result.grant.project_id ? String(body?.project ?? "") : null) : null;
  return answerOf(result, () => ({ grant: view }));
}

// POST /web/agent-grants/:grantId/revoke?org=
export async function postGrantRevoke(store, person, { orgId, grantId }) {
  return answerOf(await revokeGrant(store, { orgId, identity: person.identity, grantId }), (result) => ({ grant: { id: result.grant.id, revokedAt: result.grant.revoked_at ? new Date(result.grant.revoked_at).toISOString() : null } }));
}
