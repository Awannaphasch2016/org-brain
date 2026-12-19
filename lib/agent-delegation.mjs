// Owner, 2026-12-13: an organisation admin registers an AI agent and
// delegates to it some of their own gate decisions, so the agent can
// approve, reject or send back a phase on their behalf.
//
// The rules, all enforced here and in lib/authorize.mjs, never by the agent:
//   - Owner, 2026-12-14 (option B): any member of the organisation, signed
//     in as a person (agent.own), registers their own agents and gives them
//     some of their own decisions. An agent can do none of this.
//   - A person grants only to an agent they registered, so nobody's
//     decisions reach a key someone else holds. They issue its keys and
//     disable it; an organisation admin (agent.manage) may do that to any
//     agent of the organisation, and take back any grant.
//   - A grant is the person's own: it names them, one project of the
//     organisation (or every new one), some phases and some of the gate
//     decisions. They can only give what they may decide themselves when
//     they give it.
//   - Each use is checked again at that moment: the agent active, its key
//     neither revoked nor expired, a grant in force, and the person who gave
//     it still allowed the same decision. Taking back any of these stops the
//     agent on its next request.
//   - The agent's key is shown once; only its SHA-256 is stored.
//
// Every change is written to the audit trail with the person who made it.
import { createHash, randomBytes } from "node:crypto";
import { AGENT_PROVIDER, authorizer } from "./authorize.mjs";
import { definitionOf, isJobRole } from "./job-roles.mjs";
import { DELEGABLE_ACTIONS, isNamedForStep, isNewProjectsOnly, isPersonOnlyLimited } from "./control-records.mjs";
import { PERMISSIONS } from "./permissions.mjs";

// The audit trail's names for the changes (not permissions).
export const AUDIT = Object.freeze({ create: "agent.create", key: "agent.key", disable: "agent.disable", grant: "agent.grant", revoke: "agent.revoke", decision: "agent.decision", decisionRefused: "agent.decision.refused" });
// What a person may give a delegate agent, and the limits on it, come from
// the control records (lib/control-records.mjs, owner, 19 Dec 2026):
//   DELEGABLE_ACTIONS: the records whose authority is delegable. They are
//     the gate decisions; design.restart (Owner, 2026-12-14); run.check,
//     run.retry and run.answer (Owner, 2026-12-15); and project.create.
//   SETUP_ACTION: project.create (Owner, 2026-12-15), finishing a project's
//     setup in its thread. A project being set up does not exist yet, so it
//     is given only with newProjects (its limit onlyNewProjects).
//   GATE_DECISION_ACTIONS: the actions decided by the people named for a
//     step. A step marked "decided by a person only" keeps the records
//     limited by personOnlySteps from delegate agents.
export { DELEGABLE_ACTIONS };
const setupActions = DELEGABLE_ACTIONS.filter(isNewProjectsOnly);
if (setupActions.length !== 1) throw new Error("control records: exactly one delegable action is given only for new projects");
export const SETUP_ACTION = setupActions[0];
export const GATE_DECISION_ACTIONS = Object.freeze(DELEGABLE_ACTIONS.filter(isNamedForStep));
const KEY = /^kag_([0-9a-f-]{36})_([A-Za-z0-9_-]{43})$/;
const MAX_DAYS = 365;

export const agentIdentity = (agentId) => ({ provider: AGENT_PROVIDER, tenant: "", externalId: agentId });
export const hashAgentKey = (key) => createHash("sha256").update(String(key)).digest("hex");

const refuse = (reason, code = "permission") => ({ ok: false, code, reason });

// The signed-in person (never an agent) who holds agent.own in the
// organisation, and whether they also manage every agent there (agent.manage).
async function person(store, { orgId, identity }) {
  if (!identity || identity.provider === AGENT_PROVIDER) return { refused: refuse("only a signed-in person can manage AI agents") };
  const authorize = authorizer(store);
  const decided = await authorize({ place: { kind: "web", orgId }, identity, action: "agent.own" });
  if (decided.allowed !== true) return { refused: refuse(decided.reason ?? "this person may not register AI agents") };
  const admin = (await authorize({ place: { kind: "web", orgId }, identity, action: "agent.manage" })).allowed === true;
  return { user: decided.user, org: decided.org, roles: decided.roles ?? [], jobRole: decided.jobRole ?? null, admin };
}

// May this person act on this agent: it is theirs, or they are an admin.
const mayHandle = (who, agent) => who.admin || agent.created_by === who.user.id;
export const mayManageAgent = mayHandle;

async function agentIn(store, orgId, agentId) {
  const agent = await store.agentById(agentId);
  return agent && agent.org_id === orgId ? agent : null;
}

