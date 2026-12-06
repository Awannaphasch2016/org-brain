// CD-039: the one check behind every action. Deny by default: an action is
// allowed only when the person is an active member of the organisation the
// request belongs to and holds, in that organisation or project, a role the
// catalogue (lib/permissions.mjs) lists for the action.
//
// CD-045: three layers. A role in the organisation says what a person may
// start and manage; being a member of a project says where they may work;
// being named for a phase says what they may decide.
//
// The organisation comes from where the request was made (the Slack
// workspace and channel), never from the person. So someone who belongs to
// two organisations acts, in each place, only with what they hold there.
import { GATE_ACTIONS, isAction, PERMISSIONS } from "./permissions.mjs";

const GATE_DECISIONS = new Set(Object.values(GATE_ACTIONS));

function deny(reason, extra = {}) {
  return { allowed: false, reason, ...extra };
}

// store: lib/platform-store.mjs. Returns
//   authorize({ place: { kind, workspaceId, channelId }, identity: { provider, tenant, externalId }, action, projectKey?, phase? })
//   -> { allowed, reason?, user?, org?, project?, roles? }
// A platform action needs no place.
export function authorizer(store) {
  authorize.member = memberCheck(store);
  return authorize;
  async function authorize({ place = null, identity, action, projectKey = null, phase = null }) {
    if (!isAction(action)) return deny(`"${action}" is not an action in the permission catalogue`);
    const permission = PERMISSIONS[action];
    if (!identity?.externalId) return deny("the person could not be identified");
    const user = await store.userByIdentity(identity);

    if (permission.scope === "platform") {
      if (!user) return deny("this person is not known to the platform");
      const held = (await store.rolesOf(user.id)).platform;
      return permission.roles.some((role) => held.includes(role)) ? { allowed: true, user, roles: held } : deny("this needs a platform role this person does not hold", { user });
    }

    const org = place ? await store.organizationForPlace(place) : null;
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
    const allow = (extra = {}) => ({ allowed: true, user, org, project, roles: held, ...(unregistered ? { unregistered: true } : {}), ...extra });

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
      const named = await store.phaseApprovers({ projectId: project.id, phase });
      if (named.length === 0) return deny(`nobody is named to approve this phase of ${projectKey}`, { org, user, project, code: "no-approvers" });
      return named.some((entry) => entry.user_id === user.id) ? allow({ mode: "named" }) : deny(`this phase of ${projectKey} is decided by the approvers named for it`, { org, user, project });
    }

    if (!permission.roles.some((role) => held.includes(role))) {
      const why = permission.scope === "project" && !held.includes("org_admin") && !roles.project.includes("project_member") ? `this person is not a member of project ${projectKey}` : `no role this person holds in ${org.name} allows this`;
      return deny(why, { org, user, project });
    }
    // A project manager manages only the projects they started.
    if (action === "project.manage_access" && !held.includes("org_admin") && project?.created_by !== user.id) {
      return deny("only an organisation admin or the project manager who started this project can change its access", { org, user, project });
    }
    return allow();
  }
}

// Whether a person is an active member of the organisation a place belongs
// to: the first question for anything that arrives, before it is known which
// project or action it concerns.
export function memberCheck(store) {
  return async function member({ place, identity }) {
    const org = place ? await store.organizationForPlace(place) : null;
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
    const org = place ? await store.organizationForPlace(place) : null;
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
    const named = await store.phaseApprovers({ projectId: project.id, phase, provider: place?.kind ?? "slack", tenant });
    const rule = named.length > 1 ? await store.phaseRule({ projectId: project.id, phase }) : "any";
    return { mode: "named", rule, approvers: named.map((entry) => entry.external_id).filter(Boolean), org, project };
  };
}

// CD-045: the Slack ids, in one workspace, of everyone who may work in a
// project: its members and its organisation's admins. For a project the
// registry does not hold: nobody. The agents' tools check the person they
// work for against this list (lib/actors.ts).
export function projectActors(store) {
  return async function actors({ projectKey, tenant }) {
    const found = projectKey ? await store.projectsByKey(projectKey) : [];
    if (found.length !== 1) return [];
    const project = found[0];
    const out = [];
    for (const member of await store.membersWithIdentity(project.org_id, { provider: "slack", tenant })) {
      const roles = await store.rolesOf(member.user_id, { orgId: project.org_id, projectId: project.id });
      if (roles.organization.includes("org_admin") || roles.project.includes("project_member")) out.push(member.external_id);
    }
    return out;
  };
}

// The same for starting a project in a workspace whose places all belong to
// one organisation: its admins and project managers.
export function projectStarters(store) {
  return async function starters({ tenant }) {
    const orgs = await store.organizationsInWorkspace({ kind: "slack", workspaceId: tenant });
    if (orgs.length !== 1) return [];
    const out = [];
    for (const member of await store.membersWithIdentity(orgs[0].id, { provider: "slack", tenant })) {
      const roles = (await store.rolesOf(member.user_id, { orgId: orgs[0].id })).organization;
      if (PERMISSIONS["project.create"].roles.some((role) => roles.includes(role))) out.push(member.external_id);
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
      for (const member of await store.membersWithIdentity(project.org_id, { provider: "slack", tenant })) {
        if ((await store.rolesOf(member.user_id, { orgId: project.org_id })).organization.includes("org_admin")) out.push(member.external_id);
      }
      return out;
    }
    return (await store.phaseApprovers({ projectId: project.id, phase, provider: "slack", tenant })).map((entry) => entry.external_id).filter(Boolean);
  };
}

// The same check for a Slack event. Never throws: when the check cannot be
// made (the database is unreachable), the answer is no.
export function slackPolicy(authorize, log = console.error) {
  return async function policy({ teamId, channelId, userId, action, projectId = null, stage = null }) {
    try {
      // action "member": only whether the person belongs to the place's organisation.
      if (action === "member") {
        if (typeof authorize.member !== "function") return deny("the permission check could not be made");
        return await authorize.member({ place: { kind: "slack", workspaceId: teamId ?? "", channelId: channelId ?? "" }, identity: { provider: "slack", tenant: teamId ?? "", externalId: userId ?? "" } });
      }
      return await authorize({
        place: { kind: "slack", workspaceId: teamId ?? "", channelId: channelId ?? "" },
        identity: { provider: "slack", tenant: teamId ?? "", externalId: userId ?? "" },
        action,
        projectKey: projectId,
        phase: stage,
      });
    } catch (error) {
      log(`[authorize] ${action}: ${error instanceof Error ? error.message : "failed"}`);
      return deny("the permission check could not be made");
    }
  };
}
