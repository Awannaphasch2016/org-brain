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
import { deploymentPlan, HOST_VERCEL, STORAGE_NEON } from "./deployment.mjs";
import { clientFor } from "./thread-target.mjs";
import { firstAdminLine, makeSitePublic } from "./first-admin-account.mjs";

const API = "https://api.vercel.com";

export const RELEASED_SHA_ENV = "ISO_RELEASED_SHA";

// Exit 0 skips a build and 1 builds it (Vercel's ignored build step). A
// production build runs only for the commit the release gate approved; a
// preview builds when the project's folder changed.
export const IGNORE_COMMAND = `if [ "$VERCEL_ENV" = "production" ]; then if [ "$VERCEL_GIT_COMMIT_SHA" = "$${RELEASED_SHA_ENV}" ]; then exit 1; else exit 0; fi; fi; git diff --quiet HEAD^ HEAD -- .`;

// The project's own vercel.json (2026-12-02). Vercel reads it from the
// project's folder, and its settings win over the Vercel dashboard, so a
// project's deployment settings live in git, come from its own architecture,
// and cannot drift: on 2026-12-02 the dashboard of iso-task-tracker-lite-1675
// held the platform's settings and every deployment failed. The build writes
// the file next to ci.json, and the build pull request is refused when the file
// differs from what the architecture implies.
export const VERCEL_JSON = "vercel.json";
const VERCEL_SCHEMA = "https://openapi.vercel.sh/vercel.json";

// Framework choices Vercel has a preset for. Any other framework is left out
// of vercel.json and Vercel detects it from the project's files.
const VERCEL_FRAMEWORKS = Object.freeze([
  [/\bnext\.?js\b/i, "nextjs"],
  [/\bnuxt(?:\.?js)?\b/i, "nuxtjs"],
  [/\bsvelte ?kit\b/i, "sveltekit"],
  [/\bastro\b/i, "astro"],
  [/\bremix\b/i, "remix"],
  [/\bvite\b/i, "vite"],
]);

// What the project's vercel.json holds, or null when the architecture hosts
// neither UAT nor the release on Vercel (or has no Technology decisions). The
// install and build commands are the architecture's own (the same rows that
// write ci.json): a value in vercel.json wins over the Vercel dashboard, so a
// build command copied onto the project there cannot run instead (live
// 2026-12-02: iso-task-tracker-lite-1675 ran the platform's build command).
export function vercelJsonFromArchitecture(architecture) {
  const plan = deploymentPlan(architecture);
  if (!plan) return null;
  if (plan.uat.host !== HOST_VERCEL && plan.release.host !== HOST_VERCEL) return null;
  const framework = VERCEL_FRAMEWORKS.find(([pattern]) => pattern.test(plan.framework ?? ""))?.[1] ?? null;
  return {
    ...(framework ? { framework } : {}),
    ...(plan.install ? { installCommand: plan.install } : {}),
    ...(plan.build ? { buildCommand: plan.build } : {}),
    ignoreCommand: IGNORE_COMMAND,
  };
}

export function renderVercelJson(config) {
  return `${JSON.stringify({ $schema: VERCEL_SCHEMA, ...config }, null, 2)}\n`;
}

// What differs between a project's vercel.json and what its architecture implies.
export function vercelJsonMismatch(vercelJsonText, architecture) {
  const expected = vercelJsonFromArchitecture(architecture);
  if (expected === null) return [];
  let actual;
  try {
    actual = JSON.parse(String(vercelJsonText ?? ""));
  } catch {
    return [`${VERCEL_JSON} is missing or is not JSON; it is written from the architecture when the build starts`];
  }
  const out = [];
  if ((actual?.framework ?? null) !== (expected.framework ?? null)) out.push(`${VERCEL_JSON} framework is "${actual?.framework ?? ""}", but the architecture implies "${expected.framework ?? ""}"`);
  for (const [key, row] of [["installCommand", "Install command"], ["buildCommand", "Build command"]]) {
    if ((actual?.[key] ?? null) !== (expected[key] ?? null)) out.push(`${VERCEL_JSON} ${key} is "${actual?.[key] ?? ""}", but the architecture's ${row} is "${expected[key] ?? "none"}"`);
  }
  if (actual?.ignoreCommand !== expected.ignoreCommand) out.push(`${VERCEL_JSON} ignoreCommand is not the platform's: a project deploys only when its own folder changes, and production only on the release gate's Approve`);
  for (const key of Object.keys(actual ?? {})) {
    if (!["$schema", "framework", "installCommand", "buildCommand", "ignoreCommand"].includes(key)) out.push(`${VERCEL_JSON} sets ${key}, which the architecture does not decide`);
  }
  return out;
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
  return deploymentPlan(architecture)?.uat.host === HOST_VERCEL;
}

