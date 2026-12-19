// Owner, 19 Dec 2026: two controls over delegate agents that can only take
// authority away from them, never add it.
//
// 1. The organisation's stop switch. While it is on, every delegate agent of
//    the organisation is refused before it does anything: gate decisions,
//    answering a phase agent's question, Check now, Try again, starting a
//    design again and finishing a project's setup. GET /web/agent/me says
//    paused: true, so a running delegate agent session knows to stop. A
//    person's own decisions are unaffected. Organisation admins (agent.pause)
//    and the platform owner (platform.pause_delegation) switch it.
// 2. Steps of a project marked "decided by a person only". A delegate agent's
//    gate decision (approve, revise, reject) on such a step is refused;
//    answering its questions and Check now / Try again stay allowed, because
//    the owner's concern is decisions. Whoever may change the project's
//    approvers (project.manage_access, organisation admins included) marks
//    and unmarks a step. Nothing is marked by default.
//
// 3. CD-053 (owner, 19 Dec 2026, W2-7): pauses per delegate agent, per project and
//    per creator. A pause names at least one of a delegate agent, a project
//    and the person who created the delegate agents; a delegate agent's
//    action is refused (423 agent_paused) while an active pause matches it on
//    every field the pause names. It keeps the keys and grants; resuming
//    restores everything as it was. A person pauses only their own delegate
//    agents (agent.pause_own); an organisation admin (agent.pause) or the
//    platform owner pauses any scope, a project's alone included. Pauses and
//    resumes are only ever added (migration 044).
//
// The delegate agent's side is checked in one place, agentAuthority below,
// which every delegate agent action of lib/agent-api.mjs goes through,
// including the recheck right before a decision is written and merged.
// Every change of either control is written to audit_events.
import { AGENT_PROVIDER, authorizer } from "./authorize.mjs";
import { isPersonOnlyLimited } from "./control-records.mjs";
import { fail } from "./web-api.mjs";

// The audit trail's names for the changes (not permissions).
export const CONTROL_AUDIT = Object.freeze({ pause: "delegation.pause", resume: "delegation.resume", personOnly: "step.person_only", agentPause: "agent.pause.create", agentResume: "agent.pause.resume" });
export const PAUSED = "delegation_paused";
export const AGENT_PAUSED = "agent_paused";
export const PAUSE_REASON_LIMIT = 500;
export const PERSON_ONLY = "person_only";

const STEP = /^[a-z][a-z0-9-]{1,40}$/;
const ok = (body) => ({ status: 200, body });
const iso = (value) => (value ? new Date(value).toISOString() : null);

export const pauseView = (state) => ({ paused: state.paused === true, by: state.by ? { id: state.by, name: state.byName ?? null } : null, at: iso(state.at) });

// The answer a delegate agent gets while its organisation is paused.
export function pausedRefusal(state) {
  const who = state.byName ?? "an organisation admin";
  const when = state.at ? ` at ${iso(state.at)}` : "";
  return fail(423, "permission", `Delegate agents of this organization are paused: ${who} paused them${when}. Nothing was done. A person must act until they are resumed.`, PAUSED);
}

// --- pauses per delegate agent, project and creator (W2-7) -------------------

// Does an active pause match a delegate agent's action: every field the pause
// names equals the action's. A pause on a project never matches an action on
// no project (finishing a setup).
export const pauseMatches = (pause, { agentId, creatorUserId, projectId = null }) =>
  (pause.agent_id == null || pause.agent_id === agentId) &&
  (pause.creator_user_id == null || (creatorUserId != null && pause.creator_user_id === creatorUserId)) &&
  (pause.project_id == null || (projectId != null && pause.project_id === projectId));

// Does a pause reach this delegate agent on some project or on none.
export const pauseTouches = (pause, agent) => pauseMatches({ ...pause, project_id: null }, { agentId: agent.id, creatorUserId: agent.created_by ?? null });

// The active pauses that reach a delegate agent, newest first.
export async function activePausesOf(store, agent) {
  const rows = await store.delegationPausesOf(agent.org_id, { activeOnly: true, agentId: agent.id, creatorUserId: agent.created_by ?? null });
  return rows.filter((pause) => pauseTouches(pause, agent));
}

