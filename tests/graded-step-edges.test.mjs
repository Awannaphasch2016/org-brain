// The limits of a graded step: which files leave the sandbox, which are
// removed from it, and what a round's commit holds.
import assert from "node:assert/strict";
import test from "node:test";
import { branchPrefixFor, BUILD_LIMITS, commitStepVersion, gitBlobSha, gradedStep, proposedDecisions, readStepFiles, readStepFilesAt, writeStepFiles } from "../lib/graded-step.mjs";

const DOC = "projects/demo/docs/uiux-design.md";
const SCREEN = "projects/demo/design/screens.html";

function sandboxWith(files, listed = Object.keys(files)) {
  const commands = [];
  const written = [];
  return {
    commands,
    written,
    run: async ({ command }) => (commands.push(command), { stdout: listed.join("\n") }),
    readTextFile: async ({ path }) => {
      if (!(path in files)) throw new Error("no such file");
      return files[path];
    },
    writeTextFile: async (file) => written.push(file),
  };
}

// A repository with files on named refs, which keeps every write.
function repository(refs) {
  const writes = [];
  const client = {
    owner: "o",
    repo: "r",
    async request(method, path, { body } = {}) {
      if (method !== "GET") {
        writes.push({ method, path, body });
        return { sha: `sha-${writes.length}`, object: { sha: "d".repeat(40) } };
      }
      const tree = path.match(/\/git\/trees\/([^?]+)\?recursive=1$/);
      if (tree) {
        const files = refs[decodeURIComponent(tree[1])];
        return files ? { tree: Object.entries(files).map(([file, content]) => ({ type: "blob", path: file, sha: gitBlobSha(content) })) } : null;
      }
      const content = path.match(/\/contents\/(.+)\?ref=(.+)$/);
      if (content) return { encoding: "base64", content: Buffer.from(refs[content[2]][decodeURIComponent(content[1])], "utf8").toString("base64") };
      if (path.includes("/git/ref/heads/")) return refs[path.split("/git/ref/heads/")[1]] ? { object: { sha: "c".repeat(40) } } : null;
      if (path.includes("/git/commits/")) return { tree: { sha: "base-tree" } };
      return [];
    },
  };
  const treeWritten = () => writes.find((write) => write.path.endsWith("/git/trees"))?.body.tree.map((entry) => ({ path: entry.path, removed: entry.sha === null }));
  return { client, writes, treeWritten };
}

test("an unknown step and an unsafe project id are refused before anything runs", async () => {
  assert.throws(() => gradedStep("planning"), /not a graded step: planning/);
  assert.throws(() => branchPrefixFor("uiux", "demo;rm"), /invalid project id: demo;rm/);
  const sandbox = sandboxWith({});
  await assert.rejects(readStepFiles(sandbox, { projectId: "../x", step: "uiux" }), /invalid project id/);
  assert.deepEqual(sandbox.commands, []);
});

test("built text files are read, dependencies left out, and files that are not text are named as skipped", async () => {
  const sandbox = sandboxWith({ [DOC]: "# Design", [SCREEN]: "<html>" }, [`./${SCREEN}`, "/workspace/projects/demo/design/logo.png", "projects/demo/design/node_modules/a/index.js", "projects/demo/design/gone.css", ""]);
  assert.deepEqual(await readStepFiles(sandbox, { projectId: "demo", step: "uiux" }), {
    files: [{ path: DOC, content: "# Design" }, { path: SCREEN, content: "<html>" }],
    skipped: ["projects/demo/design/logo.png"],
  });
});

test("a step at the size limit is read, and one character or one file more is refused", async () => {
  const read = (files) => readStepFiles(sandboxWith(files, Object.keys(files).filter((path) => path !== DOC)), { projectId: "demo", step: "uiux" });
  assert.equal((await read({ [DOC]: "a".repeat(BUILD_LIMITS.bytes) })).files.length, 1);
  await assert.rejects(read({ [DOC]: "a".repeat(BUILD_LIMITS.bytes), [SCREEN]: "b" }), /UI\/UX design is too large to commit: 2 files and 1500001 bytes/);
  const many = (count) => Object.fromEntries(Array.from({ length: count }, (_, index) => [`projects/demo/design/${index}.html`, "x"]));
  assert.equal((await read(many(BUILD_LIMITS.files))).files.length, BUILD_LIMITS.files);
  await assert.rejects(read(many(BUILD_LIMITS.files + 1)), /too large to commit: 201 files/);
});

