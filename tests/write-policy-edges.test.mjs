// What a phase agent may write in its sandbox (lib/write-policy.mjs): paths
// that try to leave the project, and what allowSrc does and does not open.
import assert from "node:assert/strict";
import test from "node:test";
import { assessWrite, SPECIFICATION_DOCS, toWorkspaceRelative } from "../lib/write-policy.mjs";

const allowed = (path, options) => assessWrite(path, options).allowed;

test("a path is resolved inside the workspace, or refused with the reason", () => {
  for (const path of ["/workspace/projects/demo/docs/srs.md", " projects\\demo\\docs\\srs.md ", "projects//demo/./docs/x/../srs.md"]) assert.deepEqual(toWorkspaceRelative(path), { ok: true, relative: "projects/demo/docs/srs.md" }, path);
  const refused = [["", "path is empty"], ["  ", "path is empty"], [null, "path is empty"], ["/etc/passwd", "absolute paths outside /workspace are refused"], ["/workspaces/projects/demo", "absolute paths outside /workspace are refused"], ["file:///workspace/a", "writes outside /workspace are refused"], ["~/a", "writes outside /workspace are refused"], ["$HOME/a", "writes outside /workspace are refused"], ["a/../../b", "path escapes the workspace"], ["/workspace/../etc/passwd", "path escapes the workspace"], ["..\\secrets", "path escapes the workspace"]];
  for (const [path, reason] of refused) assert.deepEqual(toWorkspaceRelative(path), { ok: false, reason }, String(path));
});

test("dots in a path cannot reach a protected place through an allowed one", () => {
  assert.deepEqual(assessWrite("projects/demo/docs/../../../knowledge/rules.md"), { allowed: false, reason: "reusable knowledge is immutable at runtime" });
  assert.deepEqual(assessWrite("projects/../fixtures/a.md"), { allowed: false, reason: "fixtures are not writable project baselines" });
  assert.equal(allowed("projects/demo/src/../project.yaml", { allowSrc: true }), false);
  assert.equal(allowed("projects/demo/src/../docs/tor.md", { allowSrc: true }), false);
});

test("an allowed write names the resolved path", () => {
  assert.deepEqual(assessWrite("/workspace/projects/demo/docs/./srs.md"), { allowed: true, relative: "projects/demo/docs/srs.md" });
});

test("only a document on the list, directly in docs/ of a well-named project, is writable", () => {
  for (const path of ["projects/demo/docs/deep/srs.md", "projects/demo/srs.md", "projects/demo/docs/other.md", "projects/Demo/docs/srs.md", "projects/-demo/docs/srs.md", "projects/demo", "other/demo/docs/srs.md"]) assert.equal(allowed(path), false, path);
  assert.equal(allowed("projects/demo/docs/traceability.md"), false);
  assert.equal(allowed("projects/demo/docs/traceability.md", { allowedDocs: SPECIFICATION_DOCS }), true);
});

test("allowSrc opens the code, its tests and two files, and nothing else", () => {
  const code = ["src/main.ts", "tests/a/main.test.ts", "ci.json", "package.json"].map((path) => `projects/demo/${path}`);
  for (const path of code) {
    assert.equal(allowed(path, { allowSrc: true }), true, path);
    assert.equal(allowed(path), false, `${path} without allowSrc`);
  }
  for (const path of ["project.yaml", "intake/tor-source.md", "docs/tor.md", "docs/project-plan.md", "src", "srcs/main.ts", "sub/package.json"]) assert.equal(allowed(`projects/demo/${path}`, { allowSrc: true }), false, path);
});

test("listing the ToR or the plan as an allowed document does not replace its write grant", () => {
  for (const doc of ["tor.md", "project-plan.md"]) assert.equal(allowed(`projects/demo/docs/${doc}`, { allowedDocs: [doc], sandboxDraft: true }), false, doc);
  assert.equal(allowed("projects/demo/docs/tor.md", { torGrant: { agent: "tor", projectId: "demo" }, sandboxDraft: true }), true);
  assert.equal(allowed("projects/other/docs/tor.md", { torGrant: { agent: "tor", projectId: "demo" }, sandboxDraft: true }), false);
});
