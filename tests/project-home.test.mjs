// CD-036 (owner, 2026-12-04): one project, one repository. The repository is
// created when the feature plan's approval is recorded; from then on every
// client for the project works there, found through one lookup.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { GithubClient } from "../lib/github.mjs";
import { loadApprovedDocument } from "../lib/project-files.mjs";
import { forgetProjectHomes, projectClient, projectLocationFor, provisionProjectRepository } from "../lib/project-home.mjs";
import { pointerMatches, projectsSettings, repositoryFor, repositoryPointer, withRepositoryPointer } from "../lib/project-repository.mjs";
import { evaluateRecordingPullRequest } from "../lib/recording-pr.mjs";
import { IDENTITY } from "./gate-harness.mjs";

const ENV = { GITHUB_PROJECTS_OWNER: "Karant-ai", GITHUB_PROJECTS_INSTALLATION_ID: "189125793", GITHUB_APP_ID: "1", GITHUB_APP_PRIVATE_KEY: "key" };
const MERGE = "b".repeat(40);
const USER = "U0CFRUV378D";
const mint = async () => ({ token: "projects-token", botLogin: IDENTITY.botLogin });

function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}
function blobSha(content) {
  const bytes = Buffer.from(content);
  return createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
}
function http(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, statusText: "x", async text() { return body === null ? "" : JSON.stringify(body); } };
}

const TOR = "# Terms of reference\n";
function projectYaml({ pointer = true } = {}) {
  const base = [
    "id: demo",
    "authorization:",
    "  allowedSlackUserIds:",
    `    - ${USER}`,
    "tor:",
    "  status: approved",
    "  path: docs/tor.md",
    "  pullRequest: 3",
    "  baseline:",
    `    mergeCommit: ${MERGE}`,
    `    approvedBy: ${USER}`,
    "    approvedAt: 2026-12-01T00:00:00.000Z",
    `    sha256: ${sha256(TOR)}`,
    "",
  ].join("\n");
  return pointer ? withRepositoryPointer(base, { owner: "Karant-ai", name: "demo" }) : base;
}

