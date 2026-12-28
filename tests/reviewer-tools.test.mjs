import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { assertTestCommand } from "../lib/implementation.mjs";
import { componentStatements } from "../lib/review-core.mjs";
import { buildReviewSource, postBuildReview } from "../lib/review.mjs";

// The reviewer tools import their lib helpers as `.js` while the files are
// `.ts` (the bundler resolves that). Map it here so the tools import under
// node:test; nothing else is changed and no tool is executed.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.endsWith(".js") && context.parentURL?.endsWith(".ts")) {
      const url = new URL(specifier, context.parentURL);
      const ts = url.href.replace(/\.js$/, ".ts");
      if (!existsSync(fileURLToPath(url)) && existsSync(fileURLToPath(ts))) return next(ts, context);
    }
    return next(specifier, context);
  },
});

const tools = new URL("../agents/reviewer/agent/tools/", import.meta.url);
const { default: loadBuildReview } = await import(new URL("load_build_review.ts", tools).href);
const { default: postReview } = await import(new URL("post_review.ts", tools).href);

const HEAD = "a".repeat(40);
const BUILD_REF = "impl/demo/20261130T000000Z";

// A fake GitHub client: pull requests by number, every POST recorded.
function fakeClient(pulls, { commits = [] } = {}) {
  const posts = [];
  return {
    owner: "o",
    repo: "r",
    posts,
    async request(method, path, options) {
      const pull = path.match(/\/pulls\/(\d+)$/);
      if (method === "GET" && pull) {
        const found = pulls[Number(pull[1])];
        if (!found) throw new Error(`GitHub 404 ${path}`);
        return found;
      }
      if (method === "GET" && /\/(reviews|comments)$/.test(path)) return [];
      if (method === "GET" && path === "/repos/o/r") return { default_branch: "main" };
      if (method === "GET" && path.includes("/compare/")) return { commits: commits.map((message) => ({ commit: { message } })) };
      if (method === "POST") {
        posts.push({ path, body: options?.body });
        return { html_url: "u" };
      }
      throw new Error(`unhandled ${method} ${path}`);
    },
  };
}

const pr = (extra) => ({ number: 120, state: "open", merged: false, head: { sha: HEAD, ref: BUILD_REF }, base: { sha: "c".repeat(40) }, ...extra });

test("load_build_review's input refuses a project id that is not a lowercase slug and a pull number that is not a positive integer", () => {
  const schema = loadBuildReview.inputSchema;
  assert.equal(schema.safeParse({ projectId: "demo", pullNumber: 120 }).success, true);
  assert.equal(schema.safeParse({ projectId: "demo-2", pullNumber: 1 }).success, true);
  for (const projectId of ["Demo", "-demo", "", "demo/../x", "demo_x", "de mo", "../etc", 42]) {
    assert.equal(schema.safeParse({ projectId, pullNumber: 120 }).success, false, `projectId ${JSON.stringify(projectId)}`);
  }
  for (const pullNumber of [0, -1, 1.5, "120", null]) {
    assert.equal(schema.safeParse({ projectId: "demo", pullNumber }).success, false, `pullNumber ${JSON.stringify(pullNumber)}`);
  }
  assert.equal(schema.safeParse({ projectId: "demo" }).success, false, "pullNumber is required");
});

test("post_review's input refuses an empty or oversized review and the same bad ids", () => {
  const schema = postReview.inputSchema;
  assert.equal(schema.safeParse({ projectId: "demo", pullNumber: 120, review: "ok" }).success, true);
  assert.equal(schema.safeParse({ projectId: "demo", pullNumber: 120, review: "" }).success, false);
  assert.equal(schema.safeParse({ projectId: "demo", pullNumber: 120, review: "x".repeat(20_000) }).success, true);
  assert.equal(schema.safeParse({ projectId: "demo", pullNumber: 120, review: "x".repeat(20_001) }).success, false);
  assert.equal(schema.safeParse({ projectId: "demo", pullNumber: 120 }).success, false, "review is required");
  assert.equal(schema.safeParse({ projectId: "Demo", pullNumber: 120, review: "ok" }).success, false);
  assert.equal(schema.safeParse({ projectId: "demo", pullNumber: 0, review: "ok" }).success, false);
});

