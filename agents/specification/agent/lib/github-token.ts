import { getToken } from "@vercel/connect";
import { connect } from "@vercel/connect/eve";
import { GithubClient, githubRepoFromEnv } from "../../../../lib/github.mjs";
import { resolveGithubIdentityFromEnv } from "../../../../lib/github-identity.mjs";
import { projectClient } from "../../../../lib/project-home.mjs";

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

export async function githubClientFromContext(ctx: TokenContext, project: ProjectTarget) {
  return projectClient(clientFromIdentity(await resolveGithubIdentity(ctx)), targetOf(project)) as Promise<GithubClient>;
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
  return projectClient(clientFromIdentity(identity), targetOf(project)) as Promise<GithubClient>;
}