// Two repositories in memory, behind GitHub's REST paths.
function github({ yaml = projectYaml(), fail = {} } = {}) {
  const files = { "projects/demo/project.yaml": yaml, "projects/demo/docs/tor.md": TOR, "projects/other/project.yaml": "id: other\n" };
  const origin = { blobs: new Map(), files: { ...files } };
  for (const content of Object.values(files)) origin.blobs.set(blobSha(content), content);
  const home = { exists: false, blobs: new Map(), trees: new Map(), commits: new Map(), head: null, files: {} };
  const calls = [];
  const failing = { ...fail };
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const { pathname } = new URL(url);
    const body = init.body ? JSON.parse(init.body) : null;
    const token = String(init.headers?.authorization ?? "").replace("Bearer ", "");
    calls.push({ method, path: pathname, token });
    const key = `${method} ${pathname}`;
    if (failing[key]) {
      failing[key] -= 1;
      return http({ message: "boom" }, 500);
    }
    if (pathname.startsWith("/repos/o/r")) {
      const rest = pathname.slice("/repos/o/r".length);
      if (rest === "") return http({ default_branch: "main" });
      if (rest.startsWith("/contents/")) {
        const content = origin.files[rest.slice("/contents/".length)];
        return content == null ? http({ message: "Not Found" }, 404) : http({ encoding: "base64", content: Buffer.from(content).toString("base64") });
      }
      if (rest.startsWith("/git/trees/")) return http({ tree: Object.entries(origin.files).map(([path, content]) => ({ path, type: "blob", mode: "100644", sha: blobSha(content) })) });
      if (rest.startsWith("/git/blobs/")) return http({ encoding: "base64", content: Buffer.from(origin.blobs.get(rest.slice("/git/blobs/".length))).toString("base64") });
      if (rest === "/git/ref/heads/main") return http({ object: { sha: MERGE } });
    }
    if (method === "POST" && pathname === "/orgs/Karant-ai/repos") {
      if (home.exists) return http({ message: "name already exists on this account" }, 422);
      home.exists = true;
      home.head = "1".repeat(40);
      home.files = { "README.md": "# demo\n" };
      home.created = body;
      return http({ name: body.name }, 201);
    }
    if (pathname.startsWith("/repos/Karant-ai/demo")) {
      if (!home.exists) return http({ message: "Not Found" }, 404);
      const rest = pathname.slice("/repos/Karant-ai/demo".length);
      if (rest === "") return http({ default_branch: "main" });
      // The platform's merge commits do not exist in the project's repository.
      if (rest.startsWith("/contents/") && new URL(url).searchParams.get("ref") === MERGE) return http({ message: "No commit found for the ref" }, 404);
      if (rest.startsWith("/contents/")) {
        const content = home.files[rest.slice("/contents/".length)];
        return content == null ? http({ message: "Not Found" }, 404) : http({ encoding: "base64", content: Buffer.from(content).toString("base64") });
      }
      if (rest === "/git/ref/heads/main") return http({ object: { sha: home.head } });
      if (method === "POST" && rest === "/git/blobs") {
        const content = Buffer.from(body.content, "base64").toString("utf8");
        home.blobs.set(blobSha(content), content);
        return http({ sha: blobSha(content) }, 201);
      }
      if (method === "POST" && rest === "/git/trees") {
        const sha = `t${home.trees.size}`.padEnd(40, "0");
        home.trees.set(sha, body.tree);
        return http({ sha }, 201);
      }
      if (method === "POST" && rest === "/git/commits") {
        const sha = `c${home.commits.size}`.padEnd(40, "0");
        home.commits.set(sha, body);
        return http({ sha }, 201);
      }
      if (method === "PATCH" && rest === "/git/refs/heads/main") {
        home.head = body.sha;
        home.files = Object.fromEntries(home.trees.get(home.commits.get(body.sha).tree).map((entry) => [entry.path, home.blobs.get(entry.sha)]));
        return http({});
      }
      if (rest.startsWith("/git/trees/")) return http({ tree: Object.entries(home.files).map(([path, content]) => ({ path, type: "blob", mode: "100644", sha: blobSha(content) })) });
    }
    return http({ message: `unhandled ${key}` }, 500);
  };
  const client = new GithubClient({ fetchImpl, token: "origin-token", owner: "o", repo: "r", identity: IDENTITY });
  return { client, origin, home, calls };
}

test("the platform's settings name the projects organization, both or neither", () => {
  assert.equal(projectsSettings({}), null);
  assert.deepEqual(projectsSettings(ENV), { owner: "Karant-ai", installationId: "189125793" });
  assert.throws(() => projectsSettings({ GITHUB_PROJECTS_OWNER: "Karant-ai" }), /together/);
  assert.throws(() => projectsSettings({ GITHUB_PROJECTS_OWNER: "a/b", GITHUB_PROJECTS_INSTALLATION_ID: "1" }), /organization name/);
  assert.deepEqual(repositoryFor("demo", ENV), { owner: "Karant-ai", name: "demo" });
  assert.equal(repositoryFor("demo", {}), null, "without the settings a project stays in the platform's repository");
});

test("the repository entry is written once and read back", () => {
  const yaml = withRepositoryPointer("id: demo\n", { owner: "Karant-ai", name: "demo" });
  assert.equal(yaml, "id: demo\nrepository:\n  owner: Karant-ai\n  name: demo\n");
  assert.equal(withRepositoryPointer(yaml, { owner: "Elsewhere", name: "x" }), yaml, "a project's repository never changes");
  assert.deepEqual(repositoryPointer({ repository: { owner: "Karant-ai", name: "demo" } }), { owner: "Karant-ai", name: "demo" });
  assert.equal(repositoryPointer({ repository: { owner: "a/b", name: "demo" } }), null);
  assert.equal(repositoryPointer({}), null);
});

