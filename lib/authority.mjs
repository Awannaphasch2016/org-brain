// W2-2 (owner-approved foundations plan, 19 Dec 2026): one authority policy,
// with history. mayDecide is the only place that decides whether someone may
// take an action. Everything else that answers "who may" asks it, or reads
// the same records through the helpers below:
//
//   lib/authorize.mjs        authorizer() is mayDecide with the older call
//                            shape; allowedIdentities, projectActors,
//                            projectStarters, phaseDeciders and
//                            approvalPlanner derive their lists from here.
//   lib/delegation-controls  agentAuthority narrows (stop switch, steps
//                            decided by a person only), then asks mayDecide.
//   lib/gate-decision.mjs    the merge checks the decider against
//                            allowedIdentities, so the click and the merge
//                            are decided by the same policy.
//   lib/gate-actions.mjs     gateApproverIds() is noDatabaseDeciders().
//   GET /web/orgs/:orgId/capabilities (lib/web-capabilities.mjs): the actions
//                            a signed-in person may take, so the UI asks the
//                            server instead of computing roles itself.
//
// The owner's authorisation model (binding, 19 Dec 2026): one model with no
// operating modes. Anyone holding authority at a step may give it to a
// delegate agent if they may delegate; a delegate agent never exceeds that
// person's authority, and each use is checked against the person's own right
// at that moment; delegation is scoped; every decision is traceable to the
// person and the delegate agent (`via`); global controls only narrow.
//
// Authority is a record (F4): every allowed answer names, in `via`, the
// record that grants it: a role, a role's definition (job role), the step
// approvers of a project, a delegate agent's grant (with the person's own
// `via` inside it), or the one named branch without the database.
//
// History (F7): migration 045 keeps an append-only authority_records table
// that the database writes on every change of a membership, a job role, a
// role, a role definition, a step's approvers, a grant or a delegate agent.
// mayDecide(..., { asOf }) answers with the records in force at that time,
// through the same code. Before the history began the answer is unknown,
// never a guess.
//
// Without the platform's database (store null) there is one explicit branch:
// only the owner, U0CFRUV378D, decides a gate (and may start a debug run, the
// one other action the Slack channel asked the owner list about). Nobody else
// is ever named here; never name anyone but the owner on nrct-ecert.
import { DELEGABLE_ACTIONS, isNewProjectsOnly } from "./control-records.mjs";
import { definitionOf, ineligibility, isJobRole, jobRoleTitle, roleCan } from "./job-roles.mjs";
import { GATE_ACTIONS, isAction, PERMISSIONS } from "./permissions.mjs";
import { stepTitle } from "./phases.mjs";

// The identity provider of a delegate agent (lib/agent-delegation.mjs).
export const AGENT_PROVIDER = "agent";
// The only person who decides without the platform's database.
export const OWNER_SLACK_ID = "U0CFRUV378D";
// The record kinds a `via` names.
export const VIA = Object.freeze({ role: "role", jobRole: "job_role", stepApprover: "step_approver", grant: "agent_grant", noDatabase: "no_database" });

const GATE_DECISIONS = new Set(Object.values(GATE_ACTIONS));
const AGENT_DELEGABLE = new Set(DELEGABLE_ACTIONS);
const VERBS = Object.freeze({ "phase.approve": "approve", "phase.reject": "reject", "phase.request_revision": "send back" });
// What a refused delegate agent was not let do, beyond the gate decisions.
const AGENT_VERBS = Object.freeze({ "design.restart": "start again the design of", "run.check": "check the run of", "run.retry": "start again the run of", "run.answer": "answer the questions of" });
export const actionVerb = (action) => VERBS[action] ?? null;

// Whether a grant's list of actions or phases covers one: by name, or all ("*").
const lists = (list, name) => (list ?? []).includes(name) || (list ?? []).includes("*");

function deny(reason, extra = {}) {
  return { allowed: false, reason, via: null, ...extra };
}

// --- without the database ------------------------------------------------------