const named = (id, name) => (id ? { id, name: name ?? null } : null);

export const agentPauseView = (row) => ({
  id: row.id,
  agent: named(row.agent_id, row.agent_name),
  project: row.project_key ?? null,
  creator: named(row.creator_user_id, row.creator_name),
  reason: row.reason,
  pausedBy: named(row.paused_by, row.paused_by_name),
  pausedAt: iso(row.paused_at),
  active: !row.resumed_at,
  resumedBy: named(row.resumed_by, row.resumed_by_name),
  resumedAt: iso(row.resumed_at),
});

// What a pause covers, in words.
export function pauseScopeText(row) {
  const on = row.project_key ? ` on ${row.project_key}` : "";
  if (row.agent_id) return `This delegate agent${row.agent_name ? ` (${row.agent_name})` : ""} is paused${on}`;
  if (row.creator_user_id) return `The delegate agents ${row.creator_name ?? "this person"} created are paused${on}`;
  return `Delegate agents are paused${on}`;
}

// The answer a delegate agent gets while a pause matches its action.
export function agentPausedRefusal(row) {
  const who = row.paused_by_name ?? "a person";
  const message = `${pauseScopeText(row)}: ${who} paused ${row.agent_id ? "it" : "them"} at ${iso(row.paused_at)} ("${row.reason}"). Nothing was done. A person must act until the pause is resumed.`;
  return { status: 423, body: { error: { code: "permission", reason: AGENT_PAUSED, message, pause: agentPauseView(row) } } };
}

export const personOnlyRefusal = (phase) => fail(403, "permission", `A person must decide the ${phase} step of this project: it is marked "decided by a person only", so a delegate agent may not approve, revise or reject it. Nothing was done.`, PERSON_ONLY);

// The one check for a delegate agent's action (lib/agent-api.mjs). In order:
// the organisation's stop switch (every action), a pause that matches the
// delegate agent, its creator and the action's project (every action), a person-only step for an
// action whose control record is limited by personOnlySteps (the gate
// decisions, lib/control-records.mjs), then the grant and the person's own
// right (lib/authorize.mjs, which reads the same records). A refusal by
// either control carries its answer in `refusal`. A store that cannot be
// read throws, and the request is refused (fail closed).
export async function agentAuthority(store, agent, { action, projectKey = null, phase = null, identity }) {
  const pause = await store.delegationPause(agent.org_id);
  if (pause.paused) return { allowed: false, reason: PAUSED, code: PAUSED, refusal: pausedRefusal(pause) };
  const project = projectKey ? await store.projectByKey(agent.org_id, projectKey) : null;
  const scoped = (await activePausesOf(store, agent)).find((row) => pauseMatches(row, { agentId: agent.id, creatorUserId: agent.created_by ?? null, projectId: project?.id ?? null }));
  if (scoped) return { allowed: false, reason: AGENT_PAUSED, code: AGENT_PAUSED, pause: scoped.id, refusal: agentPausedRefusal(scoped) };
  if (isPersonOnlyLimited(action) && project && phase) {
    if (await store.isPersonOnly({ projectId: project.id, phase })) return { allowed: false, reason: PERSON_ONLY, code: PERSON_ONLY, refusal: personOnlyRefusal(phase) };
  }
  return authorizer(store)({ place: { kind: "web", orgId: agent.org_id }, identity, action, projectKey, phase });
}

// --- people (Clerk session) ---------------------------------------------------

// May this person pause and resume the organisation's delegate agents: an
// organisation admin there, or the platform owner. { user } or { failure }.
async function pauser(store, person, orgId) {
  const authorize = authorizer(store);
  const asAdmin = await authorize({ place: { kind: "web", orgId }, identity: person?.identity, action: "agent.pause" });
  if (asAdmin.allowed === true) return { user: asAdmin.user };
  const asOwner = await authorize({ identity: person?.identity, action: "platform.pause_delegation" });
  if (asOwner.allowed === true) return { user: asOwner.user };
  return { failure: fail(403, "permission", "Only an organization admin or the platform owner can pause or resume delegate agents.") };
}

