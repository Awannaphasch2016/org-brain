import { allowedIdentities, authorizer, slackPolicy, type SlackPolicy } from "./authorize.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { liveChecks, runAdminCommand } from "./slack-admin.mjs";
import { installSettings, type AdminCommand } from "./slack-install.mjs";
import { slackBotToken } from "./slack-token.js";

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
  });
}
