// A Neon database for each project (owner's decisions Q-6 and 2026-12-01): one
// Neon project per ISO Workflows project in the owner's Neon organisation, in
// Singapore, with two branches: "production" (the default branch) and
// "preview", copied from it, which the build, test, and UAT previews share.
//
// Gates run one after another, so one preview branch is enough; a branch per
// pull request would only add cleanup. The production and preview connection
// strings are set on the project's Vercel project (lib/vercel-previews.mjs):
// DATABASE_URL (pooled) and DATABASE_URL_UNPOOLED (direct, for migrations and
// session-level work, as the architecture guideline requires).
//
// Verified 2026-12-01 against the owner's organisation: project creation with
// a named default branch, a preview branch from it, a pooled connection string
// for each (separate computes), then the test project was deleted.
//
// This module creates and reads; it never deletes a project, a branch, or a
// role. Error messages never carry a connection string or the API key.
const API = "https://console.neon.tech/api/v2";

export const NEON_DEFAULT_REGION = "aws-ap-southeast-1";
export const PRODUCTION_BRANCH = "production";
export const PREVIEW_BRANCH = "preview";

export function neonConfig(env = process.env) {
  const apiKey = String(env.FACTORY_NEON_API_KEY ?? "").trim();
  const orgId = String(env.FACTORY_NEON_ORG_ID ?? "").trim();
  if (!apiKey || !orgId) return null;
  const region = String(env.FACTORY_NEON_REGION ?? "").trim() || NEON_DEFAULT_REGION;
  return { apiKey, orgId, region };
}

const SECRET = /postgres(?:ql)?:\/\/\S+|npg_[A-Za-z0-9]+/g;

function scrub(text) {
  return String(text ?? "").replace(SECRET, "[redacted]");
}

// Neon answers 423 while a project still runs earlier operations, for
// example right after it is created (live 2026-12-04: the preview branch of
// task-tracker-lite-1675 was asked for in the same second as its project).
// Such a request is sent again after a wait, a few times.
export const BUSY_RETRIES = 5;
export const BUSY_WAIT_MS = 3000;

export function neonClient({ apiKey, fetchImpl = fetch, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), busyRetries = BUSY_RETRIES, busyWaitMs = BUSY_WAIT_MS }) {
  if (!apiKey) throw new Error("no Neon API key");
  return async (method, path, body) => {
    let response;
    for (let attempt = 0; ; attempt += 1) {
      response = await fetchImpl(`${API}${path}`, {
        method,
        headers: { authorization: `Bearer ${apiKey}`, accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      if (response.status !== 423 || attempt >= busyRetries) break;
      await sleep(busyWaitMs * (attempt + 1));
    }
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (!response.ok) {
      const error = new Error(scrub(`Neon ${method} ${path.split("?")[0]} failed: ${response.status} ${data?.code ?? ""} ${data?.message ?? ""}`.trim()));
      error.status = response.status;
      throw error;
    }
    return data;
  };
}

// The project's Neon project and its two branches, created once; a second
// call finds them. Returns ids only.
export async function ensureNeonProject(neon, { name, orgId, region = NEON_DEFAULT_REGION }) {
  const query = new URLSearchParams({ org_id: orgId, search: name, limit: "100" });
  const listed = await neon("GET", `/projects?${query}`);
  let project = (listed?.projects ?? []).find((candidate) => candidate?.name === name) ?? null;
  let created = false;
  let role = null;
  let database = null;
  if (!project) {
    const made = await neon("POST", "/projects", { project: { name, org_id: orgId, region_id: region, branch: { name: PRODUCTION_BRANCH } } });
    project = made?.project ?? null;
    role = made?.roles?.[0]?.name ?? null;
    database = made?.databases?.[0]?.name ?? null;
    created = true;
  }
  if (!project?.id) throw new Error(`Neon did not return a project for ${name}`);
  const branches = (await neon("GET", `/projects/${project.id}/branches`))?.branches ?? [];
  const production = branches.find((branch) => branch?.default) ?? branches.find((branch) => branch?.name === PRODUCTION_BRANCH) ?? null;
  if (!production?.id) throw new Error(`Neon project ${name} has no default branch`);
  let preview = branches.find((branch) => branch?.name === PREVIEW_BRANCH) ?? null;
  if (!preview) {
    const made = await neon("POST", `/projects/${project.id}/branches`, { branch: { name: PREVIEW_BRANCH, parent_id: production.id }, endpoints: [{ type: "read_write" }] });
    preview = made?.branch ?? null;
  }
  if (!preview?.id) throw new Error(`Neon did not create the preview branch for ${name}`);
  return {
    created,
    projectId: project.id,
    region: project.region_id ?? region,
    productionBranchId: production.id,
    previewBranchId: preview.id,
    role: role ?? "neondb_owner",
    database: database ?? "neondb",
  };
}

// Pooled and direct connection strings for one branch. They carry a password:
// callers pass them to Vercel as sensitive variables and never log them.
export async function branchConnection(neon, { projectId, branchId, role = "neondb_owner", database = "neondb" }) {
  const base = { branch_id: branchId, role_name: role, database_name: database };
  const pooled = await neon("GET", `/projects/${projectId}/connection_uri?${new URLSearchParams({ ...base, pooled: "true" })}`);
  const direct = await neon("GET", `/projects/${projectId}/connection_uri?${new URLSearchParams({ ...base, pooled: "false" })}`);
  if (!pooled?.uri || !direct?.uri) throw new Error("Neon returned no connection string");
  return { pooled: pooled.uri, direct: direct.uri };
}

// The Vercel environment variables for the project's two Neon branches.
export function databaseVariables({ production, preview }) {
  const entry = (key, value, target) => ({ key, value, type: "sensitive", target: [target] });
  return [
    entry("DATABASE_URL", production.pooled, "production"),
    entry("DATABASE_URL_UNPOOLED", production.direct, "production"),
    entry("DATABASE_URL", preview.pooled, "preview"),
    entry("DATABASE_URL_UNPOOLED", preview.direct, "preview"),
  ];
}

// Sets up the database of one project and returns a sentence for the thread.
// setVariables(list) stores the variables on the Vercel project.
export async function provisionDatabase(neon, { name, orgId, region, setVariables }) {
  const made = await ensureNeonProject(neon, { name, orgId, region });
  const production = await branchConnection(neon, { projectId: made.projectId, branchId: made.productionBranchId, role: made.role, database: made.database });
  const preview = await branchConnection(neon, { projectId: made.projectId, branchId: made.previewBranchId, role: made.role, database: made.database });
  await setVariables(databaseVariables({ production, preview }));
  return { ...made, summary: `${made.created ? "A Neon database was created" : "The Neon database is connected"} in ${made.region}, with a production branch for production and a preview branch for the previews.` };
}
