// The edges of a project's start and of a graded step's run, and of the two
// small tables they lean on: Setup's first commit (lib/project-start.mjs),
// the durable steps of a graded run (lib/graded-run.ts), model prices
// (lib/model-prices.mjs) and the defaults catalogue (scripts/defaults-catalogue.mjs).
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { currentPrice, perMillion, priceKeyOf, priceRowsStore } from "../lib/model-prices.mjs";
import { inputTitle, setupProject, suggestProjectId, writeFirstFiles } from "../lib/project-start.mjs";
import { validateCatalogue } from "../scripts/defaults-catalogue.mjs";

// --- Setup's first commit ------------------------------------------------------

test("the first files are one commit on the branch's head, never forced", async () => {
  const calls = [];
  const client = {
    owner: "org",
    repo: "plants",
    async request(method, path, { body } = {}) {
      calls.push([method, path, body]);
      if (path.includes("/contents/")) return null;
      if (method === "GET") return { object: { sha: "head" } };
      return { sha: path.split("/").at(-1) };
    },
  };
  const wrote = await writeFirstFiles(client, { projectId: "plants", branch: "main", files: [{ path: "a.md", content: "A" }], message: "Set up" });
  assert.deepEqual(wrote, { written: true, commit: "commits" });
  assert.deepEqual(calls, [
    ["GET", "/repos/org/plants/contents/projects/plants/project.yaml?ref=main", undefined],
    ["GET", "/repos/org/plants/git/ref/heads/main", undefined],
    ["POST", "/repos/org/plants/git/blobs", { content: "A", encoding: "utf-8" }],
    ["POST", "/repos/org/plants/git/trees", { tree: [{ path: "a.md", mode: "100644", type: "blob", sha: "blobs" }] }],
    ["POST", "/repos/org/plants/git/commits", { message: "Set up", tree: "trees", parents: ["head"] }],
    ["PATCH", "/repos/org/plants/git/refs/heads/main", { sha: "commits", force: false }],
  ]);
});

test("a repository whose branch has no commit gets nothing written", async () => {
  const methods = [];
  const client = { owner: "org", repo: "plants", request: async (method) => (methods.push(method), null) };
  await assert.rejects(writeFirstFiles(client, { projectId: "plants", branch: "main", files: [{ path: "a.md", content: "A" }], message: "x" }), /org\/plants has no commit on main/);
  assert.deepEqual(methods, ["GET", "GET"]);
});

test("a starting input of exactly 1 MB is accepted, and the limit counts bytes, not letters", async () => {
  const reached = new Error("the repository is made next");
  const home = { create: async () => { throw reached; } };
  const setup = (text) => setupProject({ home, definition: "uiux", projectId: "x", title: "X", input: { text }, by: "someone" });
  await assert.rejects(setup("x".repeat(1_000_000)), reached);
  await assert.rejects(setup("ก".repeat(333_334)), /the brief is larger than 1 MB/);
});

test("without the platform's repository only the organisation decides whether a name is free", async () => {
  const asked = [];
  const home = { available: async (id) => (asked.push(id), { ok: true }) };
  assert.deepEqual(await suggestProjectId({ home, wanted: "Plant Shop!" }), { projectId: "plant-shop", wanted: "plant-shop", taken: false, reason: null });
  assert.deepEqual(asked, ["plant-shop"]);
});

test("a starting input that is missing has no title", () => {
  assert.equal(inputTitle(null), "");
  assert.equal(inputTitle(undefined), "");
});

// --- a graded step's run -------------------------------------------------------

// The run's steps open their own GitHub client; here they get this one.
let github = null;
globalThis[Symbol.for("test.graded-run.client")] = () => github;
const stubbed = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./github-token.js" && context.parentURL?.endsWith("/lib/graded-run.ts")) {
      return { url: `data:text/javascript,${encodeURIComponent('export const githubClientFromContext = async () => globalThis[Symbol.for("test.graded-run.client")]();')}`, shortCircuit: true };
    }
    return next(specifier, context);
  },
});
const { checkStepFiles, keepStepVersion, keptDecisions, stepLoop } = await import("../lib/graded-run.ts");
stubbed.deregister();

