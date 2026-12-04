// CD-029: ISO Workflows owns one pull request per step run. A revision adds
// commits to the step's open pull request; the agent never chooses, opens,
// supersedes, or closes one.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { commitToStepRun, findOpenStepRun, GithubClient, isStepRunBranch, openStepRunPullRequest, stepRunBranch, stepRunPrefixOf } from "../lib/github.mjs";

const BASE = "a".repeat(40);
const HEAD = "b".repeat(40);

function harness({ openPulls = [], heads = {} } = {}) {
  const state = { calls: [], commits: [], created: [], updates: [], closes: [], forced: [], heads: { main: BASE, ...heads }, openPulls };
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const parsed = new URL(url);
    const path = decodeURIComponent(parsed.pathname);
    const body = init.body ? JSON.parse(init.body) : undefined;
    state.calls.push(`${method} ${path}${parsed.search}`);
    let m;
    if (method === "GET" && path === "/repos/o/r/pulls") return json(parsed.searchParams.get("page") === "1" ? state.openPulls : []);
    if (method === "GET" && (m = path.match(/\/git\/ref\/heads\/(.+)$/))) return state.heads[m[1]] ? json({ object: { sha: state.heads[m[1]] } }) : json({ message: "Not Found" }, 404);
    if (method === "POST" && path.endsWith("/git/refs")) {
      state.heads[body.ref.replace("refs/heads/", "")] = body.sha;
      return json({ ref: body.ref, object: { sha: body.sha } });
    }
    if (method === "PATCH" && (m = path.match(/\/git\/refs\/heads\/(.+)$/))) {
      if (body.force) state.forced.push(m[1]);
      state.heads[m[1]] = body.sha;
      return json({ object: { sha: body.sha } });
    }
    if (method === "GET" && path.includes("/git/commits/")) return json({ sha: path.split("/").pop(), tree: { sha: "tree" } });
    if (method === "GET" && path.includes("/contents/")) return json({ message: "Not Found" }, 404);
    if (method === "POST" && path.endsWith("/git/blobs")) return json({ sha: "blob" });
    if (method === "POST" && path.endsWith("/git/trees")) return json({ sha: "tree2" });
    if (method === "POST" && path.endsWith("/git/commits")) {
      const sha = String(state.commits.length + 1).padStart(40, "c");
      state.commits.push({ sha, ...body });
      return json({ sha });
    }
    if (method === "POST" && path === "/repos/o/r/pulls") {
      state.created.push(body);
      return json({ html_url: "https://github.com/o/r/pull/300", number: 300, head: { sha: state.heads[body.head] } });
    }
    if (method === "PATCH" && (m = path.match(/\/pulls\/(\d+)$/))) {
      if (body.state === "closed") state.closes.push(Number(m[1]));
      else state.updates.push({ number: Number(m[1]), ...body });
      return json({ number: Number(m[1]) });
    }
    return json({ message: `unhandled ${method} ${path}` }, 500);
  };
  return { state, client: new GithubClient({ fetchImpl, token: "t", owner: "o", repo: "r" }) };
}

const pull = (number, ref, sha = HEAD, extra = {}) => ({ number, state: "open", html_url: `https://github.com/o/r/pull/${number}`, head: { ref, sha, repo: { full_name: "o/r" } }, ...extra });
const files = [{ path: "projects/demo/docs/test-report.md", content: "# Report\n" }];
const input = { branchPrefix: "test/demo/", branch: "test/demo/20261202T100000Z", baseBranch: "main", message: "Test demo", files, title: "Test report for demo", body: "Body." };

test("only the step's own open pull request is its step run", async () => {
  assert.equal(isStepRunBranch("tor/demo/20261202T000000Z", "tor/demo/"), true);
  assert.equal(isStepRunBranch("tor/demo/baseline/20261202T000000Z", "tor/demo/"), false, "a baseline record is not a step run");
  assert.equal(isStepRunBranch("spec/demo/srs-baseline/20261202T000000Z", "spec/demo/srs/"), false);
  assert.equal(isStepRunBranch("tor/demo-2/20261202T000000Z", "tor/demo/"), false, "another project");
  assert.equal(stepRunPrefixOf("project-plan/demo/20261202T000000Z"), "project-plan/demo/");
  const { client } = harness({
    openPulls: [
      pull(1, "tor/demo/baseline/20261201T000000Z"),
      pull(2, "setup/demo/20261201T000000Z"),
      pull(3, "arch/demo/20261201T000000Z"),
      pull(4, "test/demo/20261201T000000Z", HEAD, { head: { ref: "test/demo/20261201T000000Z", sha: HEAD, repo: { full_name: "fork/r" } } }),
      pull(5, "test/demo/20261201T000000Z"),
    ],
  });
  const open = await findOpenStepRun(client, { branchPrefix: "test/demo/" });
  assert.equal(open.number, 5, "a fork's pull request with the same branch name is ignored");
  assert.equal(await findOpenStepRun(client, { branchPrefix: "uat/demo/" }), null);
  await assert.rejects(() => findOpenStepRun(client, { branchPrefix: "nonsense" }), /invalid step branch prefix/);
});

