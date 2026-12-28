// Edge cases of how a phase agent's turn starts (lib/harness-runtime.ts): which
// turns the hook stops, and which step may start with its graders. The hook
// runs in a stand-in for eve's session context; the database is in memory.
import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { graderSourcePaths } from "../lib/grader-fingerprint.mjs";
import { harnessHook, harnessScope, harnessSubagent, modelSelection, projectScope, resolvedModel, skillDefinitions, stepGraderRefusal, variantFor } from "../lib/harness-runtime.ts";
import { forgetPlatform, platform } from "../lib/platform-db.mjs";
import { emptyDatabase } from "./platform-harness.mjs";

const variant = (over = {}) => ({ core: "@step", instructions: [], skills: [], subagents: [], model: null, subagentModels: {}, loop: null, layers: [], ...over });
const harnessOf = (variants, table, over = {}) => ({ agent: "specification", step: "srs", core: "", instructions: {}, skills: {}, subagents: {}, variants, table, ...over });
const byWorkflow = (over) => harnessOf([variant(), variant({ core: "web-core" })], { "*": { "*": 0, uiux: 1 } }, over);
const NONE = { project: null, workflow: null, organization: null, source: "none" };
const SLACK = "<slack_message>\n<content>\ncontinue\n</content>\n</slack_message>";

// Runs one turn.started event in a session of its own.
async function startTurn(harness, text, { graders = null, scope = null } = {}) {
  const values = new Map();
  const context = {
    ensure: (key, initial) => (values.has(key.name) ? values.get(key.name) : (values.set(key.name, initial()), values.get(key.name))),
    set: (key, value) => values.set(key.name, value),
  };
  const cancelled = [];
  const memo = [];
  const logged = [];
  const log = console.error;
  console.error = (line) => logged.push(line);
  try {
    const held = await globalThis[Symbol.for("eve.context-storage")].run({ context }, async () => {
      if (scope) harnessScope.update(() => scope);
      const ctx = { turn: { input: [{ kind: "image" }, { kind: "text", text }] }, cancel: (reason) => cancelled.push(reason), memo: (key, load) => (memo.push(key), load()) };
      await harnessHook(harness, graders).events["turn.started"]({}, ctx);
      return harnessScope.get();
    });
    return { held, cancelled, memo, logged };
  } finally {
    console.error = log;
  }
}

const srsTexts = { "srs-verifier": graderSourcePaths("srs-verifier").map((source) => ({ source, text: `text of ${source}` })) };

