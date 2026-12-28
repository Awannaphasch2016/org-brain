// Safety tests for the write rules the planning and project-planner phase
// agents rely on: assessWrite with a plan grant (lib/write-policy.mjs), the
// planning agent's write_file and edit_file, and openPlanDraft / planSha256
// (lib/plan-draft.mjs). Each test pins one refusal or one allowance; cases
// already pinned in plan-guard, draft-write, prototype1 and project-planner
// tests are not repeated here.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { openPlanDraft, planSha256 } from "../lib/plan-draft.mjs";
import { assessWrite, toWorkspaceRelative } from "../lib/write-policy.mjs";

const planGrant = { agent: "project-planner", projectId: "demo", branchPrefix: "project-plan/demo/" };
const planBranch = "project-plan/demo/20261114T080000Z";
const torGrant = { agent: "tor", projectId: "demo", branchPrefix: "tor/demo/" };

function planWrite(path, overrides = {}) {
  return assessWrite(path, { planGrant, branch: planBranch, ...overrides });
}

function refused(decision, label) {
  assert.equal(decision.allowed, false, label);
  assert.equal(typeof decision.reason, "string", label);
  assert.notEqual(decision.reason, "", label);
}

// --- the plan grant: where it lets a phase agent write ---------------------

test("a plan grant allows each of the four plan files at projects/<grant project>/docs/", () => {
  for (const name of ["project-plan.md", "plan-elicitation-log.md", "plan-feedback.md", "project-plan-validation.md"]) {
    const decision = planWrite(`projects/demo/docs/${name}`);
    assert.deepEqual(decision, { allowed: true, relative: `projects/demo/docs/${name}` }, name);
  }
});

test("a plan grant does not let a plan file nested in another project's folder pass as the grant's project", () => {
  // The plan guard falls back to the grant's project when the path names
  // none, so these were once allowed as if they were projects/demo/.
  for (const path of [
    "projects/other/projects/demo/docs/project-plan.md",
    "projects/other/nested/docs/project-plan.md",
    "/workspace/projects/other/nested/docs/plan-feedback.md",
  ]) {
    refused(planWrite(path), path);
  }
});

test("a plan grant does not let a plan file be written outside the project's docs/ folder", () => {
  for (const path of [
    "projects/demo/src/docs/project-plan.md",
    "projects/demo/tests/docs/project-plan.md",
    "projects/demo/nested/docs/plan-elicitation-log.md",
  ]) {
    refused(planWrite(path), path);
  }
});

test("a nested TOR copy in another project's folder is refused even with a TOR grant", () => {
  for (const options of [{ torGrant, branch: "tor/demo/20261129T000000Z" }, { torGrant, sandboxDraft: true }]) {
    refused(assessWrite("projects/other/nested/docs/tor.md", options));
    refused(assessWrite("projects/other/projects/demo/docs/tor.md", options));
  }
});

test("a plan grant does not open the TOR, project.yaml, src/ or another phase's drafts", () => {
  for (const path of [
    "projects/demo/docs/tor.md",
    "projects/demo/project.yaml",
    "projects/demo/src/index.ts",
    "projects/demo/intake/tor-source.md",
    "projects/demo/docs/feature-issues.md",
    "projects/demo/docs/architecture.md",
  ]) {
    refused(planWrite(path), path);
  }
});

test("a plan grant for one project refuses the same plan file in another project", () => {
  refused(planWrite("projects/other/docs/project-plan.md"));
  refused(planWrite("projects/other/docs/project-plan.md", { branch: "project-plan/other/20261114T080000Z" }));
});

test("a plan grant is refused when it was issued to another phase agent", () => {
  refused(planWrite("projects/demo/docs/project-plan.md", { planGrant: { ...planGrant, agent: "tor" } }));
  refused(planWrite("projects/demo/docs/project-plan.md", { planGrant: { ...planGrant, agent: "planning" } }));
});

test("plan files are refused with no grant at all, in the sandbox and on a branch", () => {
  refused(assessWrite("projects/demo/docs/project-plan.md", { branch: planBranch }));
  refused(assessWrite("projects/demo/docs/project-plan.md", { sandboxDraft: true }));
});

