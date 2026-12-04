import assert from "node:assert/strict";
import test from "node:test";
import { buildDecision, renderDecisionComment } from "../lib/gate-decision.mjs";
import { mergeApprovedPullRequest, mergeRecordingPullRequest } from "../lib/github.mjs";
import { parseSimpleYaml, setYamlPath } from "../lib/project-yaml.mjs";
import { evaluateRecordingPullRequest, renderRecordingReference } from "../lib/recording-pr.mjs";
import { ensureBaselineFields, ensureDocumentBlock } from "../lib/documents.mjs";
import { withRepositoryPointer } from "../lib/project-repository.mjs";
import { verifyGateDecision } from "../lib/gate-decision.mjs";
import { IDENTITY, gateGithub, pullFixture } from "./gate-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const MERGE = "b".repeat(40);
const BASE = "c".repeat(40);
const RECORD_HEAD = "d".repeat(40);
const OTHER = "e".repeat(40);
const ANAK = "U0CFRUV378D";
const PATH = "projects/demo/project.yaml";

const before = `id: demo
title: Demo
status: active
tor:
  path: docs/tor.md
  status: none
  pullRequest: null
  branch: null
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
srs:
  path: docs/srs.md
  status: none
  pullRequest: null
  branch: null
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
    sourceTorCommit: null
architecture:
  path: docs/architecture.md
  status: none
  pullRequest: null
  branch: null
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
    sourceSrsCommit: null
authorization:
  allowedSlackUserIds:
    - U0CFRUV378D
`;

test("recording diff is accepted only for the approved pull request and commit", () => {
  const allowed = evaluate(recordYaml(before, { pullRequest: 12, mergeCommit: MERGE }));
  assert.equal(allowed.ok, true, allowed.reason);

  const wrongField = evaluate(setYamlPath(recordYaml(before, { pullRequest: 12, mergeCommit: MERGE }), "title", "Changed"));
  assert.equal(wrongField.reason, "wrong field");

  // A recording writes only its own document's source fields (lib/documents.mjs):
  // a TOR recording that also sets an SRS-style source field is refused.
  const torRecorded = recordYaml(before, { pullRequest: 12, mergeCommit: MERGE });
  const foreignSource = torRecorded.replace(`    sha256: ${"ab".repeat(32)}\n`, `    sha256: ${"ab".repeat(32)}\n    sourceSrsCommit: ${OTHER}\n`);
  assert.notEqual(foreignSource, torRecorded);
  assert.equal(evaluate(foreignSource).reason, "wrong field");

  const extraFile = evaluate(recordYaml(before, { pullRequest: 12, mergeCommit: MERGE }), {
    files: [{ path: PATH }, { path: "projects/demo/docs/tor.md" }],
  });
  assert.equal(extraFile.reason, "extra file");

  const wrongPr = evaluate(recordYaml(before, { pullRequest: 99, mergeCommit: MERGE }), {
    reference: { ...reference(), sourcePr: 99 },
  });
  assert.equal(wrongPr.reason, "wrong PR ref");

  const wrongSha = evaluate(recordYaml(before, { pullRequest: 12, mergeCommit: MERGE }), {
    reference: { ...reference(), sourceHeadSha: OTHER },
  });
  assert.equal(wrongSha.reason, "wrong SHA");

  const missing = evaluate(recordYaml(before, { pullRequest: 12, mergeCommit: MERGE }), { approval: null });
  assert.equal(missing.reason, "missing approval");
  const claimed = evaluate(recordYaml(before, { pullRequest: 12, mergeCommit: MERGE }), {
    approval: { decision: { action: "approve", pr: 12, headSha: HEAD } },
  });
  assert.equal(claimed.reason, "missing approval");

  const recorded = recordYaml(before, { pullRequest: 12, mergeCommit: MERGE });
  const duplicate = recorded.replace("title: Demo", "title: Pwned\ntitle: Demo");
  assert.equal(evaluate(recorded, { afterText: duplicate, afterYaml: parseSimpleYaml(duplicate) }).reason, "yaml trick");
  const anchored = recorded.replace("title: Demo", "title: &label Demo");
  assert.equal(evaluate(recorded, { afterText: anchored }).reason, "yaml trick");
  const renamed = evaluate(recorded, { files: [{ path: PATH, status: "renamed" }] });
  assert.equal(renamed.reason, "extra file");
});

