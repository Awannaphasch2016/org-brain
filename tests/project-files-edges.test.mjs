// What stops a project from loading and which copy of an approved document
// is trusted (lib/project-files.mjs). Each repository here is a map of files
// per commit; nothing leaves the process.
import assert from "node:assert/strict";
import test from "node:test";
import { platformActors } from "../lib/authz.mjs";
import { sha256Bytes } from "../lib/baseline.mjs";
import { applyAgreedPlanHeader } from "../lib/plan-header.mjs";
import { classifyRef, loadApprovedDocument, loadApprovedPlan, loadApprovedTor, loadChangeControlSources, loadProjectFiles, writeLoadedFiles } from "../lib/project-files.mjs";

const USER = "U1";
const PROJECT = "demo";
const HEAD = "c".repeat(40);
const MERGE = "a".repeat(40);
const SRS_MERGE = "b".repeat(40);
const YAML = `projects/${PROJECT}/project.yaml`;
const TOR = "# TOR\nIS-001 keep\n";
const SRS = "# SRS\nFR-001\n";
const INPUT = { projectId: PROJECT, userId: USER, allowedUserIds: [USER] };

const block = (name, { path = `docs/${name}.md`, text, merge = MERGE, status = "approved" }) => `${name}:
  path: ${path}
  status: ${status}
  pullRequest: 3
  branch: null
  baseline:
    mergeCommit: ${merge}
    approvedAt: "2026-12-01T00:00:00Z"
    approvedBy: ${USER}
    sha256: ${sha256Bytes(Buffer.from(text))}
`;
const projectYaml = (blocks, { users = [USER], id = PROJECT, extra = "" } = {}) => `id: ${id}
title: Demo
status: active
${extra}${blocks}authorization:
  allowedSlackUserIds:
${users.map((user) => `    - ${user}`).join("\n")}
`;
const torYaml = (options) => projectYaml(block("tor", { text: TOR }), options);

// commits: { sha: { path: text or bytes } }. tree replaces the listed tree.
function repo({ commits, tree, origin }) {
  const reads = [];
  return {
    owner: "o",
    repo: "r",
    origin,
    reads,
    async request(method, path) {
      assert.equal(method, "GET", "loading only reads");
      reads.push(path);
      if (path === "/repos/o/r") return { default_branch: "main" };
      if (path === "/repos/o/r/git/ref/heads/main") return { object: { sha: HEAD } };
      if (path === "/repos/o/r/pulls/7") return { head: { sha: "not-a-commit" } };
      if (path.includes("/git/trees/")) {
        const files = commits[path.match(/trees\/([0-9a-f]+)/)[1]];
        return tree === undefined ? { tree: Object.keys(files).map((name) => ({ type: "blob", path: name })) } : tree;
      }
      const at = path.match(/\/contents\/(.+)\?ref=(.+)$/);
      const content = at && commits[at[2] === "main" ? HEAD : at[2]]?.[decodeURIComponent(at[1])];
      return content === undefined || content === null ? null : { encoding: "base64", content: Buffer.from(content).toString("base64") };
    },
  };
}
const load = (client, input = {}) => loadProjectFiles(client, { ...INPUT, ref: "main", ...input });
const stopped = (reason) => ({ denied: false, fetch: false, stop: true, reason, files: {} });

test("a ref is a pull request, a full commit or a branch; anything else is not found", () => {
  assert.deepEqual(classifyRef(" pull/12 "), { ok: true, kind: "pull", pullNumber: 12 });
  assert.deepEqual(classifyRef("A".repeat(40)), { ok: true, kind: "commit", sha: MERGE });
  assert.deepEqual(classifyRef("a".repeat(39)), { ok: true, kind: "branch", branch: "a".repeat(39) });
  for (const ref of [undefined, null, 7, "", " ", "pull/0", "pull/012", "a..b", "a//b", "/main", "main/", "a b", "main?x=1"]) {
    assert.deepEqual(classifyRef(ref), { ok: false, reason: "ref-not-found" }, String(ref));
  }
});

test("a branch or pull request that names no commit stops before any file is read", async () => {
  const client = repo({ commits: {} });
  assert.deepEqual(await load(client, { ref: "gone" }), stopped("ref-not-found"));
  assert.deepEqual(await load(client, { ref: "pull/7" }), stopped("ref-not-found"));
  assert.deepEqual(await load(client, { ref: "pull/8" }), stopped("ref-not-found"));
  assert.equal(client.reads.some((path) => path.includes("/contents/")), false);
});

