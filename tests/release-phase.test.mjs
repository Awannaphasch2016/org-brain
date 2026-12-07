import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { GithubClient } from "../lib/github.mjs";
import { PHASES } from "../lib/phases.mjs";
import { assertNoDeployRequest, assertReleasePath, checkBaselines, openReleasePullRequest, packageManifest, renderDeliveryRecord, validateDelivery } from "../lib/release.mjs";

const hash = (text) => createHash("sha256").update(Buffer.from(text)).digest("hex");
const COMMIT = "a".repeat(40);
const DOCS = {
  tor: "docs/tor.md",
  projectPlan: "docs/project-plan.md",
  srs: "docs/srs.md",
  architecture: "docs/architecture.md",
  planning: "docs/feature-issues.md",
  implementation: "docs/implementation-report.md",
  testing: "docs/test-report.md",
  uat: "docs/uat-report.md",
};
const UAT = "| Item | Result | Evidence | Note |\n| --- | --- | --- | --- |\n| IS-001 | met | TC-001 | |\n| IS-002 | partly met | TC-002 | Stub identity provider only. |\n";

function fixture() {
  const files = { "projects/demo/src/app.mjs": "export const app = 1;\n" };
  const project = {};
  for (const [block, path] of Object.entries(DOCS)) {
    const text = block === "uat" ? UAT : `# ${block}\n`;
    files[`projects/demo/${path}`] = text;
    project[block] = { path, status: "approved", baseline: { mergeCommit: COMMIT, sha256: hash(text) } };
  }
  project.release = { path: "docs/release-verification.md", status: "none" };
  return { project, files };
}

const NOTES = "# Release notes\n\n## What is delivered\n\nThe task tracker.\n\n## How to run\n\n`node --test`\n\n## Known limitations\n\n- IS-002 (partly met): no real identity provider.\n";
const RUN = { ok: true, command: "node --test", exitCode: 0, stdout: "# tests 4\n# pass 4\n# fail 0\n", stderr: "" };

test("delivery is the eighth phase, after UAT, run by the Release Agent", () => {
  const index = PHASES.findIndex((phase) => phase.id === "release");
  assert.equal(PHASES[index - 1].id, "uat");
  assert.equal(PHASES[index].agent, "release");
  assert.equal(PHASES[index].loader, "load_release_workspace");
});

test("every earlier phase must be approved and its document must still match its baseline", () => {
  const { project, files } = fixture();
  const valid = validateDelivery({ projectId: "demo", project, files, notes: NOTES, run: RUN });
  assert.deepEqual(valid.errors, []);
  assert.equal(valid.baselines.length, 8);
  assert.deepEqual(valid.limitations, ["IS-002 (partly met)"]);

  const changed = validateDelivery({ projectId: "demo", project, files: { ...files, "projects/demo/docs/srs.md": "# edited\n" }, notes: NOTES, run: RUN });
  assert.ok(changed.errors.includes("docs/srs.md does not match its approved srs baseline"));
  const pending = validateDelivery({ projectId: "demo", project: { ...project, testing: { ...project.testing, status: "needs-review" } }, files, notes: NOTES, run: RUN });
  assert.ok(pending.errors.includes("testing is not approved; delivery needs every earlier phase approved"));
});

test("the notes name every limitation and open defect, and never claim a deployment", () => {
  const { project, files } = fixture();
  const base = { projectId: "demo", project, files, run: RUN };
  assert.ok(validateDelivery({ ...base, notes: NOTES.replace("- IS-002", "- the sign-in") }).errors.includes("Known limitations does not name IS-002 (partly met at UAT)"));
  assert.ok(validateDelivery({ ...base, notes: NOTES.replace("## How to run", "## Running") }).errors.includes('docs/release-notes.md has no "## How to run" section'));
  const withDefect = { ...files, "projects/demo/docs/defects.md": "### D-001 Typo\n\nSeverity: minor\nStatus: open\n" };
  assert.ok(validateDelivery({ ...base, files: withDefect, notes: NOTES }).errors.includes("Known limitations does not name open defect D-001"));
  assert.deepEqual(validateDelivery({ ...base, files: withDefect, notes: `${NOTES}- D-001 (minor): a typo.\n` }).openDefects, ["D-001 (minor, open)"]);
  const critical = { ...files, "projects/demo/docs/defects.md": "### D-001 Lost task\n\nSeverity: critical\nStatus: open\n" };
  assert.ok(validateDelivery({ ...base, files: critical, notes: `${NOTES}- D-001\n` }).errors.includes("D-001 is an open Critical defect; it blocks delivery"));
  assert.ok(validateDelivery({ ...base, notes: `${NOTES}\nDeployed: true\n` }).errors.includes("the notes claim a deployment; the pilot delivers source and docs only"));
  assert.ok(validateDelivery({ ...base, notes: NOTES, run: { ...RUN, ok: false } }).errors.includes("the tests do not pass at delivery"));
});

test("the delivery record lists baselines, acceptance, the test run, and a hashed file manifest", () => {
  const { project, files } = fixture();
  const validation = validateDelivery({ projectId: "demo", project, files, notes: NOTES, run: RUN });
  const manifest = packageManifest("demo", { ...files, "projects/demo/docs/release-verification.md": "old record" });
  assert.equal(manifest.some((file) => file.path === "docs/release-verification.md"), false);
  assert.deepEqual(manifest.find((file) => file.path === "src/app.mjs"), { path: "src/app.mjs", bytes: 22, sha256: hash("export const app = 1;\n") });
  const record = renderDeliveryRecord({ projectId: "demo", validation, manifest, run: RUN });
  assert.match(record, /Deployment: not executed/);
  assert.match(record, /\| srs \| docs\/srs\.md \| a{40} \| [0-9a-f]{64} \| yes \|/);
  assert.match(record, /UAT results met: 1\/2\. Not fully met: IS-002 \(partly met\)\./);
  assert.match(record, /Tests: 4, pass 4, fail 0/);
});

