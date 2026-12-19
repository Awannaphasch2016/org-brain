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

// The audit trail's names for the changes (not permissions).
export const AUDIT = Object.freeze({ create: "agent.create", key: "agent.key", disable: "agent.disable", grant: "agent.grant", revoke: "agent.revoke", decision: "agent.decision", decisionRefused: "agent.decision.refused" });
// design.restart (Owner, 2026-12-14): Start the design again, on the UI/UX step.
// run.check and run.retry (Owner, 2026-12-15): Check now and Try again on a
// project's run, so a delegate agent can carry a project to Closure.
// run.answer (Owner, 2026-12-15): answer a phase agent's question by choosing
// one of its choices, so a run paused on a question does not need the person.
export const DELEGABLE_ACTIONS = Object.freeze(["phase.approve", "phase.reject", "phase.request_revision", "design.restart", "run.check", "run.retry", "run.answer", "project.create"]);
// project.create (Owner, 2026-12-15): finishing a project's setup in its
// thread. A project being set up does not exist yet, so it is given only
// with newProjects (SETUP_ACTION below).
export const SETUP_ACTION = "project.create";
// The gate decisions, which a step marked "decided by a person only" keeps from delegate agents.
export const GATE_DECISION_ACTIONS = Object.freeze(["phase.approve", "phase.reject", "phase.request_revision"]);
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
  return { user: decided.user, org: decided.org, admin };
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
  await store.addAgentKey({ orgId, agentId: agent.id, keyHash: hashAgentKey(key), createdBy: who.user.id, expiresAt: expires.at });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.create, target: `agent:${agent.id}`, detail: JSON.stringify({ name: clean, keyExpiresAt: expires.at }) });
  return { ok: true, agent, key };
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

// The person gives the agent some of their own decisions on one project.
//   phases: the stages, or ["*"] for every phase; actions: some of DELEGABLE_ACTIONS.
// Refused unless the person may take every one of those decisions now.
// newProjects (Owner, 2026-12-14, "all new test projects"): in place of one
// project, every project of the organisation created from now on. Nobody can
// be named on a project that does not exist yet, so nothing is checked here
// beyond agent.own; each use is checked against the project then.
// everything (Owner, 2026-12-15; not the default since 2026-12-19, when the
// owner chose a narrow default with gate decisions only when ticked): the
// agent may do whatever the
// person may do, on every project of the organisation, now and later, on
// every step: phases ["*"], actions ["*"]. Nothing is checked here beyond
// agent.own; every use is checked against the person's own right then, so
// the agent never goes past the person, and stops the moment they lose it.
export async function grantDecisions(store, { orgId, identity, agentId, projectKey, phases, actions, expiresAt = null, newProjects = false, everything = false, now = Date.now() }) {
  if (everything) return grantEverything(store, { orgId, identity, agentId, expiresAt, now });
  const who = await person(store, { orgId, identity });
  if (who.refused) return who.refused;
  const agent = await agentIn(store, orgId, agentId);
  // Only to an agent the person registered: their decisions never reach a
  // key someone else holds, admins included.
  if (!agent || agent.created_by !== who.user.id) return refuse("you can delegate only to an agent you registered", "not_found");
  if (agent.status !== "active") return refuse("this agent is disabled", "conflict");
  const project = newProjects ? null : await store.projectByKey(orgId, String(projectKey ?? ""));
  if (!newProjects && !project) return refuse(`project ${projectKey} does not belong to this organisation`, "not_found");
  const stageList = [...new Set((Array.isArray(phases) ? phases : []).map(String))];
  if (stageList.includes("*") && stageList.length > 1) return refuse('"*" stands for every phase on its own', "validation");
  const actionList = [...new Set((Array.isArray(actions) ? actions : []).map(String))];
  if (stageList.length === 0 || stageList.some((stage) => stage !== "*" && !/^[a-z][a-z-]*$/.test(stage))) return refuse("name one or more phases", "validation");
  if (actionList.length === 0 || actionList.some((action) => !DELEGABLE_ACTIONS.includes(action))) return refuse(`choose some of ${DELEGABLE_ACTIONS.join(", ")}`, "validation");
  if (actionList.includes(SETUP_ACTION) && !newProjects) return refuse("project.create is given only with newProjects: a project being set up does not exist yet", "validation");
  const expires = expiry(expiresAt, now);
  if (expires.refused) return expires.refused;
  // Owner, 19 Dec 2026: a step marked "decided by a person only" cannot be
  // delegated: a grant that names it with a gate decision is refused. A grant
  // of every step ("*") is allowed, and the marked steps stay excluded (the
  // check at each use, lib/delegation-controls.mjs, refuses them, also for a
  // step marked after the grant was given).
  if (project && !stageList.includes("*") && actionList.some((action) => GATE_DECISION_ACTIONS.includes(action))) {
    const marked = [];
    for (const stage of stageList) if (await store.isPersonOnly({ projectId: project.id, phase: stage })) marked.push(stage);
    if (marked.length) return refuse(`a person must decide ${marked.join(", ")} on ${project.key}: ${marked.length === 1 ? "that step is" : "those steps are"} marked "decided by a person only", so ${marked.length === 1 ? "its" : "their"} gate decisions cannot be delegated. Leave ${marked.length === 1 ? "it" : "them"} out, or give only answering questions, Check now and Try again there.`, "validation");
  }
  // Nothing beyond the person's own authority: each decision is checked as
  // the person's own click would be.
  const authorize = authorizer(store);
  // Every phase ("*") on one project (owner, 2026-12-15: the web's "Every
  // step" for a named project was refused): which phases the person decides
  // can change after the grant, so, as for a standing grant, nothing is
  // checked per phase here; every use is checked against the person's own
  // right on that phase then (lib/authorize.mjs), so the agent never goes
  // past them.
  for (const stage of project && !stageList.includes("*") ? stageList : []) {
    for (const action of actionList) {
      const mine = await authorize({ place: { kind: "web", orgId }, identity, action, projectKey: project.key, phase: stage });
      if (mine.allowed !== true) return refuse(`you cannot delegate ${action} on ${stage}: you may not take it yourself (${mine.reason ?? "refused"})`);
    }
  }
  const grant = await store.createAgentGrant({ orgId, agentId, grantorUserId: who.user.id, projectId: project?.id ?? null, phases: stageList, actions: actionList, expiresAt: expires.at });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.grant, target: `agent:${agentId}`, detail: JSON.stringify({ grant: grant.id, project: project?.key ?? "new projects", phases: stageList, actions: actionList, expiresAt: expires.at }) });
  return { ok: true, grant };
}

async function grantEverything(store, { orgId, identity, agentId, expiresAt, now }) {
  const who = await person(store, { orgId, identity });
  if (who.refused) return who.refused;
  const agent = await agentIn(store, orgId, agentId);
  if (!agent || agent.created_by !== who.user.id) return refuse("you can delegate only to an agent you registered", "not_found");
  if (agent.status !== "active") return refuse("this agent is disabled", "conflict");
  const expires = expiry(expiresAt, now);
  if (expires.refused) return expires.refused;
  const grant = await store.createAgentGrant({ orgId, agentId, grantorUserId: who.user.id, projectId: null, phases: ["*"], actions: ["*"], expiresAt: expires.at, covers: "all" });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.grant, target: `agent:${agentId}`, detail: JSON.stringify({ grant: grant.id, project: "everything", phases: ["*"], actions: ["*"], expiresAt: expires.at }) });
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
  return agent && agent.status === "active" && agent.org_id === stored.org_id ? agent : null;
}
