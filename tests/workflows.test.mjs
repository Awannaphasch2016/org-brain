// CD-037 (owner, 2026-12-04 and 2026-12-05): phases are reusable building
// blocks; a workflow definition is a named, ordered sequence of them; a
// project names exactly one definition by its stable key. There is no default
// definition and no fallback.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { completionText } from "../lib/gate-chain.mjs";
import { routeFor } from "../lib/orchestrator.mjs";
import { ALL_STEPS, emptyProjectState, nextAgentAfter, PHASES } from "../lib/phases.mjs";
import { renderStarterProjectYaml } from "../lib/project-setup.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { decisionNotice } from "../lib/slack-gate.mjs";
import { ASSIGNED_BEFORE_DEFINITIONS, definitionOf, definitionYaml, isLastStageIn, nextAgentIn, PHASE_INPUTS, unassignedText, WORKFLOW_DEFINITIONS } from "../lib/workflows.mjs";

function state(approved, workflowDefinition) {
  const project = emptyProjectState("demo");
  for (const block of approved) project[block] = { status: "approved" };
  if (workflowDefinition !== undefined) project.workflowDefinition = workflowDefinition;
  return project;
}
const PLANNED = ["tor", "projectPlan", "srs", "architecture", "planning"];

test("a phase is defined once, and each workflow definition references it by id in its own order", () => {
  // One entry for the build phase, whatever uses it.
  assert.equal(PHASES.filter((phase) => phase.id === "implementation").length, 1);
  // Three definitions share it, each at its own position.
  assert.equal(WORKFLOW_DEFINITIONS.iso.phases.indexOf("implementation"), 5);
  assert.deepEqual(WORKFLOW_DEFINITIONS.prototype.phases, ["implementation", "testing"]);
  assert.deepEqual(WORKFLOW_DEFINITIONS.debug.phases, ["implementation"]);
  // ISO keeps the full, mandatory sequence.
  assert.deepEqual(WORKFLOW_DEFINITIONS.iso.phases, PHASES.map((phase) => phase.id));
  // Every reference is to a phase that exists, and a key is its own name.
  for (const [key, definition] of Object.entries(WORKFLOW_DEFINITIONS)) {
    assert.equal(definition.key, key);
    for (const id of definition.phases) assert.ok(ALL_STEPS.some((phase) => phase.id === id), `${key}: ${id}`);
  }
});

test("a project stores the definition's stable key, and the definition owns the order", () => {
  const project = parseSimpleYaml(`id: shop-demo-4821\n${definitionYaml({ key: "prototype" })}implementation:\n  status: approved\ntesting:\n  status: none\n`);
  assert.equal(project.workflowDefinition, "prototype");
  const definition = definitionOf(project);
  assert.equal(definition.title, "Prototype");
  assert.deepEqual(definition.phases.map((phase) => phase.agent), ["implementation", "tester"]);
  // Progress is the project's: with the build approved, testing is next.
  assert.equal(routeFor(project).agent, "tester");
  assert.equal(nextAgentIn(project, "implementation"), "tester");
  assert.equal(nextAgentIn(project, "testing"), null);
  assert.equal(isLastStageIn(project, "testing"), true);
  assert.equal(nextAgentIn(project, "srs"), undefined, "not one of its gates");
  assert.equal(routeFor({ ...project, testing: { status: "approved" } }), null, "the workflow is complete");
  assert.equal(completionText({ ...project, testing: { status: "approved" } }), "Prototype workflow complete: Build, then Testing. No further step starts.");
});

test("the ISO definition gives every answer the fixed order gave", () => {
  const iso = state([], "iso");
  for (const stage of ["setup", ...PHASES.map((phase) => phase.stage)]) assert.equal(nextAgentIn(iso, stage), nextAgentAfter(stage), stage);
  assert.equal(routeFor(iso).agent, "tor");
  assert.equal(routeFor(state(PLANNED, "iso")).agent, "implementation");
  assert.equal(routeFor(state([...PLANNED, "implementation"], "iso")).agent, "tester");
  assert.equal(isLastStageIn(iso, "closure"), true);
  assert.equal(completionText(iso), "iteration complete");
  // A new ISO project records its definition at setup.
  const starter = renderStarterProjectYaml({ id: "demo", title: "Demo", uploader: "slack:T1:U0CFRUV378D", uploadedAt: "2026-12-05T00:00:00.000Z", slackFileId: "F1", sourceSha256: "ab".repeat(32), mediaType: "text/markdown" });
  assert.equal(parseSimpleYaml(starter).workflowDefinition, "iso");
});