// GET /web/orgs/:orgId/delegation -> { organization, paused, by, at }
// Anyone who may have delegate agents there (agent.own) may read it, so a
// page can say the agents are paused; and whoever may switch it.
export async function getDelegation(store, person, { orgId }) {
  const org = await store.organizationById(orgId);
  if (!org) return fail(404, "not_found", "There is no such organization.");
  const member = await authorizer(store)({ place: { kind: "web", orgId }, identity: person?.identity, action: "agent.own" });
  const may = !(await pauser(store, person, orgId)).failure;
  if (member.allowed !== true && !may) return fail(403, "permission", "Only a member of the organization can see whether its delegate agents are paused.");
  return ok({ organization: { id: org.id, name: org.name }, ...pauseView(await store.delegationPause(orgId)), mayChange: may });
}

// PUT /web/orgs/:orgId/delegation { paused: true | false } -> as GET.
// The same state again changes nothing and writes nothing.
export async function putDelegation(store, person, { orgId, body }) {
  if (typeof body?.paused !== "boolean") return fail(400, "validation", "Send { \"paused\": true } to pause the delegate agents, or { \"paused\": false } to resume them.");
  const org = await store.organizationById(orgId);
  if (!org) return fail(404, "not_found", "There is no such organization.");
  const may = await pauser(store, person, orgId);
  if (may.failure) return may.failure;
  const before = await store.delegationPause(orgId);
  if (before.paused !== body.paused) {
    await store.setDelegationPause({ orgId, paused: body.paused, userId: may.user.id });
    await store.audit({ orgId, actorUserId: may.user.id, action: body.paused ? CONTROL_AUDIT.pause : CONTROL_AUDIT.resume, target: `organization:${orgId}`, detail: JSON.stringify({ paused: body.paused }) });
  }
  return ok({ organization: { id: org.id, name: org.name }, ...pauseView(await store.delegationPause(orgId)), mayChange: true });
}

async function projectOf(store, orgId, projectKey) {
  const project = await store.projectByKey(orgId, String(projectKey ?? ""));
  return project ?? null;
}

// GET /web/orgs/:orgId/projects/:project/person-only -> { project, steps: [...] }
// The project's steps marked "decided by a person only". Whoever may read the project.
export async function getPersonOnlySteps(store, person, { orgId, projectKey }) {
  const project = await projectOf(store, orgId, projectKey);
  if (!project) return fail(404, "not_found", "There is no such project.");
  const read = await authorizer(store)({ place: { kind: "web", orgId }, identity: person?.identity, action: "project.read", projectKey: project.key });
  if (read.allowed !== true) return fail(403, "permission", read.reason ?? "You may not read this project.");
  const manage = await authorizer(store)({ place: { kind: "web", orgId }, identity: person?.identity, action: "project.manage_access", projectKey: project.key });
  return ok({ project: project.key, steps: await store.personOnlySteps(project.id), mayChange: manage.allowed === true });
}

// PUT /web/orgs/:orgId/projects/:project/steps/:step/person-only { personOnly: true | false }
// -> { project, step, personOnly, steps }. Whoever may change the project's
// approvers (project.manage_access; organisation admins hold it).
export async function putPersonOnlyStep(store, person, { orgId, projectKey, step, body }) {
  if (typeof body?.personOnly !== "boolean") return fail(400, "validation", "Send { \"personOnly\": true } to have a person decide this step, or { \"personOnly\": false } to let delegate agents decide it again.");
  const phase = String(step ?? "").trim();
  if (!STEP.test(phase)) return fail(400, "validation", "Name the step by its key, for example architecture.");
  const project = await projectOf(store, orgId, projectKey);
  if (!project) return fail(404, "not_found", "There is no such project.");
  const manage = await authorizer(store)({ place: { kind: "web", orgId }, identity: person?.identity, action: "project.manage_access", projectKey: project.key });
  if (manage.allowed !== true) return fail(403, "permission", manage.reason ?? "Only someone who may change this project's approvers can mark its steps.");
  const before = await store.isPersonOnly({ projectId: project.id, phase });
  if (before !== body.personOnly) {
    await store.setPersonOnly({ orgId, projectId: project.id, phase, personOnly: body.personOnly, userId: manage.user.id });
    await store.audit({ orgId, actorUserId: manage.user.id, action: CONTROL_AUDIT.personOnly, target: `project:${project.key}`, detail: JSON.stringify({ project: project.key, step: phase, personOnly: body.personOnly }) });
  }
  return ok({ project: project.key, step: phase, personOnly: body.personOnly, steps: await store.personOnlySteps(project.id) });
}

