// Vercel previews and production for each project (iteration 3, PR-8; owner's
// decisions Q-4 and Q-5, 2026-11-30):
//
// - When the feature-issue plan is approved (the build starts next) and the
//   architecture hosts UAT on Vercel, the platform creates the project's Vercel
//   project, linked to the project's repository and folder, so every build,
//   test, and UAT pull request gets a preview deployment.
// - The gate cards of those steps link the preview of the commit being decided.
// - Production deploys only on the release gate's Approve (Q-5). Gates merge to
//   main all the time, so the Vercel project's ignored-build step skips every
//   production build except the commit the release gate approved; on Approve,
//   the platform records that commit on the project and starts its production
//   deployment.
//
// Nothing here runs unless the platform has a Vercel token
// (FACTORY_VERCEL_TOKEN). The token is the owner's; this module never prints
// it. It never deletes a project, a deployment, or an environment variable.
import { technologyDecisions } from "./run-config.mjs";

const API = "https://api.vercel.com";

export const RELEASED_SHA_ENV = "ISO_RELEASED_SHA";

// Exit 0 skips a build and 1 builds it (Vercel's ignored build step). A
// production build runs only for the commit the release gate approved; a
// preview builds when the project's folder changed.
export const IGNORE_COMMAND = `if [ "$VERCEL_ENV" = "production" ]; then if [ "$VERCEL_GIT_COMMIT_SHA" = "$${RELEASED_SHA_ENV}" ]; then exit 1; else exit 0; fi; fi; git diff --quiet HEAD^ HEAD -- .`;

// The platform's own build command (vercel.json). A project's folder has none
// of the platform's scripts, so a project carrying the platform's settings can
// never build: on 2026-12-02, iso-task-tracker-lite-1675 had the platform's
// ignored build step and build command, and every deployment failed with
// "scripts/vercel-ignore-build.sh: No such file or directory".
export const PLATFORM_BUILD_COMMAND = "pnpm prepare:knowledge && eve build";

// What to change on an existing project so its settings are the ones this
// module creates. An empty object means nothing to change.
export function projectSettingsRepair(project) {
  const repair = {};
  if (project?.commandForIgnoringBuildStep !== IGNORE_COMMAND) repair.commandForIgnoringBuildStep = IGNORE_COMMAND;
  if (project?.buildCommand === PLATFORM_BUILD_COMMAND) repair.buildCommand = null;
  return repair;
}

export function vercelConfig(env = process.env) {
  const token = String(env.FACTORY_VERCEL_TOKEN ?? "").trim();
  if (!token) return null;
  const teamId = String(env.FACTORY_VERCEL_TEAM_ID ?? "").trim() || null;
  return { token, teamId };
}

export function vercelProjectName(projectId) {
  return `iso-${String(projectId ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "-")}`.slice(0, 100).replace(/-+$/, "");
}

// Where a project's code lives. Until each project has its own repository
// (PR-6), it is the project's folder in the platform's repository.
export function projectLocation(projectId, env = process.env) {
  const repo = String(env.GITHUB_REPOSITORY ?? "").trim();
  if (!/^[^/\s]+\/[^/\s]+$/.test(repo)) throw new Error("GITHUB_REPOSITORY is required (owner/repo)");
  return { repo, rootDirectory: `projects/${projectId}` };
}

// Whether the architecture hosts UAT on Vercel (D-1: the default).
export function hostsUatOnVercel(architecture) {
  const rows = technologyDecisions(architecture);
  const choice = rows?.get("uat hosting")?.choice ?? "";
  return /vercel/i.test(choice);
}

