import { isWebChannel } from "./web-thread.mjs";
import { allowedIdentities, authorizer, slackPolicy, type SlackPolicy } from "./authorize.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { ASSIGNED_BEFORE_DEFINITIONS } from "./workflows.mjs";
import { accessView, addProjectMember, defineRole, nameApprovers, removeProjectMember, rolesOverview, rulesView, setMemberAdmin, setMemberRole, switchApprovalRules } from "./project-access.mjs";
import { openSetup, projectTeamView, removeSetupMember, setMemberApprovals, setSetupMember, setupView } from "./project-team.mjs";
import { addPerson, liveChecks, organizationConnections, removePerson, runAdminCommand } from "./slack-admin.mjs";
import { installSettings, type AdminCommand } from "./slack-install.mjs";
import { slackBotToken, slackWebApi } from "./slack-token.js";
import { repairSlackNames, slackNameOf } from "./slack-names.mjs";

// A Slack user's name, as Slack gives it, in one workspace (lib/slack-names.mjs).
const slackNames = (teamId: string) => (slackId: string) => slackNameOf(slackWebApi(fetch, teamId), slackId);

// CD-039: the platform's permission check for a Slack event. null when the
// platform has no database connected: the caller then keeps the earlier
// allow-lists, which are stricter (one user, one channel).
export function accessPolicy(): SlackPolicy | null {
  if (!databaseConfigured()) return null;
  const check = async (input: Parameters<ReturnType<typeof authorizer>>[0]) => authorizer(await platform())(input);
  check.member = async (input: Parameters<ReturnType<typeof authorizer>["member"]>[0]) => authorizer(await platform()).member(input);
  return slackPolicy(check as unknown as ReturnType<typeof authorizer>);
}

// The Slack user ids that may take a gate decision in a place, for the merge
// step's own check of a recorded decision. null without a database. When the
// list cannot be read it is empty, so nothing merges.
export function decidersFor(): ((input: { teamId?: string | null; channelId?: string | null; action: string; projectId?: string | null; stage?: string | null }) => Promise<string[]>) | null {
  if (!databaseConfigured()) return null;
  return async ({ teamId, channelId, action, projectId = null, stage = null }) => {
    try {
      return await allowedIdentities(await platform())({ place: { kind: "slack", workspaceId: teamId ?? "", channelId: channelId ?? "" }, action, projectKey: projectId, phase: stage });
    } catch (error) {
      console.error(`[authorize] deciders for ${action}: ${error instanceof Error ? error.message : "failed"}`);
      return [];
    }
  };
}

// CD-042: runs one admin command for the person who typed it in a Slack
// place, and returns the answer to post.
export async function adminCommand(command: AdminCommand, where: { teamId: string; channelId: string; userId: string }): Promise<string> {
  const store = await platform();
  let key: Buffer | null = null;
  try {
    key = installSettings()?.key ?? null;
  } catch {
    key = null;
  }
  return runAdminCommand(command, {
    store,
    authorize: authorizer(store),
    place: { kind: "slack", workspaceId: where.teamId, channelId: where.channelId },
    identity: { provider: "slack", tenant: where.teamId, externalId: where.userId },
    key,
    checks: liveChecks({ slackToken: () => slackBotToken(where.teamId) }),
    nameOf: slackNames(where.teamId),
  });
}

// CD-043: the projects a debug run can copy, for the place it is asked in:
// the organisation's own projects that are not debug copies themselves.
// Without a database, the projects that began in the platform's repository.
export async function debugSources(where: { teamId: string; channelId: string }): Promise<{ key: string }[]> {
  if (!databaseConfigured()) return Object.keys(ASSIGNED_BEFORE_DEFINITIONS).map((key) => ({ key }));
  try {
    const store = await platform();
    const org = await store.organizationForPlace({ kind: "slack", workspaceId: where.teamId, channelId: where.channelId });
    if (!org) return [];
    return (await store.projectsOf(org.id)).filter((project: { workflow_definition: string }) => project.workflow_definition !== "debug").map((project: { key: string }) => ({ key: project.key }));
  } catch (error) {
    console.error(`[onboarding] debug sources: ${error instanceof Error ? error.message : "failed"}`);
    return [];
  }
}