test("the Release Agent writes only its notes, sends no deploy request, and needs no approval prompt", async () => {
  assert.equal(assertReleasePath("demo", "projects/demo/docs/release-notes.md"), "projects/demo/docs/release-notes.md");
  assert.throws(() => assertReleasePath("demo", "projects/demo/docs/release-verification.md"));
  assert.throws(() => assertReleasePath("demo", "projects/demo/src/app.mjs"));
  assert.throws(() => assertNoDeployRequest("https://api.vercel.com/v13/deployments"), /No deploy request/);
  const tools = "agents/release/agent/tools";
  const names = await readdir(tools);
  for (const gone of ["deploy_application.ts", "prepare_release.ts", "verify_acceptance.ts"]) assert.equal(names.includes(gone), false, gone);
  for (const name of ["agent", "web_fetch", "web_search", "edit_file"]) assert.match(await readFile(`${tools}/${name}.ts`, "utf8"), /disableTool\(\)/);
  assert.equal((await readdir("agents/release/agent/channels")).includes("slack.ts"), false);
});

test("the delivery pull request carries a release gate card, and refuses a changed baseline", async () => {
  const pulls = [];
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const client = new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url, init = {}) => {
      const method = String(init.method ?? "GET").toUpperCase();
      const { pathname } = new URL(url);
      const body = init.body ? JSON.parse(init.body) : undefined;
      assertNoDeployRequest(url);
      if (method === "GET" && pathname.includes("/git/ref/heads/main")) return json({ object: { sha: "c".repeat(40) } });
      if (method === "GET" && pathname.includes("/git/ref/heads/")) return json({ message: "Not Found" }, 404);
      if (method === "GET" && pathname.includes("/git/commits/")) return json({ sha: "c".repeat(40), tree: { sha: "t" } });
      if (method === "GET" && pathname.includes("/contents/")) return json({ message: "Not Found" }, 404);
      if (method === "POST" && pathname.endsWith("/git/blobs")) return json({ sha: "b" });
      if (method === "POST" && pathname.endsWith("/git/trees")) return json({ sha: "t2" });
      if (method === "POST" && pathname.endsWith("/git/commits")) return json({ sha: "e".repeat(40) });
      if (method === "POST" && pathname.endsWith("/git/refs")) return json({ ref: body.ref, object: { sha: body.sha } });
      if (method === "PATCH" && pathname.includes("/git/refs/heads/")) return json({ object: { sha: body.sha } });
      if (method === "GET" && pathname.endsWith("/pulls")) return json([]);
      if (method === "POST" && pathname.endsWith("/pulls")) {
        pulls.push(body);
        return json({ html_url: "u", number: 150, head: { sha: "e".repeat(40) } });
      }
      return json({ message: `unhandled ${method} ${pathname}` }, 500);
    },
  });
  const { project, files: base } = fixture();
  const files = { ...base, "projects/demo/docs/defects.md": "### D-001 Typo\n\nSeverity: minor\nStatus: open\n" };
  const input = { projectId: "demo", baseBranch: "main", stamp: "20261130T000000Z", project, files, notes: NOTES, run: RUN };
  const opened = await openReleasePullRequest(client, { ...input, notes: `${NOTES}- D-001 (minor): a typo.\n` });
  assert.equal(opened.branch, "release/demo/20261130T000000Z");
  assert.equal(opened.deployed, false);
  const actions = opened.card.blocks.find((block) => block.type === "actions");
  assert.match(actions.block_id, /^gate:release:150:/);
  const card = JSON.stringify(opened.card);
  assert.match(card, /Approved baselines verified: 8\/8/);
  assert.match(card, /Known limitations: IS-002 \(partly met\), D-001 \(minor, open\)/);
  await assert.rejects(() => openReleasePullRequest(client, { ...input, notes: `${NOTES}- D-001\n`, files: { ...files, "projects/demo/docs/tor.md": "# changed\n" } }), /does not match its approved tor baseline/);
  assert.equal(pulls.length, 1);
});

test("only the steps of the project's own workflow are asked for", () => {
  // Plan #347: a step the project's workflow does not have is never required,
  // so a step added to the platform later cannot hold back a project that
  // began without it.
  const { project, files } = fixture();
  const all = checkBaselines(project, files, "demo").map((row) => row.block);
  // A workflow with two steps: only those two, in its order.
  const two = checkBaselines({ ...project, workflowDefinition: "prototype" }, files, "demo");
  assert.deepEqual(two.map((row) => row.block), ["implementation", "testing"]);
  assert.ok(two.every((row) => row.approved && row.matches));
  // The ISO workflow: every step before Release, as before.
  assert.deepEqual(checkBaselines({ ...project, workflowDefinition: "iso" }, files, "demo").map((row) => row.block), all);
  assert.equal(all.length, 8);
  // A project that names no valid workflow is checked against every step.
  assert.deepEqual(checkBaselines({ ...project, workflowDefinition: "no-such-workflow" }, files, "demo").map((row) => row.block), all);
  // Closure asks for Release as well, and still only for the workflow's own steps.
  assert.deepEqual(checkBaselines({ ...project, workflowDefinition: "iso" }, files, "demo", "closure").map((row) => row.block), [...all, "release"]);
  const errors = validateDelivery({ projectId: "demo", project: { ...project, workflowDefinition: "prototype", srs: { status: "none" } }, files, notes: NOTES, run: RUN }).errors;
  assert.equal(errors.some((error) => /srs is not approved/.test(error)), false, "a step outside the workflow is not required");
});
