import assert from "node:assert/strict";
import test from "node:test";
import { recordingBranchName, sourceBranchMatches } from "../lib/baseline.mjs";
import { DOCUMENT_BLOCKS, documentFor, sourceFieldsFor } from "../lib/documents.mjs";
import { PHASES } from "../lib/phases.mjs";

test("every phase document is a registered baseline document", () => {
  for (const phase of PHASES) assert.ok(DOCUMENT_BLOCKS.includes(phase.block), phase.block);
  for (const block of DOCUMENT_BLOCKS) {
    const doc = documentFor(block);
    for (const [, [from]] of Object.entries(doc.sources)) assert.ok(DOCUMENT_BLOCKS.includes(from), `${block} cites ${from}`);
  }
});

test("branch rules: own branches record, recording and foreign branches never do", () => {
  const cases = [
    ["tor", "tor/demo/20261129T000000Z", true],
    ["tor", "tor/demo/baseline/20261129T000000Z", false],
    ["tor", "tor/other/20261129T000000Z", false],
    ["projectPlan", "project-plan/demo/20261129T000000Z", true],
    ["projectPlan", "project-plan/demo/baseline/20261129T000000Z", false],
    ["projectPlan", "plan/demo/20261129T000000Z", false],
    ["srs", "spec/demo/srs/20261129T000000Z", true],
    ["srs", "spec/demo/srs-baseline/20261129T000000Z", false],
    ["srs", "change/demo/20261129T000000Z", true],
    ["srs", "change/demo/baseline/20261129T000000Z", false],
    ["architecture", "arch/demo/20261129T000000Z", true],
    ["architecture", "arch/demo/baseline/20261129T000000Z", false],
    ["architecture", "spec/demo/srs/20261129T000000Z", false],
  ];
  for (const [block, ref, expected] of cases) assert.equal(sourceBranchMatches(block, "demo", ref), expected, `${block} ${ref}`);
  assert.equal(recordingBranchName("srs", "demo", "20261129T000000Z"), "spec/demo/srs-baseline/20261129T000000Z");
  assert.equal(recordingBranchName("projectPlan", "demo", "20261129T000000Z"), "project-plan/demo/baseline/20261129T000000Z");
  for (const block of DOCUMENT_BLOCKS) {
    assert.equal(sourceBranchMatches(block, "demo", recordingBranchName(block, "demo", "20261129T000000Z")), false, block);
  }
});

test("each recording cites exactly its earlier baselines", () => {
  const project = {
    tor: { baseline: { mergeCommit: "t".repeat(40) } },
    projectPlan: { baseline: { mergeCommit: "p".repeat(40), sha256: "s".repeat(64) } },
    srs: { baseline: { mergeCommit: "r".repeat(40) } },
  };
  assert.deepEqual(sourceFieldsFor("tor", project), {});
  assert.deepEqual(sourceFieldsFor("projectPlan", project), { sourceTorCommit: "t".repeat(40) });
  assert.deepEqual(sourceFieldsFor("srs", project), { sourceTorCommit: "t".repeat(40), sourcePlanCommit: "p".repeat(40), sourcePlanSha256: "s".repeat(64) });
  assert.deepEqual(sourceFieldsFor("architecture", project), { sourceSrsCommit: "r".repeat(40) });
});
