// CD-039: the one check behind every action. Deny by default: an action is
// allowed only when the person is an active member of the organisation the
// request belongs to and holds, in that organisation or project, a role the
// catalogue (lib/permissions.mjs) lists for the action.
//
// CD-045: three layers. A role in the organisation says what a person may
// start and manage; being a member of a project says where they may work;
// being named for a phase says what they may decide.
//
// CD-046 (plan #347): every member also has one role (PM, SA, AE or Dev). A step is
// decided by a person only when their role is eligible for it AND they are
// named for it on that project: the role is the limit, the project is the
// grant. Starting a project and editing a project's approvals are actions a
// role's definition holds.
//
// The organisation comes from where the request was made (the Slack
// workspace and channel), never from the person. So someone who belongs to
// two organisations acts, in each place, only with what they hold there.
//
// W2-2 (owner-approved foundations plan, 19 Dec 2026): the decision itself is
// made in one place, mayDecide (lib/authority.mjs). authorizer() is mayDecide
// with this file's older call shape; the lists below are derived from it or
// from the same records it reads.
import { AGENT_PROVIDER, actionVerb, mayDecide, stepDeciders } from "./authority.mjs";
import { jobRoleTitle } from "./job-roles.mjs";
import { stepTitle } from "./phases.mjs";
import { webActorId } from "./people.mjs";

// The identity provider of an AI agent (lib/agent-delegation.mjs).
export { AGENT_PROVIDER };

function deny(reason, extra = {}) {
  return { allowed: false, reason, ...extra };
}

// store: lib/platform-store.mjs. Returns
//   authorize({ place: { kind, workspaceId, channelId }, identity: { provider, tenant, externalId }, action, projectKey?, phase? })
//   -> { allowed, reason, via, user?, org?, project?, roles? }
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
  async function authorize({ place = null, identity, action, projectKey = null, phase = null }) {
    return mayDecide(store, identity, action, { place, projectKey, phase });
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
    const project = projectKey ? await store.projectByKey(org.id, projectKey) : null;
    if (!project) return null;
    // Plan #347: only the named people whose role is still eligible count:
    // the same list mayDecide's gate branch reads (lib/authority.mjs).
    const { named } = await stepDeciders(store, { orgId: org.id, projectId: project.id, phase, provider: place?.kind ?? "slack", tenant });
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

// W2-2: each member is asked of mayDecide, as the Org Brain user they are.
const asUser = (member) => ({ provider: "orgbrain", tenant: "", externalId: member.user_id });

// Who may work in a project: whoever mayDecide lets reply in its thread
// (thread.reply: its members and its organisation's admins).
export function projectActors(store) {
  return async function actors({ projectKey, tenant }) {
    const found = projectKey ? await store.projectsByKey(projectKey) : [];
    if (found.length !== 1) return [];
    const project = found[0];
    const place = { kind: "web", orgId: project.org_id };
    const out = [];
    for (const member of await store.activeMembers(project.org_id, { tenant })) {
      if ((await mayDecide(store, asUser(member), "thread.reply", { place, projectKey: project.key })).allowed === true) out.push(...bothIds(project.org_id, member));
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
    const place = { kind: "web", orgId: orgs[0].id };
    const out = [];
    for (const member of await store.activeMembers(orgs[0].id, { tenant })) {
      if ((await mayDecide(store, asUser(member), "project.create", { place })).allowed === true) out.push(...bothIds(orgs[0].id, member));
    }
    return out;
  };
}

// And of everyone who may decide one phase of a project right now: the
// people named for it whose role is eligible, the list mayDecide's gate
// branch reads (lib/authority.mjs stepDeciders).
export function phaseDeciders(store) {
  return async function deciders({ projectKey, phase, tenant }) {
    const found = projectKey ? await store.projectsByKey(projectKey) : [];
    if (found.length !== 1) return [];
    const project = found[0];
    const { named } = await stepDeciders(store, { orgId: project.org_id, projectId: project.id, phase, provider: "slack", tenant });
    return named.flatMap((entry) => bothIds(project.org_id, entry));
  };
}

const mentions = (ids) => (ids ?? []).map((id) => `<@${id}>`).join(", ");
// Who to ask for a step to be allowed: the project's PM, or its PMs.
const askPm = (ids) => ((ids ?? []).length === 0 ? "whoever edits this project's approvals" : ids.length === 1 ? `the PM, <@${ids[0]}>,` : `a PM on this project (${mentions(ids)})`);

// Plan #347: what a person is told, privately, when their click on an
// approval card is refused because of their role or of what they were
// allowed on this project. null for any other refusal.
export function refusalWords(decided, { action, projectId = null } = {}) {
  const verb = actionVerb(action);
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