test("writing a version removes only the built files it no longer has", async () => {
  const sandbox = sandboxWith({});
  const files = [{ path: SCREEN, content: "<html>" }];
  const removed = await writeStepFiles(sandbox, { projectId: "demo", step: "uiux", files, current: [DOC, SCREEN, "projects/demo/design/old.html", "projects/other/design/x.html"] });
  assert.deepEqual(removed, ["projects/demo/design/old.html"]);
  assert.deepEqual(sandbox.commands, ["rm -f -- 'projects/demo/design/old.html'"]);
  assert.deepEqual(sandbox.written, files);
});

test("a file name with a quote is removed under its own name", async () => {
  const sandbox = sandboxWith({});
  await writeStepFiles(sandbox, { projectId: "demo", step: "uiux", files: [], current: ["projects/demo/design/it's.html"] });
  assert.deepEqual(sandbox.commands, ["rm -f -- 'projects/demo/design/it'\\''s.html'"]);
});

test("a path that climbs out of the project is never removed", async () => {
  const sandbox = sandboxWith({});
  await assert.rejects(writeStepFiles(sandbox, { projectId: "demo", step: "uiux", files: [], current: ["projects/demo/design/../../other/a.html"] }), /refusing path outside projects\/demo\//);
  assert.deepEqual(sandbox.commands, []);
});

test("a kept version is read back without the grading report or other steps' files", async () => {
  const { client } = repository({ kept: { [SCREEN]: "<html>", [DOC]: "# Design", "projects/demo/docs/uiux-grading.md": "scores", "projects/demo/docs/srs.md": "# Spec", "projects/other/design/a.html": "x" } });
  assert.deepEqual(await readStepFilesAt(client, { projectId: "demo", step: "uiux", ref: "kept" }), [{ path: SCREEN, content: "<html>" }, { path: DOC, content: "# Design" }]);
});

const COMMIT = { projectId: "demo", step: "uiux", baseBranch: "main", branch: "uiux/demo/run-1", message: "round 1" };

test("a commit holds what changed and deletes the built files the version dropped", async () => {
  const repo = repository({ "uiux/demo/run-1": { [DOC]: "same", [SCREEN]: "old", "projects/demo/design/dropped.html": "x" } });
  await commitStepVersion(repo.client, {
    ...COMMIT,
    files: [{ path: DOC, content: "same" }, { path: SCREEN, content: "new" }],
    previous: [DOC, SCREEN, "projects/demo/design/dropped.html", "projects/demo/design/never-committed.html"],
  });
  assert.deepEqual(repo.treeWritten(), [{ path: SCREEN, removed: false }, { path: "projects/demo/design/dropped.html", removed: true }]);
});

test("the first version on a new branch gets a commit even when it matches the base", async () => {
  const repo = repository({ main: { [DOC]: "same" } });
  await commitStepVersion(repo.client, { ...COMMIT, files: [{ path: DOC, content: "same" }] });
  assert.deepEqual(repo.treeWritten(), [{ path: DOC, removed: false }]);
});

test("a version without files is refused, with nothing written", async () => {
  const repo = repository({});
  await assert.rejects(commitStepVersion(repo.client, { ...COMMIT, files: [] }), /the UI\/UX design has no files to commit/);
  assert.deepEqual(repo.writes, []);
});

test("proposed decisions stop at the next section and at thirty entries of 300 characters", () => {
  const items = Array.from({ length: 35 }, (_, index) => `- D-${index + 1} Proposed ${"x".repeat(400)}`);
  const long = proposedDecisions(["## Decision register", ...items].join("\n"));
  assert.equal(long.length, 30);
  assert.ok(long.every((entry) => entry.length === 300));
  assert.deepEqual(proposedDecisions("## Decision register\n### Open\n1. D-1 Proposed\n## Risks\n- R-1 Proposed\n"), ["D-1 Proposed"]);
});