// The actions the owner alone decides when the platform has no database.
const NO_DATABASE_ACTIONS = Object.freeze([...GATE_DECISIONS, "debug.start"]);

// The people who decide without the database: the owner, by Slack id.
export function noDatabaseDeciders() {
  return [OWNER_SLACK_ID];
}

// The named branch for a platform with no database. Synchronous, so the
// Slack gate's earlier path can call it as it is. actor: an identity
// ({ provider, externalId }) or a bare Slack user id.
export function decideWithoutDatabase(actor, action) {
  const id = typeof actor === "string" ? actor : actor?.provider === AGENT_PROVIDER ? null : actor?.externalId;
  if (!NO_DATABASE_ACTIONS.includes(action)) return deny(`without the platform's database only gate decisions and starting a debug run are decided, and ${action} is neither`, { code: "no-database" });
  if (!id || !noDatabaseDeciders().includes(id)) return deny("without the platform's database only the owner decides", { code: "no-database" });
  return { allowed: true, reason: "without the platform's database the owner decides", via: { record: VIA.noDatabase, decider: OWNER_SLACK_ID } };
}

// --- shared reads ----------------------------------------------------------------

async function organizationOf(store, place) {
  if (!place) return null;
  if (place.kind === "web") return place.orgId ? store.organizationById(place.orgId) : null;
  return store.organizationForPlace(place);
}

// The people named for one step of one project whose job role is still
// eligible for it: who decides that step. The gate branch of mayDecide,
// phaseDeciders and approvalPlanner all read this one list.
export async function stepDeciders(store, { orgId, projectId, phase, provider = "slack", tenant = "" }) {
  const definitions = await store.roleDefinitions(orgId);
  const named = await store.phaseApprovers({ projectId, phase, provider, tenant: tenant ?? "" });
  return { definitions, named: named.filter((entry) => !ineligibility(definitions, entry.job_role, phase)) };
}

// Whether a job role may approve any step at all: what a delegate agent can
// be given for gate decisions before a step can be named
// (lib/agent-delegation.mjs).
export async function eligibleForSomeStep(store, { orgId, jobRole }) {
  if (!isJobRole(jobRole)) return { eligible: false, reason: "you have no role in this organization" };
  const stages = definitionOf(await store.roleDefinitions(orgId), jobRole)?.stages ?? [];
  return stages.length > 0 ? { eligible: true, via: { record: VIA.jobRole, role: jobRole } } : { eligible: false, reason: "your role is not eligible for any step" };
}

// Whether a person's organisation roles let them hold a project action on
// projects not created yet (a standing grant for new projects): a role that
// allows it in the organisation, or the role a member gets on a project they
// are put on (project_member).
export function eligibleOnNewProjects(action, orgRoles = []) {
  const roles = PERMISSIONS[action]?.roles ?? [];
  const role = roles.includes("project_member") ? "project_member" : roles.find((entry) => (orgRoles ?? []).includes(entry));
  return role ? { eligible: true, via: { record: VIA.role, role } } : { eligible: false, reason: "no role you hold in this organization allows it" };
}

// --- the decision ----------------------------------------------------------------

// mayDecide(store, actor, action, subject, { asOf })
//   store    lib/platform-store.mjs, or null when the platform has no database
//   actor    an identity: { provider, tenant, externalId }. provider "agent"
//            is a delegate agent (externalId its id); "orgbrain" an Org Brain
//            user by id; "slack" a Slack user of a workspace.
//   action   an action of the permission catalogue (lib/permissions.mjs)
//   subject  { place, projectKey, phase, cardWaiting }. place: where the
//            request was made ({ kind: "web", orgId } or a Slack place); the
//            organisation comes from it, never from the person. cardWaiting:
//            for project.manage_access, the step's card waits for a decision.
//   asOf     a time (Date or ISO string): answer with the records then.
// -> { allowed, reason, via, ...details }. details are what callers already
// read: user, org, project, roles, jobRole, mode, code, stage, approvers,
// pms, agent, grant, onBehalfOf, unregistered.
export async function mayDecide(store, actor, action, subject = {}, { asOf = null } = {}) {
  if (!store) return decideWithoutDatabase(actor, action);
  if (asOf == null) return decide(store, actor, action, subject);
  const at = new Date(asOf);
  if (Number.isNaN(at.getTime())) return deny("asOf is not a time", { code: "validation" });
  const start = typeof store.authorityHistoryStart === "function" ? await store.authorityHistoryStart() : null;
  if (!start || at.getTime() < new Date(start).getTime()) {
    return deny(`unknown: authority is recorded only from ${start ? new Date(start).toISOString() : "when migration 045 is applied"}, so who could decide at ${at.toISOString()} is not known`, { code: "unknown", unknown: true });
  }
  return decide(historyAt(store, at), actor, action, subject, at);
}