const databaseUrl = process.env.DATABASE_URL;
const calibration = { newest: null, ever: false };
before(async () => {
  const db = await emptyDatabase();
  const query = async (text, params) => {
    if (!/^\s*select[\s\S]*from grader_calibrations where grader = \$1/.test(text)) return db.query(text, params);
    return { rows: /select exists/.test(text) ? [{ calibrated: calibration.ever }] : calibration.newest ? [calibration.newest] : [] };
  };
  process.env.DATABASE_URL = "in-memory";
  forgetPlatform();
  const store = await platform({ connect: async () => ({ query }) });
  const org = (await db.query("select id from organizations order by key", [])).rows;
  await store.createProject({ orgId: org[0].id, key: "shop-1", workflowDefinition: "uiux", repository: "shop-1" });
  for (const { id } of org.slice(0, 2)) await store.createProject({ orgId: id, key: "shared", workflowDefinition: "iso", repository: "shared" });
});
after(() => {
  forgetPlatform();
  if (databaseUrl === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = databaseUrl;
});

test("a step's turn with no known project is cancelled; the same turn from Slack is not", async () => {
  const stopped = await startTurn(byWorkflow(), "continue");
  assert.deepEqual(stopped.cancelled, ["The session does not know its project's workflow."]);
  assert.deepEqual(stopped.held, NONE);
  assert.deepEqual(stopped.memo, [], "no project was named, so none is looked up");
  assert.deepEqual((await startTurn(byWorkflow(), SLACK)).cancelled, []);
});

test("a turn that names its project keeps the platform's record of it, not the message's workflow", async () => {
  const turn = await startTurn(byWorkflow(), "Project shop-1. Workflow iso. User message: go");
  assert.deepEqual(turn.cancelled, []);
  assert.deepEqual(turn.memo, [["karant.harness.project", "shop-1"]]);
  assert.deepEqual({ project: turn.held.project, workflow: turn.held.workflow, source: turn.held.source }, { project: "shop-1", workflow: "uiux", source: "platform" });
});

test("a key that is no project, or two organisations' project, has no scope", async () => {
  assert.equal(await projectScope("nope"), null);
  assert.equal(await projectScope("shared"), null);
  assert.equal((await projectScope("shop-1")).workflow, "uiux");
});

test("a step given to a Claude Code routine is never run by its phase agent, but a Slack message still is answered", async () => {
  const routine = harnessOf([variant({ execution: { mechanism: "claude-harness", claudeHarness: { routine: "srs-routine" } } })], { "*": { "*": 0 } });
  const turn = await startTurn(routine, "Project shop-1. Workflow uiux. User message: go");
  assert.deepEqual(turn.cancelled, ["This step runs on a Claude Code routine, not on its Eve agent."]);
  assert.match(turn.logged.at(-1), /srs-routine/);
  assert.deepEqual((await startTurn(routine, SLACK)).cancelled, []);
});

test("a step whose calibrated grader changed does not start; its grading tool gets the reason and a Slack message is not checked", async () => {
  const texts = srsTexts;
  const single = harnessOf([variant()], { "*": { "*": 0 } });
  const go = "Project shop-1. Workflow uiux. User message: go";
  Object.assign(calibration, { newest: null, ever: true });
  await assert.rejects(startTurn(single, go, { graders: texts }), { name: "GraderNotCalibrated" });
  assert.match(await stepGraderRefusal(single, null, texts), /can't start: its grader srs-verifier \(fingerprint [0-9a-f]{12}…\) has no passing calibration/);
  assert.deepEqual((await startTurn(single, SLACK, { graders: texts })).cancelled, []);
  Object.assign(calibration, { newest: { outcome: "calibrated" }, ever: true });
  assert.equal(await stepGraderRefusal(single, null, texts), null);
  assert.deepEqual((await startTurn(single, go, { graders: texts })).cancelled, []);
});

test("a grading tool is not told 'not calibrated' for another error: a grader whose text is missing is thrown", async () => {
  await assert.rejects(stepGraderRefusal(harnessOf([variant()], { "*": { "*": 0 } }), null, {}), /srs-verifier: the fingerprint needs the texts of .*; given none/);
});

test("an organisation's own variant is chosen only when the organisation is known", () => {
  const harness = harnessOf([variant(), variant({ core: "acme-core" })], { "*": { "*": 0 }, acme: { "*": 1 } });
  assert.equal(variantFor(harness, { workflow: "iso" }), null);
  assert.equal(variantFor(harness, { workflow: "iso", organization: "acme" }).core, "acme-core");
  assert.equal(variantFor(harness, { workflow: "iso", organization: "other" }).core, "@step");
});

test("a skill keeps its files and is deferred only when it says so; a skill with no text is left out", () => {
  const source = (extra = "") => `---\ndescription: D.\n${extra}---\nBody.`;
  const harness = harnessOf([], {}, { skills: { a: { source: source("deferred: true\n"), files: { "x.md": "X" } }, b: { source: source(), files: {} } } });
  const skills = skillDefinitions(harness, variant({ skills: ["a", "b", "gone"] }));
  assert.deepEqual(Object.keys(skills), ["a", "b"]);
  assert.deepEqual([skills.a.deferred, skills.a.files], [true, { "x.md": "X" }]);
  assert.deepEqual([skills.b.deferred, skills.b.files], [undefined, undefined]);
});

test("a subagent with no model of its own uses the step's, then the session's", () => {
  const text = "---\nname: helper\ndescription: Helps.\n---\nHelp.";
  const resolve = (definition) => definition[Object.getOwnPropertySymbols(definition)[0]]({ model: { id: "a/session" } });
  const offered = (over) => resolve(harnessSubagent(harnessOf([variant({ subagents: ["helper"], ...over })], { "*": { "*": 0 } }, { subagents: { helper: text } }), "helper"));
  assert.equal(offered({}).model, "a/session");
  assert.equal(offered({ model: { id: "a/step" } }).model, "a/step");
  const own = offered({ model: { id: "a/step" }, subagentModels: { helper: { id: "a/own", reasoning: "low" } } });
  assert.deepEqual([own.model, own.reasoning], ["a/own", "low"]);
});

test("an unknown test model is refused instead of being sent anywhere", () => {
  assert.throws(() => resolvedModel("openrouter:nobody/nothing"), /is not one of the UI\/UX model test's models/);
  assert.equal(modelSelection("a/b"), "a/b");
  assert.deepEqual(modelSelection("a/b", "low"), { model: "a/b", reasoning: "low" });
});
