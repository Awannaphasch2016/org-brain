// The edges of what karant.ai reads about a project's hosting and database
// (lib/deployment-facts.mjs), and of creating a missing database from the
// phase watch (lib/database-catch-up.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { CATCH_UP_ATTEMPTS, catchUpRecord, caughtUp, codeCardProject, databaseCatcher } from "../lib/database-catch-up.mjs";
import { deploymentFacts, httpRedirect } from "../lib/deployment-facts.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const NAME = "iso-demo";
const answers = (status, location) => async () => ({ status, headers: new Headers(location ? { location } : {}) });

function vercelWith({ envs = [], deployments = [] } = {}) {
  return async (method, path) => {
    if (path.startsWith("/v9/projects/prj_1/env")) return { envs };
    if (path.startsWith("/v9/projects/")) return { id: "prj_1", ssoProtection: null };
    return { deployments };
  };
}

function neonWith({ projects = [{ id: "np", name: NAME, history_retention_seconds: 5400 }], branches = [], snapshots = async () => ({ snapshots: [] }) } = {}) {
  return async (method, path) => {
    if (path.startsWith("/projects?")) return { projects };
    return path.endsWith("/branches") ? { branches } : snapshots();
  };
}

const vercelFacts = async (options, fetchImpl = async () => assert.fail("no preview to ask")) => deploymentFacts({ projectId: "demo", vercel: vercelWith(options), fetchImpl });
const neonFacts = async (options) => (await deploymentFacts({ projectId: "demo", neon: neonWith(options), neonOrgId: "org" })).neon;

test("only a redirect to https on the same host counts", async () => {
  const redirects = async (status, location) => (await httpRedirect("a.example", answers(status, location))).redirects;
  for (const status of [301, 308]) assert.equal(await redirects(status, "https://a.example/"), true, String(status));
  assert.equal(await redirects(200, "https://a.example/"), false);
  assert.equal(await redirects(308, "https://other.example/"), false);
  assert.equal(await redirects(308, "http://a.example/"), false);
  assert.equal(await redirects(308, "/login"), false);
  assert.deepEqual(await httpRedirect("a.example", answers(308)), { status: 308, location: "", redirects: false });
});

test("the database variables are separate only when production and previews each have their own of both", async () => {
  const entry = (key, ...target) => ({ key, target });
  const both = (key) => [entry(key, "production"), entry(key, "preview")];
  const separate = async (envs) => (await vercelFacts({ envs })).vercel.separateDatabaseVariables;
  assert.equal(await separate([...both("DATABASE_URL"), ...both("DATABASE_URL_UNPOOLED")]), true);
  assert.equal(await separate([...both("DATABASE_URL"), entry("DATABASE_URL_UNPOOLED", "preview", "production")]), false, "one value shared by both");
  assert.equal(await separate(both("DATABASE_URL")), false, "the unpooled address is missing");
  assert.equal(await separate([]), false);
});

test("a preview that is not ready is not asked, and one that cannot be reached is left as not checked", async () => {
  const building = await vercelFacts({ deployments: [{ url: "p.example", state: "BUILDING" }] });
  assert.equal(building.vercel.previewUrl, null);
  assert.ok(building.notChecked.includes("http-to-https not checked (no ready preview deployment)"));
  const unreachable = await vercelFacts({ deployments: [{ url: "p.example", readyState: "READY" }] }, async () => { throw new Error("timed out"); });
  assert.equal(unreachable.vercel.previewUrl, "https://p.example");
  assert.ok(unreachable.notChecked.includes("http-to-https not checked (timed out)"));
  assert.equal(unreachable.lines.length, 2, "the rest of the hosting facts stand");
});

test("a connection string or a database password in an error is never repeated", async () => {
  const fail = async () => { throw new Error("cannot use postgresql://u:pw@host/db nor npg_Secret123 here"); };
  const facts = await deploymentFacts({ projectId: "demo", vercel: fail, neon: fail, neonOrgId: "org" });
  assert.deepEqual(facts.notChecked, ["hosting not checked (cannot use [redacted] nor [redacted] here)", "database not checked (cannot use [redacted] nor [redacted] here)"]);
  assert.doesNotMatch(JSON.stringify(facts), /pw@host|Secret123/);
});