// CD-045: the access card's and the approval rules switch's reads and
// changes, for the person acting in a Slack place. Who may make a change is
// asked by the caller first (accessPolicy).
// Org brain #449: a place is a Slack channel, or a web thread
// (web:<key>, lib/web-thread.mjs) of an organisation; a person is a Slack id
// or a web id (lib/people.mjs).
type Where = { teamId: string; channelId: string; userId: string; orgId?: string | null };
const placeOf = (where: { teamId: string; channelId: string; orgId?: string | null; userId?: string }) =>
  isWebChannel(where.channelId) ? { kind: "web", orgId: where.orgId ?? webOrgOf(where), workspaceId: "", channelId: where.channelId } : { kind: "slack", workspaceId: where.teamId, channelId: where.channelId };
// A web place's organisation, from the person's web id when it isn't given.
const webOrgOf = (where: { userId?: string }) => String(where.userId ?? "").match(/^web:([0-9a-f-]{36}):/)?.[1] ?? null;
async function acting(where: Where) {
  const store = await platform();
  const web = String(where.userId ?? "").match(/^web:[0-9a-f-]{36}:([0-9a-f-]{36})$/);
  if (web) return { store, actorUserId: web[1] };
  const user = await store.userByIdentity({ provider: "slack", tenant: where.teamId, externalId: where.userId });
  return { store, actorUserId: (user?.id as string | undefined) ?? null };
}
export const projectAccess = {
  async view(where: Where, projectKey: string) {
    return accessView(await platform(), { place: placeOf(where), projectKey });
  },
  async addMember(where: Where, projectKey: string, slackId: string) {
    const { store, actorUserId } = await acting(where);
    return addProjectMember(store, { place: placeOf(where), projectKey, slackId, actorUserId });
  },
  async removeMember(where: Where, projectKey: string, slackId: string) {
    const { store, actorUserId } = await acting(where);
    return removeProjectMember(store, { place: placeOf(where), projectKey, slackId, actorUserId });
  },
  async nameApprovers(where: Where, projectKey: string, stage: string, slackIds: readonly string[], rule: string) {
    const { store, actorUserId } = await acting(where);
    return nameApprovers(store, { place: placeOf(where), projectKey, stage, slackIds, rule, actorUserId });
  },
  async rules(where: Where) {
    return rulesView(await platform(), { place: placeOf(where) });
  },
  async switchRules(where: Where, state: "on" | "off") {
    const { store, actorUserId } = await acting(where);
    return switchApprovalRules(store, { place: placeOf(where), state, actorUserId });
  },
};

// Plan #347: what Organization settings reads and changes, for the person
// acting in a Slack place. Who may do it is asked by the caller first.
export const orgSettings = {
  async overview(where: Where) {
    const store = await platform();
    const place = placeOf(where);
    // Owner, 18 Dec 2026: members still named "Slack U…" get their Slack
    // names when an admin opens Organization settings. Never in the way.
    if (place.kind === "slack") {
      try {
        const org = await store.organizationForPlace(place);
        if (org) await repairSlackNames(store, { orgId: org.id, tenant: where.teamId, nameOf: slackNames(where.teamId) });
      } catch (error) {
        console.error(`[org-settings] names: ${error instanceof Error ? error.message : "failed"}`);
      }
    }
    return rolesOverview(store, { place });
  },
  async setRole(where: Where, slackId: string, role: string) {
    const { store, actorUserId } = await acting(where);
    return setMemberRole(store, { place: placeOf(where), slackId, role, actorUserId });
  },
  async setAdmin(where: Where, slackId: string, admin: boolean) {
    const { store, actorUserId } = await acting(where);
    return setMemberAdmin(store, { place: placeOf(where), slackId, admin, actorUserId });
  },
  async add(where: Where, slackId: string, role: string) {
    const { store, actorUserId } = await acting(where);
    const place = placeOf(where);
    return addPerson(store, { place, slackId, role, actorUserId, nameOf: place.kind === "slack" ? slackNames(where.teamId) : null });
  },
  async remove(where: Where, slackId: string) {
    const { store, actorUserId } = await acting(where);
    return removePerson(store, { place: placeOf(where), slackId, actorUserId });
  },
  async define(where: Where, role: string, stages: readonly string[], actions: readonly string[]) {
    const { store, actorUserId } = await acting(where);
    return defineRole(store, { place: placeOf(where), role, stages, actions, actorUserId });
  },
  async connections(where: Where) {
    return organizationConnections(await platform(), { place: placeOf(where), checks: liveChecks({ slackToken: () => slackBotToken(where.teamId) }) });
  },
};

