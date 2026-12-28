// Refusals and failures of the Vercel step (lib/vercel-previews.mjs), against a
// fake Vercel API.
import assert from "node:assert/strict";
import test from "node:test";
import { ensureVercelProject, previewFinder, projectLocation, vercelClient, vercelOnApproval, vercelProjectName } from "../lib/vercel-previews.mjs";

const MERGE = "b".repeat(40);
const ENV = { GITHUB_REPOSITORY: "o/r" };
const LOCATION = { repo: "o/r", rootDirectory: "projects/demo" };
const ARCHITECTURE = ["### Technology decisions", "", "| Decision | Choice | Decided by |", "| --- | --- | --- |", "| Storage | Neon Postgres | U1 2026-12-02 |", "| UAT hosting | Vercel | U1 2026-12-02 |", "| Release hosting | Vercel | U1 2026-12-02 |", ""].join("\n");
const failure = (status) => Object.assign(new Error(`Vercel said ${status}`), { status });

test("a Vercel project's name fits Vercel's rules: 100 characters, no hyphen at the end", () => {
  assert.equal(vercelProjectName("x".repeat(200)), `iso-${"x".repeat(96)}`);
  assert.equal(vercelProjectName(`${"x".repeat(95)}-tail`), `iso-${"x".repeat(95)}`);
  assert.equal(vercelProjectName("demo__"), "iso-demo");
});

test("a project has no location without an owner/repo setting", () => {
  for (const GITHUB_REPOSITORY of [undefined, "", "repo", "o/r/x", "o /r"]) {
    assert.throws(() => projectLocation("demo", { GITHUB_REPOSITORY }), /GITHUB_REPOSITORY is required/);
  }
});

test("the client needs a token, sends a body as JSON, and reports an answer that is not JSON by its status", async () => {
  assert.throws(() => vercelClient({ token: "" }), /no Vercel token/);
  const seen = [];
  const answers = [{ ok: true, status: 200, text: async () => "" }, { ok: false, status: 502, text: async () => "<html>bad gateway" }];
  const vercel = vercelClient({ token: "tok", fetchImpl: async (url, init) => (seen.push({ url, init }), answers.shift()) });
  assert.equal(await vercel("POST", "/v1/x", { a: 1 }), null, "an empty answer is null");
  assert.deepEqual(seen[0], { url: "https://api.vercel.com/v1/x", init: { method: "POST", headers: { authorization: "Bearer tok", "content-type": "application/json" }, body: '{"a":1}' } });
  await assert.rejects(vercel("GET", "/v1/x?secret=1"), { message: "Vercel GET /v1/x failed: 502", status: 502 });
});

test("only a missing project is created: any other error of the lookup stops there", async () => {
  const calls = [];
  const vercel = async (method, path) => {
    calls.push(`${method} ${path}`);
    throw failure(403);
  };
  await assert.rejects(ensureVercelProject(vercel, { projectId: "demo", location: LOCATION }), { status: 403 });
  assert.deepEqual(calls, ["GET /v9/projects/iso-demo"]);
});

test("a database that fails to set up does not lose the project that was made", async () => {
  const vercel = async (method, path) => {
    if (method === "GET") throw failure(404);
    return path === "/v11/projects" ? { id: "prj_1", name: "iso-demo" } : {};
  };
  const result = await ensureVercelProject(vercel, { projectId: "demo", location: LOCATION, database: async () => { throw new Error("quota reached"); } });
  assert.deepEqual(result, { created: true, project: { id: "prj_1", name: "iso-demo" }, access: { status: "made-public" }, database: { status: "failed", summary: "quota reached" } });
});

test("a card goes out without its preview when Vercel cannot be asked, and other steps never ask", async () => {
  const logged = [];
  let asked = 0;
  const find = previewFinder({ vercel: async () => { asked += 1; throw failure(500); }, log: (line) => logged.push(line) });
  assert.equal(await find({ stage: "srs", projectId: "demo", headSha: MERGE, pr: 4 }), null);
  assert.equal(await find(null), null);
  assert.equal(asked, 0);
  assert.equal(await find({ stage: "uat", projectId: "demo", headSha: MERGE, pr: 4 }), null);
  assert.deepEqual(logged, ["[vercel] preview for demo #4: Vercel said 500"]);
});

const onApproval = (vercel, extra = {}) => vercelOnApproval({ vercel, createClient: async () => ({}), readText: async () => ARCHITECTURE, env: ENV, ...extra });

test("nothing is asked of Vercel without a merge commit or a project", async () => {
  const run = onApproval(() => assert.fail("Vercel is not asked"));
  assert.equal(await run({ decision: { stage: "release", projectId: "demo" }, mergeCommit: null }), null);
  assert.equal(await run({ decision: { stage: "release" }, mergeCommit: MERGE }), null);
  assert.equal(await run({ decision: undefined, mergeCommit: MERGE }), null);
});

test("a release whose lookup fails is not reported as a project that is missing, and deploys nothing", async () => {
  const calls = [];
  const run = onApproval(async (method, path) => {
    calls.push(`${method} ${path}`);
    throw failure(500);
  });
  await assert.rejects(run({ decision: { stage: "release", projectId: "demo" }, mergeCommit: MERGE }), { status: 500 });
  assert.deepEqual(calls, ["GET /v9/projects/iso-demo"]);
});

test("a later approval says nothing about a database that was already there, and says when one failed", async () => {
  const vercel = async () => ({ id: "prj_1", name: "iso-demo" });
  const input = { decision: { stage: "testing", projectId: "demo" }, mergeCommit: MERGE, catchUp: true };
  assert.equal(await onApproval(vercel, { database: () => async () => ({ summary: "found", created: false }) })(input), null);
  assert.match(await onApproval(vercel, { database: () => async () => { throw new Error("no key"); } })(input), /^The Neon database for demo was not set up: no key\./);
  assert.equal(await onApproval(() => assert.fail("Vercel is not asked"))(input), null, "the platform has no Neon key");
});

test("the Vercel project is linked to the repository where the project lives", async () => {
  const created = [];
  const run = onApproval(async (method, path, body) => {
    if (method === "GET") throw failure(404);
    if (path === "/v11/projects") created.push(body);
    return { id: "prj_1", name: "iso-demo" };
  }, { locate: async (projectId) => ({ repo: `customer/${projectId}`, rootDirectory: "app" }) });
  await run({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: MERGE });
  assert.deepEqual(created.map(({ gitRepository, rootDirectory }) => ({ gitRepository, rootDirectory })), [{ gitRepository: { type: "github", repo: "customer/demo" }, rootDirectory: "app" }]);
});
