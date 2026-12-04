// One entry per step in lib/phases.mjs describes the step: its name for
// people, its agent, its project.yaml block, its gate stage, its loader, and
// the document a person reviews at its gate. Adding a step is one entry plus
// its agent folder; these checks say what else the entry must line up with.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { deliverableFor, PHASES, stepTitle } from "../lib/phases.mjs";
import { documentType } from "../lib/document-pdf.mjs";
import { stageDocumentPath } from "../lib/slack-gate.mjs";

const root = new URL("../", import.meta.url);

test("every step names itself, its agent, and its deliverable", () => {
  const codes = new Set();
  for (const phase of PHASES) {
    assert.ok(phase.title && phase.title !== "This step", `${phase.id} has a title`);
    assert.ok(existsSync(new URL(`agents/${phase.agent}/agent/agent.ts`, root)), `${phase.id}: agents/${phase.agent} exists`);
    assert.match(phase.deliverable.path, /^docs\/[a-z-]+\.md$/, `${phase.id}: deliverable path`);
    assert.match(phase.deliverable.code, /^[A-Z]+$/);
    assert.ok(!codes.has(phase.deliverable.code), `${phase.id}: document code is unique`);
    codes.add(phase.deliverable.code);
    assert.equal(stepTitle({ stage: phase.stage }), phase.title);
    assert.equal(stageDocumentPath(phase.stage), phase.deliverable.path);
    assert.deepEqual(documentType(phase.stage), { code: phase.deliverable.code, name: phase.deliverable.name });
  }
  assert.equal(deliverableFor("setup"), null);
});

test("a complete run produced every step's deliverable where the registry says", () => {
  for (const phase of PHASES) {
    assert.ok(existsSync(new URL(`projects/task-tracker-lite-7655/${phase.deliverable.path}`, root)), `${phase.id}: ${phase.deliverable.path}`);
  }
});

test("every step's agent opens its final reply with the card's summary", () => {
  // The rule is kept once in the shared extension that every step's agent mounts.
  const shared = readFileSync(new URL("packages/iso-agent-shared/extension/instructions.md", root), "utf8");
  assert.match(shared, /## Your reply when the gate card is ready/);
  for (const phase of PHASES) {
    assert.ok(existsSync(new URL(`agents/${phase.agent}/agent/extensions/shared.ts`, root)), phase.agent);
  }
});
