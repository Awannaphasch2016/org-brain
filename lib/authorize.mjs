// CD-039: the one check behind every action. Deny by default: an action is
// allowed only when the person is an active member of the organisation the
// request belongs to and holds, in that organisation or project, a role the
// catalogue (lib/permissions.mjs) lists for the action.
//
// The organisation comes from where the request was made (the Slack
// workspace and channel), never from the person. So someone who belongs to
// two organisations acts, in each place, only with what they hold there.
import { isAction, PERMISSIONS } from "./permissions.mjs";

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
        // A project that was set up before projects were registered is not in
        // the registry yet. It has no project roles, so only organisation
        // roles count for it. Registration at creation replaces this.
        unregistered = true;
      }
    } else if (permission.scope === "project") {
      return deny("this action needs a project", { org, user });
    }

    const roles = await store.rolesOf(user.id, { orgId: org.id, projectId: project?.id ?? null });
    const held = [...roles.organization, ...roles.project];
    if (!permission.roles.some((role) => held.includes(role))) return deny(`no role this person holds in ${org.name} allows this`, { org, user, project });

    if (action === "phase.approve") {
      const approverRole = await store.approverRole({ orgId: org.id, projectId: project?.id ?? null, phase });
      if (!approverRole) return deny(`${org.name} has no approval policy`, { org, user, project });
      if (!held.includes(approverRole)) return deny(`${org.name}'s approval policy names another role for this`, { org, user, project });
    }
    return { allowed: true, user, org, project, roles: held, ...(unregistered ? { unregistered: true } : {}) };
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
