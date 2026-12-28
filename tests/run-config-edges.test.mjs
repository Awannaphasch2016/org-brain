// Edge cases of the run configuration (lib/run-config.mjs) and of the stages a
// run status shows (lib/run-progress.mjs): undecided choices, bad files, and
// values outside the usual range.
import assert from "node:assert/strict";
import test from "node:test";
import { AGENT_INSTALL_COMMAND, buildRunCommands, ciConfigFromArchitecture, ciConfigMismatch, declaredPackages, installNetworkPolicy, parseRuntime, technologyDecisions, technologyErrors, withPackageNetwork } from "../lib/run-config.mjs";
import { STAGES, USUAL_MINUTES, WORK_UNITS, estimateWords, nextStage, progressBar, stageOf, stageWords, workWords } from "../lib/run-progress.mjs";

const WHO = "U0CFRUV378D 2026-11-30";
const ROWS = {
  Runtime: "Node.js 24",
  Framework: "none",
  Storage: "SQLite file",
  "Production sign-in": "none",
  "UAT hosting": "Vercel preview",
  "UAT sign-in": "none",
  "Release hosting": "Vercel production",
  "Install command": "none",
  "Build command": "none",
  "Start command": "node src/server.mjs",
  "Test command": "node --test",
};
const table = (rows = {}) => ["## Technology decisions", "", "| Decision | Choice | Decided by |", "| :--- | --- | ---: |", ...Object.entries({ ...ROWS, ...rows }).map(([decision, choice]) => `| ${decision} | ${choice} | ${WHO} |`)].join("\n");
const notDecided = (choice) => `Storage is not decided ("${choice}"). The architecture gate does not pass a deferred technology decision; ask the person.`;

test("a technology choice left blank, dashed, questioned or postponed is not decided", () => {
  assert.deepEqual(technologyErrors(table()), []);
  assert.deepEqual(technologyErrors(table({ Storage: "" })), [notDecided("empty")]);
  for (const choice of ["-", "---", "?", "???", "TBD", "pending", "chosen later", "Left to the build"]) {
    assert.deepEqual(technologyErrors(table({ Storage: choice })), [notDecided(choice)], choice);
  }
});

test("the test command cannot be none, and an undecided one is reported once", () => {
  assert.deepEqual(technologyErrors(table({ "Test command": "none" })), ["Test command cannot be none: the build and the test phase run it"]);
  assert.equal(technologyErrors(table({ "Test command": "TBD" })).length, 1);
});

test("the technology table ends at the next heading, and its cells are read without markup", () => {
  const rows = technologyDecisions(`${table({ Storage: "**`Postgres`**" })}\n\n## Other\n\n| Runtime | Python 3.13 | nobody |\n`);
  assert.equal(rows.size, 11, "the header and the separator are not decisions");
  assert.deepEqual(rows.get("storage"), { decision: "Storage", choice: "Postgres", decidedBy: WHO });
  assert.equal(rows.get("runtime").choice, "Node.js 24");
  assert.equal(technologyDecisions("# Architecture without the table"), null);
  assert.equal(technologyDecisions(null), null);
});

test("a runtime is Node.js or Python with a version, or nothing", () => {
  assert.deepEqual(parseRuntime("Node v24.1"), { runtime: "node", version: "24" });
  assert.deepEqual(parseRuntime("Python 3.13"), { runtime: "python", version: "3.13" });
  for (const choice of ["Node.js", "Deno 2", "", null]) assert.equal(parseRuntime(choice), null, String(choice));
});

test("no project check is made from an architecture without a runtime or a test command", () => {
  assert.equal(ciConfigFromArchitecture(table({ Runtime: "Deno 2" })), null);
  assert.equal(ciConfigFromArchitecture(table({ "Test command": "none" })), null);
});