// --- the plan grant: which branch ------------------------------------------

test("a plan write outside the sandbox needs a branch under the grant's own prefix", () => {
  for (const branch of [
    undefined,
    "",
    "main",
    "project-plan/demox/20261114T080000Z",
    "project-plan/other/20261114T080000Z",
    "Project-Plan/demo/20261114T080000Z",
    "project-plan/demo",
    "x/project-plan/demo/20261114T080000Z",
  ]) {
    refused(planWrite("projects/demo/docs/project-plan.md", { branch }), String(branch));
  }
});

test("a plan branch that climbs out with .. is refused even under the right prefix", () => {
  refused(planWrite("projects/demo/docs/project-plan.md", { branch: "project-plan/demo/../other/x" }));
  refused(planWrite("projects/demo/docs/project-plan.md", { branch: "project-plan/demo/a..b" }));
});

test("a plan grant with an empty branch prefix allows no branch", () => {
  const grant = { ...planGrant, branchPrefix: "" };
  refused(planWrite("projects/demo/docs/project-plan.md", { planGrant: grant, branch: "anything" }));
  refused(planWrite("projects/demo/docs/project-plan.md", { planGrant: grant, branch: "" }));
});

// --- path normalisation ------------------------------------------------------

test("a .. that climbs from the grant's project into another project is judged as the other project", () => {
  refused(planWrite("projects/demo/docs/../../other/docs/project-plan.md"));
  assert.deepEqual(
    planWrite("projects/other/docs/../../demo/docs/project-plan.md"),
    { allowed: true, relative: "projects/demo/docs/project-plan.md" },
  );
});

test("backslash separators are judged as forward slashes, so they cannot hide another project", () => {
  refused(planWrite("projects\\other\\docs\\project-plan.md"));
  refused(planWrite("projects\\demo\\..\\other\\docs\\project-plan.md"));
});

test("percent-encoded separators are not decoded, so the path does not reach a writable doc", () => {
  for (const path of [
    "projects/demo%2fdocs%2fproject-plan.md",
    "projects%2fdemo/docs/project-plan.md",
    "projects/demo/docs/..%2f..%2fother/docs/project-plan.md",
    "projects/demo/docs/project-plan.md%00",
  ]) {
    refused(planWrite(path), path);
  }
});

test("upper-case project ids and file names do not match a plan file", () => {
  refused(planWrite("projects/Demo/docs/project-plan.md", { planGrant: { ...planGrant, projectId: "Demo" } }));
  refused(planWrite("projects/demo/docs/PROJECT-PLAN.md"));
  refused(planWrite("projects/demo/DOCS/project-plan.md"));
});

test("empty and non-string paths are refused as empty", () => {
  for (const path of ["", "   ", null, undefined, 42, {}]) {
    assert.deepEqual(assessWrite(path, { planGrant, branch: planBranch }), { allowed: false, reason: "path is empty" }, String(path));
  }
});

test("home, file URL and absolute paths outside /workspace are refused before any project rule", () => {
  for (const [path, reason] of [
    ["~/projects/demo/docs/project-plan.md", "writes outside /workspace are refused"],
    ["$HOME/projects/demo/docs/project-plan.md", "writes outside /workspace are refused"],
    ["file:///workspace/projects/demo/docs/project-plan.md", "writes outside /workspace are refused"],
    ["/etc/projects/demo/docs/project-plan.md", "absolute paths outside /workspace are refused"],
    ["/workspace", "absolute paths outside /workspace are refused"],
    ["/workspace/../projects/demo/docs/project-plan.md", "path escapes the workspace"],
  ]) {
    assert.deepEqual(planWrite(path), { allowed: false, reason }, path);
  }
});

test("the workspace root itself is not a writable target", () => {
  assert.deepEqual(toWorkspaceRelative("/workspace/"), { ok: true, relative: "" });
  refused(planWrite("/workspace/"));
  refused(planWrite("."));
});

// --- the planning phase agent's write_file and edit_file --------------------

async function planningToolSource(tool) {
  return readFile(new URL(`../agents/planning/agent/tools/${tool}.ts`, import.meta.url), "utf8");
}

