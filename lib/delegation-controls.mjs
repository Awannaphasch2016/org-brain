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
// The delegate agent's side is checked in one place, agentAuthority below,
// which every delegate agent action of lib/agent-api.mjs goes through,
// including the recheck right before a decision is written and merged.
// Every change of either control is written to audit_events.
import { authorizer } from "./authorize.mjs";
import { isPersonOnlyLimited } from "./control-records.mjs";
import { fail } from "./web-api.mjs";

// The audit trail's names for the changes (not permissions).
export const CONTROL_AUDIT = Object.freeze({ pause: "delegation.pause", resume: "delegation.resume", personOnly: "step.person_only" });
export const PAUSED = "delegation_paused";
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

export const personOnlyRefusal = (phase) => fail(403, "permission", `A person must decide the ${phase} step of this project: it is marked "decided by a person only", so a delegate agent may not approve, revise or reject it. Nothing was done.`, PERSON_ONLY);

// The one check for a delegate agent's action (lib/agent-api.mjs). In order:
// the organisation's stop switch (every action), a person-only step for an
// action whose control record is limited by personOnlySteps (the gate
// decisions, lib/control-records.mjs), then the grant and the person's own
// right (lib/authorize.mjs, which reads the same records). A refusal by
// either control carries its answer in `refusal`. A store that cannot be
// read throws, and the request is refused (fail closed).
export async function agentAuthority(store, agent, { action, projectKey = null, phase = null, identity }) {
  const pause = await store.delegationPause(agent.org_id);
  if (pause.paused) return { allowed: false, reason: PAUSED, code: PAUSED, refusal: pausedRefusal(pause) };
  if (isPersonOnlyLimited(action) && projectKey && phase) {
    const project = await store.projectByKey(agent.org_id, projectKey);
    if (project && (await store.isPersonOnly({ projectId: project.id, phase }))) return { allowed: false, reason: PERSON_ONLY, code: PERSON_ONLY, refusal: personOnlyRefusal(phase) };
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