test("a recording pull request auto-merges on its own path and the human gate refuses it", async () => {
  const after = recordYaml(before, { pullRequest: 12, mergeCommit: MERGE });
  const body = renderRecordingReference(reference());
  const approval = decisionComment();
  const harness = gateGithub({
    pulls: {
      12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE, state: "closed", merged: true, mergeCommitSha: MERGE }),
      13: pullFixture({ number: 13, headSha: RECORD_HEAD, baseSha: BASE, body, headRef: "tor/demo/baseline/stamp" }),
    },
    comments: { 12: [{ id: 1, body: approval.body, user: { login: approval.login } }] },
    files: { 13: [{ filename: PATH, status: "modified" }] },
    contents: { [`${BASE}:${PATH}`]: before, [`${RECORD_HEAD}:${PATH}`]: after },
  });
  await assert.rejects(
    () => mergeApprovedPullRequest(harness.client, {
      pullNumber: 13,
      projectId: "demo",
      allowedUserIds: [ANAK],
      signingSecret: SECRET,
    }),
    /no verified gate decision/,
  );
  await mergeRecordingPullRequest(harness.client, {
    pullNumber: 13,
    allowedUserIds: [ANAK],
    signingSecret: SECRET,
  });
  assert.equal(harness.state.merges.length, 1);
  assert.equal(harness.state.merges[0].number, 13);
  assert.equal(harness.state.merges[0].body.sha, RECORD_HEAD);
  assert.equal(harness.state.merges[0].body.merge_method, "merge");
  assert.equal(parseSimpleYaml(after).tor.baseline.mergeCommit, MERGE);
});

function reference(overrides = {}) {
  return {
    document: "tor",
    projectId: "demo",
    repo: "o/r",
    sourcePr: 12,
    sourceHeadSha: HEAD,
    sourceMergeSha: MERGE,
    recordingPr: 13,
    recordingHeadSha: RECORD_HEAD,
    ...overrides,
  };
}

function recordYaml(text, { pullRequest, mergeCommit }) {
  let next = setYamlPath(text, "tor.status", "approved");
  next = setYamlPath(next, "tor.pullRequest", pullRequest);
  next = setYamlPath(next, "tor.baseline.mergeCommit", mergeCommit);
  next = setYamlPath(next, "tor.baseline.approvedAt", "2026-11-14T08:00:00.000Z");
  next = setYamlPath(next, "tor.baseline.approvedBy", `slack:T0TEAM:${ANAK}`);
  return setYamlPath(next, "tor.baseline.sha256", "ab".repeat(32));
}

function approvalFor() {
  const comment = decisionComment();
  const verified = verifyGateDecision({
    comment: { body: comment.body, authorLogin: comment.login },
    expectedAuthorLogin: IDENTITY.botLogin,
    repo: "o/r",
    pullNumber: 12,
    liveHeadSha: HEAD,
    allowedUserIds: [ANAK],
    projectId: "demo",
    signingSecret: SECRET,
    requireCi: false,
  });
  assert.equal(verified.ok, true, verified.reason);
  return verified.verified;
}

// CD-036: the feature plan's record may also name the project's repository.
test("the feature plan's record may add the project's repository, once, and only the platform's own", () => {
  let plan = ensureBaselineFields(ensureDocumentBlock(before, "planning"), "planning");
  plan = setYamlPath(plan, "planning.status", "approved");
  plan = setYamlPath(plan, "planning.pullRequest", 12);
  plan = setYamlPath(plan, "planning.baseline.mergeCommit", MERGE);
  plan = setYamlPath(plan, "planning.baseline.approvedAt", "2026-11-14T08:00:00.000Z");
  plan = setYamlPath(plan, "planning.baseline.approvedBy", `slack:T0TEAM:${ANAK}`);
  plan = setYamlPath(plan, "planning.baseline.sha256", "ab".repeat(32));
  const planning = { reference: { ...reference(), document: "planning" } };
  assert.equal(evaluate(plan, planning).ok, true, evaluate(plan, planning).reason);

  const pointed = withRepositoryPointer(plan, { owner: "Karant-ai", name: "demo" });
  const accepted = evaluate(pointed, { ...planning, projectsOwner: "Karant-ai" });
  assert.equal(accepted.ok, true, accepted.reason);
  assert.equal(accepted.paths.includes("repository"), true);

  // Not without a projects organization, not another organization or name,
  // and not on another document's record.
  assert.equal(evaluate(pointed, planning).reason, "wrong field");
  assert.equal(evaluate(pointed, { ...planning, projectsOwner: "Other-org" }).reason, "wrong field");
  assert.equal(evaluate(withRepositoryPointer(plan, { owner: "Karant-ai", name: "other" }), { ...planning, projectsOwner: "Karant-ai" }).reason, "wrong field");
  assert.equal(evaluate(withRepositoryPointer(recordYaml(before, { pullRequest: 12, mergeCommit: MERGE }), { owner: "Karant-ai", name: "demo" }), { projectsOwner: "Karant-ai" }).reason, "wrong field");
});

function evaluate(after, overrides = {}) {
  return evaluateRecordingPullRequest({
    files: overrides.files ?? [{ path: PATH, status: "modified" }],
    reference: overrides.reference === undefined ? reference() : overrides.reference,
    approval: overrides.approval === undefined ? approvalFor() : overrides.approval,
    sourcePull: overrides.sourcePull === undefined
      ? { repo: "o/r", number: 12, headSha: HEAD, merged: true, mergeCommitSha: MERGE }
      : overrides.sourcePull,
    beforeYaml: parseSimpleYaml(before),
    afterYaml: parseSimpleYaml(after),
    beforeText: before,
    afterText: overrides.afterText ?? after,
    projectsOwner: overrides.projectsOwner ?? null,
  });
}

