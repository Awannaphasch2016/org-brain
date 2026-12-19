import assert from "node:assert/strict";
import test from "node:test";
import { UNSIGNED_DECISION, buildDecision, renderDecisionComment, verifyGateDecision } from "../lib/gate-decision.mjs";
import { MERGE_REFUSED, githubRepoFromEnv, mergeApprovedPullRequest } from "../lib/github.mjs";
import { IDENTITY, gateGithub, pullFixture } from "./gate-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const MOVED = "b".repeat(40);
const BASE = "c".repeat(40);
const ANAK = "U0CFRUV378D";

test("GITHUB_REPOSITORY is required and does not guess a repository", () => {
  assert.throws(() => githubRepoFromEnv({}), /GITHUB_REPOSITORY is required/);
  assert.throws(() => githubRepoFromEnv({ GITHUB_REPOSITORY: "" }), /GITHUB_REPOSITORY is required/);
  assert.throws(() => githubRepoFromEnv({ GITHUB_REPOSITORY: "owner/repo/extra" }), /must be owner\/repo/);
  assert.deepEqual(githubRepoFromEnv({ GITHUB_REPOSITORY: "Awannaphasch2016/org-brain" }), {
    owner: "Awannaphasch2016",
    repo: "org-brain",
  });
});

test("merge is refused without a decision", async () => {
  const harness = harnessFor();
  await assert.rejects(() => merge(harness), new RegExp(MERGE_REFUSED));
  assert.equal(harness.state.merges.length, 0);
});

test("merge is refused when the head SHA moved after approval", async () => {
  const harness = harnessFor({ headSha: MOVED, comment: decisionComment() });
  await assert.rejects(() => merge(harness), /head SHA moved after approval/);
  assert.equal(harness.state.merges.length, 0);
});

test("an approval posted after the first 30 comments is still found", async () => {
  const filler = Array.from({ length: 53 }, (_, index) => ({ id: index + 1, body: `note ${index + 1}`, user: { login: IDENTITY.botLogin } }));
  const approval = decisionComment();
  const harness = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    comments: { 12: [...filler, { id: 54, body: approval.body, user: { login: approval.login } }] },
  });
  await merge(harness);
  assert.equal(harness.state.merges.length, 1);
  assert.ok(harness.calls.some((call) => call.url.includes("/issues/12/comments?page=2")));
});

test("merge is refused for a decision comment not authored by the bot", async () => {
  const harness = harnessFor({ comment: decisionComment({ login: "Awannaphasch2016" }) });
  await assert.rejects(() => merge(harness), /not authored by the gate identity/);
  assert.equal(harness.state.merges.length, 0);
});

test("merge is refused for a non-allowlisted decider and for the wrong project", async () => {
  const outsider = harnessFor({
    comment: decisionComment({ decidedBy: "slack:T0TEAM:UOUTSIDER" }),
  });
  await assert.rejects(() => merge(outsider), /not on the allowlist/);
  const wrongProject = harnessFor({ comment: decisionComment({ projectId: "other-project" }) });
  await assert.rejects(() => merge(wrongProject), /wrong project/);
});

test("merge is refused when required CI is not green", async () => {
  const failing = harnessFor({
    comment: decisionComment(),
    checks: { [HEAD]: [{ name: "check", status: "completed", conclusion: "failure" }] },
  });
  await assert.rejects(() => merge(failing), /required CI failed/);
  const otherName = harnessFor({
    comment: decisionComment(),
    checks: { [HEAD]: [{ name: "build", status: "completed", conclusion: "success" }] },
  });
  await assert.rejects(() => merge(otherName), /required CI is still running/);
  const pending = harnessFor({
    comment: decisionComment(),
    checks: { [HEAD]: [{ name: "check", status: "in_progress", conclusion: null }] },
  });
  await assert.rejects(() => merge(pending), /required CI is still running/);
  assert.equal(failing.state.merges.length, 0);
});

test("merge re-reads the head immediately before the GitHub sha parameter", async () => {
  const harness = harnessFor({
    comment: decisionComment(),
    headOnRead: ({ number, read }) => (number === 12 && read >= 2 ? MOVED : null),
  });
  await assert.rejects(() => merge(harness), /head SHA moved before merge/);
  assert.equal(harness.state.merges.length, 0);
});

