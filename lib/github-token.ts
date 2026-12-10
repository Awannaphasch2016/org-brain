import { isWebChannel } from "./web-thread.mjs";
import { getToken } from "@vercel/connect";
import { connect } from "@vercel/connect/eve";
import { GithubClient, githubRepoFromEnv } from "./github.mjs";
import { resolveGithubIdentityFromEnv } from "./github-identity.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";
import { projectClient, projectLocationFor } from "./project-home.mjs";
import { projectHome, type ProjectHome } from "./project-registration.mjs";

type TokenContext = {
  getToken: (
    authorization: ReturnType<typeof connect>,
  ) => Promise<{ token?: string }>;
};

type GithubIdentity = {
  token: string;
  kind: "github-app" | "github-connector" | "personal-token";
  botLogin: string;
  label: string;
};

async function connectorToken(ctx: TokenContext) {
  const connector = process.env.GITHUB_CONNECTOR;
  if (!connector) throw new Error("GITHUB_CONNECTOR is not set.");
  const { token } = await ctx.getToken(connect({ connector, principalType: "app" }));
  if (!token) throw new Error("GitHub connector returned an empty token.");
  return token;
}

export async function resolveGithubIdentity(ctx: TokenContext): Promise<GithubIdentity> {
  return resolveGithubIdentityFromEnv({
    env: process.env,
    fetchImpl: fetch,
    getConnectorToken: () => connectorToken(ctx),
  });
}

export async function resolveGithubToken(ctx: TokenContext) {
  const identity = await resolveGithubIdentity(ctx);
  return identity.token;
}

function clientFromIdentity(identity: GithubIdentity) {
  const { owner, repo } = githubRepoFromEnv();
  return new GithubClient({
    token: identity.token,
    owner,
    repo,
    identity,
  });
}

// CD-036: every client is made for a project, so it works in the repository
// where that project lives (lib/project-home.mjs projectClient). A project id
// is enough for a tool; a gate card or decision also gives its `repo`, so a
// decision made in the platform's repository before the project moved is
// still handled there. null: the work belongs to no project yet (setup).
export type ProjectTarget = string | null | { projectId?: string | null; repo?: string | null };

function targetOf(project: ProjectTarget) {
  if (project == null) return {};
  if (typeof project === "string") return { projectId: project };
  return { projectId: project.projectId ?? null, repo: project.repo ?? null };
}

// CD-041: the platform's project registry answers where a project lives,
// when the platform has a database. Without one, the project's project.yaml
// does (CD-036). Only a project id needs the registry.
async function lookup(target: { projectId?: string | null }) {
  return { registry: target.projectId && databaseConfigured() ? await platform() : null };
}

export async function githubClientFromContext(ctx: TokenContext, project: ProjectTarget) {
  const target = targetOf(project);
  return projectClient(clientFromIdentity(await resolveGithubIdentity(ctx)), target, await lookup(target)) as Promise<GithubClient>;
}

// Where a project's code lives, for the host (lib/vercel-previews.mjs).
export async function projectLocation(projectId: string) {
  return projectLocationFor(await createGateGithubClient(), projectId, await lookup({ projectId }));
}

export async function createGateGithubClient(project: ProjectTarget = null) {
  const identity = await resolveGithubIdentityFromEnv({
    env: process.env,
    fetchImpl: fetch,
    getConnectorToken: async () => {
      const connector = process.env.GITHUB_CONNECTOR;
      if (!connector) throw new Error("GITHUB_CONNECTOR is not set.");
      return getToken(connector, { subject: { type: "app" } });
    },
  });
  const target = targetOf(project);
  return projectClient(clientFromIdentity(identity), target, await lookup(target)) as Promise<GithubClient>;
}

// CD-041: what makes a new project in its own repository, for the
// organisation of the Slack place the request came from. null when the
// platform has no database: no project can be made then (CD-047).
// userId: the Slack user who starts the project. The project takes the team
// of their setup over; without one they become its first member (CD-045).
// threadTs: the setup thread the project is created from, so its team is
// applied whoever pressed Create project.
export async function projectHomeFor(origin: GithubClient, input: { teamId?: string | null; channelId?: string | null; userId?: string | null; definition: string; threadTs?: string | null }): Promise<ProjectHome | null> {
  if (!databaseConfigured()) return null;
  const store = await platform();
  // Org brain #449: the person may be an Org Brain user (web:<orgId>:<userId>),
  // and the place a web thread of that organisation (lib/web-thread.mjs).
  const web = String(input.userId ?? "").match(/^web:([0-9a-f-]{36}):([0-9a-f-]{36})$/);
  const starter = web ? { id: web[2] } : input.userId ? await store.userByIdentity({ provider: "slack", tenant: input.teamId ?? "", externalId: input.userId }) : null;
  const place = isWebChannel(input.channelId)
    ? { kind: "web", orgId: web?.[1] ?? null, workspaceId: "", channelId: input.channelId ?? "", ...(input.threadTs ? { threadTs: input.threadTs } : {}) }
    : { kind: "slack", workspaceId: input.teamId ?? "", channelId: input.channelId ?? "", ...(input.threadTs ? { threadTs: input.threadTs } : {}) };
  return projectHome(origin, store, {
    place,
    definition: input.definition,
    actorUserId: starter?.id ?? null,
  });
}