test("a closed or merged build pull request is not loaded for review", async () => {
  await assert.rejects(() => buildReviewSource(fakeClient({ 120: pr({ state: "closed" }) }), { projectId: "demo", pullNumber: 120 }), /#120 is not an open build pull request/);
  await assert.rejects(() => buildReviewSource(fakeClient({ 120: pr({ merged: true }) }), { projectId: "demo", pullNumber: 120 }), /#120 is not an open build pull request/);
});

test("loading for review reports which feature issues have a commit and the head it was read at", async () => {
  const client = fakeClient({ 120: pr() }, { commits: ["ISS-001: Create tasks\n\nbody", "chore: tidy", "ISS-003: List tasks"] });
  const source = await buildReviewSource(client, { projectId: "demo", pullNumber: 120 });
  assert.equal(source.headSha, HEAD);
  assert.equal(source.headRef, BUILD_REF);
  assert.ok(source.built.includes("ISS-001") && source.built.includes("ISS-003"));
  assert.ok(!source.built.includes("ISS-002"));
  assert.equal(client.posts.length, 0, "loading writes nothing");
});

test("a review that is only whitespace is refused and nothing is posted", async () => {
  const client = fakeClient({ 120: pr() });
  await assert.rejects(() => postBuildReview(client, { projectId: "demo", pullNumber: 120, body: "  \n\t " }), /the review is empty/);
  await assert.rejects(() => postBuildReview(client, { projectId: "demo", pullNumber: 120, body: undefined }), /the review is empty/);
  assert.equal(client.posts.length, 0);
});

test("a review is not posted on a merged build unless it is explicitly kept as a record", async () => {
  const client = fakeClient({ 120: pr({ state: "closed", merged: true }) });
  await assert.rejects(() => postBuildReview(client, { projectId: "demo", pullNumber: 120, body: "Fine." }), /not an open build pull request/);
  assert.equal(client.posts.length, 0);
});

test("a GitHub error while loading the pull request propagates and nothing is posted", async () => {
  const client = fakeClient({});
  await assert.rejects(() => postBuildReview(client, { projectId: "demo", pullNumber: 999, body: "Fine." }), /GitHub 404/);
  assert.equal(client.posts.length, 0);
});

test("a build branch that escapes the project's prefix is refused", async () => {
  for (const ref of ["impl/demo/../other/x", "impl/demo/baseline/x", "impl/demox/1", "main"]) {
    const client = fakeClient({ 120: pr({ head: { sha: HEAD, ref } }) });
    await assert.rejects(() => postBuildReview(client, { projectId: "demo", pullNumber: 120, body: "Fine." }), /build branch must start with impl\/demo\//, ref);
    assert.equal(client.posts.length, 0, ref);
  }
});

test("the test command the reviewer is given is allowlisted, and anything else is refused", () => {
  assert.equal(assertTestCommand("node --test"), "node --test");
  for (const command of ["node --test; rm -rf /", "node --test && curl x", "bash -c 'node --test'", "", null, undefined, "pnpm test --watch"]) {
    assert.throws(() => assertTestCommand(command), /test command is not allowlisted/, String(command));
  }
});

test("component statements come from the architecture's C-### headings, and an unknown component is absent", () => {
  const architecture = "# Arch\n\n### C-001 Task store\nKeeps tasks in a file.\n\n### C-002 API\nServes tasks.\n## Other\nnot part of C-002\n";
  const statements = componentStatements(architecture);
  assert.deepEqual(Object.keys(statements).sort(), ["C-001", "C-002"]);
  assert.equal(statements["C-001"], "Task store\nKeeps tasks in a file.");
  assert.equal(statements["C-002"], "API\nServes tasks.");
  assert.equal(statements["C-003"], undefined, "load_build_review then says 'not found in the architecture'");
  assert.deepEqual(componentStatements(undefined), {});
  assert.ok(componentStatements(`### C-009 Big\n${"y".repeat(5000)}`)["C-009"].length <= 2000, "a statement is capped");
});