function expiry(value, now) {
  if (value == null || value === "") return { at: null };
  const at = new Date(value);
  if (Number.isNaN(at.getTime())) return { refused: refuse("the expiry is not a date", "validation") };
  if (at.getTime() <= now) return { refused: refuse("the expiry is in the past", "validation") };
  if (at.getTime() > now + MAX_DAYS * 86_400_000) return { refused: refuse(`the expiry is more than ${MAX_DAYS} days away`, "validation") };
  return { at: at.toISOString() };
}

function newKey(agentId) {
  return `kag_${agentId}_${randomBytes(32).toString("base64url")}`;
}

// Registers an agent and issues its first key. -> { ok, agent, key } (the
// key in full, this once) or { ok: false, code, reason }.
export async function createAgent(store, { orgId, identity, name, keyExpiresAt = null, now = Date.now() }) {
  const who = await person(store, { orgId, identity });
  if (who.refused) return who.refused;
  const clean = String(name ?? "").trim();
  if (clean.length < 1 || clean.length > 80) return refuse("name the agent (1 to 80 characters)", "validation");
  const expires = expiry(keyExpiresAt, now);
  if (expires.refused) return expires.refused;
  const agent = await store.createAgent({ orgId, name: clean, createdBy: who.user.id });
  const key = newKey(agent.id);
  const added = await store.addAgentKey({ orgId, agentId: agent.id, keyHash: hashAgentKey(key), createdBy: who.user.id, expiresAt: expires.at });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.create, target: `agent:${agent.id}`, detail: JSON.stringify({ name: clean, keyExpiresAt: expires.at }) });
  // key_id: the key this agent acts with, as agentFromKey gives it (W1-3).
  return { ok: true, agent: { ...agent, key_id: added?.id ?? null }, key };
}

// A new key for an agent; with replace, every earlier key stops working.
export async function issueAgentKey(store, { orgId, identity, agentId, expiresAt = null, replace = true, now = Date.now() }) {
  const who = await person(store, { orgId, identity });
  if (who.refused) return who.refused;
  const agent = await agentIn(store, orgId, agentId);
  if (!agent || !mayHandle(who, agent)) return refuse("there is no such agent of yours in this organisation", "not_found");
  if (agent.status !== "active") return refuse("this agent is disabled", "conflict");
  const expires = expiry(expiresAt, now);
  if (expires.refused) return expires.refused;
  if (replace) await store.revokeAgentKeys({ orgId, agentId });
  const key = newKey(agent.id);
  await store.addAgentKey({ orgId, agentId, keyHash: hashAgentKey(key), createdBy: who.user.id, expiresAt: expires.at });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.key, target: `agent:${agentId}`, detail: JSON.stringify({ replace: Boolean(replace), expiresAt: expires.at }) });
  return { ok: true, agent, key };
}

// Disables an agent: its keys stop working and its grants are taken back.
export async function disableAgent(store, { orgId, identity, agentId }) {
  const who = await person(store, { orgId, identity });
  if (who.refused) return who.refused;
  const agent = await agentIn(store, orgId, agentId);
  if (!agent || !mayHandle(who, agent)) return refuse("there is no such agent of yours in this organisation", "not_found");
  const disabled = await store.disableAgent({ orgId, agentId, by: who.user.id });
  await store.revokeAgentKeys({ orgId, agentId });
  for (const grant of await store.agentGrantsOf(agentId)) if (!grant.revoked_at) await store.revokeAgentGrant({ orgId, grantId: grant.id, by: who.user.id });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.disable, target: `agent:${agentId}` });
  return { ok: true, agent: disabled ?? agent };
}

// Owner, 2026-12-19: "Approve All" / everything is not a permission of its
// own. It means selecting every action the person may delegate; what they may
// delegate comes from their own permissions, and a delegate agent never holds
// more than that. So a grant always names its actions (never "*"), and
// delegableOptions says which ones the person may give, so a form's "Select
// all" ticks exactly those.

// The agent, project and phases a grant or a "what may I delegate" read is
// about, checked the same way for both.
async function delegation(store, { orgId, identity, agentId, projectKey, phases, newProjects }) {
  const who = await person(store, { orgId, identity });
  if (who.refused) return who;
  const agent = await agentIn(store, orgId, agentId);
  // Only to an agent the person registered: their decisions never reach a
  // key someone else holds, admins included.
  if (!agent || agent.created_by !== who.user.id) return { refused: refuse("you can delegate only to an agent you registered", "not_found") };
  if (agent.status !== "active") return { refused: refuse("this agent is disabled", "conflict") };
  const project = newProjects ? null : await store.projectByKey(orgId, String(projectKey ?? ""));
  if (!newProjects && !project) return { refused: refuse(`project ${projectKey} does not belong to this organisation`, "not_found") };
  const stageList = [...new Set((Array.isArray(phases) ? phases : []).map(String))];
  if (stageList.includes("*") && stageList.length > 1) return { refused: refuse('"*" stands for every phase on its own', "validation") };
  if (stageList.length === 0 || stageList.some((stage) => stage !== "*" && !/^[a-z][a-z-]*$/.test(stage))) return { refused: refuse("name one or more phases", "validation") };
  return { who, agent, project, stageList };
}