export function hostsReleaseOnVercel(architecture) {
  return deploymentPlan(architecture)?.release.host === HOST_VERCEL;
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
// firstAdmin (optional): prepares the project's first admin account the same
// way (lib/first-admin-account.mjs firstAdminStep).
export async function ensureVercelProject(vercel, { projectId, location, database = null, firstAdmin = null }) {
  const name = vercelProjectName(projectId);
  let existing = null;
  try {
    existing = await vercel("GET", `/v9/projects/${encodeURIComponent(name)}`);
  } catch (error) {
    if (error.status !== 404) throw error;
  }
  if (existing) {
    // Both steps are safe to repeat: they find what exists, so a failed
    // earlier attempt is completed here.
    const project = { id: existing.id, name: existing.name };
    return { created: false, project, database: await setUpDatabase(vercel, existing, database), firstAdmin: await runVariableStep(vercel, existing, firstAdmin) };
  }
  const project = await vercel("POST", "/v11/projects", {
    name,
    gitRepository: { type: "github", repo: location.repo },
    rootDirectory: location.rootDirectory,
    commandForIgnoringBuildStep: IGNORE_COMMAND,
  });
  // CD-051: a new project's walkthrough link is public. Only at creation, so
  // a protection someone turns back on later is never undone.
  await makeSitePublic(vercel, project);
  return { created: true, project: { id: project.id, name: project.name }, database: await setUpDatabase(vercel, project, database), firstAdmin: await runVariableStep(vercel, project, firstAdmin) };
}

async function runVariableStep(vercel, project, step) {
  if (typeof step !== "function") return { status: "none" };
  try {
    return await step(variableSetter(vercel, project));
  } catch (error) {
    return { status: "failed", summary: error instanceof Error ? error.message : "failed" };
  }
}

// Stores variables on the Vercel project (sensitive, so nobody reads them back).
export function variableSetter(vercel, project) {
  return (variables) => vercel("POST", `/v10/projects/${encodeURIComponent(project.id)}/env?upsert=true`, variables);
}

async function setUpDatabase(vercel, project, database) {
  if (typeof database !== "function") return { status: "none" };
  try {
    const result = await database(variableSetter(vercel, project));
    return { status: "connected", summary: result?.summary ?? null, created: result?.created === true };
  } catch (error) {
    return { status: "failed", summary: error instanceof Error ? error.message : "failed" };
  }
}

// The deployment of one commit, from Vercel's own record of it. A deployment
// Vercel did not build (CANCELED: the ignored-build step, IGNORE_COMMAND,
// skips a commit that changes nothing in the project's folder) is not a failed
// build; `previous` is then the newest earlier deployment of the same branch
// that Vercel did not skip. Issue #435: two such commits got "the Vercel build
// failed for this commit" on their Build cards.
export async function findDeployment(vercel, { projectId, sha, production = false }) {
  const name = vercelProjectName(projectId);
  const query = new URLSearchParams({ projectId: name, limit: "50", ...(production ? { target: "production" } : {}) });
  const data = await vercel("GET", `/v6/deployments?${query}`);
  // Newest first, as Vercel lists them.
  const deployments = data?.deployments ?? [];
  const at = deployments.findIndex((deployment) => deployment?.meta?.githubCommitSha === sha);
  if (at < 0) return null;
  const found = describedDeployment(deployments[at]);
  if (!found.canceled) return found;
  const ref = deployments[at]?.meta?.githubCommitRef;
  const earlier = ref ? deployments.slice(at + 1).find((deployment) => deployment?.meta?.githubCommitRef === ref && !describedDeployment(deployment).canceled) : null;
  return { ...found, previous: earlier ? { ...describedDeployment(earlier), sha: earlier.meta?.githubCommitSha ?? null } : null };
}

function describedDeployment(deployment) {
  const state = deployment.readyState ?? deployment.state ?? "UNKNOWN";
  return { url: `https://${deployment.url}`, state, ready: state === "READY", failed: state === "ERROR", canceled: state === "CANCELED", id: deployment.uid };
}

// A commit Vercel did not build: the newest preview of its branch stands in,
// named by its commit, so the reviewer knows what they open.
function skippedPreview(previous) {
  const skipped = "Preview: Vercel did not build this commit (it skips a commit that changes nothing in the project)";
  const commit = previous?.sha ? ` \`${previous.sha.slice(0, 7)}\`` : "";
  if (previous?.ready) return { url: previous.url, label: "Open the preview", note: `${skipped}. The preview linked is the newest of this branch, built from commit${commit}.` };
  if (previous?.failed) return { note: `${skipped}, and the newest build of this branch, from commit${commit}, failed.` };
  if (previous) return { note: `${skipped}. The newest build of this branch, from commit${commit}, is not ready yet.` };
  return { note: `${skipped}, and no earlier build of this branch was found.` };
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
      if (deployment.canceled) return skippedPreview(deployment.previous);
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

// Whether the architecture chose Neon (CD-033): only then does karant.ai
// create the database. Another Postgres provider is the team's to create.
export function storesOnNeon(architecture) {
  return deploymentPlan(architecture)?.storage.provider === STORAGE_NEON;
}

// database(projectId) -> (setVariables) -> { summary }: sets up a project's
// database (lib/neon-projects.mjs), or null when the platform has no Neon key.
// firstAdmin(projectId) -> step or null: prepares the project's first admin
// account (lib/first-admin-account.mjs), or null when the platform cannot.
export function vercelOnApproval({ vercel, createClient, readText, database = null, firstAdmin = null, env = process.env, locate = null }) {
  return async ({ decision, mergeCommit, architecture: given = undefined, catchUp = false }) => {
    const stage = decision?.stage;
    const projectId = decision?.projectId;
    if (!projectId || (!catchUp && stage !== "planning" && stage !== "release")) return null;
    if (!mergeCommit) return null;
    // CD-036: the Vercel project is linked to the repository where the
    // project lives (lib/project-home.mjs projectLocationFor).
    const location = typeof locate === "function" ? await locate(projectId) : projectLocation(projectId, env);
    const architecture = given !== undefined ? given : await readText(await clientFor(createClient, decision), `projects/${projectId}/docs/architecture.md`, mergeCommit);
    if (catchUp) {
      // A later approval creates a Neon database the plan's approval could
      // not; it says something only when it created one or failed.
      if (!hostsUatOnVercel(architecture) || !storesOnNeon(architecture) || typeof database !== "function") return null;
      const result = await ensureVercelProject(vercel, { projectId, location, database: database(projectId) });
      const db = result.database;
      if (db.status === "failed") return `The Neon database for ${projectId} was not set up: ${db.summary}. Nothing else is affected; the next approval tries again.`;
      return db.created ? `${db.summary}` : null;
    }
    if (stage === "planning") {
      if (!hostsUatOnVercel(architecture)) return null;
      const needsDatabase = typeof database === "function" && storesOnNeon(architecture);
      let adminStep = null;
      if (typeof firstAdmin === "function") {
        try {
          adminStep = await firstAdmin(projectId);
        } catch (error) {
          const summary = error instanceof Error ? error.message : "failed";
          adminStep = async () => ({ status: "failed", summary });
        }
      }
      const result = await ensureVercelProject(vercel, { projectId, location, database: needsDatabase ? database(projectId) : null, firstAdmin: adminStep });
      const db = result.database;
      const databaseLine = db.status === "connected" ? ` ${db.summary}` : db.status === "failed" ? ` The database was not set up: ${db.summary}. Nothing else is affected; the next approval of this project's plan tries again.` : "";
      const adminLine = firstAdminLine(result.firstAdmin);
      return result.created
        ? `Vercel project ${result.project.name} is set up for ${projectId}. The build, test, and UAT pull requests each get a preview link, open to anyone who has it.${databaseLine}${adminLine}`
        : `Vercel project ${result.project.name} is ready for ${projectId}. The build, test, and UAT pull requests each get a preview link.${databaseLine}${adminLine}`;
    }
    // A release hosted elsewhere is never deployed to Vercel, even when UAT was.
    if (!hostsReleaseOnVercel(architecture)) return null;
    try {
      await vercel("GET", `/v9/projects/${encodeURIComponent(vercelProjectName(projectId))}`);
    } catch (error) {
      if (error.status === 404) return `Release hosting is Vercel, but ${projectId} has no Vercel project, so nothing was deployed.`;
      throw error;
    }
    const deployed = await deployProduction(vercel, { projectId, location, sha: mergeCommit });
    return `Production deployment started for ${projectId}: ${deployed.productionUrl} goes live when the build finishes.`;
  };
}
