// The GitHub client's refusals, error paths and paging (lib/github.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import {
  GithubClient,
  appendCommitOnBranch,
  assertBaselineCommitPath,
  assertInsideProject,
  assertSrsCommitPath,
  branchCommitMessages,
  commentOnPullRequest,
  commitToStepRun,
  findOpenStepRun,
  humanCommitsSince,
  listPullRequestCommits,
  openBaselinePullRequest,
  openPullRequestForBranch,
  readRepoTextFile,
  stepRunPrefixOf,
} from "../lib/github.mjs";

const BASE = "a".repeat(40);
const HEAD = "b".repeat(40);

// replies: "METHOD /path?query" -> body, [status, body], or a function of the
// request body. Every other request is a 404. Paths are relative to /repos/o/r.
function fakeGithub(replies = {}, identity = null) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const { pathname, search } = new URL(url);
    const key = `${init.method} ${pathname.replace(/^\/repos\/o\/r/, "")}${search}`;
    const body = init.body ? JSON.parse(init.body) : undefined;
    calls.push({ key, body });
    let reply = replies[key] ?? [404, { message: "Not Found" }];
    if (typeof reply === "function") reply = reply(body);
    const [status, payload] = Array.isArray(reply) && typeof reply[0] === "number" ? reply : [200, reply];
    const text = typeof payload === "string" ? payload : JSON.stringify(payload);
    return { ok: status < 400, status, statusText: "Error", text: async () => text };
  };
  return { calls, keys: () => calls.map((call) => call.key), client: new GithubClient({ fetchImpl, token: "t", owner: "o", repo: "r", identity }) };
}

// The requests that build one commit on top of `parent` and move `branch` to it.
function commitReplies(branch, parent) {
  return {
    [`GET /git/commits/${parent}`]: { tree: { sha: "parent-tree" } },
    "POST /git/blobs": (body) => ({ sha: `blob:${body.content}` }),
    "POST /git/trees": { sha: "new-tree" },
    "POST /git/commits": { sha: "new-commit" },
    [`PATCH /git/refs/heads/${branch}`]: {},
  };
}

const bodyOf = (calls, key) => calls.find((call) => call.key === key)?.body;

test("a client without a token is refused", () => {
  assert.throws(() => new GithubClient({ fetchImpl: async () => {}, token: "", owner: "o", repo: "r" }), /GitHub token is missing/);
});

test("a 404 is null only when the caller allows it, and no other failure is hidden", async () => {
  const { client } = fakeGithub({
    "GET /html-404": [404, "<html>"],
    "GET /denied": [403, { message: "Resource not accessible" }],
    "GET /gateway": [502, "<html>bad gateway"],
    "GET /empty": [200, ""],
  });
  const get = (path, options) => client.request("GET", `/repos/o/r${path}`, options);
  assert.equal(await get("/missing", { allowNotFound: true }), null);
  assert.equal(await get("/html-404", { allowNotFound: true }), null);
  await assert.rejects(() => get("/missing"), { message: "GitHub GET /repos/o/r/missing failed (404): Not Found" });
  await assert.rejects(() => get("/denied", { allowNotFound: true }), { message: "GitHub GET /repos/o/r/denied failed (403): Resource not accessible" });
  await assert.rejects(() => get("/gateway", { allowNotFound: true }), { message: "GitHub GET /repos/o/r/gateway failed (502): <html>bad gateway" });
  assert.deepEqual(await get("/empty"), {});
});

test("a merge without an authorization is refused before anything is sent, however the address is written", async () => {
  const { client, calls } = fakeGithub();
  for (const address of ["/repos/o/r/pulls/7/merge", "repos/o/r/pulls/7/merge", "/repos/o/r/pulls/7/merge?x=1", "https://api.github.com/repos/o/r/pulls/7/merge"]) {
    await assert.rejects(() => client.request("PUT", address, { body: { sha: HEAD, merge_method: "merge" } }), /merge refused: no verified gate decision/, address);
  }
  assert.deepEqual(calls, []);
});

