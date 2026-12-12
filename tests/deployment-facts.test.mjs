// lunch-poll-runner-1 (2026-12-11/12): UAT and Release asked the owner to vouch
// for hosting and database facts karant.ai can read itself.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { deploymentFacts } from "../lib/deployment-facts.mjs";

const vercel = async (method, path) => {
  assert.equal(method, "GET", "read-only");
  if (path.startsWith("/v9/projects/iso-lunch-poll-runner-2")) return { id: "prj_1", name: "iso-lunch-poll-runner-2", ssoProtection: { deploymentType: "all_except_custom_domains" } };
  if (path.startsWith("/v9/projects/prj_1/env")) return { envs: [
    { key: "DATABASE_URL", target: ["production"], value: "postgresql://secret" },
    { key: "DATABASE_URL_UNPOOLED", target: ["production"] },
    { key: "DATABASE_URL", target: ["preview"] },
    { key: "DATABASE_URL_UNPOOLED", target: ["preview"] },
  ] };
  if (path.startsWith("/v6/deployments")) return { deployments: [{ url: "iso-lunch-poll-runner-2-abc-anak2.vercel.app", state: "READY" }] };
  throw new Error(`unexpected ${path}`);
};
const neon = async (method, path) => {
  assert.equal(method, "GET", "read-only");
  if (path.startsWith("/projects?")) return { projects: [{ id: "np-1", name: "iso-lunch-poll-runner-2", region_id: "aws-ap-southeast-1", history_retention_seconds: 21600 }] };
  if (path === "/projects/np-1/branches") return { branches: [{ name: "production", default: true }, { name: "preview", default: false }] };
  if (path === "/projects/np-1/snapshots") return { snapshots: [] };
  throw new Error(`unexpected ${path}`);
};
const fetchImpl = async (url, init) => {
  assert.equal(url, "http://iso-lunch-poll-runner-2-abc-anak2.vercel.app/");
  assert.equal(init.redirect, "manual");
  return { status: 308, headers: new Headers({ location: "https://iso-lunch-poll-runner-2-abc-anak2.vercel.app/" }) };
};

test("karant.ai reads the hosting and database facts itself, without any value", async () => {
  const facts = await deploymentFacts({ projectId: "lunch-poll-runner-2", vercel, neon, neonOrgId: "org-1", fetchImpl, now: () => new Date("2026-12-12T05:00:00Z") });
  assert.deepEqual(facts.notChecked, []);
  const text = facts.lines.join("\n");
  assert.match(text, /behind Vercel's deployment protection/);
  assert.match(text, /set separately for production and for previews/);
  assert.match(text, /answers 308 to https:\/\/iso-lunch-poll-runner-2-abc-anak2\.vercel\.app\//);
  assert.match(text, /previews use their own branch/);
  assert.match(text, /last 6 hours; snapshots: 0/);
  assert.doesNotMatch(JSON.stringify(facts), /postgresql:\/\/secret/, "no variable value is kept");
  assert.equal(facts.checkedAt, "2026-12-12T05:00:00.000Z");
});

test("what cannot be read is listed as not checked, and a missing safeguard is said plainly", async () => {
  const open = await deploymentFacts({ projectId: "lunch-poll-runner-2", vercel: async () => { throw new Error("Vercel GET /v9/projects failed: 403"); }, neon: null });
  assert.equal(open.lines.length, 0);
  assert.match(open.notChecked.join(" "), /hosting not checked \(Vercel GET \/v9\/projects failed: 403\)/);
  assert.match(open.notChecked.join(" "), /database not checked/);
  const unprotected = async (method, path) => (path.startsWith("/v9/projects/iso") ? { id: "prj_1", name: "iso-x", ssoProtection: null } : vercel(method, path));
  const plain = await deploymentFacts({ projectId: "lunch-poll-runner-2", vercel: unprotected, fetchImpl: async () => ({ status: 200, headers: new Headers() }) });
  assert.match(plain.lines.join("\n"), /deployment protection is OFF/);
  assert.match(plain.lines.join("\n"), /did NOT redirect to https: it answered 200/);
});

test("UAT and Release check before they ask", async () => {
  for (const agent of ["acceptance", "release"]) {
    const core = await readFile(new URL(`../agents/${agent}/agent/core.md`, import.meta.url), "utf8");
    assert.match(core, /call `check_deployment`/, agent);
    const tool = await readFile(new URL(`../agents/${agent}/agent/tools/check_deployment.ts`, import.meta.url), "utf8");
    assert.match(tool, /lib\/tools\/check_deployment\.js/, agent);
  }
});