test("a revision is a new commit on top of the open pull request's branch: same pull request, no new one, nothing closed", async () => {
  const branch = "test/demo/20261201T000000Z";
  const { client, state } = harness({ openPulls: [pull(281, branch)], heads: { [branch]: HEAD } });
  const result = await commitToStepRun(client, input);
  assert.equal(result.number, 281);
  assert.equal(result.branch, branch);
  assert.equal(result.reused, true);
  assert.deepEqual(state.commits[0].parents, [HEAD], "the parent is the branch head, not the base");
  assert.equal(state.heads[branch], result.headSha);
  assert.deepEqual(state.forced, [], "the branch is never force-reset");
  assert.equal(state.created.length, 0, "no new pull request");
  assert.deepEqual(state.closes, [], "no pull request is closed");
  assert.equal(state.updates.length, 1);
  assert.equal(state.updates[0].title, "Test report for demo");
  assert.equal("state" in state.updates[0], false, "the update never changes the pull request's state");
});

test("a step with no open pull request gets a new branch from the base and a new pull request", async () => {
  const { client, state } = harness({ openPulls: [pull(9, "uat/demo/20261201T000000Z")] });
  const result = await commitToStepRun(client, input);
  assert.equal(result.number, 300);
  assert.equal(result.branch, input.branch);
  assert.equal(result.reused, false);
  assert.deepEqual(state.commits[0].parents, [BASE]);
  assert.equal(state.created.length, 1);
  assert.equal(state.created[0].head, input.branch);
  assert.deepEqual(state.closes, []);
});

test("two open pull requests for one step are refused, and nothing is committed", async () => {
  const { client, state } = harness({ openPulls: [pull(275, "impl/demo/20261201T000000Z"), pull(281, "impl/demo/20261202T000000Z")] });
  await assert.rejects(() => commitToStepRun(client, { ...input, branchPrefix: "impl/demo/", branch: "impl/demo/20261202T100000Z" }), /more than one open pull request for the step impl\/demo\/: #275, #281/);
  await assert.rejects(() => stepRunBranch(client, { branchPrefix: "impl/demo/", stamp: "20261202T100000Z" }), /more than one open pull request/);
  assert.equal(state.commits.length, 0);
  assert.equal(state.created.length, 0);
});

test("a branch that holds its commits reuses its open pull request, and an open pull request on another branch is refused", async () => {
  const branch = "arch/demo/20261201T000000Z";
  const { client, state } = harness({ openPulls: [pull(167, branch)], heads: { [branch]: "d".repeat(40) } });
  const reused = await openStepRunPullRequest(client, { branchPrefix: "arch/demo/", branch, baseBranch: "main", title: "Architecture for demo", body: "x" });
  assert.equal(reused.number, 167);
  assert.equal(reused.headSha, "d".repeat(40), "the card is for the branch's current head");
  assert.equal(state.created.length, 0);
  await assert.rejects(() => openStepRunPullRequest(client, { branchPrefix: "arch/demo/", branch: "arch/demo/20261202T000000Z", baseBranch: "main", title: "t", body: "x" }), /already has open pull request #167/);
  const fresh = await stepRunBranch(harness().client, { branchPrefix: "arch/demo/", stamp: "20261202T000000Z" });
  assert.deepEqual(fresh, { branch: "arch/demo/20261202T000000Z", pull: null });
});

test("no agent tool, library, or gate message takes a supersededPullNumber, and no library closes a superseded pull request", async () => {
  const root = new URL("../", import.meta.url);
  const sources = [];
  for (const agent of await readdir(new URL("agents/", root))) {
    for (const folder of ["agent/tools/", "agent/lib/"]) {
      let names = [];
      try {
        names = await readdir(new URL(`agents/${agent}/${folder}`, root));
      } catch {
        continue;
      }
      for (const name of names.filter((item) => item.endsWith(".ts"))) sources.push([`agents/${agent}/${folder}${name}`, await readFile(new URL(`agents/${agent}/${folder}${name}`, root), "utf8")]);
    }
  }
  for (const name of (await readdir(new URL("lib/", root))).filter((item) => /\.(mjs|mts|ts)$/.test(item))) {
    sources.push([`lib/${name}`, await readFile(new URL(`lib/${name}`, root), "utf8")]);
  }
  assert.ok(sources.length > 50);
  for (const [path, text] of sources) {
    assert.equal(/supersededPullNumber/.test(text), false, `${path} mentions supersededPullNumber`);
    assert.equal(/closeSupersededPullRequest/.test(text), false, `${path} closes a superseded pull request`);
  }
});
