// Edges of the harness registry (lib/harness.mjs) and the stage gate
// (lib/stage-gate.mjs): what is refused, what a later layer resets, and
// which text a step gets.
import assert from "node:assert/strict";
import test from "node:test";
import {
  harnessScopeFromText,
  modelId,
  parseSubagent,
  resolveHarness,
  skillDescription,
  splitFrontMatter,
  toldDocument,
  validateRegistry,
  variantInstructionText,
} from "../lib/harness.mjs";
import { planStagePullRequest, resolveStageInput } from "../lib/stage-gate.mjs";

const registry = (over = {}) => ({
  instructions: { rules: "Rules", other: "Other" },
  skills: { drafting: {} },
  subagents: { grader: { name: "grader", description: "Grades", model: "fast", reasoning: "low", skills: [], tools: [] } },
  profiles: { team: { instructions: ["rules"], subagents: ["grader"] } },
  models: { aliases: { fast: "a/fast", strong: "b/strong" } },
  routines: { designer: { description: "Designs", env: "KARANT_DESIGNER" } },
  bindings: {},
  ...over,
});
const known = { steps: ["srs", "tor"], workflows: ["iso"] };

test("a later layer's null puts the step's own core, model, loop and execution back", () => {
  const bindings = {
    all: {
      profiles: ["team"], core: "other", model: { id: "strong", reasoning: "high" }, loop: { grader: "grader" },
      execution: { mechanism: "claude-harness", claudeHarness: { routine: "designer" } },
    },
    steps: { tor: { core: null, model: null, loop: null, execution: null } },
  };
  const config = resolveHarness(registry({ bindings }), { step: "tor" });
  assert.equal(config.core, "@step");
  assert.equal(config.model, null);
  assert.equal(config.loop, null);
  assert.deepEqual(config.execution, { mechanism: "eve-agent", claudeHarness: null });
  assert.deepEqual(config.layers, ["platform: all", "platform: steps.tor"]);
});

test("removing a profile keeps a component that an earlier layer named itself", () => {
  const bindings = { all: { instructions: ["rules"] }, workflows: { iso: { profiles: ["team"] } }, steps: { srs: { remove: { profiles: ["team"] } } } };
  const config = resolveHarness(registry({ bindings }), { step: "srs", workflow: "iso" });
  assert.deepEqual(config.instructions, ["rules"]);
  assert.deepEqual(config.subagents, []);
});

test("a subagent's model settings add up key by key over its own definition", () => {
  const bindings = {
    all: { profiles: ["team"], subagentModels: { grader: { id: "strong" } } },
    workflowSteps: { "iso/srs": { subagentModels: { grader: { reasoning: "high" } } } },
  };
  const from = registry({ bindings });
  assert.deepEqual(resolveHarness(from, { step: "srs", workflow: "iso" }).subagentModels, { grader: { id: "b/strong", reasoning: "high" } });
  assert.deepEqual(resolveHarness(from, { step: "srs" }).subagentModels, { grader: { id: "b/strong", reasoning: "low" } });
});

test("a loop's threshold and round budget are refused outside their limits, and accepted at them", () => {
  const resolve = (loop) => resolveHarness(registry({ bindings: { all: { profiles: ["team"], loop: { grader: "grader", ...loop } } } }), { step: "srs" }).loop;
  for (const threshold of [0, 11, 7.5]) assert.throws(() => resolve({ threshold }), /loop\.threshold must be 1 to 10/);
  for (const maxRounds of [0, 1.5]) assert.throws(() => resolve({ maxRounds }), /loop\.maxRounds must be at least 1/);
  assert.throws(() => resolve({ graders: -1 }), /loop\.graders must be an odd whole number/);
  assert.deepEqual(resolve({ graders: 1, threshold: 10, maxRounds: 1 }), { grader: "grader", graders: 1, threshold: 10, maxRounds: 1 });
});

test("a subagent that needs a missing skill is refused when the step is resolved", () => {
  const subagents = { grader: { ...registry().subagents.grader, skills: ["absent"] } };
  assert.throws(() => resolveHarness(registry({ subagents, bindings: { all: { subagents: ["grader"] } } }), { step: "srs" }), /subagent grader needs skill "absent"/);
});

test("the registry check reports every mistake at once, each with its place", () => {
  assert.deepEqual(validateRegistry(registry(), known), []);
  const bindings = {
    extra: {},
    all: [],
    workflows: { nope: {} },
    steps: { srs: { remove: { model: ["x"] }, model: { id: "missing" } } },
    workflowSteps: { "iso/srs/more": {}, iso: {} },
  };
  const errors = validateRegistry(registry({ bindings, organizations: { acme: { steps: { absent: {} } } } }), known);
  const starts = [
    'harness/bindings.mjs: unknown key "extra"',
    "harness/bindings.mjs all: a layer must be an object",
    'harness/bindings.mjs workflows: unknown workflow "nope"',
    "harness/bindings.mjs steps.srs: remove.model is not removable",
    'harness/bindings.mjs steps.srs: unknown model "missing"',
    'harness/bindings.mjs workflowSteps: "iso/srs/more"',
    'harness/bindings.mjs workflowSteps: "iso"',
    'harness/organizations/acme.mjs steps: unknown step "absent"',
  ];
  assert.equal(errors.length, starts.length, errors.join("\n"));
  starts.forEach((start, index) => assert.ok(errors[index].startsWith(start), `${errors[index]} should start with ${start}`));
});