// --- pauses per delegate agent, project and creator: people (W2-7) -----------

const UUID_TEXT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Who may pause here, and how widely. An organisation admin or the platform
// owner may pause any scope ({ admin: true }); a person with agent.pause_own
// only their own delegate agents. A delegate agent never pauses anything.
// -> { user, admin } or { failure }.
async function pauseActor(store, person, orgId) {
  if (!person?.identity || person.identity.provider === AGENT_PROVIDER) return { failure: fail(403, "permission", "Only a signed-in person can pause or resume delegate agents.") };
  const any = await pauser(store, person, orgId);
  if (!any.failure) return { user: any.user, admin: true };
  const own = await authorizer(store)({ place: { kind: "web", orgId }, identity: person.identity, action: "agent.pause_own" });
  if (own.allowed === true) return { user: own.user, admin: false };
  return { failure: fail(403, "permission", "Only a member of the organization can pause their delegate agents.") };
}

// A person without admin rights may hold a pause whose scope is limited to
// their own delegate agents: it names them as creator, or names a delegate
// agent they created.
const ownScope = (scope, userId) => scope.creatorUserId === userId || (scope.creatorUserId == null && scope.agent != null && scope.agent.created_by === userId);
const rowScope = (row, agentsById) => ({ creatorUserId: row.creator_user_id ?? null, agent: row.agent_id ? agentsById.get(row.agent_id) ?? { created_by: null } : null });

// The scope a request names, checked. -> { scope } or { failure }.
async function scopeOf(store, orgId, who, body) {
  const agentId = body?.agentId == null || body.agentId === "" ? null : String(body.agentId);
  const projectKey = body?.project == null || body.project === "" ? null : String(body.project);
  const creatorUserId = body?.mine === true ? who.user.id : body?.creatorUserId == null || body.creatorUserId === "" ? null : String(body.creatorUserId);
  if (!agentId && !projectKey && !creatorUserId) return { failure: fail(400, "validation", 'Name what to pause: { "agentId" }, { "project" }, { "creatorUserId" } (or { "mine": true }), or several of them.') };
  let agent = null;
  if (agentId) {
    agent = UUID_TEXT.test(agentId) ? await store.agentById(agentId) : null;
    if (!agent || agent.org_id !== orgId || (!who.admin && agent.created_by !== who.user.id)) return { failure: fail(404, "not_found", "There is no such delegate agent of yours in this organization.") };
  }
  const project = projectKey ? await store.projectByKey(orgId, projectKey) : null;
  if (projectKey && !project) return { failure: fail(404, "not_found", "There is no such project in this organization.") };
  if (creatorUserId && !(UUID_TEXT.test(creatorUserId) && (await store.userById(creatorUserId)))) return { failure: fail(404, "not_found", "There is no such person.") };
  if (agent && creatorUserId && agent.created_by !== creatorUserId) return { failure: fail(400, "validation", "That delegate agent was created by someone else, so this pause would match nothing. Name the delegate agent alone, or its creator.") };
  const scope = { agent, project, creatorUserId };
  if (!who.admin && !ownScope(scope, who.user.id)) return { failure: fail(403, "permission", "You may pause only your own delegate agents: name one you created, or yourself as creator. An organization admin may pause any delegate agent, or every delegate agent on a project.") };
  return { scope };
}

const sameScope = (row, scope) => (row.agent_id ?? null) === (scope.agent?.id ?? null) && (row.project_id ?? null) === (scope.project?.id ?? null) && (row.creator_user_id ?? null) === (scope.creatorUserId ?? null);
const pauseTarget = (row) => (row.agent_id ? `agent:${row.agent_id}` : row.creator_user_id ? `user:${row.creator_user_id}` : `project:${row.project_key}`);
const pauseDetail = (row, extra = {}) => JSON.stringify({ pause: row.id, agent: row.agent_id ?? null, project: row.project_key ?? null, creator: row.creator_user_id ?? null, ...extra });

