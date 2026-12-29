// A project's own repository, its checks and its database: refusals and
// boundaries (lib/project-repository.mjs, scripts/project-repo-check.mjs,
// lib/neon-projects.mjs), and what the vocabulary lint skips.
import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { failuresFromAnnotations } from "../lib/check-failures.mjs";
import { branchConnection, ensureNeonProject, neonClient, provisionDatabase } from "../lib/neon-projects.mjs";
import { projectsSettings, repositoryFor, repositoryPointer, withRepositoryPointer } from "../lib/project-repository.mjs";
import { addedLines, avoidTerms, scriptProse } from "../lib/vocabulary-lint.mjs";
import { checkRunBody, layoutProblems, readTarget } from "../scripts/project-repo-check.mjs";

const SHA = "a".repeat(40);

test("repository settings: spaces are trimmed, and an id that is not a number or half a setting is refused", () => {
  assert.equal(projectsSettings({ GITHUB_PROJECTS_OWNER: " ", GITHUB_PROJECTS_INSTALLATION_ID: "" }), null);
  assert.deepEqual(projectsSettings({ GITHUB_PROJECTS_OWNER: " org ", GITHUB_PROJECTS_INSTALLATION_ID: " 7 " }), { owner: "org", installationId: "7" });
  assert.throws(() => projectsSettings({ GITHUB_PROJECTS_INSTALLATION_ID: "7" }), /together/);
  assert.throws(() => projectsSettings({ GITHUB_PROJECTS_OWNER: "org", GITHUB_PROJECTS_INSTALLATION_ID: "7x" }), /not a number/);
});

test("a name that could leave the repository's path is never written, read or asked for", () => {
  const env = { GITHUB_PROJECTS_OWNER: "org", GITHUB_PROJECTS_INSTALLATION_ID: "7" };
  for (const name of ["../demo", "a/b", ".demo", "", undefined, "x".repeat(101)]) {
    assert.throws(() => repositoryFor(name, env), /cannot name a repository/);
    assert.throws(() => withRepositoryPointer("id: demo\n", { owner: "org", name }), /not valid/);
    assert.equal(repositoryPointer({ repository: { owner: "org", name } }), null);
  }
  assert.throws(() => withRepositoryPointer("id: demo\n", { owner: "org\nid: x", name: "demo" }), /not valid/);
  for (const repository of ["org/demo", ["org", "demo"], null]) assert.equal(repositoryPointer({ repository }), null);
});

test("the repository entry starts its own line whatever the file ends with, and a nested key is not the entry", () => {
  const entry = "repository:\n  owner: org\n  name: demo\n";
  for (const end of ["", "\n", "\n\n\n"]) assert.equal(withRepositoryPointer(`id: demo${end}`, { owner: "org", name: "demo" }), `id: demo\n${entry}`);
  const nested = "links:\n  repository: x\n";
  assert.equal(withRepositoryPointer(nested, { owner: "org", name: "demo" }), nested + entry);
});

test("a check request with nothing set, or a second line in a value, is refused", () => {
  assert.throws(() => readTarget({}), /owner is not valid/);
  const env = { TARGET_OWNER: "org", TARGET_REPO: "demo", TARGET_PROJECT: "demo", TARGET_SHA: SHA };
  assert.throws(() => readTarget({ ...env, TARGET_SHA: `${SHA}\nrepo=other` }), /sha is not valid/);
  assert.throws(() => readTarget({ ...env, TARGET_REPO: "Demo", TARGET_PROJECT: "Demo" }), /project is not valid/);
});

test("a repository without the project's file fails the layout check, and a README folder is not GitHub's README", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "layout-edges-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  assert.deepEqual(layoutProblems(dir, "demo"), ["projects/demo/project.yaml is missing"]);
  await mkdir(join(dir, "projects", "demo"), { recursive: true });
  await writeFile(join(dir, "projects", "demo", "project.yaml"), "id: demo\n");
  await mkdir(join(dir, "README.md"));
  assert.deepEqual(layoutProblems(dir, "demo"), ["README.md"]);
});