// Plan #347: a project's setup in its thread, and the team of a project
// that exists, for the person acting in a Slack place.
export const projectSetup = {
  async open(where: Where, threadTs: string) {
    return openSetup(await platform(), { place: placeOf(where), threadTs, slackId: where.userId });
  },
  async view(where: { teamId: string; channelId: string; orgId?: string | null; userId?: string }, threadTs: string) {
    return setupView(await platform(), { place: placeOf(where), threadTs });
  },
  async update(setupId: string, fields: { workflow?: string; step?: string; status?: string; torAfter?: string; cardTs?: string; projectTitle?: string; projectName?: string; requestTs?: string; webInput?: string; webInputSource?: string }) {
    return (await platform()).updateSetup(setupId, fields);
  },
  // The setup a channel message already started, or null.
  async byRequest(where: { teamId: string; channelId: string }, requestTs: string) {
    return (await platform()).setupByRequest({ workspaceId: where.teamId, channelId: where.channelId, requestTs });
  },
  // Moves a setup on only if it is at the step named; null when it is not.
  async move(setupId: string, change: { from: string; to: string; status?: string; projectName?: string }) {
    return (await platform()).moveSetup(setupId, change);
  },
  async setMember(where: Where, threadTs: string, slackId: string, stages: readonly string[]) {
    return setSetupMember(await platform(), { place: placeOf(where), threadTs, slackId, stages });
  },
  async removeMember(where: Where, threadTs: string, slackId: string) {
    return removeSetupMember(await platform(), { place: placeOf(where), threadTs, slackId });
  },
  async team(where: Where, projectKey: string) {
    return projectTeamView(await platform(), { place: placeOf(where), projectKey });
  },
  async setApprovals(where: Where, projectKey: string, slackId: string, stages: readonly string[]) {
    const { store, actorUserId } = await acting(where);
    return setMemberApprovals(store, { place: placeOf(where), projectKey, slackId, stages, actorUserId });
  },
};

// Plan #347: who started the project of a thread that hangs under the app's
// own message, by their Slack id, for the scheduled watch. null when the
// thread is not such a project's, or when it cannot be read.
export async function setupStarter(teamId: string | null | undefined, channelId: string, threadTs: string): Promise<string | null> {
  if (!databaseConfigured()) return null;
  try {
    return (await projectSetup.view({ teamId: teamId ?? "", channelId }, threadTs))?.starter ?? null;
  } catch (error) {
    console.error(`[phase-watch] starter of ${threadTs}: ${error instanceof Error ? error.message : "failed"}`);
    return null;
  }
}

// CD-045: the people in whose name the scheduled watch may continue a
// thread's work: the members of the organisations that have a place in the
// workspace, by their Slack ids there. Without a database, the fixed list.
// Unreadable: nobody, so the watch still delivers and acts for no one.
export async function watchActors(teamId: string | null | undefined, fixed: readonly string[]): Promise<readonly string[]> {
  if (!databaseConfigured()) return fixed;
  try {
    const store = await platform();
    const ids = new Set<string>();
    for (const org of await store.organizationsInWorkspace({ kind: "slack", workspaceId: teamId ?? "" })) {
      for (const member of await store.membersWithIdentity(org.id, { provider: "slack", tenant: teamId ?? "" })) ids.add(member.external_id as string);
    }
    return [...ids];
  } catch (error) {
    console.error(`[phase-watch] actors: ${error instanceof Error ? error.message : "failed"}`);
    return [];
  }
}