async function decide(store, identity, action, { place = null, projectKey = null, phase = null, cardWaiting = false } = {}, at = null) {
  if (!isAction(action)) return deny(`"${action}" is not an action in the permission catalogue`);
  const permission = PERMISSIONS[action];
  if (!identity?.externalId) return deny("the person could not be identified");
  // Owner, 2026-12-13: a delegate agent acting for a person. It may only take
  // what a grant gives it, and only while the person who gave the grant may
  // still take it; nothing else, ever.
  if (identity.provider === AGENT_PROVIDER) return delegated(store, { place, identity, action, projectKey, phase }, at);
  const user = await store.userByIdentity(identity);

  if (permission.scope === "platform") {
    if (!user) return deny("this person is not known to the platform");
    const held = (await store.rolesOf(user.id)).platform;
    const role = permission.roles.find((entry) => held.includes(entry));
    return role ? { allowed: true, reason: `holds ${role}`, via: { record: VIA.role, role, scope: "platform" }, user, roles: held } : deny("this needs a platform role this person does not hold", { user });
  }

  const org = await organizationOf(store, place);
  if (!org) return deny("this place is not connected to an organisation");
  if (!user) return deny(`this person is not a member of ${org.name}`, { org });
  const membership = await store.membership(org.id, user.id);
  if (!membership || membership.status !== "active") return deny(`this person is not a member of ${org.name}`, { org, user });

  // A project is acted on only through its own organisation.
  let project = null;
  let unregistered = false;
  if (projectKey) {
    project = await store.projectByKey(org.id, projectKey);
    if (!project) {
      const elsewhere = await store.projectsByKey(projectKey);
      if (elsewhere.length > 0) return deny(`project ${projectKey} does not belong to ${org.name}`, { org, user });
      // A project the registry does not hold has no members and no named
      // approvers, so only an organisation admin can act on it, and nobody
      // can decide its phases.
      unregistered = true;
    }
  } else if (permission.scope === "project") {
    return deny("this action needs a project", { org, user });
  }

  const roles = await store.rolesOf(user.id, { orgId: org.id, projectId: project?.id ?? null });
  const held = [...roles.organization, ...roles.project];
  const jobRole = membership.job_role ?? null;
  const allow = (reason, via, extra = {}) => ({ allowed: true, reason, via, user, org, project, roles: held, jobRole, ...(unregistered ? { unregistered: true } : {}), ...extra });

  // CD-045: a gate decision belongs to the people named for the phase. There
  // is no fallback: a phase nobody is named for is decided by nobody, and
  // being an organisation admin decides nothing (CD-049, owner, 19 Dec 2026: one
  // authorisation model, no operating modes).
  if (GATE_DECISIONS.has(action)) {
    if (!project) return deny(`project ${projectKey} is not recorded, so nobody can be named to decide it`, { org, user, code: "no-approvers" });
    // Plan #347: named for the step on this project, and eligible by role.
    // Both are read now (or as of `at`), so a change of role or of a role's
    // definition applies to every card at once, however old.
    const { definitions, named } = await stepDeciders(store, { orgId: org.id, projectId: project.id, phase, provider: identity.provider, tenant: identity.tenant ?? "" });
    const why = ineligibility(definitions, jobRole, phase);
    const mine = named.some((entry) => entry.user_id === user.id);
    if (mine && !why) return allow(`named to decide ${phase} of ${project.key}, as ${jobRoleTitle(jobRole)}`, { record: VIA.stepApprover, project: project.key, phase, userId: user.id, jobRole }, { mode: "named" });
    const code = why ?? "not-allowed";
    const pms = why === "pm-only" || code === "not-allowed" ? (await store.projectMembers({ orgId: org.id, projectId: project.id, provider: identity.provider, tenant: identity.tenant ?? "" })).filter((entry) => entry.job_role === "pm").map((entry) => entry.external_id).filter(Boolean) : [];
    const reason = code === "not-allowed"
      ? named.length === 0 ? `nobody is named to approve this phase of ${projectKey}` : `this phase of ${projectKey} is decided by the approvers named for it`
      : code === "no-role"
          ? `this person has no role in ${org.name}, so they cannot be allowed to approve`
        : `the ${jobRoleTitle(jobRole)} role is not eligible to approve ${stepTitle({ stage: phase })}`;
    return deny(reason, { org, user, project, code, jobRole, stage: phase, approvers: named.map((entry) => entry.external_id).filter(Boolean), pms });
  }

  // An action a role's definition holds (starting a project, editing a
  // project's approvals): the person's own job role may allow it.
  const role = permission.roles.find((entry) => held.includes(entry));
  const byRole = permission.roleAction === true && roleCan(await store.roleDefinitions(org.id), jobRole, action);
  if (!role && !byRole) {
    const why = permission.scope === "project" && !held.includes("org_admin") && !roles.project.includes("project_member") ? `this person is not a member of project ${projectKey}` : `no role this person holds in ${org.name} allows this`;
    return deny(why, { org, user, project, jobRole });
  }
  // With a role that may edit approvals: only on a project the person is on.
  if (action === "project.manage_access" && !held.includes("org_admin") && !roles.project.includes("project_member")) {
    return deny(`only a member of project ${projectKey} whose role allows it, or an organisation admin, can change its approvals`, { org, user, project, jobRole });
  }
  // CD-050 (owner, 19 Dec 2026): while a step's card waits for a decision,
  // only an organisation admin replaces its approvers (with a reason).
  if (action === "project.manage_access" && cardWaiting && !held.includes("org_admin")) {
    return deny("a step whose card waits for a decision changes only for an organisation admin", { org, user, project, jobRole, code: "card-waiting" });
  }
  const via = cardWaiting ? { record: VIA.role, role: "org_admin", scope: "organization" } : role ? { record: VIA.role, role, scope: roles.project.includes(role) && !roles.organization.includes(role) ? "project" : "organization" } : { record: VIA.jobRole, role: jobRole, action };
  return allow(role ? `holds ${via.role}` : `the ${jobRoleTitle(jobRole)} role includes ${action}`, via);
}

