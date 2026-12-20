// The first admin account (CD-051; docs/first-admin-account-plan.md): when
// karant.ai creates a project's Vercel project it prepares the account's
// temporary password, sets it on Vercel, keeps only an encrypted copy, never
// says it in the thread, and makes the walkthrough link public.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import {
  FIRST_ADMIN_EMAIL_ENV,
  FIRST_ADMIN_PASSWORD_ENV,
  TEMPORARY_PASSWORD_LENGTH,
  firstAdminLine,
  firstAdminStep,
  temporaryPassword,
} from "../lib/first-admin-account.mjs";
import { open } from "../lib/secret-box.mjs";
import { ensureVercelProject, projectLocation, vercelOnApproval } from "../lib/vercel-previews.mjs";

const KEY = randomBytes(32);
const ENV = { GITHUB_REPOSITORY: "o/r" };
const MERGE = "b62a8858bcfa244cef0c7f01cd3651fd5391df14";
const ARCHITECTURE = "## Technology decisions\n\n| Decision | Choice | Decided by |\n| --- | --- | --- |\n| UAT hosting | Vercel preview deployment | U0CFRUV378D 2026-11-30 |\n| Release hosting | Vercel production deployment | U0CFRUV378D 2026-11-30 |\n";

function memoryStore() {
  const rows = new Map();
  return {
    rows,
    async firstAdminAccount(projectKey) {
      const row = rows.get(projectKey);
      return row ? { project_key: projectKey, email: row.email } : null;
    },
    async recordFirstAdminAccount({ projectKey, email, sealedPassword }) {
      if (rows.has(projectKey)) return false;
      rows.set(projectKey, { email, sealedPassword });
      return true;
    },
    async forgetFirstAdminAccount(projectKey) {
      rows.delete(projectKey);
    },
  };
}

function fakeVercel() {
  const calls = [];
  const projects = {};
  const vercel = async (method, path, body) => {
    calls.push({ method, path, body });
    const project = path.match(/^\/v9\/projects\/([^/?]+)$/);
    if (method === "GET" && project) {
      const found = projects[decodeURIComponent(project[1])];
      if (!found) throw Object.assign(new Error("not found"), { status: 404 });
      return found;
    }
    if (method === "POST" && path === "/v11/projects") {
      projects[body.name] = { id: `prj_${body.name}`, name: body.name };
      return projects[body.name];
    }
    return { ok: true };
  };
  return { calls, vercel };
}

test("a temporary password is long, random, and has no look-alike characters", () => {
  const a = temporaryPassword();
  const b = temporaryPassword();
  assert.equal(a.length, TEMPORARY_PASSWORD_LENGTH);
  assert.ok(TEMPORARY_PASSWORD_LENGTH >= 24);
  assert.notEqual(a, b);
  assert.doesNotMatch(a + b, /[0O1lI]/);
  assert.throws(() => temporaryPassword(8), /at least 24/);
});

test("a new project gets a public walkthrough link and a first admin account; the password stays out of every message", async () => {
  const { calls, vercel } = fakeVercel();
  const store = memoryStore();
  const step = firstAdminStep({ store, key: KEY, projectKey: "demo", email: " owner@example.com " });
  const result = await ensureVercelProject(vercel, { projectId: "demo", location: projectLocation("demo", ENV), firstAdmin: step });
  assert.equal(result.created, true);
  assert.deepEqual(result.firstAdmin, { status: "created", email: "owner@example.com" });

  const publicCall = calls.find((call) => call.method === "PATCH");
  assert.deepEqual(publicCall, { method: "PATCH", path: "/v9/projects/prj_iso-demo", body: { ssoProtection: null } }, "CD-051: Vercel's login is off on a new project");

  const set = calls.find((call) => call.path === "/v10/projects/prj_iso-demo/env?upsert=true");
  const password = set.body.find((entry) => entry.key === FIRST_ADMIN_PASSWORD_ENV).value;
  assert.equal(set.body.length, 4, "email and password, for production and preview");
  for (const entry of set.body) assert.equal(entry.type, "sensitive");
  assert.deepEqual(set.body.filter((entry) => entry.key === FIRST_ADMIN_EMAIL_ENV).map((entry) => [entry.value, entry.target[0]]), [["owner@example.com", "production"], ["owner@example.com", "preview"]]);

  const kept = store.rows.get("demo");
  assert.notEqual(kept.sealedPassword, password, "only an encrypted copy is kept");
  assert.equal(open(kept.sealedPassword, KEY), password);
  assert.doesNotMatch(JSON.stringify(result), new RegExp(password));
  assert.doesNotMatch(firstAdminLine(result.firstAdmin), new RegExp(password));
});