function allowedDocsIn(source) {
  const match = source.match(/const allowedDocs = (\[[^\]]*\]);/);
  assert.ok(match, "allowedDocs is a literal array");
  return JSON.parse(match[1]);
}

test("the planning agent's write_file and edit_file allow the same three drafts", async () => {
  const write = allowedDocsIn(await planningToolSource("write_file"));
  const edit = allowedDocsIn(await planningToolSource("edit_file"));
  assert.deepEqual(write, edit);
  assert.deepEqual([...write].sort(), ["_analysis.md", "feature-issues.md", "issues-validation.md"]);
});

test("the planning agent's write_file and edit_file check the path the eve tool writes, and refuse before writing", async () => {
  // eve's write_file takes input.filePath and edit_file takes input.path.
  for (const [tool, field, executor] of [["write_file", "filePath", "writeFile"], ["edit_file", "path", "editFile"]]) {
    const source = await planningToolSource(tool);
    const check = source.indexOf(`assessWrite(input.${field}, { allowedDocs })`);
    const refuse = source.indexOf("if (!decision.allowed) throw new Error(decision.reason);");
    const run = source.indexOf(`${executor}.execute(input, ctx)`);
    assert.ok(check >= 0, `${tool} checks input.${field}`);
    assert.ok(check < refuse && refuse < run, `${tool} refuses before it writes`);
  }
});

test("with the planning agent's drafts list, only its three drafts at projects/<id>/docs/ are writable", async () => {
  const allowedDocs = allowedDocsIn(await planningToolSource("write_file"));
  for (const name of allowedDocs) {
    assert.equal(assessWrite(`projects/demo/docs/${name}`, { allowedDocs }).allowed, true, name);
  }
  for (const path of [
    "projects/demo/docs/srs.md",
    "projects/demo/docs/tor.md",
    "projects/demo/docs/project-plan.md",
    "projects/demo/docs/plan-feedback.md",
    "projects/demo/docs/sub/feature-issues.md",
    "projects/demo/feature-issues.md",
    "projects/demo/src/feature-issues.md",
    "projects/demo/project.yaml",
    "projects/demo/docs/Feature-Issues.md",
    "knowledge/feature-issues.md",
    "fixtures/demo/docs/feature-issues.md",
    "docs/feature-issues.md",
  ]) {
    refused(assessWrite(path, { allowedDocs }), path);
  }
});

// --- openPlanDraft and planSha256 -------------------------------------------

const noFetchClient = {
  owner: "o",
  repo: "r",
  async request() {
    throw new Error("fetched");
  },
};

test("openPlanDraft refuses a branch that is not under project-plan/<its own project>/ before any GitHub call", async () => {
  for (const branch of [
    undefined,
    null,
    "",
    "project-plan/other/20261114T080000Z",
    "project-plan/demox/20261114T080000Z",
    "project-plan/demo",
    "Project-Plan/demo/20261114T080000Z",
  ]) {
    await assert.rejects(
      () => openPlanDraft(noFetchClient, { projectId: "demo", branch, plan: "", tor: "", elicitationLog: "", grant: planGrant }),
      /branch prefix is project-plan\//,
      String(branch),
    );
  }
});

test("openPlanDraft with no project id refuses before any GitHub call", async () => {
  await assert.rejects(
    () => openPlanDraft(noFetchClient, { branch: planBranch, plan: "", tor: "", elicitationLog: "", grant: planGrant }),
    /branch prefix is project-plan\//,
  );
});

test("planSha256 is the SHA-256 of the UTF-8 bytes, as hex", () => {
  assert.equal(planSha256(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  const text = "# แผนโครงการ — ä\n";
  assert.equal(planSha256(text), createHash("sha256").update(Buffer.from(text, "utf8")).digest("hex"));
  assert.match(planSha256(text), /^[0-9a-f]{64}$/);
});

test("planSha256 tells apart texts that differ only in line endings or a trailing newline", () => {
  const hashes = new Set([planSha256("plan\n"), planSha256("plan\r\n"), planSha256("plan")]);
  assert.equal(hashes.size, 3);
});