test("a path that leaves the project is refused, and a valid one is normalized", () => {
  assert.equal(assertInsideProject("demo", "/projects/demo/src/a.ts"), "projects/demo/src/a.ts");
  assert.equal(assertInsideProject("demo", "projects\\demo\\src\\a.ts"), "projects/demo/src/a.ts");
  for (const path of ["projects/demo/../other/a.ts", "projects\\demo\\..\\other\\a.ts", "projects/demo//a.ts", "projects/demo-2/a.ts", "projects/demo", "lib/github.mjs", ""]) {
    assert.throws(() => assertInsideProject("demo", path), /refusing path outside projects\/demo\//, path);
  }
  for (const id of ["", "Demo", "-demo", "../demo", "demo/x"]) assert.throws(() => assertInsideProject(id, `projects/${id}/a.ts`), /invalid project id/, id);
});

test("an SRS commit takes only the SRS documents, and a baseline record only project.yaml", () => {
  assert.equal(assertSrsCommitPath("demo", "projects/demo/docs/srs-verification.md"), "projects/demo/docs/srs-verification.md");
  assert.throws(() => assertSrsCommitPath("demo", "projects/demo/docs/tor.md"), /frozen TOR/);
  assert.throws(() => assertSrsCommitPath("demo", "projects/demo/src/docs/srs.md"), /refusing to commit projects\/demo\/src\/docs\/srs\.md/);
  assert.equal(assertBaselineCommitPath("demo", "projects/demo/project.yaml"), "projects/demo/project.yaml");
  assert.throws(() => assertBaselineCommitPath("demo", "projects/demo/docs/project.yaml"), /may only commit project\.yaml/);
});

test("an appended commit stacks on the branch head, deletes removed files, and never forces the branch", async () => {
  const branch = "impl/demo/1";
  const { client, calls, keys } = fakeGithub({ [`GET /git/ref/heads/${branch}`]: { object: { sha: HEAD } }, ...commitReplies(branch, HEAD) });
  const sha = await appendCommitOnBranch(client, { baseBranch: "main", branch, message: "Feature 2", files: [{ path: "projects/demo/a.ts", content: "A" }], remove: ["projects/demo/old.ts"] });
  assert.equal(sha, "new-commit");
  assert.deepEqual(bodyOf(calls, "POST /git/trees"), {
    base_tree: "parent-tree",
    tree: [
      { path: "projects/demo/a.ts", mode: "100644", type: "blob", sha: "blob:A" },
      { path: "projects/demo/old.ts", mode: "100644", type: "blob", sha: null },
    ],
  });
  assert.deepEqual(bodyOf(calls, "POST /git/commits"), { message: "Feature 2", tree: "new-tree", parents: [HEAD] });
  assert.deepEqual(bodyOf(calls, `PATCH /git/refs/heads/${branch}`), { sha: "new-commit", force: false });
  assert.equal(keys().includes("POST /git/refs"), false, "an existing branch is not created again");
});

test("the first appended commit creates the branch at the base head", async () => {
  const branch = "impl/demo/1";
  const { client, calls } = fakeGithub({ "GET /git/ref/heads/main": { object: { sha: BASE } }, "POST /git/refs": {}, ...commitReplies(branch, BASE) });
  await appendCommitOnBranch(client, { baseBranch: "main", branch, message: "m", files: [{ path: "projects/demo/a.ts", content: "" }] });
  assert.deepEqual(bodyOf(calls, "POST /git/refs"), { ref: `refs/heads/${branch}`, sha: BASE });
  assert.deepEqual(bodyOf(calls, "POST /git/commits").parents, [BASE]);
});

test("an appended commit refuses the base branch, an empty change and the frozen TOR before any request", async () => {
  const { client, calls } = fakeGithub();
  const append = (change) => appendCommitOnBranch(client, { baseBranch: "main", branch: "impl/demo/1", message: "m", files: [{ path: "projects/demo/a.ts", content: "A" }], ...change });
  for (const branch of ["main", "", "refs/heads/main"]) await assert.rejects(() => append({ branch }), /Refusing to update the base branch/, branch);
  await assert.rejects(() => append({ files: [] }), /empty file list/);
  await assert.rejects(() => append({ files: [{ path: "projects/demo/docs/tor.md", content: "x" }] }), /frozen TOR must not be modified/);
  await assert.rejects(() => append({ files: [], remove: ["projects/demo/docs/tor.md"] }), /frozen TOR must not be modified/);
  assert.deepEqual(calls, []);
});

test("a commit that fails halfway leaves the branch where it was", async () => {
  const branch = "impl/demo/1";
  const ready = { [`GET /git/ref/heads/${branch}`]: { object: { sha: HEAD } }, ...commitReplies(branch, HEAD) };
  const cases = [
    [{ [`GET /git/commits/${HEAD}`]: {} }, /has no tree/],
    [{ "POST /git/blobs": {} }, /did not return a blob sha for projects\/demo\/a\.ts/],
    [{ "POST /git/trees": {} }, /did not return the new tree sha/],
    [{ "POST /git/commits": {} }, /did not return the new commit sha/],
  ];
  for (const [broken, message] of cases) {
    const { client, keys } = fakeGithub({ ...ready, ...broken });
    await assert.rejects(() => appendCommitOnBranch(client, { baseBranch: "main", branch, message: "m", files: [{ path: "projects/demo/a.ts", content: "A" }] }), message);
    assert.equal(keys().some((key) => key.startsWith("PATCH")), false, String(message));
  }
});

test("a step commit cannot replace the source TOR once it is there", async () => {
  const branch = "tor/demo/1";
  const path = "projects/demo/intake/tor-source.md";
  const { client, keys } = fakeGithub({
    "GET /pulls?state=open&per_page=100&page=1": [],
    "GET /git/ref/heads/main": { object: { sha: BASE } },
    "POST /git/refs": {},
    [`GET /contents/${path}?ref=${encodeURIComponent(branch)}`]: { type: "file", sha: "old" },
    ...commitReplies(branch, BASE),
  });
  await assert.rejects(() => commitToStepRun(client, { branchPrefix: "tor/demo/", branch, baseBranch: "main", message: "m", files: [{ path, content: "new" }], title: "t", body: "b" }), /immutable after setup/);
  assert.equal(keys().includes("POST /git/blobs"), false);
});

test("a step's open pull request is found on a later page", async () => {
  const other = Array.from({ length: 100 }, (_, index) => ({ number: index + 1, state: "open", head: { ref: `arch/p${index}/1` } }));
  const { client } = fakeGithub({
    "GET /pulls?state=open&per_page=100&page=1": other,
    "GET /pulls?state=open&per_page=100&page=2": [{ number: 101, html_url: "u", state: "open", head: { ref: "test/demo/1", sha: HEAD } }],
  });
  assert.deepEqual(await findOpenStepRun(client, { branchPrefix: "test/demo/" }), { number: 101, url: "u", branch: "test/demo/1", headSha: HEAD });
});

test("a name without a folder is not a step branch, and a missing branch gets no pull request", async () => {
  for (const branch of ["main", "/x", "", null]) assert.throws(() => stepRunPrefixOf(branch), /not a step branch/);
  const { client, keys } = fakeGithub();
  await assert.rejects(() => openPullRequestForBranch(client, { title: "t", branch: "impl/demo/1", baseBranch: "main", body: "b" }), /branch impl\/demo\/1 does not exist/);
  assert.deepEqual(keys(), ["GET /git/ref/heads/impl/demo/1"]);
});

test("branch commit messages come oldest first, and a missing branch has none", async () => {
  const { client } = fakeGithub({ "GET /compare/main...impl%2Fdemo%2F1": { commits: [{ commit: { message: "one" } }, { commit: null }, { commit: { message: "three" } }] } });
  assert.deepEqual(await branchCommitMessages(client, { baseBranch: "main", branch: "impl/demo/1" }), ["one", "", "three"]);
  assert.deepEqual(await branchCommitMessages(client, { baseBranch: "main", branch: "impl/demo/2" }), []);
});

test("a comment names the GitHub identity once", async () => {
  const { client, calls } = fakeGithub({ "POST /issues/7/comments": {} }, { label: "github-app (bot)" });
  await commentOnPullRequest(client, 7, "Hello");
  const signed = calls[0].body.body;
  assert.equal(signed, "Hello\n\nGitHub identity: github-app (bot)\n");
  await commentOnPullRequest(client, 7, signed);
  assert.equal(calls[1].body.body, signed);
});

test("every commit of a pull request is read, also past GitHub's first page of 30", async () => {
  const commits = Array.from({ length: 31 }, (_, index) => ({ sha: `c${index}`, author: { login: index === 30 ? "person" : "factory[bot]" }, commit: { message: `m${index}` } }));
  const details = Object.fromEntries(commits.map(({ sha }) => [`GET /commits/${sha}`, { files: [{ filename: `${sha}.md`, additions: 2 }] }]));
  const { client } = fakeGithub({ "GET /pulls/7/commits": commits.slice(0, 30), "GET /pulls/7/commits?page=2": commits.slice(30), ...details });
  const read = await listPullRequestCommits(client, 7);
  assert.equal(read.length, 31);
  assert.deepEqual(read[30], { sha: "c30", authorLogin: "person", message: "m30", files: [{ filename: "c30.md", additions: 2, deletions: 0 }] });
  assert.deepEqual(humanCommitsSince(read, { afterSha: "c29" }).map((commit) => commit.sha), ["c30"]);
});

test("a commit list that is not a list is refused", async () => {
  const { client } = fakeGithub({ "GET /pulls/7/commits": { message: "odd" } });
  await assert.rejects(() => listPullRequestCommits(client, 7), /commits were not a list/);
});

test("only people's commits after the approved one are named, with their line counts", () => {
  const commits = [
    { sha: "1", authorLogin: "person", message: "early" },
    { sha: "2", authorLogin: "factory-user", message: "ours" },
    { sha: "3", authorLogin: "other[bot]", message: "a bot" },
    { sha: "4", authorLogin: null, message: "Fix it\n\nwhy", files: [{ filename: "a", additions: 2, deletions: 1 }, { filename: "b", additions: 3 }] },
  ];
  const later = humanCommitsSince(commits, { botLogin: "factory-user", afterSha: "1" });
  assert.deepEqual(later, [{ sha: "4", summary: "Fix it", files: commits[3].files, additions: 5, deletions: 1 }]);
  const unknown = humanCommitsSince(commits, { botLogin: "factory-user", afterSha: "gone" });
  assert.deepEqual(unknown.map((commit) => commit.sha), ["1", "4"], "after a force push every commit is considered");
});

test("a file is read as UTF-8 text at the ref, a missing one is null, and a folder is refused", async () => {
  const content = Buffer.from("สวัสดี\n").toString("base64").replace(/(.{8})/g, "$1\n");
  const { client } = fakeGithub({
    "GET /contents/a.md?ref=x%2Fy": { encoding: "base64", content },
    "GET /contents/docs?ref=main": [{ name: "a.md" }],
    "GET /contents/large.bin?ref=main": { encoding: "none", content: "" },
  });
  assert.equal(await readRepoTextFile(client, "a.md", "x/y"), "สวัสดี\n");
  assert.equal(await readRepoTextFile(client, "a.md", "main"), null);
  await assert.rejects(() => readRepoTextFile(client, "docs", "main"), /did not return a blob/);
  await assert.rejects(() => readRepoTextFile(client, "large.bin", "main"), /did not return a blob/);
});

test("a baseline record needs the merged pull request, its branch and full commit ids, before any request", async () => {
  const { client, calls } = fakeGithub();
  const input = { projectId: "demo", block: "srs", merged: true, mergeCommitSha: BASE, headRef: "spec/demo/srs/1", sourcePr: 7, sourceHeadSha: HEAD, projectYamlPath: "projects/demo/project.yaml", projectYaml: "id: demo\n", baseBranch: "main", stamp: "1" };
  const cases = [
    [{ merged: false }, /before the pull request is merged/],
    [{ mergeCommitSha: null }, /before the pull request is merged/],
    [{ headRef: "spec/other/srs/1" }, /foreign branch/],
    [{ sourcePr: "7" }, /missing the approved pull request number/],
    [{ sourcePr: 0 }, /missing the approved pull request number/],
    [{ sourceHeadSha: "bbbbbbb" }, /missing the approved commit/],
    [{ mergeCommitSha: "aaaaaaa" }, /missing the approved merge commit/],
    [{ projectYamlPath: "projects/demo/docs/srs.md" }, /may only commit project\.yaml/],
  ];
  for (const [change, message] of cases) await assert.rejects(() => openBaselinePullRequest(client, { ...input, ...change }), message);
  assert.deepEqual(calls, []);
});