export function vercelClient({ token, teamId = null, fetchImpl = fetch }) {
  if (!token) throw new Error("no Vercel token");
  return async (method, path, body) => {
    const url = new URL(`${API}${path}`);
    if (teamId) url.searchParams.set("teamId", teamId);
    const response = await fetchImpl(url.toString(), {
      method,
      headers: { authorization: `Bearer ${token}`, ...(body ? { "content-type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text.slice(0, 200) };
    }
    if (!response.ok) {
      const error = new Error(`Vercel ${method} ${path.split("?")[0]} failed: ${response.status} ${data?.error?.code ?? ""} ${data?.error?.message ?? ""}`.trim());
      error.status = response.status;
      throw error;
    }
    return data;
  };
}

// Creates the project's Vercel project once; a second call finds it. Returns
// what it did, so the thread can say it.
// database (optional): sets up the project's database once the Vercel project
// exists, given a function that stores variables on it (lib/neon-projects.mjs).
export async function ensureVercelProject(vercel, { projectId, location, database = null }) {
  const name = vercelProjectName(projectId);
  try {
    const existing = await vercel("GET", `/v9/projects/${encodeURIComponent(name)}`);
    // An existing project whose settings drifted (set by hand, or copied from
    // the platform) is put back to the settings this module creates.
    const repair = projectSettingsRepair(existing);
    if (Object.keys(repair).length) await vercel("PATCH", `/v9/projects/${encodeURIComponent(existing.id)}`, repair);
    // The database step is safe to repeat: it finds what exists and sets the
    // same variables, so a failed earlier attempt is completed here.
    return { created: false, repaired: Object.keys(repair), project: { id: existing.id, name: existing.name }, database: await setUpDatabase(vercel, existing, database) };
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  const project = await vercel("POST", "/v11/projects", {
    name,
    gitRepository: { type: "github", repo: location.repo },
    rootDirectory: location.rootDirectory,
    commandForIgnoringBuildStep: IGNORE_COMMAND,
  });
  return { created: true, repaired: [], project: { id: project.id, name: project.name }, database: await setUpDatabase(vercel, project, database) };
}

// Stores variables on the Vercel project (sensitive, so nobody reads them back).
export function variableSetter(vercel, project) {
  return (variables) => vercel("POST", `/v10/projects/${encodeURIComponent(project.id)}/env?upsert=true`, variables);
}

async function setUpDatabase(vercel, project, database) {
  if (typeof database !== "function") return { status: "none" };
  try {
    const result = await database(variableSetter(vercel, project));
    return { status: "connected", summary: result?.summary ?? null };
  } catch (error) {
    return { status: "failed", summary: error instanceof Error ? error.message : "failed" };
  }
}

// The deployment of one commit, from Vercel's own record of it.
export async function findDeployment(vercel, { projectId, sha, production = false }) {
  const name = vercelProjectName(projectId);
  const query = new URLSearchParams({ projectId: name, limit: "50", ...(production ? { target: "production" } : {}) });
  const data = await vercel("GET", `/v6/deployments?${query}`);
  const found = (data?.deployments ?? []).find((deployment) => deployment?.meta?.githubCommitSha === sha);
  if (!found) return null;
  const state = found.readyState ?? found.state ?? "UNKNOWN";
  return { url: `https://${found.url}`, state, ready: state === "READY", failed: state === "ERROR" || state === "CANCELED", id: found.uid };
}

// Q-5: the release gate's Approve deploys production. The approved commit is
// recorded on the project first, so the ignored-build step lets exactly that
// production build through.
export async function deployProduction(vercel, { projectId, location, sha }) {
  const name = vercelProjectName(projectId);
  await vercel("POST", `/v10/projects/${encodeURIComponent(name)}/env?upsert=true`, {
    key: RELEASED_SHA_ENV,
    value: sha,
    type: "plain",
    target: ["production"],
  });
  const [org, repo] = location.repo.split("/");
  const deployment = await vercel("POST", "/v13/deployments", {
    name,
    project: name,
    target: "production",
    gitSource: { type: "github", org, repo, ref: "main", sha },
  });
  return { url: deployment?.url ? `https://${deployment.url}` : null, productionUrl: `https://${name}.vercel.app`, id: deployment?.id ?? null };
}

// The stages whose card links a preview of the commit being decided.
export const PREVIEW_STAGES = new Set(["implementation", "testing", "uat"]);

// For deliverPhaseOutput: the preview link for a card, or a note that it is
// still building. Never throws: a card goes out without it.
export function previewFinder({ vercel, log = console.error }) {
  return async (target) => {
    if (!PREVIEW_STAGES.has(target?.stage)) return null;
    try {
      const deployment = await findDeployment(vercel, { projectId: target.projectId, sha: target.headSha });
      if (!deployment) return { note: "Preview: not built yet for this commit." };
      if (deployment.ready) return { url: deployment.url, label: "Open the preview" };
      if (deployment.failed) return { note: "Preview: the Vercel build failed for this commit." };
      return { note: "Preview: still building. Vercel adds its link to the pull request when it is ready." };
    } catch (error) {
      log(`[vercel] preview for ${target.projectId} #${target.pr}: ${error instanceof Error ? error.message : "failed"}`);
      return null;
    }
  };
}

// What the gate does on Vercel after an Approve: create the Vercel project
// when the build is about to start, and deploy production on the release
// gate. Returns the line to post in the thread, or null.
// storesPostgres: whether the architecture keeps data in Postgres, so the
// project needs a database.
export function storesPostgres(architecture) {
  return /postgres/i.test(technologyDecisions(architecture)?.get("storage")?.choice ?? "");
}

// database(projectId) -> (setVariables) -> { summary }: sets up a project's
// database (lib/neon-projects.mjs), or null when the platform has no Neon key.
export function vercelOnApproval({ vercel, createClient, readText, database = null, env = process.env }) {
  return async ({ decision, mergeCommit }) => {
    const stage = decision?.stage;
    const projectId = decision?.projectId;
    if (!projectId || (stage !== "planning" && stage !== "release")) return null;
    const location = projectLocation(projectId, env);
    if (stage === "planning") {
      if (!mergeCommit) return null;
      const architecture = await readText(await createClient(), `projects/${projectId}/docs/architecture.md`, mergeCommit);
      if (!hostsUatOnVercel(architecture)) return null;
      const needsDatabase = typeof database === "function" && storesPostgres(architecture);
      const result = await ensureVercelProject(vercel, { projectId, location, database: needsDatabase ? database(projectId) : null });
      const db = result.database;
      const databaseLine = db.status === "connected" ? ` ${db.summary}` : db.status === "failed" ? ` The database was not set up: ${db.summary}. Nothing else is affected; the next approval of this project's plan tries again.` : "";
      return result.created
        ? `Vercel project ${result.project.name} is set up for ${projectId}. The build, test, and UAT pull requests each get a preview link.${databaseLine}`
        : `Vercel project ${result.project.name} is ready for ${projectId}. The build, test, and UAT pull requests each get a preview link.${databaseLine}`;
    }
    if (!mergeCommit) return null;
    try {
      await vercel("GET", `/v9/projects/${encodeURIComponent(vercelProjectName(projectId))}`);
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
    const deployed = await deployProduction(vercel, { projectId, location, sha: mergeCommit });
    return `Production deployment started for ${projectId}: ${deployed.productionUrl} goes live when the build finishes.`;
  };
}