test("a plain object cannot authorize a merge, and a seal does not cover another repository", async () => {
  const harness = harnessFor({ comment: decisionComment() });
  await assert.rejects(
    () => harness.client.request("PUT", "/repos/o/r/pulls/12/merge", {
      body: { sha: HEAD, merge_method: "merge" },
      mergeAuthorization: { kind: "gate", repo: "o/r", pr: 12, headSha: HEAD },
    }),
    new RegExp(MERGE_REFUSED),
  );
  const verified = verifyGateDecision({
    comment: { body: decisionComment().body, authorLogin: IDENTITY.botLogin },
    expectedAuthorLogin: IDENTITY.botLogin,
    repo: "o/r",
    pullNumber: 12,
    liveHeadSha: HEAD,
    allowedUserIds: [ANAK],
    projectId: "demo",
    signingSecret: SECRET,
    requireCi: false,
  });
  assert.equal(verified.ok, true);
  await assert.rejects(
    () => harness.client.request("PUT", "/repos/other/repo/pulls/12/merge", {
      body: { sha: HEAD, merge_method: "merge" },
      mergeAuthorization: verified.authorization,
    }),
    /different repository/,
  );
});

test("merge sends sha=headSha and merge_method=merge for a verified decision", async () => {
  const harness = harnessFor({ comment: decisionComment() });
  await merge(harness);
  assert.equal(harness.state.merges.length, 1);
  assert.equal(harness.state.merges[0].body.sha, HEAD);
  assert.equal(harness.state.merges[0].body.merge_method, "merge");
  assert.match(harness.state.merges[0].body.commit_message, /GitHub identity: github-app \(factory\[bot\]\)/);
});

test("a decision that only claims approval in text is refused when the signature binding does not match", async () => {
  const claimed = buildDecision({
    projectId: "demo",
    stage: "tor",
    repo: "o/r",
    pr: 12,
    headSha: HEAD,
    baseSha: BASE,
    action: "approve",
    decidedBy: `slack:T0TEAM:${ANAK}`,
    decidedAt: "2026-11-14T08:00:00.000Z",
    slack: { channel: "C0CG6SG8PNW", ts: "1.2", permalink: null, verification: "hmac", requestTimestamp: "1" },
    reason: null,
    humanCommits: [],
    idempotencyKey: "claimed",
    signingSecret: "someone-elses-secret",
  });
  const harness = harnessFor({ comment: { body: renderDecisionComment(claimed, IDENTITY.label), login: IDENTITY.botLogin } });
  await assert.rejects(() => merge(harness), /not bound to the signed Slack event/);
});

function merge(harness) {
  return mergeApprovedPullRequest(harness.client, {
    pullNumber: 12,
    projectId: "demo",
    allowedUserIds: [ANAK],
    signingSecret: SECRET,
    env: { FACTORY_REQUIRED_CHECK: "check" },
  });
}

function harnessFor({ headSha = HEAD, comment = null, checks, headOnRead, headRef } = {}) {
  return gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha, baseSha: BASE, ...(headRef ? { headRef } : {}) }) },
    comments: comment ? { 12: [{ id: 1, body: comment.body, user: { login: comment.login } }] } : {},
    checks,
    headOnRead,
  });
}

function decisionComment(overrides = {}) {
  const decision = buildDecision({
    projectId: overrides.projectId ?? "demo",
    stage: "tor",
    repo: "o/r",
    pr: 12,
    headSha: HEAD,
    baseSha: BASE,
    action: "approve",
    decidedBy: overrides.decidedBy ?? `slack:T0TEAM:${ANAK}`,
    decidedAt: "2026-11-14T08:00:00.000Z",
    slack: { channel: "C0CG6SG8PNW", ts: "1700000000.000100", permalink: null, verification: "hmac", requestTimestamp: "1700000000" },
    reason: null,
    humanCommits: [],
    idempotencyKey: "decision-key",
    signingSecret: SECRET,
  });
  return { body: renderDecisionComment(decision, IDENTITY.label), login: overrides.login ?? IDENTITY.botLogin };
}

test("only the required checks decide: the platform check, plus the project's own check on code", async () => {
  // Owner's decision, 2026-11-30 (Option 2): the platform's Vercel preview and
  // other checks do not block a project's gate; a build or test pull request
  // also needs the project's own check.
  const { requiredChecksForBranch } = await import("../lib/gate-decision.mjs");
  assert.deepEqual(requiredChecksForBranch("tor/demo/20261130T000000Z"), ["check"]);
  assert.deepEqual(requiredChecksForBranch("impl/demo/20261130T000000Z"), ["check", "project", "verify"]);
  assert.deepEqual(requiredChecksForBranch("test/demo/20261130T000000Z"), ["check", "project"]);
  assert.deepEqual(requiredChecksForBranch("impl/demo/baseline/20261130T000000Z"), ["check"]);

  const unrelated = harnessFor({
    comment: decisionComment(),
    checks: {
      [HEAD]: [
        { name: "check", status: "completed", conclusion: "success" },
        { name: "Vercel Preview Comments", status: "in_progress", conclusion: null },
      ],
    },
  });
  await merge(unrelated);
  assert.equal(unrelated.state.merges.length, 1, "an unrelated running check does not hold the merge");

  const build = harnessFor({
    comment: decisionComment(),
    headRef: "impl/demo/20261130T000000Z",
    checks: { [HEAD]: [{ name: "check", status: "completed", conclusion: "success" }] },
  });
  await assert.rejects(() => merge(build), /required CI is still running/, "a build waits for the project's check");
  const buildFailed = harnessFor({
    comment: decisionComment(),
    headRef: "impl/demo/20261130T000000Z",
    checks: { [HEAD]: [{ name: "check", status: "completed", conclusion: "success" }, { name: "project", status: "completed", conclusion: "failure" }] },
  });
  await assert.rejects(() => merge(buildFailed), /required CI failed/);
});

