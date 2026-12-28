// Checks at their edges: a project's ci.json and its run (scripts/project-ci.mjs),
// the knowledge entries (scripts/knowledge-entries.mjs) and the grader
// decision rule (lib/grader-calibration.mjs).
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { RULE, evaluateGrader, fixedGraderPairs, loopGraderPairs, resolveModelExpression, routedModelExpression, sameModel } from "../lib/grader-calibration.mjs";
import { loadEntries, packagedEntries } from "../scripts/knowledge-entries.mjs";
import { changedProjects, planLines, readCiConfig, runProjects, systemTestFiles } from "../scripts/project-ci.mjs";

async function folder(t, files) {
  const root = await mkdtemp(join(tmpdir(), "ci-edges-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), typeof text === "string" ? text : JSON.stringify(text));
  }
  return root;
}

// ── scripts/project-ci.mjs ───────────────────────────────────────────────

const NODE = { runtime: "node", version: "24" };

test("a ci.json value the check cannot use is refused by name", async (t) => {
  const root = await folder(t, {});
  const refused = [
    [{ version: "24; curl x" }, "ci.json version is not a version: 24; curl x"],
    [{ version: undefined }, "ci.json version is not a version: undefined"],
    ...["install", "test", "build", "start", "reset"].map((key) => [{ [key]: ["npm", "ci"] }, `ci.json ${key} must be a command string`]),
    [{ port: 1023 }, "ci.json port must be a number from 1024 to 65535: 1023"],
    [{ port: 65536 }, "ci.json port must be a number from 1024 to 65535: 65536"],
    [{ port: 3000.5 }, "ci.json port must be a number from 1024 to 65535: 3000.5"],
    [{ services: ["postgres", "redis"] }, "ci.json service is not one the check provides: redis"],
    [{ browsers: ["safari"] }, "ci.json browser must be chromium, firefox or webkit: safari"],
    [{ env: { "A B": "1" } }, "ci.json env name is not valid: A B"],
  ];
  for (const [change, message] of refused) {
    await writeFile(join(root, "ci.json"), JSON.stringify({ ...NODE, ...change }));
    assert.throws(() => readCiConfig(root), { message });
  }
});

test("ports at both ends are taken, and env values become text", async (t) => {
  const root = await folder(t, {});
  for (const port of [1024, 65535]) {
    await writeFile(join(root, "ci.json"), JSON.stringify({ ...NODE, port, env: { FLAG: true, N: 2 } }));
    const config = readCiConfig(root);
    assert.equal(config.port, port);
    assert.deepEqual(config.env, { FLAG: "true", N: "2" });
  }
});

test("only a project's own folder counts as a changed project, once each and in order", () => {
  assert.deepEqual(changedProjects(["projects/b/x", "projects/a/y", "projects/b/z", "projects/README.md", "projects/../lib/x", "projects/A$(id)/x", "docs/projects/c/x", ""]), ["a", "b"]);
});

test("the plan verifies only projects with a start command and scenarios, in each browser once", async (t) => {
  const root = await folder(t, {
    "a/ci.json": { runtime: "python", version: "3.12", start: "run", browsers: ["firefox", "chromium"], services: ["postgres"] },
    "a/tests/e2e/x.md": "x",
    "b/ci.json": { ...NODE, start: "run", browsers: ["chromium", "webkit"] },
    "b/tests/e2e/x.md": "x",
    "c/ci.json": { ...NODE, start: "run" },
    "d/ci.json": NODE,
    "d/tests/e2e/x.md": "x",
  });
  assert.deepEqual(planLines(["a", "b", "c", "d"], root), [
    'projects=["a","b","c","d"]', "runtime=python", "version=3.12", "package_manager=",
    "verify=true", 'verified=["a","b"]', "browsers=firefox chromium webkit", "postgres=true", "project_postgres=true",
  ]);
  assert.deepEqual(planLines([], root), ["projects=[]", "runtime=node", "version=24", "package_manager=", "verify=false", "verified=[]", "browsers=", "postgres=false", "project_postgres=false"]);
});

test("system tests are found in every folder below tests/system, and other files are not", async (t) => {
  const root = await folder(t, { "tests/system/b.test.mjs": "", "tests/system/a/c.test.cjs": "", "tests/system/a/d.test.js": "", "tests/system/e.test.ts": "", "tests/system/helper.mjs": "", "tests/f.test.mjs": "" });
  assert.deepEqual(systemTestFiles(root), ["tests/system/a/c.test.cjs", "tests/system/a/d.test.js", "tests/system/b.test.mjs"]);
  assert.deepEqual(systemTestFiles(join(root, "nowhere")), []);
});

test("a failed install skips that project's tests, and the next project still runs", async (t) => {
  const root = await folder(t, {});
  const ran = join(root, "ran.txt");
  await mkdir(join(root, "bad"));
  await mkdir(join(root, "good"));
  await mkdir(join(root, "empty"));
  await writeFile(join(root, "bad/ci.json"), JSON.stringify({ ...NODE, install: "exit 3", test: `echo bad >> '${ran}'` }));
  await writeFile(join(root, "good/ci.json"), JSON.stringify({ ...NODE, test: `echo good >> '${ran}' && touch made-by-test` }));
  const lines = [];
  assert.equal(runProjects(["bad", "empty", "good"], { projectsRoot: root, log: (line) => lines.push(line) }), true);
  assert.equal(await readFile(ran, "utf8"), "good\n");
  assert.equal(existsSync(join(root, "good/made-by-test")), false, "the commands ran in a copy");
  assert.deepEqual(lines.slice(0, 2), ["# bad install: exit 3", "# empty: no tests yet"]);
});

test("the database of a project whose tests fail is stopped and its folder removed", async (t) => {
  const root = await folder(t, { "db/ci.json": { ...NODE, services: ["postgres"], test: "exit 1" } });
  let directory = null;
  let stopped = 0;
  const startDatabase = (dir) => {
    directory = dir;
    return { env: {}, stop: () => { stopped += 1; } };
  };
  assert.equal(runProjects(["db"], { projectsRoot: root, startDatabase, log: () => {} }), true);
  assert.equal(stopped, 1);
  assert.equal(existsSync(directory), false);
});

// ── scripts/knowledge-entries.mjs ────────────────────────────────────────

const LESSON = { id: "L-001", title: "Ask early", class: "lesson", status: "approved", audience: "delivery", phases: ["all"], sources: ["D-1"] };
const entry = (fields) => `---\n${Object.entries(fields).map(([key, value]) => `${key}: ${Array.isArray(value) ? `[${value.join(", ")}]` : value}`).join("\n")}\n---\n\nText.\n`;

async function load(t, entries, options = {}) {
  const files = Object.fromEntries(entries.map((fields) => [`knowledge/lessons/${fields.id}.md`, entry(fields)]));
  return loadEntries({ repoRoot: await folder(t, { ...files, ...options.files }), ...options });
}

test("entry fields outside their allowed values are refused, naming the file", async (t) => {
  const refused = [
    [{ status: "draft" }, "status must be proposed, approved, or superseded"],
    [{ audience: "everyone" }, "audience must be delivery or platform"],
    [{ phases: "all" }, "phases must be a list in [ ]"],
    [{ phases: [] }, "a delivery entry names the phases that load it, or [all]"],
    [{ phases: ["all", "srs"] }, "phases: [all] stands alone"],
    [{ sources: [] }, "sources must name at least one source"],
    [{ status: "superseded" }, "a superseded entry names supersededBy"],
    [{ supersedes: "L-404" }, "supersedes L-404 is not an entry"],
  ];
  for (const [change, message] of refused) {
    await assert.rejects(load(t, [{ ...LESSON, ...change }]), { message: `knowledge/lessons/L-001.md: ${message}` });
  }
});

test("an entry cannot say it replaces one that does not say so back", async (t) => {
  await assert.rejects(load(t, [LESSON, { ...LESSON, id: "L-002", supersedes: "L-001" }]), { message: "knowledge/lessons/L-002.md: L-001 must say supersededBy: L-002" });
});

test("an attached file must exist and must not be an entry itself", async (t) => {
  await assert.rejects(load(t, [{ ...LESSON, files: ["gone.json"] }]), /attached file gone\.json does not exist$/);
  await assert.rejects(load(t, [{ ...LESSON, files: ["L-002.md"] }, { ...LESSON, id: "L-002" }]), /attached file L-002\.md is Markdown; make it an entry$/);
});

test("a build that cannot see every path still refuses a source that is no reference", async (t) => {
  const missingPath = { ...LESSON, sources: ["tests/gone.test.mjs"] };
  await assert.rejects(load(t, [missingPath]), /source path tests\/gone\.test\.mjs does not exist$/);
  assert.equal((await load(t, [missingPath], { checkPaths: false })).entries.length, 1);
  await assert.rejects(load(t, [{ ...LESSON, sources: ["L-404"] }], { checkPaths: false }), /source L-404 is not an entry$/);
});

test("a phase agent gets the approved delivery entries of its own phase and of all phases", () => {
  const entries = [
    LESSON,
    { ...LESSON, id: "L-002", phases: ["srs"] },
    { ...LESSON, id: "L-003", phases: ["tor"] },
    { ...LESSON, id: "L-004", status: "superseded" },
    { ...LESSON, id: "L-005", audience: "platform", phases: [] },
  ];
  assert.deepEqual(packagedEntries(entries, "srs").map((row) => row.id), ["L-001", "L-002"]);
  assert.deepEqual(packagedEntries(entries).map((row) => row.id), ["L-001", "L-002", "L-003"]);
});

// ── lib/grader-calibration.mjs ───────────────────────────────────────────

const graded = (item, kind, expected, verdicts) => ({ item, kind, expected, verdicts });
const agreeing = (count) => Array.from({ length: count }, (_, index) => graded(`r${index}`, "reference", "pass", ["pass", "pass", "pass"]));

test("a grader is not calibrated on too few repeats or artifacts, even when every verdict is right", () => {
  assert.equal(evaluateGrader(agreeing(RULE.artifacts)).status, "calibrated");
  const tooFew = evaluateGrader(agreeing(RULE.artifacts - 1));
  assert.equal(tooFew.status, "uncalibrated");
  assert.deepEqual(tooFew.reasons, ["5 of 6 artifacts graded"]);
  const short = evaluateGrader([...agreeing(5), graded("r5", "reference", "pass", ["pass", "pass"])]);
  assert.deepEqual(short.reasons, ["r5: 2 of 3 repeats ran"]);
  assert.equal(short.agreement, 1);
});

test("a trap does not count as an artifact, and rates with nothing to count are null", () => {
  const trapsOnly = evaluateGrader([...agreeing(5), graded("t", "trap", "fail", ["fail", "fail", "fail"])]);
  assert.deepEqual(trapsOnly.reasons, ["5 of 6 artifacts graded"]);
  assert.equal(trapsOnly.trapFalsePassRate, 0);
  const none = evaluateGrader([]);
  assert.deepEqual([none.status, none.agreement, none.falsePassRate, none.trapFalsePassRate], ["uncalibrated", 0, null, null]);
});

test("repeats that all gave no verdict do not count as agreeing with each other", () => {
  const result = evaluateGrader([...agreeing(5), graded("t1", "twin", "fail", ["none", "none", "none"])]);
  assert.equal(result.consistentArtifacts, 5);
  assert.deepEqual(result.reasons, ["t1: known verdict fail, matched in 0 of 3 repeats"]);
  assert.equal(result.falsePassRate, 0, "no verdict is not a false pass");
});

test("a loop grader without a model of its own grades with its writer's model", () => {
  const variant = (extra) => ({ layers: ["base", "web"], model: { id: "m/writer" }, loop: { grader: "checker" }, ...extra });
  const pairs = loopGraderPairs({ steps: { uiux: { step: "uiux", variants: [variant(), variant({ layers: [], subagentModels: { checker: { id: "m/other" } } }), { model: { id: "m/writer" } }] }, empty: { step: "empty" } } });
  assert.deepEqual(pairs.map((pair) => [pair.key, pair.graderModel, sameModel(pair)]), [["uiux:web:checker", "m/writer", true], ["uiux:unknown:checker", "m/other", false]]);
  assert.deepEqual(loopGraderPairs(null), []);
});

test("a model that cannot be read is unknown, never taken as different", () => {
  assert.equal(routedModelExpression("model: 'm/x'"), null);
  assert.deepEqual(resolveModelExpression(null, "m/default"), { id: null, envOverrides: [] });
  assert.deepEqual(resolveModelExpression("process.env.A ?? process.env.B", "m/default"), { id: null, envOverrides: ["A", "B"] });
  assert.equal(resolveModelExpression("OTHER.id", "m/default").id, null);
  // The implementation step writes with two models, so its writer's is unknown.
  const resolved = { steps: { implementation: { variants: [{ model: { id: "m/a" } }, {}] } } };
  const build = fixedGraderPairs({ readFile: () => "routedModel(DEFAULT_MODEL.id, {})", defaultModelId: "m/default", resolved }).find((pair) => pair.grader === "build-reviewer");
  assert.deepEqual([build.graderModel, build.writerModel, sameModel(build)], ["m/default", null, null]);
});