test("one lookup decides where a project's client works", async () => {
  forgetProjectHomes();
  // No entry: the platform's repository, as before.
  const before = github({ yaml: projectYaml({ pointer: false }) });
  assert.equal(await projectClient(before.client, { projectId: "demo" }, { env: ENV, mint }), before.client);
  assert.equal(await projectClient(before.client, {}, { env: ENV, mint }), before.client, "work that belongs to no project yet");
  assert.deepEqual(await projectLocationFor(before.client, "demo"), { repo: "o/r", rootDirectory: "projects/demo" });

  // With the entry: the project's own repository, which remembers the origin.
  forgetProjectHomes();
  const moved = github();
  const home = await projectClient(moved.client, { projectId: "demo" }, { env: ENV, mint });
  assert.equal(`${home.owner}/${home.repo}`, "Karant-ai/demo");
  assert.equal(home.token, "projects-token");
  assert.equal(home.origin, moved.client);
  assert.equal(home.projectId, "demo");
  assert.equal(home.identity.botLogin, IDENTITY.botLogin);
  assert.deepEqual(await projectLocationFor(moved.client, "demo"), { repo: "Karant-ai/demo", rootDirectory: "projects/demo" });

  // A card or decision made in the platform's repository is handled there.
  assert.equal(await projectClient(moved.client, { projectId: "demo", repo: "O/R" }, { env: ENV, mint }), moved.client);
  assert.equal((await projectClient(moved.client, { projectId: "demo", repo: "karant-ai/demo" }, { env: ENV, mint })).repo, "demo");
  // Any other repository is refused.
  await assert.rejects(() => projectClient(moved.client, { projectId: "demo", repo: "evil/demo" }, { env: ENV, mint }), /not the repository of demo/);
  await assert.rejects(() => projectClient(moved.client, { repo: "evil/demo" }, { env: ENV, mint }), /not this platform's repository/);
  // A moved project without the settings is an error, never the frozen copy.
  await assert.rejects(() => projectClient(moved.client, { projectId: "demo" }, { env: {}, mint }), /GITHUB_PROJECTS_OWNER/);
  await assert.rejects(() => projectClient(moved.client, { projectId: "demo" }, { env: { ...ENV, GITHUB_PROJECTS_OWNER: "Other-org" }, mint }), /outside Other-org/);
});

test("approving the plan creates the repository, copies the project as approved, and checks every approved document", async () => {
  forgetProjectHomes();
  const { client, home, calls } = github();
  const made = await provisionProjectRepository(client, { projectId: "demo", sourceSha: MERGE, env: ENV, mint, sleep: async () => undefined });
  assert.equal(made.repo, "Karant-ai/demo");
  assert.equal(made.url, "https://github.com/Karant-ai/demo");
  assert.deepEqual({ created: made.created, imported: made.imported, files: made.files, checked: made.checked }, { created: true, imported: true, files: 2, checked: ["tor"] });
  assert.equal(home.created.private, true);
  assert.equal(home.created.name, "demo");
  // Only the project's folder: nothing of another project or the platform.
  assert.deepEqual(Object.keys(home.files).sort(), ["projects/demo/docs/tor.md", "projects/demo/project.yaml"]);
  assert.equal(home.files["projects/demo/docs/tor.md"], TOR);
  // The projects organization is reached with its own token, the origin with the origin's.
  assert.equal(calls.filter((call) => call.path.startsWith("/repos/Karant-ai") || call.path.startsWith("/orgs/")).every((call) => call.token === "projects-token"), true);
  assert.equal(calls.filter((call) => call.path.startsWith("/repos/o/r")).every((call) => call.token === "origin-token"), true);

  // Run again: nothing is created or copied twice.
  const writes = calls.filter((call) => call.method !== "GET").length;
  const again = await provisionProjectRepository(client, { projectId: "demo", sourceSha: MERGE, env: ENV, mint, sleep: async () => undefined });
  assert.deepEqual({ created: again.created, imported: again.imported }, { created: false, imported: false });
  assert.equal(calls.filter((call) => call.method !== "GET").length, writes);
});

test("a failure at any step is named, and the next attempt finishes the work", async () => {
  const steps = [
    ["POST /orgs/Karant-ai/repos", /could not create the repository for Karant-ai\/demo/],
    ["POST /repos/Karant-ai/demo/git/trees", /could not copy the project's files for Karant-ai\/demo/],
    ["PATCH /repos/Karant-ai/demo/git/refs/heads/main", /could not copy the project's files/],
  ];
  for (const [key, message] of steps) {
    forgetProjectHomes();
    const { client, home } = github({ fail: { [key]: 1 } });
    const input = { projectId: "demo", sourceSha: MERGE, env: ENV, mint, sleep: async () => undefined };
    await assert.rejects(() => provisionProjectRepository(client, input), message);
    const retried = await provisionProjectRepository(client, input);
    assert.equal(retried.imported, true, key);
    assert.deepEqual(Object.keys(home.files).sort(), ["projects/demo/docs/tor.md", "projects/demo/project.yaml"]);
  }
});

test("an approved document that does not match its recorded fingerprint stops the move", async () => {
  forgetProjectHomes();
  const wrong = projectYaml().replace(sha256(TOR), "0".repeat(64));
  const { client } = github({ yaml: wrong });
  await assert.rejects(
    () => provisionProjectRepository(client, { projectId: "demo", sourceSha: MERGE, env: ENV, mint, sleep: async () => undefined }),
    /could not check the approved documents for Karant-ai\/demo: docs\/tor\.md does not match its approved fingerprint/,
  );
});

test("a project without the entry stays in the platform's repository", async () => {
  forgetProjectHomes();
  const { client, calls } = github({ yaml: projectYaml({ pointer: false }) });
  assert.equal(await provisionProjectRepository(client, { projectId: "demo", sourceSha: MERGE, env: ENV, mint }), null);
  assert.equal(calls.some((call) => call.path.includes("Karant-ai")), false);
});

test("an earlier approval is still verified in the platform's repository after the move", async () => {
  forgetProjectHomes();
  const { client } = github();
  await provisionProjectRepository(client, { projectId: "demo", sourceSha: MERGE, env: ENV, mint, sleep: async () => undefined });
  const home = await projectClient(client, { projectId: "demo" }, { env: ENV, mint });
  // The merge commit exists only in the platform's repository.
  const loaded = await loadApprovedDocument(home, { projectId: "demo", block: "tor", userId: USER, allowedUserIds: [USER], headRef: "main" });
  assert.equal(loaded.stop, false, loaded.reason);
  assert.equal(loaded.documentText, TOR);

  // Not when the platform's repository records a different approval.
  forgetProjectHomes();
  const other = github();
  await provisionProjectRepository(other.client, { projectId: "demo", sourceSha: MERGE, env: ENV, mint, sleep: async () => undefined });
  other.origin.files["projects/demo/project.yaml"] = projectYaml().replace(sha256(TOR), "0".repeat(64));
  const otherHome = await projectClient(other.client, { projectId: "demo" }, { env: ENV, mint });
  const refused = await loadApprovedDocument(otherHome, { projectId: "demo", block: "tor", userId: USER, allowedUserIds: [USER], headRef: "main" });
  assert.equal(refused.reason, "tor-hash-mismatch");
});

test("only the feature plan's record may add the repository, and only the platform's own", () => {
  const after = { repository: { owner: "Karant-ai", name: "demo" } };
  assert.equal(pointerMatches(after, { projectId: "demo", owner: "Karant-ai" }), true);
  assert.equal(pointerMatches(after, { projectId: "demo", owner: null }), false, "a platform without a projects organization accepts none");
  assert.equal(pointerMatches(after, { projectId: "other", owner: "Karant-ai" }), false);
  assert.equal(pointerMatches({ repository: { owner: "Elsewhere", name: "demo" } }, { projectId: "demo", owner: "Karant-ai" }), false);
  assert.equal(pointerMatches({ repository: { owner: "Karant-ai", name: "demo", extra: "x" } }, { projectId: "demo", owner: "Karant-ai" }), false);

  // In the recording check itself: the entry is refused on any other
  // document's record, before the approval is even looked at.
  const before = "id: demo\ntor:\n  status: draft\n";
  const afterText = `${before}repository:\n  owner: Karant-ai\n  name: demo\n`;
  const input = {
    files: [{ path: "projects/demo/project.yaml" }],
    reference: { document: "tor", projectId: "demo", sourcePr: 1, sourceHeadSha: "a".repeat(40), sourceMergeSha: MERGE, repo: "o/r" },
    approval: null,
    sourcePull: null,
    beforeYaml: { id: "demo", tor: { status: "draft" } },
    afterYaml: { id: "demo", tor: { status: "approved" }, repository: { owner: "Karant-ai", name: "demo" } },
    beforeText: before,
    afterText,
    projectsOwner: "Karant-ai",
  };
  assert.deepEqual(evaluateRecordingPullRequest(input), { ok: false, reason: "wrong field" });
  assert.deepEqual(evaluateRecordingPullRequest({ ...input, reference: { ...input.reference, document: "planning" }, afterYaml: { ...input.afterYaml, repository: { owner: "Elsewhere", name: "demo" } } }), { ok: false, reason: "wrong field" });
});

test("every client for a project is made through the lookup", async () => {
  const root = new URL("..", import.meta.url);
  const walk = async (dir) => {
    const out = [];
    for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      if (entry.isDirectory()) out.push(...(await walk(`${dir}${entry.name}/`)));
      else if (/\.(mjs|ts)$/.test(entry.name) && !entry.name.endsWith(".d.mts")) out.push(`${dir}${entry.name}`);
    }
    return out;
  };
  const sources = [...(await walk("lib/")), ...(await walk("agents/"))];
  const bad = [];
  for (const file of sources) {
    const text = await readFile(new URL(file, root), "utf8");
    // A tool names the project (or null, before one exists).
    if (/githubClientFromContext\(\s*ctx\s*\)/.test(text)) bad.push(`${file}: githubClientFromContext without a project`);
    // Shared code names the card, decision, or thread it acts on.
    if (/\bcreateClient\(\s*\)/.test(text)) bad.push(`${file}: createClient() without a target`);
    // Only one place builds a client, and only the lookup picks a repository.
    if (/new GithubClient\(/.test(text) && !["lib/project-home.mjs", "lib/github-token.ts"].includes(file)) bad.push(`${file}: builds its own client`);
    if (/githubRepoFromEnv\(\)/.test(text) && !["lib/github.mjs", "lib/github-token.ts"].includes(file)) bad.push(`${file}: reads the repository from settings`);
    // The platform's repository without a project is asked for only to find where a project lives.
    for (const line of text.split("\n")) {
      if (/createGateGithubClient\(\s*\)/.test(line) && !/projectLocationFor\(await createGateGithubClient\(\)/.test(line)) bad.push(`${file}: createGateGithubClient() without a target`);
    }
  }
  assert.deepEqual(bad, []);
  const token = await readFile(new URL("lib/github-token.ts", root), "utf8");
  assert.match(token, /export async function githubClientFromContext\(ctx: TokenContext, project: ProjectTarget\)/, "the project is a required argument");
  assert.equal((token.match(/projectClient\(clientFromIdentity\(/g) ?? []).length, 2);
});

// Plan #321: shared code lives in lib/, not in one agent's folder, and Slack
// reaches the platform through one endpoint.
test("no agent keeps helpers that other agents import, and only one agent has a Slack endpoint", async () => {
  const root = new URL("..", import.meta.url);
  const bad = [];
  const slackEndpoints = [];
  const walk = async (dir) => {
    for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      if (entry.isDirectory()) await walk(`${dir}${entry.name}/`);
      else if (/\.ts$/.test(entry.name)) {
        const file = `${dir}${entry.name}`;
        const agent = file.split("/")[1];
        if (/\/channels\/slack\.ts$/.test(file)) slackEndpoints.push(agent);
        const text = await readFile(new URL(file, root), "utf8");
        // A helper another agent needs belongs in lib/. (A subagent may reuse another agent's tool.)
        for (const match of text.matchAll(/from "((?:\.\.\/)+)([a-z-]+)\/agent\/lib\//g)) {
          if (match[2] !== agent) bad.push(`${file} imports a helper from the ${match[2]} agent`);
        }
      }
    }
  };
  await walk("agents/");
  assert.deepEqual(bad, []);
  assert.deepEqual(slackEndpoints, ["specification"]);
});
