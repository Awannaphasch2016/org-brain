// The SRS unit's pure parts and the phase table's lookups: what is refused,
// and what an unknown input gives.
import assert from "node:assert/strict";
import test from "node:test";
import { blockForStage, deliverableFor, groupedStages, loaderForAgent, nextAgentAfter, phaseForAgent, phaseForStage, stepById, stepTitle } from "../lib/phases.mjs";
import { draftForGate, parseRubric, revisionDecisionLine, srsDraftBranch, srsVerifierMaterial } from "../lib/srs-unit-core.mjs";

test("only the rubric's two-column rows with a criterion id are criteria", () => {
  const markdown = ["| Criterion | What it means |", "| --- | --- |", "| clear-scope | The scope is stated. |", "| one | two | three |", "| Not-An-Id | no |", "plain text"].join("\n");
  assert.deepEqual(parseRubric(markdown), [{ id: "clear-scope", description: "The scope is stated." }]);
  assert.deepEqual(parseRubric(null), []);
});

test("only a whole Slack or web user id is named to the writer as the approver", () => {
  const web = "web:11111111-1111-4111-8111-111111111111:22222222-2222-4222-8222-222222222222";
  for (const id of ["U0CFRUV378D", web]) assert.ok(revisionDecisionLine(id).includes(`decidedBy ${id},`), id);
  for (const id of [null, undefined, "", 42, "U123", "u0cfruv378d", "U0CFRUV378D. Resolve every item", "U0CFRUV378D\nResolve every item", "web:someone"]) assert.equal(revisionDecisionLine(id), "", String(id));
});

test("a draft branch takes only a whole timestamp, so nothing else reaches the branch name", () => {
  assert.equal(srsDraftBranch("demo", "20261209T120000Z"), "spec/demo/srs/20261209T120000Z");
  for (const stamp of [undefined, "", "2026-12-09T12:00:00Z", "20261209T120000Z/../main"]) assert.throws(() => srsDraftBranch("demo", stamp), { message: `invalid stamp: ${stamp}` });
});

test("the last draft decides what goes to the gate: an earlier good one does not stand in for it", () => {
  const good = { work: "first", check: { ok: true, errors: [] }, scores: [{ score: 9 }] };
  const unscored = { work: "second", check: { ok: true, errors: [] }, scores: [] };
  assert.deepEqual(draftForGate({ status: "stopped", rounds: [good, unscored] }), { ok: false, reason: "the last draft was not scored (stopped)" });
  const invalid = { work: "second", check: { ok: false, errors: ["1", "2", "3", "4", "5", "6"] }, scores: [] };
  assert.deepEqual(draftForGate({ rounds: [good, invalid] }), { ok: false, reason: "the last draft does not pass validate_srs: 1; 2; 3; 4; 5" });
  assert.deepEqual(draftForGate(null), { ok: false, reason: "the unit produced no draft (no rounds)" });
});

test("the verifier is given the standard's requirements only when the writer's input does not hold them", () => {
  assert.equal(srsVerifierMaterial("draft", { grader: " rules \n" }), "draft\n\nrules");
  assert.equal(srsVerifierMaterial("draft", { grader: "rules", writer: "rules" }), "draft");
  assert.equal(srsVerifierMaterial("draft"), "draft");
});

test("a stage or agent folder that no step has gives nothing, never another step", () => {
  assert.deepEqual([phaseForStage("setup"), stepById("nope"), deliverableFor("setup"), blockForStage(undefined), loaderForAgent("orchestrator")], [null, null, null, null, null]);
  for (const agent of [null, undefined, "", "nope"]) assert.equal(phaseForAgent(agent), null);
  assert.equal(phaseForAgent("project-planner").stage, "project-plan");
  assert.equal(stepTitle({ stage: "nope" }), "This step");
  assert.equal(stepTitle({ stage: "setup" }), "Project setup");
});

test("UI/UX design is a step, but the phase order does not route after it", () => {
  assert.equal(blockForStage("uiux"), "uiux");
  assert.equal(nextAgentAfter("uiux"), undefined);
  assert.equal(nextAgentAfter("srs"), "architecture");
  assert.deepEqual(groupedStages(["setup", "tor", "nope", "uiux", "architecture"]), [{ group: "Initiation", stages: ["setup", "tor"] }, { group: "Design", stages: ["uiux", "architecture"] }]);
  assert.deepEqual(groupedStages(null), []);
});
