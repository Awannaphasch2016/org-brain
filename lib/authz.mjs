const SLACK_ID = /^[UW][A-Z0-9]+$/;
// Owner, 2026-12-10 (org-brain #449): the person an agent works for is a
// Slack user id, or an Org Brain user who uses the web: web:<orgId>:<userId>,
// the same form a web decision is signed with (lib/gate-decision.mjs).
const ACTOR_ID = /^(?:[UW][A-Z0-9]+|web:[0-9a-f-]{36}:[0-9a-f-]{36})$/;
const ORG_BRAIN_PRINCIPAL = /^orgbrain:([0-9a-f-]{36}):([0-9a-f-]{36})$/;

export function authorizeSlackActor({ userId, allowedUserIds }) {
  if (!Array.isArray(allowedUserIds) || allowedUserIds.length === 0) {
    return {
      allowed: false,
      reason: "fail-closed: allowedUserIds is empty, so nobody is authorized",
    };
  }
  if (typeof userId !== "string" || !ACTOR_ID.test(userId) || !allowedUserIds.includes(userId)) {
    return { allowed: false, reason: "user is not on the Slack allowlist" };
  }
  return { allowed: true };
}

export function authorizeChannel({ channelId, allowedChannelIds }) {
  if (!Array.isArray(allowedChannelIds) || allowedChannelIds.length === 0) {
    return {
      allowed: false,
      reason: "fail-closed: allowedChannelIds is empty, so nobody is authorized",
    };
  }
  if (typeof channelId !== "string" || !allowedChannelIds.includes(channelId)) {
    return { allowed: false, reason: "channel is not on the allowlist" };
  }
  return { allowed: true };
}

// CD-045: a list of people that the platform's permission check produced
// for one project (lib/authorize.mjs projectActors): its members and the
// organisation's admins. It already answers "may this person work in this
// project?", so the list a project keeps in its own project.yaml is not
// asked as well. The mark travels with the list wherever it is passed.
const FROM_PLATFORM = Symbol.for("org-brain.actors-from-platform");

export function platformActors(ids) {
  const list = [...new Set(ids ?? [])];
  Object.defineProperty(list, FROM_PLATFORM, { value: true });
  return Object.freeze(list);
}

export function fromPlatform(list) {
  return Array.isArray(list) && list[FROM_PLATFORM] === true;
}

export function authorizeProject({ userId, projectAllowedUserIds }) {
  if (!Array.isArray(projectAllowedUserIds) || projectAllowedUserIds.length === 0) {
    return {
      allowed: false,
      reason: "fail-closed: project authorization.allowedSlackUserIds is empty",
    };
  }
  if (
    typeof userId !== "string" ||
    !ACTOR_ID.test(userId) ||
    !projectAllowedUserIds.includes(userId)
  ) {
    return { allowed: false, reason: "user is not authorized for this project" };
  }
  return { allowed: true };
}

// An Org Brain user's session principal (lib/phase-actor.mjs
// forwardedPrincipal): { orgId, userId } or null.
export function orgBrainUserFromAuth(auth) {
  if (!auth || typeof auth !== "object" || auth.authenticator !== "orgbrain" || auth.principalType !== "user") return null;
  const match = String(auth.principalId ?? "").match(ORG_BRAIN_PRINCIPAL);
  return match ? { orgId: match[1], userId: match[2] } : null;
}

// The id the agents' tools check the person against: a Slack user id, or
// web:<orgId>:<userId> for an Org Brain user. null when neither.
export function actorIdFromAuth(auth) {
  const web = orgBrainUserFromAuth(auth);
  if (web) return `web:${web.orgId}:${web.userId}`;
  return slackUserIdFromAuth(auth);
}

export function slackUserIdFromAuth(auth) {
  if (!auth || typeof auth !== "object") return null;
  const attribute = auth.attributes?.user_id;
  if (typeof attribute === "string" && SLACK_ID.test(attribute)) return attribute;
  if (typeof auth.principalId !== "string") return null;
  const match = auth.principalId.match(/^slack:(?:[^:]+:)?([UW][A-Z0-9]+)$/);
  return match?.[1] ?? null;
}

/**
 * Authorization runs before any project fetch. A denial does not hydrate files.
 */
export function planLoadProject({ userId, allowedUserIds, projectAllowedUserIds }) {
  const actor = authorizeSlackActor({ userId, allowedUserIds });
  if (!actor.allowed) return { denied: true, fetch: false, reason: actor.reason };
  const project = authorizeProject({ userId, projectAllowedUserIds });
  if (!project.allowed) return { denied: true, fetch: false, reason: project.reason };
  return { denied: false, fetch: true };
}
