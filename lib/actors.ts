import { factoryConfig } from "../generated/config.js";
import { phaseDeciders, projectActors, projectStarters } from "./authorize.mjs";
import { orgBrainUserFromAuth, platformActors } from "./authz.mjs";
import { noDatabaseDeciders } from "./authority.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";

// CD-045: the lists the agents' tools check the person they work for
// against. With the platform's database they come from the project's members
// and the phase's approvers; without it they are the earlier fixed lists.
// When the database cannot be read the list is empty, so nothing is allowed.
type ToolContext = { session: { auth: { current?: { principalId?: string; authenticator?: string; principalType?: string } | null } } };

// The Slack workspace of the person the session works for ("slack:<workspace>:<user>").
function workspaceOf(ctx: ToolContext) {
  const principal = ctx.session.auth.current?.principalId;
  const match = typeof principal === "string" ? principal.match(/^slack:(T[A-Z0-9]+):[UW][A-Z0-9]+$/) : null;
  return match ? match[1] : "";
}

async function fromPlatformOr(empty: () => readonly string[], read: (store: Awaited<ReturnType<typeof platform>>) => Promise<string[]>, what: string): Promise<readonly string[]> {
  if (!databaseConfigured()) return empty();
  try {
    return platformActors(await read(await platform()));
  } catch (error) {
    console.error(`[actors] ${what}: ${error instanceof Error ? error.message : "failed"}`);
    return platformActors([]);
  }
}

// Who may work in a project: its members and its organisation's admins.
export async function workersOf(ctx: ToolContext, projectId: string): Promise<readonly string[]> {
  return fromPlatformOr(() => factoryConfig.allowedUserIds, (store) => projectActors(store)({ projectKey: projectId, tenant: workspaceOf(ctx) }), `workers of ${projectId}`);
}

// Who may start a project: the members whose role includes it (the PM's, to begin with).
export async function startersHere(ctx: ToolContext): Promise<readonly string[]> {
  return fromPlatformOr(() => factoryConfig.allowedUserIds, (store) => projectStarters(store)({ tenant: workspaceOf(ctx), orgId: orgBrainUserFromAuth(ctx.session.auth.current)?.orgId ?? null }), "project starters");
}

// Who may decide one phase of a project: the people named for it.
export async function decidersOf(ctx: ToolContext, projectId: string, stage: string): Promise<readonly string[]> {
  return fromPlatformOr(() => noDatabaseDeciders(), (store) => phaseDeciders(store)({ projectKey: projectId, phase: stage, tenant: workspaceOf(ctx) }), `deciders of ${projectId} ${stage}`);
}