test("preparing it again changes nothing: the person's password never changes behind their back", async () => {
  const { calls, vercel } = fakeVercel();
  const store = memoryStore();
  const location = projectLocation("demo", ENV);
  await ensureVercelProject(vercel, { projectId: "demo", location, firstAdmin: firstAdminStep({ store, key: KEY, projectKey: "demo", email: "owner@example.com" }) });
  const sealed = store.rows.get("demo").sealedPassword;
  const again = await ensureVercelProject(vercel, { projectId: "demo", location, firstAdmin: firstAdminStep({ store, key: KEY, projectKey: "demo", email: "someone@example.com" }) });
  assert.equal(again.created, false);
  assert.deepEqual(again.firstAdmin, { status: "exists", email: "owner@example.com" });
  assert.equal(store.rows.get("demo").sealedPassword, sealed);
  assert.equal(calls.filter((call) => call.path.includes("/env")).length, 1);
  assert.equal(calls.filter((call) => call.method === "PATCH").length, 1, "an existing project's protection is left as someone set it");
});

test("with no known email, nothing is prepared and the thread says why", async () => {
  const store = memoryStore();
  const result = await firstAdminStep({ store, key: KEY, projectKey: "demo", email: null })(async () => assert.fail("nothing is set on Vercel"));
  assert.deepEqual(result, { status: "no-email" });
  assert.equal(store.rows.size, 0);
  assert.match(firstAdminLine(result), /does not know the email/);
});

test("when Vercel refuses the settings, nothing half-made stays and the next approval tries again", async () => {
  const store = memoryStore();
  const step = firstAdminStep({ store, key: KEY, projectKey: "demo", email: "owner@example.com" });
  await assert.rejects(step(async () => { throw new Error("Vercel POST /v10/projects failed: 500"); }), /500/);
  assert.equal(store.rows.size, 0);
  const retried = await firstAdminStep({ store, key: KEY, projectKey: "demo", email: "owner@example.com" })(async () => ({}));
  assert.equal(retried.status, "created");
});

test("plan Approve: the thread says the link is public and the account is prepared, without the password", async () => {
  const { calls, vercel } = fakeVercel();
  const store = memoryStore();
  const onApproval = vercelOnApproval({
    vercel,
    createClient: async () => ({}),
    readText: async () => ARCHITECTURE,
    env: ENV,
    firstAdmin: async (projectId) => firstAdminStep({ store, key: KEY, projectKey: projectId, email: "owner@example.com" }),
  });
  const line = await onApproval({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: MERGE });
  assert.match(line, /open to anyone who has it/);
  assert.match(line, /first admin account is prepared for owner@example\.com/);
  const password = calls.find((call) => call.path.includes("/env")).body.find((entry) => entry.key === FIRST_ADMIN_PASSWORD_ENV).value;
  assert.doesNotMatch(line, new RegExp(password));
});

test("when the platform cannot reach its database, the Vercel project is still set up and the thread says what was not", async () => {
  const { vercel } = fakeVercel();
  const onApproval = vercelOnApproval({
    vercel,
    createClient: async () => ({}),
    readText: async () => ARCHITECTURE,
    env: ENV,
    firstAdmin: async () => { throw new Error("The platform database is not connected"); },
  });
  const line = await onApproval({ decision: { stage: "planning", projectId: "demo" }, mergeCommit: MERGE });
  assert.match(line, /is set up for demo/);
  assert.match(line, /first admin account was not prepared: The platform database is not connected/);
});