// identity: { provider: "agent", externalId: <agent id> }. Allowed only when
// all of these hold: the action is delegable; the delegate agent is active
// and belongs to the place's organisation; the project is that
// organisation's; a grant in force names this project, phase and action; and
// the person who gave it is allowed the same action by the same check a
// person's click gets. The answer carries the grant and the person.
async function delegated(store, { place, identity, action, projectKey, phase }, at) {
  if (!AGENT_DELEGABLE.has(action)) return deny("an AI agent may only take the gate decisions delegated to it");
  const org = await organizationOf(store, place);
  if (!org) return deny("this place is not connected to an organisation");
  const agent = await store.agentById(identity.externalId);
  if (!agent || agent.org_id !== org.id) return deny(`this agent is not registered in ${org.name}`, { org });
  if (agent.status !== "active") return deny("this agent is disabled", { org, agent });
  const grantorOf = (grant) => ({ provider: "orgbrain", tenant: "", externalId: grant.grantor_user_id });
  const through = (grant, grantor) => ({ record: VIA.grant, grant: grant.id, agent: agent.id, grantor: grant.grantor_user_id, person: grantor.via });
  // Owner, 2026-12-15: finishing a project's setup. The project does not
  // exist yet, so the grant is a standing one (every new project) that names
  // project.create, and the person who gave it must still be allowed to
  // start a project.
  if (isNewProjectsOnly(action)) {
    const now = (at ?? new Date()).getTime();
    const standing = (await store.agentGrantsOf(agent.id)).filter((grant) => !grant.project_id && !grant.revoked_at && (!grant.expires_at || new Date(grant.expires_at).getTime() > now) && lists(grant.actions, action));
    if (standing.length === 0) return deny("no grant in force lets this agent set up a new project", { org, agent, code: "no-grant" });
    let refused = null;
    for (const grant of standing) {
      const grantor = await decide(store, grantorOf(grant), action, { place: { kind: "web", orgId: org.id } }, at);
      if (grantor.allowed === true) return { allowed: true, reason: `a grant from ${grantor.user?.display_name ?? "a person"} who may ${action}`, via: through(grant, grantor), mode: "delegated", org, agent, grant, user: grantor.user, onBehalfOf: grantor.user, roles: [] };
      refused ??= grantor;
    }
    return deny(`the person who delegated this may no longer start a project: ${refused?.reason ?? "refused"}`, { org, agent, code: "grantor-refused" });
  }
  const project = projectKey ? await store.projectByKey(org.id, projectKey) : null;
  if (!project) return deny(`project ${projectKey} does not belong to ${org.name}`, { org, agent });
  const grants = await store.activeAgentGrants({ orgId: org.id, agentId: agent.id, projectId: project.id, phase, action });
  if (grants.length === 0) return deny(`no grant in force lets this agent ${VERBS[action] ?? AGENT_VERBS[action] ?? "act on"} ${stepTitle({ stage: phase })} of ${projectKey}`, { org, agent, project, code: "no-grant" });
  let refused = null;
  for (const grant of grants) {
    const grantor = await decide(store, grantorOf(grant), action, { place: { kind: "web", orgId: org.id }, projectKey, phase }, at);
    if (grantor.allowed === true) return { allowed: true, reason: `a grant from ${grantor.user?.display_name ?? "a person"}, who may take it themselves`, via: through(grant, grantor), mode: "delegated", org, project, agent, grant, user: grantor.user, onBehalfOf: grantor.user, jobRole: grantor.jobRole ?? null, roles: [] };
    refused ??= grantor;
  }
  return deny(`the person who delegated this decision may no longer take it: ${refused?.reason ?? "refused"}`, { org, agent, project, code: "grantor-refused" });
}