// authorize()'s answer as a short reason a person reads next to the action.
function shortReason(decided) {
  return (
    {
      "not-allowed": "you are not named for this step",
      "no-role": "you have no role in this organization",
      "pm-only": "only the PM may approve this step",
      "not-eligible": "your role is not eligible for this step",
    }[decided.code] ??
    decided.reason ??
    "you may not take it yourself"
  );
}

const option = (action, phase, decided) => ({ action, ...(phase ? { phase } : {}), eligible: decided.allowed === true, ...(decided.allowed === true ? {} : { reason: shortReason(decided) }) });

// Every delegable action, and on a project with named phases every action on
// each phase, marked eligible or not for this person now. Each is decided by
// the same authorize() call the person's own click gets. Where no step can be
// named yet (newProjects: the project does not exist; phases ["*"]: which
// steps the person decides can change), eligibility is what the person's
// role and permissions allow in the organisation; each use is still checked
// against the person's own right on that project and step then
// (lib/authorize.mjs), so the delegate agent never goes past them.
async function optionsFor(store, { orgId, identity, who, project, stageList, newProjects }) {
  const authorize = authorizer(store);
  const place = { kind: "web", orgId };
  const perPhase = Boolean(project) && !stageList.includes("*");
  const options = [];
  let orgGate = null;
  const personOnly = {};
  for (const action of DELEGABLE_ACTIONS) {
    if (isNewProjectsOnly(action)) {
      options.push(newProjects ? option(action, null, await authorize({ place, identity, action })) : { action, eligible: false, reason: `${action} only for new projects: a project being set up does not exist yet` });
    } else if (perPhase) {
      for (const stage of stageList) {
        // A step marked "decided by a person only" (owner, 19 Dec 2026): its
        // gate decisions are never delegated, whoever the person is.
        if (isPersonOnlyLimited(action) && (personOnly[stage] ??= await store.isPersonOnly({ projectId: project.id, phase: stage }))) options.push({ action, phase: stage, eligible: false, reason: "decided by a person only" });
        else options.push(option(action, stage, await authorize({ place, identity, action, projectKey: project.key, phase: stage })));
      }
    } else if (isNamedForStep(action)) {
      // A gate decision needs a step to be named on; without one, the
      // person's role must allow approving some step. Steps marked "decided
      // by a person only" stay excluded at each use (lib/delegation-controls.mjs).
      orgGate ??= await gateAtOrgLevel(store, { orgId, who });
      options.push({ action, ...orgGate });
    } else if (project) {
      // Every step of one project: the person's own right on the project.
      options.push(option(action, null, await authorize({ place, identity, action, projectKey: project.key })));
    } else {
      // New projects: an organisation role that allows it, or a role a
      // member gets on a project they are put on (project_member).
      const roles = PERMISSIONS[action]?.roles ?? [];
      const eligible = roles.includes("project_member") || roles.some((role) => (who.roles ?? []).includes(role));
      options.push({ action, eligible, ...(eligible ? {} : { reason: "no role you hold in this organization allows it" }) });
    }
  }
  return options;
}

async function gateAtOrgLevel(store, { orgId, who }) {
  if (!isJobRole(who.jobRole)) return { eligible: false, reason: "you have no role in this organization" };
  const stages = definitionOf(await store.roleDefinitions(orgId), who.jobRole)?.stages ?? [];
  return stages.length > 0 ? { eligible: true } : { eligible: false, reason: "your role is not eligible for any step" };
}

// What this person may delegate to their agent: for each of
// DELEGABLE_ACTIONS (and each named phase, with a project and phases),
// { action, phase?, eligible, reason? }. Only the agent's own registrant may
// read it, as only they may grant to it. phases defaults to ["*"].
// -> { ok, options } or { ok: false, code, reason }.
export async function delegableOptions(store, { orgId, identity, agentId, projectKey = null, phases = ["*"], newProjects = false }) {
  const at = await delegation(store, { orgId, identity, agentId, projectKey, phases, newProjects });
  if (at.refused) return at.refused;
  return { ok: true, options: await optionsFor(store, { orgId, identity, who: at.who, project: at.project, stageList: at.stageList, newProjects }) };
}