test("a project that is missing, or whose files cannot be read as text, stops with its reason and no content", async () => {
  const bad = Buffer.from([0xff, 0xfe, 0x00]);
  assert.deepEqual(await load(repo({ commits: { [HEAD]: {} } })), stopped("project-not-found"));
  assert.deepEqual(await load(repo({ commits: { [HEAD]: { [YAML]: bad } } })), stopped("not-utf8"));
  assert.deepEqual(await load(repo({ commits: { [HEAD]: { [YAML]: torYaml(), [`projects/${PROJECT}/docs/tor.md`]: bad } } })), stopped("not-utf8"));
  assert.deepEqual(await load(repo({ commits: { [HEAD]: { [YAML]: torYaml() } } }), { projectId: "../secrets" }), stopped("path-refused"));
});

test("a file list that is cut short or unreadable is never taken as the whole project", async () => {
  const commits = { [HEAD]: { [YAML]: torYaml() } };
  assert.deepEqual(await load(repo({ commits, tree: { truncated: true, tree: [] } })), stopped("tree-truncated"));
  assert.deepEqual(await load(repo({ commits, tree: { tree: null } })), stopped("tree-unreadable"));
  assert.deepEqual(await load(repo({ commits, tree: null })), stopped("ref-not-found"));
  // A file listed but gone when read.
  assert.deepEqual(await load(repo({ commits, tree: { tree: [{ type: "blob", path: `projects/${PROJECT}/docs/tor.md` }] } })), stopped("project-not-found"));
});

test("only the project's own files load, not folders, other projects or a project whose name starts the same", async () => {
  const files = { [YAML]: torYaml(), [`projects/${PROJECT}/docs/tor.md`]: TOR };
  const tree = { tree: [null, { type: "blob" }, { type: "tree", path: `projects/${PROJECT}/docs` }, ...[...Object.keys(files), "README.md", `projects/${PROJECT}-two/project.yaml`].map((path) => ({ type: "blob", path }))] };
  const loaded = await load(repo({ commits: { [HEAD]: files }, tree }));
  assert.equal(loaded.sha, HEAD);
  assert.deepEqual(loaded.files, files);
});

test("the platform's own member list decides alone; any other list still needs the project's", async () => {
  const commits = { [HEAD]: { [YAML]: torYaml({ users: ["U9"] }) } };
  assert.equal((await load(repo({ commits }))).denied, true);
  assert.equal((await load(repo({ commits }), { allowedUserIds: platformActors([USER]) })).fetch, true);
  const other = repo({ commits });
  assert.equal((await load(other, { allowedUserIds: platformActors(["U9"]) })).denied, true);
  assert.deepEqual(other.reads, [], "a person outside the platform's list reads nothing");
});

test("a sandbox file that differs is kept and named; an equal or missing one is written", async () => {
  const sandbox = new Map([["same.md", "a"], ["edited.md", "mine"]]);
  const conflicts = await writeLoadedFiles({
    readTextFile: async ({ path }) => { if (!sandbox.has(path)) throw new Error("no such file"); return sandbox.get(path); },
    writeTextFile: async ({ path, content }) => { sandbox.set(path, content); },
  }, { "same.md": "a", "edited.md": "theirs", "new.md": "n" });
  assert.deepEqual(conflicts, ["edited.md"]);
  assert.deepEqual([...sandbox], [["same.md", "a"], ["edited.md", "mine"], ["new.md", "n"]]);
  assert.deepEqual(await writeLoadedFiles({}, undefined), []);
});

const TOR_PATH = `projects/${PROJECT}/docs/tor.md`;
const moved = (origin) => repo({ commits: { [HEAD]: { [YAML]: torYaml(), [TOR_PATH]: TOR }, [MERGE]: {} }, origin });

