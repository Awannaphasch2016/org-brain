// What karant.ai can check itself about a project's hosting and database, so
// a step never asks the approver to vouch for it (lunch-poll-runner-1,
// 2026-12-11/12: UAT asked the owner whether the preview has its own database
// branch, shows the host's protection page and switches http to https; Release
// asked whether production can be restored. Each took a person's word, and
// UAT waited about 40 minutes on it).
//
// Read-only. It reads names, settings and targets, never a variable's value or
// a connection string. Each part says "not checked" with the reason when it
// cannot be read, so the step asks only for what is left.
import { PREVIEW_BRANCH, PRODUCTION_BRANCH } from "./neon-projects.mjs";
import { vercelProjectName } from "./vercel-previews.mjs";

const why = (error) => (error instanceof Error ? error.message : String(error ?? "failed")).replace(/postgres(?:ql)?:\/\/\S+|npg_[A-Za-z0-9]+/g, "[redacted]").slice(0, 200);

// Whether a deployment's plain http address answers with a permanent redirect
// to the same host over https.
export async function httpRedirect(host, fetchImpl = fetch) {
  const response = await fetchImpl(`http://${host}/`, { method: "GET", redirect: "manual" });
  const location = response.headers.get("location") ?? "";
  let target = null;
  try {
    target = new URL(location);
  } catch {
    target = null;
  }
  const redirects = [301, 302, 307, 308].includes(response.status) && target?.protocol === "https:" && target.hostname === host;
  return { status: response.status, location, redirects };
}

async function vercelFacts(vercel, { projectId, fetchImpl }) {
  const name = vercelProjectName(projectId);
  const project = await vercel("GET", `/v9/projects/${encodeURIComponent(name)}`);
  const protection = project?.ssoProtection?.deploymentType ?? null;
  const envs = (await vercel("GET", `/v9/projects/${encodeURIComponent(project.id)}/env`))?.envs ?? [];
  const databaseVariables = envs
    .filter((entry) => /^DATABASE_URL(?:_UNPOOLED)?$/.test(String(entry?.key ?? "")))
    .map((entry) => ({ key: entry.key, targets: [].concat(entry.target ?? []).sort() }));
  const separate = ["DATABASE_URL", "DATABASE_URL_UNPOOLED"].every((key) => {
    const entries = databaseVariables.filter((entry) => entry.key === key);
    const own = (target) => entries.some((entry) => entry.targets.length === 1 && entry.targets[0] === target);
    return own("production") && own("preview");
  });
  const listed = await vercel("GET", `/v6/deployments?${new URLSearchParams({ projectId: name, target: "preview", limit: "5" })}`);
  const preview = (listed?.deployments ?? []).find((deployment) => (deployment?.state ?? deployment?.readyState) === "READY") ?? null;
  let http = null;
  if (preview?.url) {
    try {
      http = await httpRedirect(preview.url, fetchImpl);
    } catch (error) {
      http = { error: why(error) };
    }
  }
  return { project: name, previewProtection: protection, databaseVariables, separateDatabaseVariables: separate, previewUrl: preview?.url ? `https://${preview.url}` : null, http };
}

async function neonFacts(neon, { projectId, orgId }) {
  const name = vercelProjectName(projectId);
  const listed = await neon("GET", `/projects?${new URLSearchParams({ org_id: orgId, search: name, limit: "100" })}`);
  const project = (listed?.projects ?? []).find((candidate) => candidate?.name === name) ?? null;
  if (!project?.id) return { project: name, found: false };
  const branches = ((await neon("GET", `/projects/${project.id}/branches`))?.branches ?? []).map((branch) => ({ name: branch.name, default: branch.default === true }));
  let snapshots = null;
  try {
    snapshots = ((await neon("GET", `/projects/${project.id}/snapshots`))?.snapshots ?? []).length;
  } catch {
    snapshots = null;
  }
  const seconds = Number(project.history_retention_seconds);
  return {
    project: name,
    found: true,
    region: project.region_id ?? null,
    branches,
    hasProduction: branches.some((branch) => branch.name === PRODUCTION_BRANCH || branch.default),
    hasPreview: branches.some((branch) => branch.name === PREVIEW_BRANCH),
    restoreWindowHours: Number.isFinite(seconds) ? Math.round((seconds / 3600) * 10) / 10 : null,
    snapshots,
  };
}

// The sentences a step can record as karant.ai's own check, and what is left.
export function factLines(facts, at) {
  const lines = [];
  const open = [];
  const v = facts.vercel;
  const n = facts.neon;
  if (v?.error) open.push(`hosting not checked (${v.error})`);
  else if (v) {
    lines.push(v.previewProtection ? `Vercel project ${v.project}: preview deployments are behind Vercel's deployment protection (${v.previewProtection}).` : `Vercel project ${v.project}: deployment protection is OFF, so previews are open to anyone with the link.`);
    lines.push(v.separateDatabaseVariables ? "DATABASE_URL and DATABASE_URL_UNPOOLED are set separately for production and for previews (values not read)." : `The database variables are not set separately for production and previews: ${JSON.stringify(v.databaseVariables)}.`);
    if (v.http?.redirects) lines.push(`Plain http on ${v.previewUrl?.replace("https://", "") ?? "the preview"} answers ${v.http.status} to ${v.http.location}.`);
    else if (v.http?.error) open.push(`http-to-https not checked (${v.http.error})`);
    else if (v.http) lines.push(`Plain http on the preview did NOT redirect to https: it answered ${v.http.status}${v.http.location ? ` to ${v.http.location}` : ""}.`);
    else open.push("http-to-https not checked (no ready preview deployment)");
  }
  if (n?.error) open.push(`database not checked (${n.error})`);
  else if (n && !n.found) lines.push(`No Neon project named ${n.project} exists.`);
  else if (n) {
    lines.push(`Neon project ${n.project} (${n.region ?? "region unknown"}): branches ${n.branches.map((branch) => `${branch.name}${branch.default ? " (default)" : ""}`).join(", ")}${n.hasPreview && n.hasProduction ? ", so previews use their own branch" : ""}.`);
    lines.push(`Restore: point-in-time restore covers the last ${n.restoreWindowHours ?? "?"} hours; snapshots: ${n.snapshots === null ? "not readable" : n.snapshots}.`);
  }
  return { checkedAt: at, lines, notChecked: open };
}

// facts for one project. vercel/neon are the clients of lib/vercel-previews.mjs
// and lib/neon-projects.mjs, or null when the platform has none.
export async function deploymentFacts({ projectId, vercel = null, neon = null, neonOrgId = null, fetchImpl = fetch, now = () => new Date() }) {
  const facts = { vercel: null, neon: null };
  if (vercel) {
    try {
      facts.vercel = await vercelFacts(vercel, { projectId, fetchImpl });
    } catch (error) {
      facts.vercel = { error: why(error) };
    }
  } else facts.vercel = { error: "karant.ai has no Vercel access here" };
  if (neon && neonOrgId) {
    try {
      facts.neon = await neonFacts(neon, { projectId, orgId: neonOrgId });
    } catch (error) {
      facts.neon = { error: why(error) };
    }
  } else facts.neon = { error: "karant.ai has no Neon access here" };
  return { ...facts, ...factLines(facts, now().toISOString()) };
}