// The person gives the agent some of their own decisions on one project.
//   phases: the stages, or ["*"] for every phase; actions: some of
//   DELEGABLE_ACTIONS, named (never "*": owner, 2026-12-19).
// Refused unless every one of them is eligible in delegableOptions now.
// newProjects (Owner, 2026-12-14, "all new test projects"): in place of one
// project, every project of the organisation created from now on.
export async function grantDecisions(store, { orgId, identity, agentId, projectKey, phases, actions, expiresAt = null, newProjects = false, now = Date.now() }) {
  const at = await delegation(store, { orgId, identity, agentId, projectKey, phases, newProjects });
  if (at.refused) return at.refused;
  const { who, project, stageList } = at;
  const actionList = [...new Set((Array.isArray(actions) ? actions : []).map(String))];
  if (actionList.includes("*")) return refuse('choose the actions: "*" is not an action. "Select all" in the form ticks every action you may delegate', "validation");
  if (actionList.length === 0 || actionList.some((action) => !DELEGABLE_ACTIONS.includes(action))) return refuse(`choose some of ${DELEGABLE_ACTIONS.join(", ")}`, "validation");
  if (actionList.some(isNewProjectsOnly) && !newProjects) return refuse(`${actionList.filter(isNewProjectsOnly).join(", ")} is given only with newProjects: a project being set up does not exist yet`, "validation");
  const expires = expiry(expiresAt, now);
  if (expires.refused) return expires.refused;
  // Owner, 19 Dec 2026: a step marked "decided by a person only" cannot be
  // delegated: a grant that names it with a gate decision is refused. A grant
  // of every step ("*") is allowed, and the marked steps stay excluded (the
  // check at each use, lib/delegation-controls.mjs, refuses them, also for a
  // step marked after the grant was given).
  if (project && !stageList.includes("*") && actionList.some(isPersonOnlyLimited)) {
    const marked = [];
    for (const stage of stageList) if (await store.isPersonOnly({ projectId: project.id, phase: stage })) marked.push(stage);
    if (marked.length) return refuse(`a person must decide ${marked.join(", ")} on ${project.key}: ${marked.length === 1 ? "that step is" : "those steps are"} marked "decided by a person only", so ${marked.length === 1 ? "its" : "their"} gate decisions cannot be delegated. Leave ${marked.length === 1 ? "it" : "them"} out, or give only answering questions, Check now and Try again there.`, "validation");
  }
  // Nothing beyond what the person may delegate: the same options a
  // "what may I delegate" read gives.
  const options = await optionsFor(store, { orgId, identity, who, project, stageList, newProjects });
  const refused = options.find((entry) => actionList.includes(entry.action) && !entry.eligible);
  if (refused) return refuse(`you cannot delegate ${refused.action}${refused.phase ? ` on ${refused.phase}` : ""}: ${refused.reason}`);
  const grant = await store.createAgentGrant({ orgId, agentId, grantorUserId: who.user.id, projectId: project?.id ?? null, phases: stageList, actions: actionList, expiresAt: expires.at });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.grant, target: `agent:${agentId}`, detail: JSON.stringify({ grant: grant.id, project: project?.key ?? "new projects", phases: stageList, actions: actionList, expiresAt: expires.at }) });
  return { ok: true, grant };
}

// Takes a grant back. The person who gave it, or an organisation admin.
export async function revokeGrant(store, { orgId, identity, grantId }) {
  const who = await person(store, { orgId, identity });
  if (who.refused) return who.refused;
  const grant = await store.agentGrantById(grantId);
  if (!grant || grant.org_id !== orgId || !(who.admin || grant.grantor_user_id === who.user.id)) return refuse("there is no such grant of yours in this organisation", "not_found");
  const revoked = await store.revokeAgentGrant({ orgId, grantId, by: who.user.id });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.revoke, target: `agent:${grant.agent_id}`, detail: JSON.stringify({ grant: grantId }) });
  return { ok: true, grant: revoked ?? grant };
}

// The agent behind a key: active, with the key neither revoked nor expired.
// The key names its agent; the stored hash must match that agent.
export async function agentFromKey(store, key) {
  const match = String(key ?? "").match(KEY);
  if (!match) return null;
  const stored = await store.agentKeyByHash(hashAgentKey(key));
  if (!stored || stored.agent_id !== match[1]) return null;
  const agent = await store.agentById(stored.agent_id);
  // key_id (W1-3, owner 19 Dec 2026): which key acted, for the acted-for record.
  return agent && agent.status === "active" && agent.org_id === stored.org_id ? { ...agent, key_id: stored.id } : null;
}
