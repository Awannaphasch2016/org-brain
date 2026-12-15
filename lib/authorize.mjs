// CD-039: the one check behind every action. Deny by default: an action is
// allowed only when the person is an active member of the organisation the
// request belongs to and holds, in that organisation or project, a role the
// catalogue (lib/permissions.mjs) lists for the action.
//
// CD-045: three layers. A role in the organisation says what a person may
// start and manage; being a member of a project says where they may work;
// being named for a phase says what they may decide.
//
// Plan #347: every member also has one role (PM, SA, AE or Dev). A step is
// decided by a person only when their role is eligible for it AND they are
// named for it on that project: the role is the limit, the project is the
// grant. Starting a project and editing a project's approvals are actions a
// role's definition holds.
//
// The organisation comes from where the request was made (the Slack
// workspace and channel), never from the person. So someone who belongs to
// two organisations acts, in each place, only with what they hold there.
import { ineligibility, jobRoleTitle, roleCan } from "./job-roles.mjs";
import { GATE_ACTIONS, isAction, PERMISSIONS } from "./permissions.mjs";
import { stepTitle } from "./phases.mjs";
import { webActorId } from "./people.mjs";

const GATE_DECISIONS = new Set(Object.values(GATE_ACTIONS));
// What an agent may ever be given: the gate decisions, (Owner, 2026-12-14)
// starting a stopped UI/UX design again, and (Owner, 2026-12-15) Check now
// and Try again on a project's run.
// (Owner, 2026-12-15) and finishing a project's setup (project.create).
const AGENT_DELEGABLE = new Set([...GATE_DECISIONS, "design.restart", "run.check", "run.retry", "run.answer", "project.create"]);
// The identity provider of an AI agent (lib/agent-delegation.mjs).
export const AGENT_PROVIDER = "agent";

function deny(reason, extra = {}) {
  return { allowed: false, reason, ...extra };
}

// store: lib/platform-store.mjs. Returns
//   authorize({ place: { kind, workspaceId, channelId }, identity: { provider, tenant, externalId }, action, projectKey?, phase? })
//   -> { allowed, reason?, user?, org?, project?, roles? }
// A platform action needs no place.
// Owner, 2026-12-10 (org-brain-ui #16): the web names its organisation
// ({ kind: "web", orgId }); a Slack place is looked up. Everything after that
// is the same check for both channels.
async function organizationOf(store, place) {
  if (!place) return null;
  if (place.kind === "web") return place.orgId ? store.organizationById(place.orgId) : null;
  return store.organizationForPlace(place);
}

