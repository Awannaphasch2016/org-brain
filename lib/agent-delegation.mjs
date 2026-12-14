// Owner, 2026-12-13: an organisation admin registers an AI agent and
// delegates to it some of their own gate decisions, so the agent can
// approve, reject or send back a phase on their behalf.
//
// The rules, all enforced here and in lib/authorize.mjs, never by the agent:
//   - Only a person, signed in, who holds agent.manage in the organisation
//     (an organisation admin) registers an agent, issues its key, or gives
//     or takes back a grant. An agent can do none of these.
//   - A grant is the person's own: it names them, one project of the
//     organisation, some phases and some of the three gate decisions. They
//     can only give what they may decide themselves when they give it.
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
export const DELEGABLE_ACTIONS = Object.freeze(["phase.approve", "phase.reject", "phase.request_revision", "design.restart"]);
const KEY = /^kag_([0-9a-f-]{36})_([A-Za-z0-9_-]{43})$/;
const MAX_DAYS = 365;

export const agentIdentity = (agentId) => ({ provider: AGENT_PROVIDER, tenant: "", externalId: agentId });
export const hashAgentKey = (key) => createHash("sha256").update(String(key)).digest("hex");

const refuse = (reason, code = "permission") => ({ ok: false, code, reason });

// The signed-in person may manage agents in the organisation: a person (never
// an agent) who holds agent.manage there.
async function manager(store, { orgId, identity }) {
  if (!identity || identity.provider === AGENT_PROVIDER) return { refused: refuse("only a signed-in person can manage AI agents") };
  const decided = await authorizer(store)({ place: { kind: "web", orgId }, identity, action: "agent.manage" });
  if (decided.allowed !== true) return { refused: refuse(decided.reason ?? "this person may not manage AI agents") };
  return { user: decided.user, org: decided.org };
}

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
  const who = await manager(store, { orgId, identity });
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
  const who = await manager(store, { orgId, identity });
  if (who.refused) return who.refused;
  const agent = await agentIn(store, orgId, agentId);
  if (!agent) return refuse("there is no such agent in this organisation", "not_found");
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
  const who = await manager(store, { orgId, identity });
  if (who.refused) return who.refused;
  const agent = await agentIn(store, orgId, agentId);
  if (!agent) return refuse("there is no such agent in this organisation", "not_found");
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
// beyond agent.manage; each use is checked against the project then.
export async function grantDecisions(store, { orgId, identity, agentId, projectKey, phases, actions, expiresAt = null, newProjects = false, now = Date.now() }) {
  const who = await manager(store, { orgId, identity });
  if (who.refused) return who.refused;
  const agent = await agentIn(store, orgId, agentId);
  if (!agent) return refuse("there is no such agent in this organisation", "not_found");
  if (agent.status !== "active") return refuse("this agent is disabled", "conflict");
  const project = newProjects ? null : await store.projectByKey(orgId, String(projectKey ?? ""));
  if (!newProjects && !project) return refuse(`project ${projectKey} does not belong to this organisation`, "not_found");
  const stageList = [...new Set((Array.isArray(phases) ? phases : []).map(String))];
  if (stageList.includes("*") && stageList.length > 1) return refuse('"*" stands for every phase on its own', "validation");
  const actionList = [...new Set((Array.isArray(actions) ? actions : []).map(String))];
  if (stageList.length === 0 || stageList.some((stage) => stage !== "*" && !/^[a-z][a-z-]*$/.test(stage))) return refuse("name one or more phases", "validation");
  if (stageList.includes("*") && !newProjects) return refuse('every phase ("*") is given only with newProjects', "validation");
  if (actionList.length === 0 || actionList.some((action) => !DELEGABLE_ACTIONS.includes(action))) return refuse(`choose some of ${DELEGABLE_ACTIONS.join(", ")}`, "validation");
  const expires = expiry(expiresAt, now);
  if (expires.refused) return expires.refused;
  // Nothing beyond the person's own authority: each decision is checked as
  // the person's own click would be.
  const authorize = authorizer(store);
  for (const stage of project ? stageList : []) {
    for (const action of actionList) {
      const mine = await authorize({ place: { kind: "web", orgId }, identity, action, projectKey: project.key, phase: stage });
      if (mine.allowed !== true) return refuse(`you cannot delegate ${action} on ${stage}: you may not take it yourself (${mine.reason ?? "refused"})`);
    }
  }
  const grant = await store.createAgentGrant({ orgId, agentId, grantorUserId: who.user.id, projectId: project?.id ?? null, phases: stageList, actions: actionList, expiresAt: expires.at });
  await store.audit({ orgId, actorUserId: who.user.id, action: AUDIT.grant, target: `agent:${agentId}`, detail: JSON.stringify({ grant: grant.id, project: project?.key ?? "new projects", phases: stageList, actions: actionList, expiresAt: expires.at }) });
  return { ok: true, grant };
}

// Takes a grant back. The person who gave it, or another organisation admin.
export async function revokeGrant(store, { orgId, identity, grantId }) {
  const who = await manager(store, { orgId, identity });
  if (who.refused) return who.refused;
  const grant = await store.agentGrantById(grantId);
  if (!grant || grant.org_id !== orgId) return refuse("there is no such grant in this organisation", "not_found");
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