test("a Neon project whose name only begins the same is not taken for this one", async () => {
  assert.deepEqual(await neonFacts({ projects: [{ id: "x", name: `${NAME}-2` }] }), { project: NAME, found: false });
});

test("snapshots that cannot be read and an unknown restore window are said, and the branches still count", async () => {
  const facts = await neonFacts({ projects: [{ id: "np", name: NAME }], branches: [{ name: "main", default: true }], snapshots: async () => { throw new Error("403"); } });
  assert.deepEqual(facts, { project: NAME, found: true, region: null, branches: [{ name: "main", default: true }], hasProduction: true, hasPreview: false, restoreWindowHours: null, snapshots: null });
  assert.equal((await neonFacts()).restoreWindowHours, 1.5);
});

test("a Neon client without an organisation is never used", async () => {
  const facts = await deploymentFacts({ projectId: "demo", neon: async () => assert.fail("no organisation to ask about") });
  assert.deepEqual(facts.neon, { error: "karant.ai has no Neon access here" });
});

// --- creating a missing database -------------------------------------------------

const ARCHITECTURE = "### Technology decisions\n\n| Decision | Choice | Decided by |\n| --- | --- | --- |\n| UAT hosting | Vercel preview deployment | U1 2026-12-02 |\n| Release hosting | Vercel production deployment | U1 2026-12-02 |\n| Storage | Neon Postgres | U1 2026-12-02 |\n";
const card = (stage, by = { bot_id: "B1" }) => ({ ...by, blocks: renderGateCard({ projectId: "demo", stage, repo: "o/r", pr: 1, headSha: "a".repeat(40) }).blocks });
const record = (projectId, options) => ({ bot_id: "B1", text: catchUpRecord(projectId, options?.failed ? "It was not set up: x." : null, options).text });

function catcherWith(overrides = {}) {
  const posts = [];
  const catcher = databaseCatcher({ createClient: async () => ({}), readText: async () => ARCHITECTURE, catchUp: async () => null, pendingDecision: async () => null, ...overrides });
  const slack = async (method, body) => (posts.push(body), { ok: true });
  return { posts, run: (messages) => catcher({ slack, channelId: "C1", threadTs: "1.0", messages }) };
}

test("the newest card decides, and only a card the app posted counts", () => {
  assert.equal(codeCardProject([card("testing"), card("srs")]), null, "the project went back to a step before its plan");
  assert.equal(codeCardProject([card("srs"), card("testing")]).stage, "testing");
  assert.equal(codeCardProject([card("testing", { user: "U1" })]), null);
  assert.equal(codeCardProject(undefined), null);
});

test("attempts are counted per project, and one success after failures ends them", () => {
  const failed = record("demo", { failed: true });
  assert.equal(caughtUp(Array(CATCH_UP_ATTEMPTS - 1).fill(failed), "demo"), false);
  assert.equal(caughtUp(Array(CATCH_UP_ATTEMPTS).fill(failed), "demo"), true);
  assert.equal(caughtUp([failed, record("demo")], "demo"), true);
  assert.equal(caughtUp([record("other")], "demo"), false);
  assert.equal(caughtUp(null, "demo"), false);
});

test("a creation that throws leaves no record, so the next run tries again", async () => {
  const { posts, run } = catcherWith({ catchUp: async () => { throw new Error("Neon is down"); } });
  await assert.rejects(run([card("testing")]), /Neon is down/);
  assert.equal(posts.length, 0);
});

test("a pending decision that cannot be read does not lose the record", async () => {
  const { posts, run } = catcherWith({ pendingDecision: async () => { throw new Error("GitHub is down"); } });
  assert.deepEqual(await run([card("testing")]), { status: "database-catch-up" });
  assert.equal(posts.length, 1);
  assert.equal(caughtUp([{ bot_id: "B1", text: posts[0].text }], "demo"), true);
});

test("a project without an architecture document gets no database", async () => {
  const { posts, run } = catcherWith({ readText: async () => null, catchUp: async () => assert.fail("nothing was chosen") });
  assert.equal(await run([card("testing")]), null);
  assert.equal(posts.length, 0);
});