test("many long failures stay within one check run: 40 annotations and a summary that says it was cut", () => {
  const failed = Array.from({ length: 60 }, (_, index) => ({ name: `test ${index}`, error: "x".repeat(3000) }));
  const { annotations, summary } = checkRunBody({ name: "project", sha: SHA, result: "failure", projectId: "demo", failures: { total: 80, failed } }).output;
  assert.equal(annotations.length, 41);
  assert.equal(annotations[0].message.length, 2000);
  assert.ok(annotations.at(-1).message.length <= 60000);
  const read = failuresFromAnnotations(annotations);
  assert.equal(read.truncated, true);
  assert.equal(read.total, 80);
  assert.equal(read.failed[0].name, "test 0");
  assert.match(summary, /60 failed tests\./, "the text still gives the full count");
});

const branches = [{ id: "br-main", name: "main", default: true }, { id: "br-prev", name: "preview" }];

test("Neon's search also matches longer names: only a project with exactly this name is reused", async () => {
  const posts = [];
  const neon = async (method, path, body) => {
    if (method === "POST") posts.push(body.project.name);
    if (path.startsWith("/projects?")) return { projects: [{ id: "other", name: "demo-2" }] };
    if (path === "/projects") return { project: { id: "own", name: "demo" } };
    if (path === "/projects/own/branches") return { branches };
    throw new Error(`unexpected ${method} ${path}`);
  };
  const made = await ensureNeonProject(neon, { name: "demo", orgId: "org" });
  assert.deepEqual([made.projectId, made.created, made.productionBranchId], ["own", true, "br-main"]);
  assert.deepEqual(posts, ["demo"]);
});

test("a database that is only half there stops the setup, and no variable is stored", async () => {
  const neonWith = ({ project = { id: "p", name: "demo" }, list = branches, uri = "postgresql://x" }) => async (method, path) => {
    if (path.startsWith("/projects?")) return { projects: [] };
    if (path === "/projects") return { project };
    if (path.endsWith("/branches")) return method === "GET" ? { branches: list } : {};
    return { uri: path.includes("pooled=true") ? "postgresql://pooled" : uri };
  };
  let stored = 0;
  const provision = (parts) => provisionDatabase(neonWith(parts), { name: "demo", orgId: "org", setVariables: async () => { stored += 1; } });
  await assert.rejects(provision({ project: null }), /did not return a project for demo/);
  await assert.rejects(provision({ list: [] }), /has no default branch/);
  await assert.rejects(provision({ list: [branches[0]] }), /did not create the preview branch/);
  await assert.rejects(provision({ uri: null }), /returned no connection string/);
  assert.equal(stored, 0);
  await assert.rejects(branchConnection(async () => null, { projectId: "p", branchId: "b" }), /returned no connection string/);
});

test("the Neon client needs a key, reads an empty answer as null, and reports an answer that is not JSON by its status", async () => {
  assert.throws(() => neonClient({ apiKey: "" }), /no Neon API key/);
  const answering = (status, text) => neonClient({ apiKey: "k", fetchImpl: async () => ({ ok: status < 400, status, text: async () => text }) });
  assert.equal(await answering(200, "")("GET", "/projects"), null);
  await assert.rejects(answering(502, "<html>")("GET", "/projects?org_id=secret-org"), { status: 502, message: "Neon GET /projects failed: 502" });
});

test("an ignored line in a script hides only itself: the comment or text it opens or closes still does", () => {
  const read = (...lines) => scriptProse(lines.join("\n")).map(({ line, kind }) => `${line}:${kind}`);
  assert.deepEqual(read("/* first words", "last words vocab-lint: ignore */", "const code = value;", "// a note"), ["1:comment", "4:comment"]);
  assert.deepEqual(read("/* opens here vocab-lint: ignore", "still the comment */", "const code = value;"), ["2:comment"]);
});

test("a glossary entry's commas inside brackets do not split it, and a deleted-only hunk adds no line", () => {
  assert.deepEqual(avoidTerms("**Thing**:\n_Avoid_: put away (for a, b), red box"), [
    { term: "put away", rule: "contextual", entries: ["Thing"] },
    { term: "red box", rule: "everywhere", entries: ["Thing"] },
  ]);
  assert.deepEqual([...addedLines("+++ b/a.md\n@@ -5,2 +4,0 @@\n-x\n-y").get("a.md")], []);
});