test("a document approved before the project moved is read from the platform's repository, when that records the same approval", async () => {
  const recorded = (yaml, text = TOR) => repo({ commits: { [HEAD]: { [YAML]: yaml }, [MERGE]: { [TOR_PATH]: text } } });
  const loaded = await loadApprovedTor(moved(recorded(torYaml())), INPUT);
  assert.deepEqual([loaded.stop, loaded.documentText, loaded.mergeCommit], [false, TOR, MERGE]);

  const refused = {
    "no other repository": undefined,
    "another merge commit": recorded(projectYaml(block("tor", { text: TOR, merge: SRS_MERGE }))),
    "another hash": recorded(projectYaml(block("tor", { text: "other" }))),
    "another path": recorded(projectYaml(block("tor", { text: TOR, path: "docs/old.md" }))),
    "not approved there": recorded(projectYaml(block("tor", { text: TOR, status: "none" }))),
    "other text at the merge": recorded(torYaml(), "changed"),
    "no project there": repo({ commits: { [HEAD]: {} } }),
  };
  for (const [why, origin] of Object.entries(refused)) {
    const result = await loadApprovedTor(moved(origin), INPUT);
    assert.deepEqual([result.stop, result.reason, result.files], [true, "tor-hash-mismatch", {}], why);
  }
});

test("a copied project's earlier approval is read under the project it was copied from", async () => {
  const sourceYaml = "projects/source/project.yaml";
  const origin = repo({ commits: { [HEAD]: { [sourceYaml]: torYaml({ id: "source" }) }, [MERGE]: { "projects/source/docs/tor.md": TOR } } });
  const client = repo({ commits: { [HEAD]: { [YAML]: torYaml({ extra: "seed:\n  project: source\n" }), [TOR_PATH]: TOR }, [MERGE]: {} }, origin });
  assert.equal((await loadApprovedTor(client, INPUT)).documentText, TOR);
});

test("the block to load can be chosen from the project itself", async () => {
  const client = repo({ commits: { [HEAD]: { [YAML]: torYaml(), [TOR_PATH]: TOR }, [MERGE]: { [TOR_PATH]: TOR } } });
  const seen = [];
  const loaded = await loadApprovedDocument(client, { ...INPUT, block: (project) => (seen.push(project.id), "tor") });
  assert.deepEqual(seen, [PROJECT]);
  assert.equal(loaded.documentPath, TOR_PATH);
});

test("an approved plan loads with its agreed stamp, and is paused when it changed after approval", async () => {
  const path = `projects/${PROJECT}/docs/project-plan.md`;
  const merged = "# Plan\nStatus: draft\n\n| Version | Date | By | Note |\n| --- | --- | --- | --- |\n";
  const stamped = applyAgreedPlanHeader(merged, { agreedOn: "2026-12-01T00:00:00Z" });
  const yaml = projectYaml(block("tor", { text: TOR }) + block("projectPlan", { path: "docs/project-plan.md", text: stamped }));
  const planAt = (head) => loadApprovedPlan(repo({ commits: { [HEAD]: { [YAML]: yaml, [path]: head }, [MERGE]: { [path]: merged } } }), INPUT);
  const loaded = await planAt(stamped);
  assert.deepEqual([loaded.stop, loaded.paused, loaded.documentText], [false, false, stamped]);
  const changed = await planAt(`${stamped}\nNew scope\n`);
  assert.deepEqual([changed.stop, changed.paused, changed.reason, changed.documentText], [false, true, "projectPlan-hash-mismatch", undefined]);
});

test("change control needs both baselines, reads the trace table of the SRS's merge, and takes a missing table as empty", async () => {
  const srsPath = `projects/${PROJECT}/docs/srs.md`;
  const tracePath = `projects/${PROJECT}/docs/traceability.md`;
  const sources = ({ status = "approved", merged = {} } = {}) => {
    const yaml = projectYaml(block("tor", { text: TOR }) + block("srs", { text: SRS, merge: SRS_MERGE, status }));
    return loadChangeControlSources(repo({ commits: {
      [HEAD]: { [YAML]: yaml, [TOR_PATH]: TOR, [srsPath]: SRS, [tracePath]: "edited later" },
      [MERGE]: { [TOR_PATH]: TOR },
      [SRS_MERGE]: { [srsPath]: SRS, ...merged },
    } }), INPUT);
  };
  assert.equal((await sources({ status: "none" })).reason, "srs-not-approved");
  assert.equal((await sources({ merged: { [tracePath]: "as approved" } })).traceabilityText, "as approved");
  const without = await sources();
  assert.deepEqual([without.stop, without.traceabilityText, without.srsText, without.torText], [false, "", SRS, TOR]);
  assert.equal((await sources({ merged: { [tracePath]: Buffer.from([0xff]) } })).reason, "not-utf8");
});