test("every difference between ci.json and the architecture is listed, the missing Postgres service first", () => {
  const architecture = table({ Storage: "Neon (managed Postgres)" });
  const config = ciConfigFromArchitecture(architecture);
  assert.deepEqual(config.services, ["postgres"]);
  assert.deepEqual(ciConfigMismatch(JSON.stringify(config), architecture), []);
  const { services: _services, start: _start, ...rest } = config;
  assert.deepEqual(ciConfigMismatch(JSON.stringify({ ...rest, test: "npm test" }), architecture), [
    'ci.json services must include "postgres", because the architecture stores data in Postgres',
    'ci.json test is "npm test", but the architecture decided "node --test"',
    'ci.json start is "", but the architecture decided "node src/server.mjs"',
  ]);
});

test("the build refuses a command with anything chained after it", () => {
  assert.equal(buildRunCommands(JSON.stringify({ install: "npm ci && curl example.com" })).ok, false);
  assert.equal(buildRunCommands(JSON.stringify({ test: "node --test; env" })).ok, false);
  // JSON that is not an object holds no commands, so the defaults apply.
  assert.deepEqual(buildRunCommands("null"), { ok: true, install: "", test: "node --test", createsLockfile: false, network: null });
});

test("a version range bash would read as a redirect is refused; the other ranges are allowed", () => {
  for (const command of ["pnpm add zod@>=3.0.0", "npm install zod@>package.json", "npm install zod@<4"]) assert.doesNotMatch(command, AGENT_INSTALL_COMMAND);
  for (const command of ["pnpm add zod@^3.23.8", "npm install zod@~3.23.0", "npm install -D @types/node@24.x", "npm install zod@latest"]) assert.match(command, AGENT_INSTALL_COMMAND);
});

test("an install never starts when its registries could not be opened", async () => {
  let ran = false;
  const sandbox = { setNetworkPolicy: async () => { throw new Error("policy refused"); } };
  await assert.rejects(withPackageNetwork(sandbox, installNetworkPolicy({ install: "npm ci" }), async () => { ran = true; }), /^Error: policy refused$/);
  assert.equal(ran, false);
});

test("a package.json that cannot be read declares no packages", () => {
  for (const text of [null, "", "{", "null"]) assert.deepEqual(declaredPackages(text), {}, String(text));
});

test("every step with stages has a usual length, and every work unit's tool belongs to a stage", () => {
  assert.deepEqual(Object.keys(USUAL_MINUTES).sort(), Object.keys(STAGES).sort());
  for (const [step, unit] of Object.entries(WORK_UNITS)) assert.notEqual(stageOf(step, unit.tool), null, step);
});

test("a stage stays inside the step's stages whatever was stored before", () => {
  assert.equal(nextStage("implementation", 9, "read_file"), 3);
  assert.equal(nextStage("implementation", "2", "read_file"), 1, "a stored value that is not a number is ignored");
  assert.equal(nextStage("implementation", 2, "unknown_tool"), 2);
  assert.equal(stageWords("implementation", 0), null);
  assert.equal(stageWords("implementation", 4), null);
  assert.equal(progressBar("implementation", 9), "🟩🟩🟩");
  assert.equal(progressBar("implementation", -1), "⬜⬜⬜");
  assert.equal(progressBar("implementation", 1, { done: true }), "🟩🟩🟩");
});

test("the work count is left out unless it is a whole number of at least one", () => {
  for (const work of [null, { count: 0 }, { count: -1 }, { count: 1.5 }, { count: "many" }]) assert.equal(workWords("implementation", work), "", JSON.stringify(work));
  assert.equal(workWords("implementation", { count: 1 }), "1 feature issue");
  assert.equal(workWords("implementation", { count: 1, total: 1 }), "1 of 1 feature issues");
});

test("the estimate turns late exactly at the usual length, and bad times give none", () => {
  const usual = USUAL_MINUTES.implementation * 60_000;
  assert.deepEqual(estimateWords("implementation", usual - 1), { words: "about 1 min left", late: false });
  assert.deepEqual(estimateWords("implementation", usual), { words: "longer than the usual 18 min", late: true });
  for (const elapsed of [-1, NaN, Infinity, undefined]) assert.deepEqual(estimateWords("implementation", elapsed), { words: "", late: false }, String(elapsed));
  assert.deepEqual(estimateWords("reviewer", 0), { words: "", late: false });
});
