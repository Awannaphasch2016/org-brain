// Where and how each project karant.ai builds is deployed (owner,
// 2026-12-02). This is about the projects under projects/, never about
// karant.ai itself.
//
// Each project decides its own hosting. The company default is Vercel for
// UAT and for the release (CD-004); a person confirms or overrides it in the
// project's open-items register, and the architecture records the outcome in
// its Technology decisions table. Everything here reads that table only, so a
// project hosted elsewhere is described the same way as one on Vercel. Vercel
// is one host the platform can deploy to (lib/vercel-previews.mjs); for any
// other host the thread says plainly that the team deploys it.
import { isNone, technologyDecisions } from "./run-config.mjs";
import { clientFor } from "./thread-target.mjs";

export const HOST_VERCEL = "vercel";
export const HOST_OTHER = "other";
export const HOST_NONE = "none";

// The hosts the platform deploys to itself.
export const PLATFORM_HOSTS = Object.freeze([HOST_VERCEL]);

function plain(text) {
  return String(text ?? "").replace(/[`*_]/g, "").trim();
}

export function hostOf(choice) {
  const text = plain(choice);
  if (!text || isNone(text)) return HOST_NONE;
  if (/vercel/i.test(text)) return HOST_VERCEL;
  return HOST_OTHER;
}

function command(rows, key) {
  const value = plain(rows.get(key)?.choice);
  return !value || isNone(value) ? null : value;
}

// The project's deployment, from its architecture: where UAT and the release
// run, and the commands a host needs. null when the architecture has no
// Technology decisions table.
export function deploymentPlan(architecture) {
  const rows = technologyDecisions(architecture);
  if (!rows) return null;
  const environment = (key) => {
    const choice = plain(rows.get(key)?.choice);
    return { choice: choice || null, host: hostOf(choice) };
  };
  return {
    uat: environment("uat hosting"),
    release: environment("release hosting"),
    framework: command(rows, "framework"),
    install: command(rows, "install command"),
    build: command(rows, "build command"),
    start: command(rows, "start command"),
    storage: { choice: plain(rows.get("storage")?.choice) || null, provider: storageProviderOf(rows.get("storage")?.choice) },
  };
}

// Where the project keeps its data (CD-033): Neon (the company default, which
// karant.ai creates), another Postgres, another kind of store, or none.
export const STORAGE_NEON = "neon";
export const STORAGE_POSTGRES = "postgres";
export const STORAGE_OTHER = "other";
export const STORAGE_NONE = "none";

export function storageProviderOf(choice) {
  const text = plain(choice);
  if (!text || isNone(text)) return STORAGE_NONE;
  if (/\bneon\b/i.test(text)) return STORAGE_NEON;
  if (/postgres/i.test(text)) return STORAGE_POSTGRES;
  return STORAGE_OTHER;
}

// One line that says where the data lives and who creates it, for every
// project. neonConnected: whether the platform has a Neon key.
export function storageLine(projectId, plan, { neonConnected = false } = {}) {
  const storage = plan?.storage;
  if (!storage || storage.provider === STORAGE_NONE) return `Storage for \`${projectId}\`: none recorded, so no database is created.`;
  const check = storage.provider === STORAGE_OTHER
    ? " The project check on GitHub has no test database for this storage; tests that need it use a stand-in."
    : " The project check on GitHub uses its own temporary Postgres.";
  if (storage.provider === STORAGE_NEON) {
    return neonConnected
      ? `Storage for \`${projectId}\`: ${storage.choice}, created by karant.ai (production and preview branches).${check}`
      : `Storage for \`${projectId}\`: ${storage.choice}, but Neon is not connected to karant.ai (no key), so no database was created. Nothing else is affected; it is created at a later approval once Neon is connected.${check}`;
  }
  return `Storage for \`${projectId}\`: ${storage.choice}, not created by karant.ai: the team creates it and sets DATABASE_URL and DATABASE_URL_UNPOOLED where the project is hosted.${check}`;
}

export function deployedByPlatform(environment) {
  return PLATFORM_HOSTS.includes(environment?.host);
}

function environmentText(label, environment, otherwise) {
  if (!environment?.choice || environment.host === HOST_NONE) return `${label}: none recorded, so nothing is deployed`;
  if (deployedByPlatform(environment)) return `${label}: ${environment.choice}, deployed by karant.ai`;
  return `${label}: ${environment.choice}, not deployed by karant.ai: ${otherwise}`;
}

// One line that says where the project runs, for every project, whatever its
// host. Posted when the plan is approved (the build starts next) and when the
// release is approved.
export function hostingLine(projectId, plan) {
  if (!plan) return `Hosting for \`${projectId}\`: the architecture has no Technology decisions table, so karant.ai deploys nothing for this project.`;
  const uat = environmentText("UAT", plan.uat, "the team deploys it and records the walkthrough link in the open-items register");
  const release = environmentText("release", plan.release, "the team deploys it and records the production link in the open-items register");
  return `Hosting for \`${projectId}\`: ${uat}; ${release}.`;
}

// The stages whose Approve is followed by a deployment step.
export const DEPLOYMENT_STAGES = new Set(["planning", "release"]);

// Approvals between the plan and the release: a Neon database the plan's
// approval could not create (Neon was not connected yet) is created at the
// next of these (live 2026-12-02: the plan of a project was approved before
// the platform had a Neon key, and its previews had no database).
export const CATCH_UP_STAGES = new Set(["implementation", "testing", "uat"]);

// What the gate does after an Approve, for every project: say where the
// project runs, then let the platform's host adapter act when the host is one
// the platform deploys to. hosts: { vercel: (input) => Promise<string|null> }
// or {} when the platform has no host connected (no Vercel token).
export function deploymentOnApproval({ createClient, readText, hosts = {}, neonConnected = false }) {
  return async ({ decision, mergeCommit }) => {
    const stage = decision?.stage;
    const projectId = decision?.projectId;
    if (!projectId || !mergeCommit) return null;
    if (CATCH_UP_STAGES.has(stage)) {
      // Only a missing Neon database is caught up here; nothing is said
      // unless something was created or failed.
      const architecture = await readText(await clientFor(createClient, decision), `projects/${projectId}/docs/architecture.md`, mergeCommit);
      const plan = deploymentPlan(architecture);
      const adapter = hosts[plan?.uat?.host];
      if (!adapter || plan?.storage?.provider !== STORAGE_NEON || !neonConnected) return null;
      return adapter({ decision, mergeCommit, architecture, plan, catchUp: true });
    }
    if (!DEPLOYMENT_STAGES.has(stage)) return null;
    const architecture = await readText(await clientFor(createClient, decision), `projects/${projectId}/docs/architecture.md`, mergeCommit);
    // Plan #347: a project with no architecture (a UI/UX design) builds and
    // hosts nothing, so there is nothing to say about hosting.
    if (typeof architecture !== "string" || !architecture.trim()) return null;
    const plan = deploymentPlan(architecture);
    const lines = [hostingLine(projectId, plan), storageLine(projectId, plan, { neonConnected })];
    const environment = stage === "planning" ? plan?.uat : plan?.release;
    if (environment && deployedByPlatform(environment)) {
      const adapter = hosts[environment.host];
      if (adapter) {
        const line = await adapter({ decision, mergeCommit, architecture, plan });
        if (line) lines.push(line);
      } else {
        lines.push(`${environment.host === HOST_VERCEL ? "Vercel" : environment.host} is not connected to karant.ai (no token), so nothing was set up or deployed there. Nothing else is affected.`);
      }
    }
    return lines.join("\n");
  };
}
