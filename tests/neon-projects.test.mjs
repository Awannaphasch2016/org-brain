// A Neon database per project (owner, 2026-12-01): one Neon project in the
// owner's organisation, in Singapore, with "production" and "preview"
// branches; the Vercel project gets pooled and direct URLs for each. The
// request shapes follow the flow verified against the owner's organisation on
// 2026-12-01 (create, branch, connection strings, delete).
import assert from "node:assert/strict";
import test from "node:test";
import { branchConnection, databaseVariables, ensureNeonProject, neonClient, neonConfig, provisionDatabase } from "../lib/neon-projects.mjs";
import { storesPostgres, vercelOnApproval } from "../lib/vercel-previews.mjs";

function fakeNeon({ existing = null } = {}) {
  const calls = [];
  const state = { projects: existing ? [existing.project] : [], branches: existing ? existing.branches : [] };
  const neon = async (method, path, body) => {
    calls.push({ method, path, body });
    if (method === "GET" && path.startsWith("/projects?")) return { projects: state.projects };
    if (method === "POST" && path === "/projects") {
      const project = { id: "proj-1", name: body.project.name, region_id: body.project.region_id };
      state.projects.push(project);
      state.branches.push({ id: "br-prod", name: body.project.branch.name, default: true });
      return { project, roles: [{ name: "neondb_owner" }], databases: [{ name: "neondb" }] };
    }
    if (method === "GET" && /\/branches$/.test(path)) return { branches: state.branches };
    if (method === "POST" && /\/branches$/.test(path)) {
      const branch = { id: "br-prev", name: body.branch.name, parent_id: body.branch.parent_id };
      state.branches.push(branch);
      return { branch };
    }
    if (method === "GET" && path.includes("/connection_uri?")) {
      const query = new URLSearchParams(path.split("?")[1]);
      const host = `${query.get("branch_id")}${query.get("pooled") === "true" ? "-pooler" : ""}`;
      return { uri: `postgresql://${query.get("role_name")}:secret@${host}.example/${query.get("database_name")}` };
    }
    throw new Error(`unexpected ${method} ${path}`);
  };
  return { calls, neon, state };
}

test("Neon is set up only with an organisation key and id, in Singapore unless told otherwise", () => {
  assert.equal(neonConfig({}), null);
  assert.equal(neonConfig({ FACTORY_NEON_API_KEY: "k" }), null, "a key without the organisation is not enough");
  assert.deepEqual(neonConfig({ FACTORY_NEON_API_KEY: "k", FACTORY_NEON_ORG_ID: "org-fancy-queen-06483586" }), { apiKey: "k", orgId: "org-fancy-queen-06483586", region: "aws-ap-southeast-1" });
  assert.equal(neonConfig({ FACTORY_NEON_API_KEY: "k", FACTORY_NEON_ORG_ID: "o", FACTORY_NEON_REGION: "aws-eu-central-1" }).region, "aws-eu-central-1");
});

test("a new project gets a Neon project with production and preview branches", async () => {
  const { calls, neon } = fakeNeon();
  const made = await ensureNeonProject(neon, { name: "iso-demo", orgId: "org-1", region: "aws-ap-southeast-1" });
  assert.deepEqual(made, { created: true, projectId: "proj-1", region: "aws-ap-southeast-1", productionBranchId: "br-prod", previewBranchId: "br-prev", role: "neondb_owner", database: "neondb" });
  assert.deepEqual(calls.find((call) => call.path === "/projects").body, { project: { name: "iso-demo", org_id: "org-1", region_id: "aws-ap-southeast-1", branch: { name: "production" } } });
  assert.deepEqual(calls.find((call) => call.method === "POST" && call.path.endsWith("/branches")).body, { branch: { name: "preview", parent_id: "br-prod" }, endpoints: [{ type: "read_write" }] });
  assert.match(calls[0].path, /^\/projects\?org_id=org-1&search=iso-demo&limit=100$/);
});

test("a second run finds the project and its branches and creates nothing", async () => {
  const { calls, neon } = fakeNeon({ existing: { project: { id: "proj-9", name: "iso-demo", region_id: "aws-ap-southeast-1" }, branches: [{ id: "br-a", name: "production", default: true }, { id: "br-b", name: "preview" }] } });
  const made = await ensureNeonProject(neon, { name: "iso-demo", orgId: "org-1" });
  assert.equal(made.created, false);
  assert.equal(made.previewBranchId, "br-b");
  assert.equal(calls.filter((call) => call.method === "POST").length, 0);
  assert.ok(calls.every((call) => call.method !== "DELETE"), "nothing is ever deleted");
});