function decisionComment() {
  const decision = buildDecision({
    projectId: "demo",
    stage: "tor",
    repo: "o/r",
    pr: 12,
    headSha: HEAD,
    baseSha: BASE,
    action: "approve",
    decidedBy: `slack:T0TEAM:${ANAK}`,
    decidedAt: "2026-11-14T08:00:00.000Z",
    slack: { channel: "C0CG6SG8PNW", ts: "1700000000.000100", permalink: null, verification: "hmac", requestTimestamp: "1700000000" },
    reason: null,
    humanCommits: [],
    idempotencyKey: "approved-tor",
    signingSecret: SECRET,
  });
  return { body: renderDecisionComment(decision, IDENTITY.label), login: IDENTITY.botLogin };
}

test("a block added by its first recording is checked against the standard empty block", async () => {
  const { ensureDocumentBlock } = await import("../lib/documents.mjs");
  let after = ensureDocumentBlock(before, "testing");
  after = setYamlPath(after, "testing.status", "approved");
  after = setYamlPath(after, "testing.pullRequest", 12);
  after = setYamlPath(after, "testing.baseline.mergeCommit", MERGE);
  after = setYamlPath(after, "testing.baseline.approvedAt", "2026-11-30T08:00:00.000Z");
  after = setYamlPath(after, "testing.baseline.approvedBy", `slack:T0TEAM:${ANAK}`);
  after = setYamlPath(after, "testing.baseline.sha256", "ab".repeat(32));
  const accepted = evaluate(after, { reference: reference({ document: "testing" }) });
  assert.equal(accepted.ok, true, accepted.reason);
  const otherPath = evaluate(setYamlPath(after, "testing.path", "docs/other.md"), { reference: reference({ document: "testing" }) });
  assert.equal(otherPath.reason, "wrong field", "the added block keeps the standard path");
  // Once the block exists, its path is not a recording field.
  const moved = setYamlPath(after, "testing.path", "docs/other.md");
  const second = evaluateRecordingPullRequest({
    files: [{ path: PATH, status: "modified" }],
    reference: reference({ document: "testing" }),
    approval: approvalFor(),
    sourcePull: { repo: "o/r", number: 12, headSha: HEAD, merged: true, mergeCommitSha: MERGE },
    beforeYaml: parseSimpleYaml(after),
    afterYaml: parseSimpleYaml(moved),
    beforeText: after,
    afterText: moved,
  });
  assert.equal(second.reason, "wrong field");
});

test("a testing record may send the build back for review only as needs-review, with testing too (CD-030)", () => {
  const block = (name, status) => `${name}:\n  path: docs/${name}.md\n  status: ${status}\n  pullRequest: null\n  branch: null\n  baseline:\n    mergeCommit: null\n    approvedAt: null\n    approvedBy: null\n    sha256: null\n`;
  const beforeText = before.replace("authorization:", `${block("implementation", "approved")}${block("testing", "none")}authorization:`);
  let recorded = setYamlPath(beforeText, "testing.status", "approved");
  recorded = setYamlPath(recorded, "testing.pullRequest", 12);
  recorded = setYamlPath(recorded, "testing.baseline.mergeCommit", MERGE);
  recorded = setYamlPath(recorded, "testing.baseline.approvedAt", "2026-11-14T08:00:00.000Z");
  recorded = setYamlPath(recorded, "testing.baseline.approvedBy", `slack:T0TEAM:${ANAK}`);
  recorded = setYamlPath(recorded, "testing.baseline.sha256", "ab".repeat(32));
  const check = (after, document = "testing") => evaluateRecordingPullRequest({
    files: [{ path: PATH, status: "modified" }],
    reference: reference({ document }),
    approval: approvalFor(),
    sourcePull: { repo: "o/r", number: 12, headSha: HEAD, merged: true, mergeCommitSha: MERGE },
    beforeYaml: parseSimpleYaml(beforeText),
    afterYaml: parseSimpleYaml(after),
    beforeText,
    afterText: after,
  });
  assert.equal(check(recorded).ok, true, check(recorded).reason);
  const flagged = setYamlPath(setYamlPath(recorded, "implementation.status", "needs-review"), "testing.status", "needs-review");
  assert.equal(check(flagged).ok, true, check(flagged).reason);
  assert.equal(check(setYamlPath(recorded, "implementation.status", "needs-review")).reason, "wrong field", "testing must be marked too");
  assert.equal(check(setYamlPath(flagged, "implementation.status", "rejected")).reason, "wrong field");
  assert.equal(check(setYamlPath(recorded, "implementation.pullRequest", 99)).reason, "wrong field");
});