export function authorizer(store) {
  authorize.member = memberCheck(store);
  return authorize;
  // identity: { provider: "agent", externalId: <agent id> }. Allowed only
  // when all of these hold now: the action is a gate decision; the agent is
  // active and belongs to the place's organisation; the project is that
  // organisation's; a grant in force names this project, phase and action;
  // and the person who gave it is allowed the same decision by the same
  // check a person's click gets. The answer carries the grant and the person.
  async function agentDecision({ place, identity, action, projectKey, phase }) {
    if (!AGENT_DELEGABLE.has(action)) return deny("an AI agent may only take the gate decisions delegated to it");
    const org = await organizationOf(store, place);
    if (!org) return deny("this place is not connected to an organisation");
    const agent = await store.agentById(identity.externalId);
    if (!agent || agent.org_id !== org.id) return deny(`this agent is not registered in ${org.name}`, { org });
    if (agent.status !== "active") return deny("this agent is disabled", { org, agent });
    // Owner, 2026-12-15: finishing a project's setup. The project does not
    // exist yet, so the grant is a standing one (every new project) that
    // names project.create, and the person who gave it must still be
    // allowed to start a project.
    if (action === "project.create") {
      const now = Date.now();
      const standing = (await store.agentGrantsOf(agent.id)).filter((grant) => !grant.project_id && !grant.revoked_at && (!grant.expires_at || new Date(grant.expires_at).getTime() > now) && ((grant.actions ?? []).includes(action) || (grant.actions ?? []).includes("*")));
      if (standing.length === 0) return deny("no grant in force lets this agent set up a new project", { org, agent, code: "no-grant" });
      let refused = null;
      for (const grant of standing) {
        const grantor = await authorize({ place: { kind: "web", orgId: org.id }, identity: { provider: "orgbrain", tenant: "", externalId: grant.grantor_user_id }, action });
        if (grantor.allowed === true) return { allowed: true, mode: "delegated", org, agent, grant, user: grantor.user, onBehalfOf: grantor.user, roles: [] };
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
      const grantor = await authorize({ place: { kind: "web", orgId: org.id }, identity: { provider: "orgbrain", tenant: "", externalId: grant.grantor_user_id }, action, projectKey, phase });
      if (grantor.allowed === true) return { allowed: true, mode: "delegated", org, project, agent, grant, user: grantor.user, onBehalfOf: grantor.user, jobRole: grantor.jobRole ?? null, roles: [] };
      refused ??= grantor;
    }
    return deny(`the person who delegated this decision may no longer take it: ${refused?.reason ?? "refused"}`, { org, agent, project, code: "grantor-refused" });
  }
  async function authorize({ place = null, identity, action, projectKey = null, phase = null }) {
    if (!isAction(action)) return deny(`"${action}" is not an action in the permission catalogue`);
    const permission = PERMISSIONS[action];
    if (!identity?.externalId) return deny("the person could not be identified");
    // Owner, 2026-12-13: an AI agent acting for a person. It may only take
    // the gate decisions a grant gives it, and only while the person who
    // gave the grant may still take them; nothing else, ever.
    if (identity.provider === AGENT_PROVIDER) return agentDecision({ place, identity, action, projectKey, phase });
    const user = await store.userByIdentity(identity);

    if (permission.scope === "platform") {
      if (!user) return deny("this person is not known to the platform");
      const held = (await store.rolesOf(user.id)).platform;
      return permission.roles.some((role) => held.includes(role)) ? { allowed: true, user, roles: held } : deny("this needs a platform role this person does not hold", { user });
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
        // approvers, so only an organisation admin can act on it, and its
        // phases cannot be decided while the approval rules are on.
        unregistered = true;
      }
    } else if (permission.scope === "project") {
      return deny("this action needs a project", { org, user });
    }

    const roles = await store.rolesOf(user.id, { orgId: org.id, projectId: project?.id ?? null });
    const held = [...roles.organization, ...roles.project];
    const jobRole = membership.job_role ?? null;
    const allow = (extra = {}) => ({ allowed: true, user, org, project, roles: held, jobRole, ...(unregistered ? { unregistered: true } : {}), ...extra });

    // CD-045: a gate decision belongs to the people named for the phase.
    // There is no fallback: a phase nobody is named for is decided by nobody.
    // Only while the organisation's approval rules are switched off does an
    // organisation admin decide instead.
    if (GATE_DECISIONS.has(action)) {
      const rules = await store.approvalRules(org.id);
      if (rules.state === "off") {
        return held.includes("org_admin") ? allow({ mode: "off" }) : deny(`approval rules are off in ${org.name}, so an organisation admin decides`, { org, user, project });
      }
      if (!project) return deny(`project ${projectKey} is not recorded, so nobody can be named to decide it`, { org, user, code: "no-approvers" });
      // Plan #347: named for the step on this project, and eligible by role.
      // Both are read now, so a change of role or of a role's definition
      // applies to every card at once, however old.
      const definitions = await store.roleDefinitions(org.id);
      const named = (await store.phaseApprovers({ projectId: project.id, phase, provider: identity.provider, tenant: identity.tenant ?? "" })).filter((entry) => !ineligibility(definitions, entry.job_role, phase));
      const why = ineligibility(definitions, jobRole, phase);
      const mine = named.some((entry) => entry.user_id === user.id);
      if (mine && !why) return allow({ mode: "named" });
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
    // project's approvals): the person's own role may allow it.
    const byRole = permission.roleAction === true && roleCan(await store.roleDefinitions(org.id), jobRole, action);
    if (!permission.roles.some((role) => held.includes(role)) && !byRole) {
      const why = permission.scope === "project" && !held.includes("org_admin") && !roles.project.includes("project_member") ? `this person is not a member of project ${projectKey}` : `no role this person holds in ${org.name} allows this`;
      return deny(why, { org, user, project, jobRole });
    }
    // With a role that may edit approvals: only on a project the person is on.
    if (action === "project.manage_access" && !held.includes("org_admin") && !roles.project.includes("project_member")) {
      return deny(`only a member of project ${projectKey} whose role allows it, or an organisation admin, can change its approvals`, { org, user, project, jobRole });
    }
    return allow();
  }
}

// Whether a person is an active member of the organisation a place belongs
// to: the first question for anything that arrives, before it is known which
// project or action it concerns.
export function memberCheck(store) {
  return async function member({ place, identity }) {
    const org = await organizationOf(store, place);
    if (!org) return deny("this place is not connected to an organisation");
    const user = identity?.externalId ? await store.userByIdentity(identity) : null;
    const membership = user ? await store.membership(org.id, user.id) : null;
    if (!membership || membership.status !== "active") return deny(`this person is not a member of ${org.name}`, { org });
    return { allowed: true, org, user };
  };
}

// Everyone who may do an action in a place, as their ids at the place's
// provider (Slack user ids of that workspace). The merge step checks a
// recorded decision's decider against this list (lib/gate-decision.mjs), so
// the click and the merge are decided by the same policy.
export function allowedIdentities(store) {
  const authorize = authorizer(store);
  return async function allowed({ place, action, projectKey = null, phase = null }) {
    const org = await organizationOf(store, place);
    if (!org) return [];
    const tenant = place.workspaceId ?? "";
    const out = [];
    for (const member of await store.membersWithIdentity(org.id, { provider: place.kind, tenant })) {
      const decided = await authorize({ place, identity: { provider: place.kind, tenant, externalId: member.external_id }, action, projectKey, phase });
      if (decided.allowed) out.push(member.external_id);
    }
    return out;
  };
}

// CD-045: how one phase of one project is decided, for the approval card and
// for collecting approvals (lib/slack-gate.mjs):
//   { mode: "off", rule: "any", approvers: [] }       the rules are switched
//                                                     off: an organisation admin decides
//   { mode: "named", rule, approvers: [externalId] }  the named approvers,
//                                                     all of them or any one. An empty list: blocked.
// null when the place has no organisation or the project is not recorded.
// Without a place (a card posted by a scheduled job), the project's id finds
// its organisation, and that organisation's first Slack workspace names people.
export function approvalPlanner(store) {
  return async function plan({ place = null, projectKey, phase }) {
    let org = place ? await store.organizationForPlace(place) : null;
    let tenant = place?.workspaceId ?? "";
    if (!place) {
      const found = projectKey ? await store.projectsByKey(projectKey) : [];
      if (found.length !== 1) return null;
      org = await store.organizationById(found[0].org_id);
      tenant = (await store.placesOf(found[0].org_id)).find((entry) => entry.kind === "slack")?.workspace_id ?? "";
    }
    if (!org) return null;
    if ((await store.approvalRules(org.id)).state === "off") return { mode: "off", rule: "any", approvers: [], org };
    const project = projectKey ? await store.projectByKey(org.id, projectKey) : null;
    if (!project) return null;
    // Plan #347: only the named people whose role is still eligible count.
    const definitions = await store.roleDefinitions(org.id);
    const named = (await store.phaseApprovers({ projectId: project.id, phase, provider: place?.kind ?? "slack", tenant })).filter((entry) => !ineligibility(definitions, entry.job_role, phase));
    const rule = named.length > 1 ? await store.phaseRule({ projectId: project.id, phase }) : "any";
    // members: who each approver is on Org Brain, so approvals given on the
    // web and on Slack count for the same person (org-brain-ui #38).
    const approvers = named.map((entry) => entry.external_id).filter(Boolean);
    // Owner, 2026-12-14: the AI agents that may decide for a named approver
    // (lib/agent-delegation.mjs), so the thread says who may decide first.
    // An agent decides as its person, so one acting for anyone else is left out.
    const acting = typeof store.agentsActingOn === "function" ? await store.agentsActingOn({ orgId: org.id, projectId: project.id, phase, provider: place?.kind ?? "slack", tenant }) : [];
    const agents = acting.filter((row) => row.grantor_external_id && approvers.includes(row.grantor_external_id)).map((row) => ({ name: row.agent_name, forUser: row.grantor_external_id }));
    return { mode: "named", rule, approvers, members: named.map((entry) => ({ userId: entry.user_id, externalId: entry.external_id ?? null })), agents, org, project };
  };
}

// CD-045: the Slack ids, in one workspace, of everyone who may work in a
// project: its members and its organisation's admins. For a project the
// registry does not hold: nobody. The agents' tools check the person they
// work for against this list (lib/actors.ts).
// Owner, 2026-12-10 (org-brain #449): each person is listed by their Slack id
// in the workspace (when they have one) and by web:<orgId>:<userId>, the id
// an agent working for an Org Brain user is checked by (lib/authz.mjs
// actorIdFromAuth). The two forms cannot be mistaken for each other.
export { webActorId };
function bothIds(orgId, member) {
  return [...(member.external_id ? [member.external_id] : []), webActorId(orgId, member.user_id)];
}

export function projectActors(store) {
  return async function actors({ projectKey, tenant }) {
    const found = projectKey ? await store.projectsByKey(projectKey) : [];
    if (found.length !== 1) return [];
    const project = found[0];
    const out = [];
    for (const member of await store.activeMembers(project.org_id, { tenant })) {
      const roles = await store.rolesOf(member.user_id, { orgId: project.org_id, projectId: project.id });
      if (roles.organization.includes("org_admin") || roles.project.includes("project_member")) out.push(...bothIds(project.org_id, member));
    }
    return out;
  };
}

// The same for starting a project in a workspace whose places all belong to
// one organisation: the members whose role includes starting a project.
// orgId: the organisation of an Org Brain user's session, in place of the
// workspace's one organisation.
export function projectStarters(store) {
  return async function starters({ tenant, orgId = null }) {
    const orgs = orgId ? [await store.organizationById(orgId)].filter(Boolean) : await store.organizationsInWorkspace({ kind: "slack", workspaceId: tenant });
    if (orgs.length !== 1) return [];
    const definitions = await store.roleDefinitions(orgs[0].id);
    const out = [];
    for (const member of await store.activeMembers(orgs[0].id, { tenant })) {
      const roles = (await store.rolesOf(member.user_id, { orgId: orgs[0].id })).organization;
      if (PERMISSIONS["project.create"].roles.some((role) => roles.includes(role)) || roleCan(definitions, member.job_role, "project.create")) out.push(...bothIds(orgs[0].id, member));
    }
    return out;
  };
}

// And of everyone who may decide one phase of a project right now: the
// people named for it, or the organisation's admins while its approval rules
// are off.
export function phaseDeciders(store) {
  return async function deciders({ projectKey, phase, tenant }) {
    const found = projectKey ? await store.projectsByKey(projectKey) : [];
    if (found.length !== 1) return [];
    const project = found[0];
    if ((await store.approvalRules(project.org_id)).state === "off") {
      const out = [];
      for (const member of await store.activeMembers(project.org_id, { tenant })) {
        if ((await store.rolesOf(member.user_id, { orgId: project.org_id })).organization.includes("org_admin")) out.push(...bothIds(project.org_id, member));
      }
      return out;
    }
    const definitions = await store.roleDefinitions(project.org_id);
    return (await store.phaseApprovers({ projectId: project.id, phase, provider: "slack", tenant })).filter((entry) => !ineligibility(definitions, entry.job_role, phase)).flatMap((entry) => bothIds(project.org_id, entry));
  };
}

const VERBS = Object.freeze({ "phase.approve": "approve", "phase.reject": "reject", "phase.request_revision": "send back" });
// What a refused delegate agent was not let do, beyond the gate decisions.
const AGENT_VERBS = Object.freeze({ "design.restart": "start again the design of", "run.check": "check the run of", "run.retry": "start again the run of", "run.answer": "answer the questions of" });
const mentions = (ids) => (ids ?? []).map((id) => `<@${id}>`).join(", ");
// Who to ask for a step to be allowed: the project's PM, or its PMs.
const askPm = (ids) => ((ids ?? []).length === 0 ? "whoever edits this project's approvals" : ids.length === 1 ? `the PM, <@${ids[0]}>,` : `a PM on this project (${mentions(ids)})`);

// Plan #347: what a person is told, privately, when their click on an
// approval card is refused because of their role or of what they were
// allowed on this project. null for any other refusal.
export function refusalWords(decided, { action, projectId = null } = {}) {
  const verb = VERBS[action];
  if (!verb || !decided?.code || !decided.stage) return null;
  const step = stepTitle({ stage: decided.stage });
  const role = jobRoleTitle(decided.jobRole);
  const by = mentions(decided.approvers);
  const where = projectId ? ` on \`${projectId}\`` : "";
  if (decided.code === "pm-only") return `Only the PM can ${verb} ${step}.${by ? ` On this project that is ${by}.` : ""} Nothing was changed.`;
  if (decided.code === "no-role") return `You have no role in ${decided.org?.name ?? "this organization"} yet, so you cannot ${verb} ${step}. Ask an organization admin to give you one. Nothing was changed.`;
  if (decided.code === "not-eligible") return `Your role (${role}) is not eligible to ${verb} ${step}.${by ? ` On this project it is approved by ${by}.` : ""} Nothing was changed.`;
  if (decided.code === "not-allowed") return `You are not allowed to ${verb} ${step}${where}. Your role (${role}) is eligible: ask ${askPm(decided.pms)} to allow it. Nothing was changed.`;
  return null;
}

// The same check for a Slack event. Never throws: when the check cannot be
// made (the database is unreachable), the answer is no.
// Org brain #449: the person may be named by web id, and the place may be a
// web thread (web:<key>): both go to the same permission check.
function placeAndIdentity({ teamId, channelId, userId }) {
  const web = String(userId ?? "").match(/^web:([0-9a-f-]{36}):([0-9a-f-]{36})$/);
  const place = String(channelId ?? "").startsWith("web:") ? { kind: "web", orgId: web?.[1] ?? null, workspaceId: "", channelId } : { kind: "slack", workspaceId: teamId ?? "", channelId: channelId ?? "" };
  const identity = web ? { provider: "orgbrain", tenant: "", externalId: web[2] } : { provider: "slack", tenant: teamId ?? "", externalId: userId ?? "" };
  return { place, identity };
}

export function slackPolicy(authorize, log = console.error) {
  return async function policy({ teamId, channelId, userId, action, projectId = null, stage = null }) {
    const { place, identity } = placeAndIdentity({ teamId, channelId, userId });
    try {
      // action "member": only whether the person belongs to the place's organisation.
      if (action === "member") {
        if (typeof authorize.member !== "function") return deny("the permission check could not be made");
        return await authorize.member({ place, identity });
      }
      const decided = await authorize({
        place,
        identity,
        action,
        projectKey: projectId,
        phase: stage,
      });
      const say = decided?.allowed === false ? refusalWords(decided, { action, projectId }) : null;
      return say ? { ...decided, say } : decided;
    } catch (error) {
      log(`[authorize] ${action}: ${error instanceof Error ? error.message : "failed"}`);
      return deny("the permission check could not be made");
    }
  };
}