// --- what a person may do --------------------------------------------------------

// Every action of the catalogue that applies to the subject, each with
// mayDecide's answer: organisation and platform actions always, project
// actions with a project, gate decisions with a project and a step. The
// details mayDecide carries for callers are left out.
export async function capabilities(store, actor, { place, projectKey = null, phase = null } = {}, { asOf = null } = {}) {
  const out = [];
  for (const [action, permission] of Object.entries(PERMISSIONS)) {
    if (permission.scope === "project" && !projectKey) continue;
    if (GATE_DECISIONS.has(action) && !phase) continue;
    const decided = await mayDecide(store, actor, action, { place, projectKey, phase }, { asOf });
    out.push({ action, scope: permission.scope, allowed: decided.allowed === true, reason: decided.reason ?? null, via: decided.via ?? null, ...(decided.code ? { code: decided.code } : {}) });
  }
  return out;
}

// --- history -----------------------------------------------------------------------

// A store that answers the authority reads with the records in force at `at`
// (authority_records, migration 045); every other read is the store's own.
// Identities, organisations and projects are read as they are now.
export function historyAt(store, at) {
  let loaded = null;
  const records = () => (loaded ??= Promise.resolve(store.authorityRecordsAsOf(at.toISOString())).then((rows) => rows.filter((row) => row.change === "granted")));
  const projects = new Map();
  const remember = (project) => {
    if (project) projects.set(project.id, project);
    return project;
  };
  const of = async (kind, test) => (await records()).filter((row) => row.kind === kind && test(row));
  const value = (row) => (typeof row.value === "string" ? JSON.parse(row.value) : row.value ?? {});
  const jobRoleOf = async (orgId, userId) => {
    const row = (await of("job_role", (entry) => entry.org_id === orgId && entry.user_id === userId))[0];
    return row ? value(row).role ?? null : null;
  };
  const memberOf = async (orgId, userId) => (await of("membership", (entry) => entry.org_id === orgId && entry.user_id === userId)).length > 0;
  const grantFrom = (row) => {
    const grant = value(row);
    return { ...grant, revoked_at: null };
  };
  const inForce = (grant) => !grant.expires_at || new Date(grant.expires_at).getTime() > at.getTime();
  const sortGrants = (list) => list.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime() || String(a.id).localeCompare(String(b.id)));
  return {
    ...store,
    asOf: at,
    async projectByKey(orgId, key) {
      return remember(await store.projectByKey(orgId, key));
    },
    async membership(orgId, userId) {
      if (!(await memberOf(orgId, userId))) return null;
      return { id: null, status: "active", job_role: await jobRoleOf(orgId, userId) };
    },
    async rolesOf(userId, { orgId = null, projectId = null } = {}) {
      const rows = await of("role", (entry) => entry.user_id === userId);
      const pick = (test) => rows.filter(test).map((entry) => entry.role).sort();
      return {
        platform: pick((entry) => !entry.org_id && !entry.project_id),
        organization: pick((entry) => entry.org_id === orgId && !entry.project_id),
        project: pick((entry) => entry.org_id === orgId && projectId && entry.project_id === projectId),
      };
    },
    async roleDefinitions(orgId) {
      return Object.fromEntries((await of("role_definition", (entry) => entry.org_id === orgId)).map((entry) => [entry.role, value(entry)]));
    },
    async phaseApprovers({ projectId, phase = null, provider = "slack", tenant = "" }) {
      const out = [];
      for (const entry of await of("step_approver", (row) => row.project_id === projectId && (phase == null || row.phase === phase))) {
        if (!(await memberOf(entry.org_id, entry.user_id))) continue;
        const ids = typeof store.identitiesOf === "function" ? await store.identitiesOf(entry.user_id, { provider, tenant }) : [];
        out.push({ phase: entry.phase, user_id: entry.user_id, external_id: ids[0] ?? null, job_role: await jobRoleOf(entry.org_id, entry.user_id) });
      }
      return out.sort((a, b) => a.phase.localeCompare(b.phase) || a.user_id.localeCompare(b.user_id));
    },
    async agentById(agentId) {
      const agent = await store.agentById(agentId);
      if (!agent) return null;
      const row = (await records()).find((entry) => entry.kind === "agent" && entry.agent_id === agentId);
      return { ...agent, status: row ? "active" : "disabled" };
    },
    async agentGrantsOf(agentId) {
      return sortGrants((await of("agent_grant", (entry) => entry.agent_id === agentId)).map(grantFrom));
    },
    async activeAgentGrants({ orgId, agentId, projectId, phase, action }) {
      const project = projects.get(projectId) ?? null;
      const covers = (grant) =>
        grant.project_id === projectId ||
        (grant.covers === "all" && project?.org_id === orgId) ||
        (grant.covers === "new-projects" && project?.org_id === orgId && new Date(project.created_at).getTime() >= new Date(grant.created_at).getTime());
      const grants = (await of("agent_grant", (entry) => entry.org_id === orgId && entry.agent_id === agentId)).map(grantFrom);
      return sortGrants(grants.filter((grant) => covers(grant) && lists(grant.phases, phase) && lists(grant.actions, action) && inForce(grant)));
    },
  };
}