test("each branch gives a pooled URL for the app and a direct URL for migrations, stored as sensitive variables", async () => {
  const { neon } = fakeNeon();
  const made = await ensureNeonProject(neon, { name: "iso-demo", orgId: "org-1" });
  const production = await branchConnection(neon, { projectId: made.projectId, branchId: made.productionBranchId });
  assert.deepEqual(production, { pooled: "postgresql://neondb_owner:secret@br-prod-pooler.example/neondb", direct: "postgresql://neondb_owner:secret@br-prod.example/neondb" });
  const variables = databaseVariables({ production, preview: await branchConnection(neon, { projectId: made.projectId, branchId: made.previewBranchId }) });
  assert.deepEqual(variables.map((entry) => `${entry.key}:${entry.target[0]}:${entry.type}`), [
    "DATABASE_URL:production:sensitive",
    "DATABASE_URL_UNPOOLED:production:sensitive",
    "DATABASE_URL:preview:sensitive",
    "DATABASE_URL_UNPOOLED:preview:sensitive",
  ]);
  assert.match(variables[2].value, /br-prev-pooler/);
});

test("provisioning stores the variables and says where the database is, without its secrets", async () => {
  const { neon } = fakeNeon();
  const stored = [];
  const result = await provisionDatabase(neon, { name: "iso-demo", orgId: "org-1", region: "aws-ap-southeast-1", setVariables: async (list) => stored.push(...list) });
  assert.equal(stored.length, 4);
  assert.equal(result.summary, "A Neon database was created in aws-ap-southeast-1, with a production branch for production and a preview branch for the previews.");
  assert.doesNotMatch(result.summary, /postgres|secret/);
});

test("the client sends the key and never puts a connection string or key in an error", async () => {
  const seen = [];
  const neon = neonClient({ apiKey: "napi_key", fetchImpl: async (url, init) => {
    seen.push({ url, init });
    return { ok: false, status: 422, text: async () => JSON.stringify({ code: "bad", message: "cannot use postgresql://u:npg_abc123@host/db" }) };
  } });
  await assert.rejects(neon("POST", "/projects", { project: {} }), (error) => error.status === 422 && !/npg_abc123|postgresql:\/\//.test(error.message) && !/napi_key/.test(error.message));
  assert.equal(seen[0].url, "https://console.neon.tech/api/v2/projects");
  assert.equal(seen[0].init.headers.authorization, "Bearer napi_key");
});

test("only a project that stores data in Postgres gets a database", async () => {
  const table = (storage) => `## Technology decisions\n\n| Decision | Choice | Decided by |\n| --- | --- | --- |\n| Storage | ${storage} | U0CFRUV378D 2026-11-30 |\n| UAT hosting | Vercel | U0CFRUV378D 2026-11-30 |\n`;
  assert.equal(storesPostgres(table("Neon Postgres (Vercel Marketplace)")), true);
  assert.equal(storesPostgres(table("A JSON file")), false);
  const asked = [];
  const vercel = async (method, path, body) => {
    if (method === "GET") { const error = new Error("nf"); error.status = 404; throw error; }
    if (path === "/v11/projects") return { id: "prj_1", name: body.name };
    return {};
  };
  const database = (projectId) => async () => (asked.push(projectId), { summary: "A Neon database was created in aws-ap-southeast-1." });
  const withDb = vercelOnApproval({ vercel, createClient: async () => ({}), readText: async () => table("Neon Postgres"), database, env: { GITHUB_REPOSITORY: "o/r" } });
  assert.match(await withDb({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: "a".repeat(40) }), /preview link, open to anyone who has it\. A Neon database was created in aws-ap-southeast-1\.$/);
  assert.deepEqual(asked, ["demo"]);
  const noDb = vercelOnApproval({ vercel, createClient: async () => ({}), readText: async () => table("A JSON file"), database, env: { GITHUB_REPOSITORY: "o/r" } });
  assert.doesNotMatch(await noDb({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: "a".repeat(40) }), /Neon/);
  assert.deepEqual(asked, ["demo"]);
});

test("a request Neon refuses while the project is busy (423) is sent again after a wait", async () => {
  // Live 2026-12-04: the preview branch was asked for in the same second as
  // its project, and Neon answered 423 "project already has running
  // conflicting operations".
  const { neonClient: client } = await import("../lib/neon-projects.mjs");
  const answers = [423, 423, 201];
  const waits = [];
  const neon = client({
    apiKey: "napi_key",
    sleep: async (ms) => waits.push(ms),
    busyWaitMs: 10,
    fetchImpl: async () => {
      const status = answers.shift();
      return { ok: status < 400, status, text: async () => JSON.stringify(status < 400 ? { branch: { id: "br" } } : { code: "", message: "project already has running conflicting operations" }) };
    },
  });
  assert.deepEqual(await neon("POST", "/projects/p/branches", {}), { branch: { id: "br" } });
  assert.deepEqual(waits, [10, 20]);

  const busy = client({ apiKey: "napi_key", sleep: async () => {}, busyRetries: 2, fetchImpl: async () => ({ ok: false, status: 423, text: async () => "{}" }) });
  await assert.rejects(busy("POST", "/projects/p/branches", {}), (error) => error.status === 423);
  const other = [];
  const notBusy = client({ apiKey: "napi_key", sleep: async (ms) => other.push(ms), fetchImpl: async () => ({ ok: false, status: 500, text: async () => "{}" }) });
  await assert.rejects(notBusy("GET", "/projects", null));
  assert.equal(other.length, 0, "only a busy project is waited for");
});
