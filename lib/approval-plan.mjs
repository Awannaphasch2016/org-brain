// CD-045: how one phase of one project is decided right now, read from the
// platform's database: who is named for it, whether all of them or any one
// must approve, or that the organisation's approval rules are switched off
// (lib/authorize.mjs approvalPlanner). null when the platform has no
// database, or when the plan cannot be read: the card is then shown without
// it, and the permission check still decides every click.
import { approvalPlanner } from "./authorize.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";

export async function approvalPlanFor({ projectId, stage, teamId = null, channelId = null }, { log = console.error } = {}) {
  if (!databaseConfigured() || !projectId || !stage) return null;
  try {
    const place = teamId ? { kind: "slack", workspaceId: teamId, channelId: channelId ?? "" } : null;
    return await approvalPlanner(await platform())({ place, projectKey: projectId, phase: stage });
  } catch (error) {
    log(`[approval-plan] ${projectId} ${stage}: ${error instanceof Error ? error.message : "failed"}`);
    return null;
  }
}
