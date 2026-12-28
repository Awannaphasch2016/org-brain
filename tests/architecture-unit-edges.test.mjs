import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { architectureStepRun, architectureVerificationNote, commitArchitectureDraft, openVerifiedArchitecturePullRequest, readArchitectureDraft, readPreviousArchitectureDraft } from "../lib/architecture-unit.mjs";
import { GithubClient } from "../lib/github.mjs";
import { checkDeclarations } from "../scripts/check-derivatives.mjs";

const SHA = "a".repeat(40);

// A repository that serves the given files at any ref, and records each call.
function repo({ files = {}, pull = null, openPulls = [] } = {}) {
  const calls = [];
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const client = new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url, init = {}) => {
      const { pathname, searchParams } = new URL(url);
      const path = decodeURIComponent(pathname);
      calls.push({ method: init.method ?? "GET", path, ref: searchParams.get("ref") });
      const file = path.match(/\/contents\/(.+)$/)?.[1];
      if (file) return files[file] == null ? json({ message: "Not Found" }, 404) : json({ type: "file", encoding: "base64", content: Buffer.from(files[file]).toString("base64") });
      if (/\/pulls\/\d+$/.test(path)) return json(pull);
      if (path.endsWith("/pulls")) return json(openPulls);
      return json({ message: `unhandled ${path}` }, 500);
    },
  });
  return { client, calls };
}

const BRANCH = "arch/demo/20261201T000000Z";

test("a draft is committed only to the project's own dated architecture branch, and only with text", async () => {
  const { client, calls } = repo();
  const commit = (over) => commitArchitectureDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, architecture: "# Introduction", openItems: "", ...over });
  for (const branch of ["main", "arch/other/20261201T000000Z", "arch/demo/latest", `${BRANCH}/more`, `x/${BRANCH}`, undefined]) {
    await assert.rejects(commit({ branch }), { message: `not an architecture draft branch for demo: ${branch}` });
  }
  for (const architecture of [undefined, "", " \n"]) await assert.rejects(commit({ architecture }), { message: "the draft has no docs/architecture.md" });
  assert.deepEqual(calls, []);
});

test("no pull request is opened from another branch or for a unit without a scored draft", async () => {
  const { client, calls } = repo();
  const open = (over) => openVerifiedArchitecturePullRequest(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, result: { status: "failed", rounds: [] }, rubricMarkdown: "", ...over });
  await assert.rejects(open({ branch: "main" }), { message: "not an architecture draft branch for demo: main" });
  await assert.rejects(open(), /^Error: Refusing to open the architecture pull request: /);
  assert.deepEqual(calls, []);
});

test("a draft is not read without project.yaml or before the SRS is approved", async () => {
  const missing = repo();
  assert.deepEqual(await readArchitectureDraft(missing.client, { projectId: "demo", ref: SHA }), { ok: false, errors: [`projects/demo/project.yaml is not at ${SHA}`], material: "" });
  const pending = repo({ files: { "projects/demo/project.yaml": "id: demo\nsrs:\n  path: docs/srs.md\n  status: draft\n" } });
  assert.deepEqual(await readArchitectureDraft(pending.client, { projectId: "demo", ref: SHA }), { ok: false, errors: ["the architecture is blocked: the SRS is not approved"], material: "" });
});

test("a revision starts from the files that exist at the pull request's head commit", async () => {
  const { client, calls } = repo({
    pull: { head: { ref: BRANCH, sha: SHA } },
    files: { "projects/demo/docs/architecture.md": "# Introduction\n", "projects/demo/open-items.md": "# Open items: demo\n", "projects/demo/docs/srs.md": "not part of the draft" },
  });
  assert.deepEqual(await readPreviousArchitectureDraft(client, { projectId: "demo", pullNumber: 7 }), {
    pullNumber: 7,
    branch: BRANCH,
    commit: SHA,
    files: { "projects/demo/docs/architecture.md": "# Introduction\n", "projects/demo/open-items.md": "# Open items: demo\n" },
  });
  assert.deepEqual([...new Set(calls.filter((call) => call.path.includes("/contents/")).map((call) => call.ref))], [SHA]);
});

test("a pull request of another project or another step is not a draft to revise", async () => {
  for (const ref of ["arch/demo-two/20261201T000000Z", "srs/demo/20261201T000000Z", undefined]) {
    const { client, calls } = repo({ pull: { head: { ref, sha: SHA } } });
    await assert.rejects(readPreviousArchitectureDraft(client, { projectId: "demo", pullNumber: 7 }), { message: "#7 is not an architecture pull request for demo" });
    assert.equal(calls.length, 1, "no file is read");
  }
});

test("a new step run needs a valid time stamp for its branch", async () => {
  const { client } = repo();
  assert.deepEqual(await architectureStepRun(client, { projectId: "demo", stamp: "20261201T000000Z" }), { branch: BRANCH, pullNumber: null });
  await assert.rejects(architectureStepRun(client, { projectId: "demo", stamp: "today" }), { message: "invalid stamp: today" });
});

test("the card says when there are no scores, and counts an unscored criterion as below the threshold", () => {
  assert.equal(architectureVerificationNote({ status: "failed", rounds: [] }), "Independent verification: no scores (failed)");
  const note = architectureVerificationNote({ status: "escalated", rounds: [{ scores: [{ criterion: "a", score: 8, passed: true }, { criterion: "b", score: null, passed: false }] }] });
  assert.deepEqual(note.split("\n").slice(0, 2), ["Independent verification after 1 round(s): 1/2 criteria at 8 or more", "Below 8: b not scored"]);
});

test("declaration drift is reported both ways, through re-exports, and for a module that is gone", () => {
  const root = mkdtempSync(join(tmpdir(), "derivatives-"));
  try {
    const files = {
      "lib/a.mjs": 'export const kept = 1;\nexport function added() {}\nexport * from "./b.mjs";\n',
      "lib/a.d.mts": 'export const kept: number;\nexport const removed: number;\nexport * from "./b.mjs";\n',
      "lib/b.mjs": 'export const shared = 1;\nexport * from "./a.mjs";\n',
      "lib/b.d.mts": 'export const shared: number;\nexport * from "./a.mjs";\n',
      "lib/gone.d.mts": "export const x: number;\n",
      "lib/same.mjs": "export const x = 1;\n",
      "lib/same.d.mts": "export interface Shape {}\nexport const x: number;\n",
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    assert.deepEqual(checkDeclarations(root, ["lib/a.d.mts", "lib/gone.d.mts", "lib/same.d.mts", "web/other.d.mts"]), [
      "lib/a.d.mts: does not declare added, which lib/a.mjs exports.",
      "lib/a.d.mts: declares removed, which lib/a.mjs does not export.",
      "lib/gone.d.mts: declares a module that does not exist (lib/gone.mjs).",
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
