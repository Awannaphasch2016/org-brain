// Workflow revisions, and keys that name no definition.
import assert from "node:assert/strict";
import test from "node:test";
import { approvableStages, definitionOf, nextAgentIn, revisionOf, threadMessageLimitOf } from "../lib/workflows.mjs";

test("a recorded revision counts only when it is a whole number from 1; anything else is revision 1", () => {
  for (const recorded of [undefined, null, "", "two", 0, -1, 1.5]) assert.equal(revisionOf({ workflowRevision: recorded }), 1, String(recorded));
  assert.equal(revisionOf({ workflowRevision: "2" }), 2, "project.yaml gives text");
  assert.equal(revisionOf(null), 1);
});

test("a project keeps the steps of the revision it started on, and one newer than the current reads as the current", () => {
  const at = (workflowRevision) => definitionOf({ workflowDefinition: "uiux", workflowRevision });
  const shape = (definition) => [definition.revision, definition.briefFirst, definition.phases.map((phase) => phase.id)];
  assert.deepEqual(shape(at(undefined)), [1, false, ["uiux", "release", "closure"]]);
  assert.deepEqual(shape(at(2)), [2, true, ["srs", "uiux", "release", "closure"]]);
  assert.deepEqual(shape(at(9)), shape(at(2)));
  assert.equal(at(undefined).phases[0].agent, null, "the designer draws it");
  assert.equal(typeof at(2).phases[1].agent, "string", "the shared step is not changed by the earlier revision");
  assert.equal(nextAgentIn({ workflowDefinition: "uiux" }, "setup"), null);
});

test("a key that names no definition has no stages, also when every object has a property of that name", () => {
  for (const key of ["nothing", null, undefined, "constructor", "toString"]) {
    assert.deepEqual(approvableStages(key), [], String(key));
    assert.equal(definitionOf({ workflowDefinition: key }), null, String(key));
    assert.equal(threadMessageLimitOf(key), 200, String(key));
  }
});