// A sandbox over a map of files that knows the two commands the steps run.
function sandboxWith(files) {
  const held = new Map(Object.entries(files));
  return {
    held,
    async run({ command }) {
      const folder = command.match(/^find (\S+) /)?.[1];
      if (folder) return { stdout: [...held.keys()].filter((path) => path.startsWith(`${folder}/`)).join("\n") };
      const removed = command.match(/^rm -f -- '(.+)'$/)?.[1];
      assert.ok(removed, `unexpected command: ${command}`);
      held.delete(removed);
      return { stdout: "" };
    },
    async readTextFile({ path }) {
      if (!held.has(path)) throw new Error(`no file ${path}`);
      return held.get(path);
    },
    async writeTextFile({ path, content }) {
      held.set(path, content);
    },
  };
}
const context = (sandbox) => ({ getSandbox: async () => sandbox });

test("a step has a loop only when its harness names a grader the step holds", () => {
  const harness = { subagents: { grader: "METRICS\n1. Clear: is it clear\n2. Whole: is it whole\n" } };
  const loop = { grader: "grader", graders: 3, threshold: 8, maxRounds: 2 };
  assert.deepEqual(stepLoop(harness, { subagents: ["grader"], loop }), {
    grader: "grader",
    settings: { graders: 3, threshold: 8, maxRounds: 2 },
    metrics: [{ number: 1, name: "Clear" }, { number: 2, name: "Whole" }],
  });
  assert.equal(stepLoop(harness, { subagents: ["grader"] }), null, "no loop is set");
  assert.equal(stepLoop(harness, { subagents: [], loop }), null, "the step may not call the grader");
  assert.equal(stepLoop({ subagents: {} }, { subagents: ["grader"], loop }), null, "the grader has no definition");
});

test("the files a step must leave: each missing one is named, and a sandbox that fails is a reason, not a crash", async () => {
  const sandbox = sandboxWith({ "projects/plants/docs/uiux-design.md": "# Design" });
  const check = (ctx, required) => checkStepFiles(ctx, { projectId: "plants", step: "uiux", required });
  assert.deepEqual(await check(context(sandbox), ["docs/uiux-design.md"]), { ok: true, reason: null });
  assert.deepEqual(await check(context(sandbox), ["docs/uiux-design.md", "design/index.html"]), { ok: false, reason: "projects/plants/design/index.html was not written" });
  assert.deepEqual(await check(context(sandbox), ["design/a.html", "design/b.html"]), { ok: false, reason: "projects/plants/design/a.html and projects/plants/design/b.html were not written" });
  assert.deepEqual(await check({ getSandbox: async () => { throw new Error("sandbox gone"); } }, []), { ok: false, reason: "sandbox gone" });
});

test("a kept document that cannot be read has no open decisions", async () => {
  const input = { projectId: "plants", step: "srs" };
  const document = "## Decision register\n\n- D1 Proposed: weekly reminders\n- D2 Approved: email only\n";
  assert.deepEqual(await keptDecisions(context(sandboxWith({ "projects/plants/docs/srs.md": document })), input), ["D1 Proposed: weekly reminders"]);
  assert.deepEqual(await keptDecisions(context(sandboxWith({})), input), []);
});

test("keeping an earlier round puts its files back in the workspace, and a branch of another project is refused", async () => {
  const kept = { "projects/plants/docs/uiux-design.md": "round 1", "projects/plants/design/index.html": "<p>1</p>" };
  github = {
    owner: "org",
    repo: "plants",
    async request(method, path) {
      assert.equal(method, "GET", `nothing may be written: ${method} ${path}`);
      if (path.includes("/git/trees/")) return { tree: Object.keys(kept).map((name) => ({ type: "blob", path: name, sha: "s" })) };
      const file = Object.keys(kept).find((name) => decodeURIComponent(path).includes(`/contents/${name}`));
      assert.ok(file, `unexpected ${path}`);
      return { type: "file", encoding: "base64", content: Buffer.from(kept[file]).toString("base64") };
    },
  };
  const sandbox = sandboxWith({ "projects/plants/docs/uiux-design.md": "round 2", "projects/plants/design/extra.html": "<p>2</p>" });
  const input = { projectId: "plants", step: "uiux", baseBranch: "main", branch: "uiux/other/run", previous: [], ref: "c1", round: 1 };
  await assert.rejects(keepStepVersion(context(sandbox), input), /not a UI\/UX design branch for plants: uiux\/other\/run/);
  assert.deepEqual(Object.fromEntries(sandbox.held), kept, "the later round's own file is gone and the kept text is back");
});

