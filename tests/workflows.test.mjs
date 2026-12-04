// CD-037 (owner, 2026-12-04): phases are building blocks; a workflow is a
// named sequence of them, and a project follows the workflow it records.
import assert from "node:assert/strict";
import test from "node:test";
import { completionText } from "../lib/gate-chain.mjs";
import { routeFor } from "../lib/orchestrator.mjs";
import { emptyProjectState, nextAgentAfter, PHASES } from "../lib/phases.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { decisionNotice } from "../lib/slack-gate.mjs";
import { chosenPhases, isLastStageIn, nextAgentIn, PHASE_INPUTS, workflowOf, WORKFLOWS, workflowYaml } from "../lib/workflows.mjs";

function state(approved, workflow = null) {
  const project = emptyProjectState("demo");
  for (const block of approved) project[block] = { status: "approved" };
  if (workflow) project.workflow = workflow;
  return project;
}
const PLANNED = ["tor", "projectPlan", "srs", "architecture", "planning"];
const DEBUG = { name: "debug", phases: ["implementation"] };

test("the ISO workflow keeps the full, mandatory sequence, and is what a project without an entry follows", () => {
  assert.deepEqual(WORKFLOWS.iso.phases, PHASES.map((phase) => phase.id));
  assert.equal(workflowOf({}).name, "iso");
  assert.equal(workflowOf(null).phases.length, PHASES.length);
  // Every answer is the same as the fixed order gave.
  for (const stage of ["setup", ...PHASES.map((phase) => phase.stage)]) assert.equal(nextAgentIn({}, stage), nextAgentAfter(stage), stage);
  assert.equal(isLastStageIn({}, "closure"), true);
  assert.equal(isLastStageIn({}, "implementation"), false);
  assert.equal(routeFor(state([])).agent, "tor");
  assert.equal(routeFor(state(PLANNED)).agent, "implementation");
  assert.equal(routeFor(state([...PLANNED, "implementation"])).agent, "tester");
  assert.equal(completionText({}), "iteration complete");
});

test("the Prototype workflow is Implementation then Testing", () => {
  assert.deepEqual(WORKFLOWS.prototype.phases, ["implementation", "testing"]);
  const project = state([], { name: "prototype" });
  assert.equal(nextAgentIn(project, "implementation"), "tester");
  assert.equal(nextAgentIn(project, "testing"), null);
  assert.equal(nextAgentIn(project, "srs"), undefined, "not one of its gates");
});

test("a Debug workflow runs only the phases chosen for it", () => {
  const project = state(PLANNED, DEBUG);
  assert.deepEqual(workflowOf(project).phases.map((phase) => phase.id), ["implementation"]);
  assert.equal(routeFor(project).agent, "implementation");
  // After its one phase is approved nothing starts, where ISO would start testing.
  const built = state([...PLANNED, "implementation"], DEBUG);
  assert.equal(routeFor(built), null);
  assert.equal(nextAgentIn(built, "implementation"), null);
  assert.equal(isLastStageIn(built, "implementation"), true);
  assert.equal(completionText(built), "Debug workflow complete: Build. No further step starts.");
  // A build sent back for review still goes back to the build.
  assert.equal(routeFor({ ...built, implementation: { status: "needs-review" } }).agent, "implementation");
  // The decision notice follows the workflow.
  assert.equal(decisionNotice("approved", { stage: "implementation", pr: 4 }, { next: null }).text, "Approved: Build (pull request #4). Recording it as the new baseline.");
  assert.match(decisionNotice("approved", { stage: "implementation", pr: 4 }).text, /Testing starts next\.$/);
});

test("a run may choose only phases whose inputs are described", () => {
  assert.deepEqual(chosenPhases("debug", ["implementation"]), ["implementation"]);
  assert.throws(() => chosenPhases("debug", []), /needs at least one phase/);
  assert.throws(() => chosenPhases("debug", ["testing"]), /cannot run testing yet/);
  assert.throws(() => chosenPhases("nope", ["implementation"]), /unknown workflow/);
  assert.deepEqual(PHASE_INPUTS.implementation.approved, ["planning"]);
  assert.deepEqual(chosenPhases("iso", ["implementation"]), PHASES.map((phase) => phase.id), "ISO's sequence cannot be shortened");
});

test("a damaged workflow entry falls back to the full ISO sequence, never to fewer phases", () => {
  for (const workflow of [{ name: "debug" }, { name: "debug", phases: ["closure"] }, { name: "unknown", phases: ["implementation"] }, "debug"]) {
    assert.equal(workflowOf({ workflow }).phases.length, PHASES.length);
  }
});

test("the workflow entry is written to project.yaml and read back", () => {
  const yaml = workflowYaml({ name: "debug", phases: ["implementation"], seededFrom: { project: "demo", commit: "a".repeat(40) } });
  assert.equal(yaml, `workflow:\n  name: debug\n  phases:\n    - implementation\n  seededFrom:\n    project: demo\n    commit: ${"a".repeat(40)}\n`);
  const project = parseSimpleYaml(`id: demo-debug-1\n${yaml}`);
  assert.deepEqual(workflowOf(project).phases.map((phase) => phase.id), ["implementation"]);
  assert.equal(project.workflow.seededFrom.project, "demo");
});
