// The SRS plan fields and the review flag on a project.yaml: which block they
// land in, and when nothing may change.
import assert from "node:assert/strict";
import test from "node:test";
import { clearSrsReviewFlag, ensureSrsPlanFields, ensureSrsReviewFields, flagSrsForNewPlan } from "../lib/plan-yaml.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";

const OLD_PLAN = "a".repeat(40);
const NEW_PLAN = "b".repeat(40);
const FLAGGED_AT = "2026-11-14T09:00:00.000Z";

// A project made before the SRS recorded which plan it was written from.
const legacy = `id: demo
projectPlan:
  status: approved
  baseline:
    sourceTorCommit: plan-tor
srs:
  status: approved
  baseline:
    sourceTorCommit: srs-tor
architecture:
  status: none
`;
const withPlanCommit = legacy.replace("    sourceTorCommit: srs-tor\n", `    sourceTorCommit: srs-tor\n    sourcePlanCommit: ${OLD_PLAN}\n`);

test("the plan fields are added to the SRS baseline, never to the project plan's", () => {
  const next = ensureSrsPlanFields(legacy);
  const parsed = parseSimpleYaml(next);
  assert.deepEqual(parsed.srs.baseline, { sourceTorCommit: "srs-tor", sourcePlanCommit: null, sourcePlanSha256: null });
  assert.deepEqual(parsed.projectPlan, parseSimpleYaml(legacy).projectPlan);
  assert.deepEqual(parsed.architecture, { status: "none" });
  assert.equal(ensureSrsPlanFields(next), next, "a second run changes nothing");
});

test("a recorded plan commit is kept when only its hash is missing", () => {
  assert.deepEqual(parseSimpleYaml(ensureSrsPlanFields(withPlanCommit)).srs.baseline, {
    sourceTorCommit: "srs-tor",
    sourcePlanCommit: OLD_PLAN,
    sourcePlanSha256: null,
  });
});

test("the srs block is read past blank lines and comments, and up to the end of the file", () => {
  const spaced = "srs:\n\n# approved by hand\n  baseline:\n    sourceTorCommit: srs-tor";
  assert.equal(ensureSrsPlanFields(spaced), `${spaced}\n    sourcePlanCommit: null\n    sourcePlanSha256: null`);
});

test("a file without an srs block, or no file at all, gains nothing", () => {
  const noSrs = "projectPlan:\n  baseline:\n    sourceTorCommit: plan-tor\n";
  assert.equal(ensureSrsPlanFields(noSrs), noSrs);
  assert.equal(ensureSrsPlanFields(null), "");
});

test("only an approved SRS is flagged for a new plan", () => {
  for (const status of ["none", "in-review", "needs-review"]) {
    const yaml = withPlanCommit.replace("srs:\n  status: approved", `srs:\n  status: ${status}`);
    assert.deepEqual(flagSrsForNewPlan(yaml, { newPlanCommit: NEW_PLAN, flaggedAt: FLAGGED_AT }), { flagged: false, yaml });
  }
});

test("the plan the SRS was already written from does not flag it", () => {
  assert.deepEqual(flagSrsForNewPlan(withPlanCommit, { newPlanCommit: OLD_PLAN, flaggedAt: FLAGGED_AT }), { flagged: false, yaml: withPlanCommit });
});

test("a flag records both plan commits, and null for an SRS that never recorded one", () => {
  for (const [yaml, previous] of [[withPlanCommit, OLD_PLAN], [legacy, null]]) {
    const result = flagSrsForNewPlan(yaml, { newPlanCommit: NEW_PLAN, flaggedAt: FLAGGED_AT });
    assert.equal(result.flagged, true);
    const { srs } = parseSimpleYaml(result.yaml);
    assert.equal(srs.status, "needs-review");
    assert.deepEqual(srs.review, {
      required: true,
      reason: "project-plan-version-changed",
      flaggedAt: FLAGGED_AT,
      previousSourcePlanCommit: previous,
      newPlanCommit: NEW_PLAN,
    });
  }
});

test("clearing the flag keeps the record of which plans caused it", () => {
  const flagged = flagSrsForNewPlan(withPlanCommit, { newPlanCommit: NEW_PLAN, flaggedAt: FLAGGED_AT }).yaml;
  const { srs } = parseSimpleYaml(clearSrsReviewFlag(flagged));
  assert.equal(srs.status, "approved");
  assert.deepEqual(srs.review, { required: false, reason: null, flaggedAt: FLAGGED_AT, previousSourcePlanCommit: OLD_PLAN, newPlanCommit: NEW_PLAN });
});

test("clearing a file that was never flagged leaves it as it is", () => {
  const yaml = legacy.replace("srs:\n  status: approved", "srs:\n  status: in-review");
  assert.equal(clearSrsReviewFlag(yaml), yaml);
});

test("the review fields are added once", () => {
  const once = ensureSrsReviewFields(legacy);
  assert.deepEqual(parseSimpleYaml(once).srs.review, { required: false, reason: null, flaggedAt: null, previousSourcePlanCommit: null, newPlanCommit: null });
  assert.equal(ensureSrsReviewFields(once), once);
});