// May this person resume this pause: an admin any; anyone else a pause they
// set themselves, whose scope is still limited to their own delegate agents.
// A pause an admin set on someone's delegate agents is lifted by an admin.
const mayResume = (who, row, agentsById) => who.admin || (row.paused_by === who.user.id && ownScope(rowScope(row, agentsById), who.user.id));

// GET /web/agent-pauses?org=[&active=1] -> { pauses: [...], mayPauseAny }
// An admin sees every pause of the organisation; anyone else the pauses that
// reach one of their own delegate agents. Newest first.
export async function listAgentPauses(store, person, { orgId, activeOnly = false }) {
  const who = await pauseActor(store, person, orgId);
  if (who.failure) return who.failure;
  const agents = await store.agentsOf(orgId);
  const agentsById = new Map(agents.map((agent) => [agent.id, agent]));
  const mine = agents.filter((agent) => agent.created_by === who.user.id);
  const rows = (await store.delegationPausesOf(orgId, { activeOnly })).filter((row) => who.admin || row.paused_by === who.user.id || mine.some((agent) => pauseTouches(row, agent)));
  return ok({ pauses: rows.map((row) => ({ ...agentPauseView(row), mayResume: !row.resumed_at && mayResume(who, row, agentsById) })), mayPauseAny: who.admin });
}

// POST /web/agent-pauses?org=  body { agentId?, project?, creatorUserId? | mine: true, reason }
// -> { pause, created }. The same scope already paused is answered with that
// pause (created: false) and writes nothing.
export async function postAgentPause(store, person, { orgId, body }) {
  const who = await pauseActor(store, person, orgId);
  if (who.failure) return who.failure;
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
  if (!reason || reason.length > PAUSE_REASON_LIMIT) return fail(400, "validation", `Say why you pause (1 to ${PAUSE_REASON_LIMIT} characters): { "reason": "..." }.`);
  const at = await scopeOf(store, orgId, who, body);
  if (at.failure) return at.failure;
  const { scope } = at;
  const existing = (await store.delegationPausesOf(orgId, { activeOnly: true })).find((row) => sameScope(row, scope));
  if (existing) return ok({ pause: agentPauseView(existing), created: false });
  const added = await store.addDelegationPause({ orgId, agentId: scope.agent?.id ?? null, projectId: scope.project?.id ?? null, creatorUserId: scope.creatorUserId, reason, pausedBy: who.user.id });
  const [row] = await store.delegationPausesOf(orgId, { pauseId: added.id });
  await store.audit({ orgId, actorUserId: who.user.id, action: CONTROL_AUDIT.agentPause, target: pauseTarget(row), detail: pauseDetail(row, { reason }) });
  return ok({ pause: agentPauseView(row), created: true });
}

// POST /web/agent-pauses/:pauseId/resume?org= -> { pause }
// Everything the pause held back acts again, as it was: keys and grants were
// never touched.
export async function postAgentPauseResume(store, person, { orgId, pauseId }) {
  const who = await pauseActor(store, person, orgId);
  if (who.failure) return who.failure;
  const [row] = UUID_TEXT.test(String(pauseId ?? "")) ? await store.delegationPausesOf(orgId, { pauseId }) : [];
  const agentsById = new Map((await store.agentsOf(orgId)).map((agent) => [agent.id, agent]));
  const visible = row && (who.admin || row.paused_by === who.user.id || [...agentsById.values()].some((agent) => agent.created_by === who.user.id && pauseTouches(row, agent)));
  if (!visible) return fail(404, "not_found", "There is no such pause in this organization.");
  if (!mayResume(who, row, agentsById)) return fail(403, "permission", `${row.paused_by_name ?? "Someone else"} set this pause; only they or an organization admin can resume it.`);
  if (row.resumed_at || !(await store.resumeDelegationPause({ orgId, pauseId: row.id, resumedBy: who.user.id }))) return { status: 409, body: { error: { code: "conflict", reason: "already_resumed", message: "This pause was already resumed." } } };
  const [after] = await store.delegationPausesOf(orgId, { pauseId: row.id });
  await store.audit({ orgId, actorUserId: who.user.id, action: CONTROL_AUDIT.agentResume, target: pauseTarget(after), detail: pauseDetail(after) });
  return ok({ pause: agentPauseView(after) });
}