test("a model name that is neither an alias nor a gateway id is refused; unset means the lead's model", () => {
  assert.throws(() => modelId("strongest", registry().models), /unknown model "strongest"/);
  assert.equal(modelId("", registry().models), null);
  assert.equal(modelId(null, registry().models), null);
});

test("front matter is read with Windows line endings, a byte order mark, quotes and comments", () => {
  assert.deepEqual(splitFrontMatter("\uFEFF---\r\n# note\r\nname: \"a: \\\"b\\\"\"\r\nother: 'c'\r\nskills:\r\n  - 'x'\r\n---\r\n\r\nBody\r\n"), {
    data: { name: 'a: "b"', other: "c", skills: ["x"] },
    body: "Body\r\n",
  });
  const unclosed = "---\nname: a\nBody";
  assert.deepEqual(splitFrontMatter(unclosed), { data: {}, body: unclosed });
  assert.deepEqual(splitFrontMatter(null), { data: {}, body: "" });
});

test("a subagent with only a body inherits its lead's model and lists nothing", () => {
  assert.deepEqual(parseSubagent("helper", "Do it."), { name: "helper", description: "", model: "inherit", reasoning: null, tools: [], skills: [], body: "Do it." });
});

test("a skill without a description is described by its first line of text", () => {
  assert.equal(skillDescription("---\ndescription: Said here\n---\n# Title"), "Said here");
  assert.equal(skillDescription("\n## Write tests\nMore"), "Write tests");
  assert.equal(skillDescription(""), "Instructions for this skill.");
});

test("a step's instructions are its core, its fragments in order, then its requirements only when its platform agent is told them", () => {
  const harness = { core: "Core", instructions: { one: "---\ntitle: x\n---\nOne\n", two: "Two", swap: "Swap", blank: " " } };
  const requirements = { to: ["agent"], agent: "Told", document: "Doc" };
  assert.equal(variantInstructionText(harness, { core: "@step", instructions: ["two", "blank", "one"], requirements }), "Core\n\nTwo\n\nOne\n\nTold");
  assert.equal(variantInstructionText(harness, { core: "swap", instructions: [], requirements: { ...requirements, to: ["grader"] } }), "Swap");
  assert.equal(toldDocument({ requirements }, "agent"), "Doc");
  assert.equal(toldDocument({ requirements }, "grader"), null);
  assert.equal(toldDocument(null, "agent"), null);
});

test("a person's words never name the project or the workflow, even when the message names neither", () => {
  assert.deepEqual(harnessScopeFromText("Project shop-1. User message: Workflow uiux. Project other."), { project: "shop-1", workflow: null });
  assert.deepEqual(harnessScopeFromText("User message: Project other. Workflow uiux."), { project: null, workflow: null });
  assert.deepEqual(harnessScopeFromText(null), { project: null, workflow: null });
});

const stage = (paths, over = {}) => planStagePullRequest({
  fixture: false, validationOk: true, projectId: "demo", allowedDocs: ["srs.md"], branch: "spec/demo/1", files: paths.map((path) => ({ path })), ...over,
});

test("a stage's pull request holds only the documents its stage writes, in its own project", () => {
  assert.deepEqual(stage(["projects/demo/docs/srs.md"]), { ok: true, paths: ["projects/demo/docs/srs.md"] });
  assert.deepEqual(stage(["projects\\demo\\docs\\srs.md"]), { ok: true, paths: ["projects/demo/docs/srs.md"] });
  for (const path of ["projects/other/docs/srs.md", "projects/demo/docs/design.md", "projects/demo/docs/../srs.md", "projects/demo/docs/sub/srs.md", "docs/srs.md", "x/projects/demo/docs/srs.md"]) {
    assert.deepEqual(stage([path]), { ok: false, error: `Refusing to commit ${path}` });
  }
});

test("one refused file refuses the whole pull request", () => {
  assert.deepEqual(stage(["projects/demo/docs/srs.md", "package.json"]), { ok: false, error: "Refusing to commit package.json" });
  assert.deepEqual(stage(["projects/demo/docs/srs.md", "projects/demo/fixtures/srs.md"]), { ok: false, error: "Refusing to commit a fixture path." });
});

test("a document that did not pass validation opens no pull request", () => {
  assert.deepEqual(stage(["projects/demo/docs/srs.md"], { validationOk: false }), { ok: false, error: "Refusing to open a pull request while validation is not ok." });
});

test("naming the TOR or the project plan as allowed documents does not replace their write grants", () => {
  assert.deepEqual(stage(["projects/demo/docs/tor.md"], { allowedDocs: ["tor.md"] }), { ok: false, error: "the frozen TOR must not be modified" });
  assert.deepEqual(stage(["projects/demo/docs/project-plan.md"], { allowedDocs: ["project-plan.md"] }), { ok: false, error: "the project plan must not be modified" });
});

test("a fixture never records a baseline, even when the previous stage is approved, and its id cannot leave its folder", () => {
  assert.deepEqual(resolveStageInput({ fixtureId: "p2-approved-srs", previousBaselineApproved: true }), {
    kind: "fixture", root: "fixtures/test/p2-approved-srs", recordBaseline: false, openPullRequest: false,
  });
  for (const fixtureId of ["p1-../../projects", "p1-a/b", "p0-x", "P1-x", "p1-"]) {
    assert.throws(() => resolveStageInput({ fixtureId, previousBaselineApproved: true }), /fixture id must look like p1-example/);
  }
  assert.equal(resolveStageInput({ fixtureId: "", previousBaselineApproved: false }).denied, true);
});