test("only the newest run of a check counts, so a re-run can replace a failure", async () => {
  // Live 2026-11-29 (#129): after a reopen re-ran CI, GitHub listed both the
  // old failed check and the new one on the same commit.
  const { ciState } = await import("../lib/gate-decision.mjs");
  const old = { id: 1, name: "check", status: "completed", conclusion: "failure", startedAt: "2026-11-29T15:54:43Z" };
  const rerun = { id: 2, name: "check", status: "completed", conclusion: "success", startedAt: "2026-11-29T17:03:19Z" };
  assert.equal(ciState({ checkRuns: [old, rerun], requiredChecks: ["check"] }), "success");
  assert.equal(ciState({ checkRuns: [rerun, old], requiredChecks: ["check"] }), "success");
  assert.equal(ciState({ checkRuns: [old, { ...rerun, status: "in_progress", conclusion: null }], requiredChecks: ["check"] }), "pending");
  assert.equal(ciState({ checkRuns: [{ ...rerun, conclusion: "success", startedAt: "2026-11-29T15:00:00Z" }, old], requiredChecks: ["check"] }), "failure", "an older success does not hide a newer failure");
});

// W0-7: a decision record must be signed on every channel. An eve-connect
// (Slack connector) record used to count on the GitHub App's authorship alone.
test("an eve-connect decision counts only with a valid signature", () => {
  const record = (signingSecret) => buildDecision({
    projectId: "demo",
    stage: "tor",
    repo: "o/r",
    pr: 12,
    headSha: HEAD,
    baseSha: BASE,
    action: "approve",
    decidedBy: `slack:T0TEAM:${ANAK}`,
    decidedAt: "2026-12-19T08:00:00.000Z",
    slack: { channel: "C0CG6SG8PNW", ts: "1700000000.000100", permalink: null, verification: "eve-connect", requestTimestamp: "1700000000" },
    reason: null,
    humanCommits: [],
    idempotencyKey: "decision-key",
    signingSecret,
  });
  const verify = (decision) => verifyGateDecision({
    comment: { body: renderDecisionComment(decision, IDENTITY.label), authorLogin: IDENTITY.botLogin },
    expectedAuthorLogin: IDENTITY.botLogin,
    repo: "o/r",
    pullNumber: 12,
    liveHeadSha: HEAD,
    allowedUserIds: [ANAK],
    projectId: "demo",
    signingSecret: SECRET,
    requireCi: false,
  });
  assert.ok(IDENTITY.botLogin.endsWith("[bot]"), "the record is authored by the GitHub App");

  const unsigned = record(undefined);
  assert.equal(unsigned.slack.mac, undefined);
  const refused = verify(unsigned);
  assert.equal(refused.ok, false, "authorship alone does not make a decision");
  assert.equal(refused.reason, UNSIGNED_DECISION);
  assert.match(refused.reason, /karant\.ai/, "the owner is told to decide again");

  assert.equal(verify(record(SECRET)).ok, true, "a signed record counts");

  const signed = record(SECRET);
  const tampered = { ...signed, slack: { ...signed.slack, mac: signed.slack.mac.replace(/^./, (c) => (c === "0" ? "1" : "0")) } };
  assert.match(verify(tampered).reason, /not bound/, "a changed signature is refused");
  assert.match(verify(record("another-key")).reason, /not bound/, "a record signed with another key is refused");
  assert.match(verify({ ...signed, reason: "edited after signing" }).reason, /not bound/, "a changed record is refused");
});

test("an unsigned hmac record is refused too, whatever the GitHub identity", () => {
  const { body } = decisionComment();
  const decision = JSON.parse(body.match(/```json\n([\s\S]*?)\n```/)[1]);
  delete decision.slack.mac;
  const result = verifyGateDecision({
    comment: { body: renderDecisionComment(decision, IDENTITY.label), authorLogin: IDENTITY.botLogin },
    expectedAuthorLogin: IDENTITY.botLogin,
    repo: "o/r",
    pullNumber: 12,
    liveHeadSha: HEAD,
    allowedUserIds: [ANAK],
    projectId: "demo",
    signingSecret: SECRET,
    requireCi: false,
  });
  assert.equal(result.reason, UNSIGNED_DECISION);
});