test("the Debug definition runs the build and stops", () => {
  const project = state(PLANNED, "debug");
  assert.equal(routeFor(project).agent, "implementation");
  const built = state([...PLANNED, "implementation"], "debug");
  assert.equal(routeFor(built), null);
  assert.equal(nextAgentIn(built, "implementation"), null);
  assert.equal(completionText(built), "Debug workflow complete: Build. No further step starts.");
  // A build sent back for review still goes back to the build.
  assert.equal(routeFor({ ...built, implementation: { status: "needs-review" } }).agent, "implementation");
  assert.deepEqual(PHASE_INPUTS.implementation.approved, ["planning"]);
});

test("there is no default and no fallback: a project without a valid definition is routed nowhere", () => {
  for (const key of [undefined, null, "", "prototpe", "ISO", 7, { name: "iso" }]) {
    const project = state(PLANNED, key);
    assert.equal(definitionOf(project), null, String(key));
    assert.equal(routeFor(project), null, String(key));
    assert.equal(nextAgentIn(project, "planning"), undefined);
    assert.equal(nextAgentIn(project, "setup"), undefined);
    assert.equal(isLastStageIn(project, "closure"), false);
  }
  assert.equal(
    unassignedText("demo"),
    "Project `demo` names no valid workflow definition, so nothing is started for it. Its project.yaml needs a `workflowDefinition` entry with one of: iso, uiux-v1, uiux, prototype, uiux-test-deepseek, uiux-test-muse-spark, uiux-test-muse-ember, uiux-test-haiku, debug.",
  );
  // The decision notice assumes no order either.
  assert.equal(decisionNotice("approved", { stage: "implementation", pr: 4 }).text, "Approved: Build (pull request #4). Recording it as the new baseline.");
  assert.equal(decisionNotice("approved", { stage: "implementation", pr: 4 }, { next: null }).text, "Approved: Build (pull request #4). Recording it as the new baseline.");
  assert.match(decisionNotice("approved", { stage: "implementation", pr: 4 }, { next: "tester" }).text, /Testing starts next\.$/);
});

test("the projects created before workflow definitions were assigned one by name, and no others", async () => {
  const existing = (await readdir(new URL("../projects/", import.meta.url), { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  assert.deepEqual(Object.keys(ASSIGNED_BEFORE_DEFINITIONS).sort(), existing, "exactly the projects that exist in this repository");
  for (const id of existing) {
    const project = parseSimpleYaml(await readFile(new URL(`../projects/${id}/project.yaml`, import.meta.url), "utf8"));
    assert.equal(project.workflowDefinition, undefined, "their files are left as they were");
    const definition = definitionOf(project);
    assert.equal(definition.key, "iso");
    // The assignment fits what they already did: every approved step is a phase of the definition.
    for (const phase of PHASES) {
      if (project[phase.block]?.status === "approved") assert.ok(definition.phases.includes(phase), `${id}: ${phase.id}`);
    }
  }
  // A project that is not on the list gets nothing from it.
  assert.equal(definitionOf({ id: "some-new-project" }), null);
  // What a project's own file says wins over the list.
  assert.equal(definitionOf({ id: "task-tracker-lite", workflowDefinition: "nonsense" }), null);
});

test("the definition and seed are written to project.yaml and read back", () => {
  const yaml = definitionYaml({ key: "debug", seed: { project: "demo", commit: "a".repeat(40) } });
  assert.equal(yaml, `workflowDefinition: debug\nseed:\n  project: demo\n  commit: ${"a".repeat(40)}\n`);
  const project = parseSimpleYaml(`id: demo-debug-1\n${yaml}`);
  assert.equal(definitionOf(project).key, "debug");
  assert.equal(project.seed.project, "demo");
  assert.throws(() => definitionYaml({ key: "nope" }), /unknown workflow definition/);
});
