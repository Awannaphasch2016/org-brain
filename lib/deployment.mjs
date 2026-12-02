// Where and how each project ISO Workflows builds is deployed (owner,
// 2026-12-02). This is about the projects under projects/, never about
// ISO Workflows itself.
//
// Each project decides its own hosting. The company default is Vercel for
// UAT and for the release (CD-004); a person confirms or overrides it in the
// project's open-items register, and the architecture records the outcome in
// its Technology decisions table. Everything here reads that table only, so a
// project hosted elsewhere is described the same way as one on Vercel. Vercel
// is one host the platform can deploy to (lib/vercel-previews.mjs); for any
// other host the thread says plainly that the team deploys it.
import { isNone, technologyDecisions } from "./run-config.mjs";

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
  };
}

export function deployedByPlatform(environment) {
  return PLATFORM_HOSTS.includes(environment?.host);
}

function environmentText(label, environment, otherwise) {
  if (!environment?.choice || environment.host === HOST_NONE) return `${label}: none recorded, so nothing is deployed`;
  if (deployedByPlatform(environment)) return `${label}: ${environment.choice}, deployed by ISO Workflows`;
  return `${label}: ${environment.choice}, not deployed by ISO Workflows: ${otherwise}`;
}

// One line that says where the project runs, for every project, whatever its
// host. Posted when the plan is approved (the build starts next) and when the
// release is approved.
export function hostingLine(projectId, plan) {
  if (!plan) return `Hosting for \`${projectId}\`: the architecture has no Technology decisions table, so ISO Workflows deploys nothing for this project.`;
  const uat = environmentText("UAT", plan.uat, "the team deploys it and records the walkthrough link in the open-items register");
  const release = environmentText("release", plan.release, "the team deploys it and records the production link in the open-items register");
  return `Hosting for \`${projectId}\`: ${uat}; ${release}.`;
}

// The stages whose Approve is followed by a deployment step.
export const DEPLOYMENT_STAGES = new Set(["planning", "release"]);

// What the gate does after an Approve, for every project: say where the
// project runs, then let the platform's host adapter act when the host is one
// the platform deploys to. hosts: { vercel: (input) => Promise<string|null> }
// or {} when the platform has no host connected (no Vercel token).
export function deploymentOnApproval({ createClient, readText, hosts = {} }) {
  return async ({ decision, mergeCommit }) => {
    const stage = decision?.stage;
    const projectId = decision?.projectId;
    if (!projectId || !DEPLOYMENT_STAGES.has(stage) || !mergeCommit) return null;
    const architecture = await readText(await createClient(), `projects/${projectId}/docs/architecture.md`, mergeCommit);
    const plan = deploymentPlan(architecture);
    const lines = [hostingLine(projectId, plan)];
    const environment = stage === "planning" ? plan?.uat : plan?.release;
    if (environment && deployedByPlatform(environment)) {
      const adapter = hosts[environment.host];
      if (adapter) {
        const line = await adapter({ decision, mergeCommit, architecture, plan });
        if (line) lines.push(line);
      } else {
        lines.push(`${environment.host === HOST_VERCEL ? "Vercel" : environment.host} is not connected to ISO Workflows (no token), so nothing was set up or deployed there. Nothing else is affected.`);
      }
    }
    return lines.join("\n");
  };
}