// --- model prices --------------------------------------------------------------

test("the newest price is found when the times are Date values, as a database gives them", async () => {
  const row = (input, recordedAt) => ({ vendor: "gateway", model: "acme/m", input_usd_per_mtok: input, output_usd_per_mtok: 1, cache_read_usd_per_mtok: null, recorded_at: recordedAt });
  // Read as words, "Wed" sorts after "Fri".
  const store = priceRowsStore([row(5, new Date("2026-12-18T00:00:00Z")), row(4, new Date("2026-12-16T00:00:00Z"))]);
  assert.equal((await currentPrice(store, { vendor: "gateway", model: "acme/m" })).input_usd_per_mtok, 5);
  const mixed = priceRowsStore([row(6, "2026-12-19T00:00:00Z"), row(5, new Date("2026-12-18T00:00:00Z")), row(3, undefined)]);
  assert.equal((await currentPrice(mixed, { vendor: "gateway", model: "acme/m" })).input_usd_per_mtok, 6, "a row with no time is the oldest");
});

test("prices are numbers even when the database gives text, and a free cache stays free", () => {
  assert.deepEqual(perMillion({ input_usd_per_mtok: "0.3", output_usd_per_mtok: "1.2", cache_read_usd_per_mtok: "0" }), { input: 0.3, output: 1.2, cacheRead: 0 });
  assert.equal(perMillion({ input_usd_per_mtok: 2, output_usd_per_mtok: 3 }).cacheRead, 2, "a missing cache price is the input price");
});

test("a call with no model id has no price", async () => {
  const key = priceKeyOf(undefined, { route: "gateway" });
  assert.deepEqual(key, { vendor: "gateway", model: "" });
  await assert.rejects(currentPrice(priceRowsStore(null), key), { name: "ModelPriceMissing", vendor: "gateway", model: "" });
});

// --- the defaults catalogue ----------------------------------------------------

test("every bad field of a catalogue row is reported, with the row it is in", () => {
  const good = { key: "runtime", neededBy: "architecture", summary: "Runtime", proposed: null, decision: null };
  const problems = (row) => validateCatalogue({ catalogue: [good, { ...good, key: "other", ...row }] });
  assert.deepEqual(problems({}), []);
  assert.deepEqual(problems({ key: "Not Kebab" }), ["defaults.json catalogue[1] needs a kebab-case key"]);
  assert.deepEqual(problems({ summary: "  " }), ["defaults.json catalogue[1] needs a one-line summary without |"]);
  assert.deepEqual(problems({ proposed: "" }), ["defaults.json catalogue[1] proposed is null or a one-line answer without |"]);
  assert.deepEqual(problems({ decision: "CD-1" }), ["defaults.json catalogue[1] decision is null or a CD-nnn id"]);
  assert.deepEqual(problems({ decision: "CD-404" }), [], "without the list of decisions the id is only checked for its form");
  assert.equal(validateCatalogue({ catalogue: [null] }).length, 5, "a row that is no object fails every check instead of crashing");
});

test("a summary or a proposed answer over two lines is refused: each is one field of a register line", () => {
  const row = { key: "runtime", neededBy: "architecture", summary: "Runtime", proposed: "Node 24", decision: null };
  assert.deepEqual(validateCatalogue({ catalogue: [{ ...row, summary: "Run\ntime" }] }), ["defaults.json catalogue[0] needs a one-line summary without |"]);
  assert.deepEqual(validateCatalogue({ catalogue: [{ ...row, proposed: "Node\n24" }] }), ["defaults.json catalogue[0] proposed is null or a one-line answer without |"]);
});
