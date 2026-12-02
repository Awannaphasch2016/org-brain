// Owner's decision, 2026-12-02: each project's Vercel settings live in its own
// vercel.json, written from its architecture, so Vercel deploys a project only
// when its own folder changes, and production only on the release gate's Approve.
import assert from "node:assert/strict";
import test from "node:test";
import { planImplementationPullRequest } from "../lib/implementation.mjs";
import { IGNORE_COMMAND, renderVercelJson, vercelJsonFromArchitecture, vercelJsonMismatch } from "../lib/vercel-previews.mjs";

function architecture({ framework = "Next.js (App Router)", uat = "Vercel preview deployment", release = "Vercel production deployment" } = {}) {
  const rows = { Runtime: "Node.js 24", Framework: framework, "UAT hosting": uat, "Release hosting": release };
  return ["### Technology decisions", "", "| Decision | Choice | Decided by |", "| --- | --- | --- |", ...Object.entries(rows).map(([decision, choice]) => `| ${decision} | ${choice} | U0CFRUV378D 2026-12-02 |`), ""].join("\n");
}

test("vercel.json follows the architecture: the framework Vercel knows, and the project's own ignored build step", () => {
  assert.deepEqual(vercelJsonFromArchitecture(architecture()), { framework: "nextjs", ignoreCommand: IGNORE_COMMAND });
  assert.deepEqual(vercelJsonFromArchitecture(architecture({ framework: "SvelteKit" })), { framework: "sveltekit", ignoreCommand: IGNORE_COMMAND });
  // A framework Vercel has no preset for (or none) is left to Vercel's detection.
  assert.deepEqual(vercelJsonFromArchitecture(architecture({ framework: "FastAPI on Python 3.14" })), { ignoreCommand: IGNORE_COMMAND });
  assert.deepEqual(vercelJsonFromArchitecture(architecture({ framework: "none" })), { ignoreCommand: IGNORE_COMMAND });
  // Not hosted on Vercel, or no Technology decisions table: no vercel.json.
  assert.equal(vercelJsonFromArchitecture(architecture({ uat: "Render", release: "Render" })), null);
  assert.equal(vercelJsonFromArchitecture("# Architecture\n"), null);
  // Production only for the approved commit; previews only when the folder changed.
  assert.match(IGNORE_COMMAND, /VERCEL_GIT_COMMIT_SHA" = "\$ISO_RELEASED_SHA"/);
  assert.match(IGNORE_COMMAND, /git diff --quiet HEAD\^ HEAD -- \.$/);
});

test("a vercel.json that differs from the architecture is refused", () => {
  const arch = architecture();
  const good = renderVercelJson(vercelJsonFromArchitecture(arch));
  assert.deepEqual(vercelJsonMismatch(good, arch), []);
  assert.match(vercelJsonMismatch(null, arch).join(), /missing or is not JSON/);
  assert.match(vercelJsonMismatch(JSON.stringify({ framework: "nextjs", ignoreCommand: "bash scripts/vercel-ignore-build.sh" }), arch).join(), /ignoreCommand is not the platform's/);
  assert.match(vercelJsonMismatch(JSON.stringify({ framework: "vite", ignoreCommand: IGNORE_COMMAND }), arch).join(), /framework is "vite", but the architecture implies "nextjs"/);
  assert.match(vercelJsonMismatch(JSON.stringify({ framework: "nextjs", ignoreCommand: IGNORE_COMMAND, buildCommand: "pnpm prepare:knowledge && eve build" }), arch).join(), /sets buildCommand/);
  // Not on Vercel: nothing to check.
  assert.deepEqual(vercelJsonMismatch(null, architecture({ uat: "Render", release: "Render" })), []);
});

test("the build may commit the project's vercel.json", () => {
  const planned = planImplementationPullRequest({ fixture: false, testsOk: true, projectId: "demo", files: [{ path: "projects/demo/vercel.json", content: "{}" }, { path: "projects/demo/src/app.js", content: "" }] });
  assert.equal(planned.ok, true, planned.error);
});
