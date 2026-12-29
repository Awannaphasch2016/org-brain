import { createHash } from "node:crypto";
import { markProjectRejected } from "./baseline.mjs";
import { verifyGateDecision } from "./gate-decision.mjs";
import {
  closePullRequest,
  getPullRequestStatus,
  listIssueComments,
  openProjectYamlPullRequest,
  readRepoTextFile,
} from "./github.mjs";
import { EMPTY_PROJECT_PLAN_BLOCK } from "./plan-yaml.mjs";
import { parseSimpleYaml, setYamlPath } from "./project-yaml.mjs";

export const PROJECT_ID_MAX = 48;
const PROJECT_ID = /^[a-z0-9][a-z0-9-]*$/;
const UPLOADER = /^slack:[^:\s]+:([UW][A-Z0-9]+)$/;
const STAMP = /^[0-9]{8}T[0-9]{6}Z$/;

export const STARTER_SCALAR_PATHS = [
  "status",
  "intake.source.path",
  "intake.source.sha256",
  "intake.source.mediaType",
  "intake.source.uploadedBy",
  "intake.source.uploadedAt",
  "intake.source.slackFileId",
  "intake.setupPullRequest",
  "tor.path",
  "tor.status",
  "tor.pullRequest",
  "tor.branch",
  "tor.baseline.mergeCommit",
  "tor.baseline.approvedAt",
  "tor.baseline.approvedBy",
  "tor.baseline.sha256",
  "projectPlan.path",
  "projectPlan.status",
  "projectPlan.pullRequest",
  "projectPlan.branch",
  "projectPlan.baseline.mergeCommit",
  "projectPlan.baseline.approvedAt",
  "projectPlan.baseline.approvedBy",
  "projectPlan.baseline.sha256",
  "projectPlan.baseline.sourceTorCommit",
  "srs.path",
  "srs.status",
  "srs.pullRequest",
  "srs.branch",
  "srs.baseline.mergeCommit",
  "srs.baseline.approvedAt",
  "srs.baseline.approvedBy",
  "srs.baseline.sha256",
  "srs.baseline.sourceTorCommit",
  "srs.baseline.sourcePlanCommit",
  "srs.baseline.sourcePlanSha256",
  "srs.review.required",
  "srs.review.reason",
  "srs.review.flaggedAt",
  "srs.review.previousSourcePlanCommit",
  "srs.review.newPlanCommit",
  "architecture.path",
  "architecture.status",
  "architecture.pullRequest",
  "architecture.branch",
  "architecture.baseline.mergeCommit",
  "architecture.baseline.approvedAt",
  "architecture.baseline.approvedBy",
  "architecture.baseline.sha256",
  "architecture.baseline.sourceSrsCommit",
  "planning.path",
  "planning.status",
  "planning.pullRequest",
  "planning.branch",
  "planning.baseline.mergeCommit",
  "planning.baseline.approvedAt",
  "planning.baseline.approvedBy",
  "planning.baseline.sha256",
  "planning.baseline.sourceArchCommit",
  "implementation.path",
  "implementation.status",
  "implementation.pullRequest",
  "implementation.branch",
  "implementation.baseline.mergeCommit",
  "implementation.baseline.approvedAt",
  "implementation.baseline.approvedBy",
  "implementation.baseline.sha256",
  "implementation.baseline.sourcePlanningCommit",
  "testing.path",
  "testing.status",
  "testing.pullRequest",
  "testing.baseline.mergeCommit",
  "testing.baseline.approvedAt",
  "testing.baseline.approvedBy",
  "testing.baseline.sha256",
  "testing.baseline.sourceImplementationCommit",
  "uat.path",
  "uat.status",
  "uat.pullRequest",
  "uat.baseline.mergeCommit",
  "uat.baseline.approvedAt",
  "uat.baseline.approvedBy",
  "uat.baseline.sha256",
  "uat.baseline.sourceTestingCommit",
  "release.path",
  "release.status",
  "release.pullRequest",
  "release.branch",
  "release.deployed",
  "release.baseline.mergeCommit",
  "release.baseline.approvedAt",
  "release.baseline.approvedBy",
  "release.baseline.sha256",
  "release.baseline.sourceUatCommit",
  "closure.path",
  "closure.status",
  "closure.pullRequest",
  "closure.baseline.mergeCommit",
  "closure.baseline.approvedAt",
  "closure.baseline.approvedBy",
  "closure.baseline.sha256",
  "closure.baseline.sourceReleaseCommit",
];

function quote(value) {
  return JSON.stringify(String(value));
}

export function assessProjectId(projectId) {
  if (typeof projectId !== "string" || !PROJECT_ID.test(projectId) || projectId.length > PROJECT_ID_MAX) {
    return { ok: false, reason: "invalid project id" };
  }
  return { ok: true };
}

export function assessTorUpload({ filename, mediaType, bytes }) {
  const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes ?? []);
  if (buffer.byteLength === 0) return { ok: false, reason: "empty file" };
  if (buffer.byteLength > 1_000_000) return { ok: false, reason: "file is larger than 1 MB" };
  const name = String(filename ?? "").toLowerCase();
  const markdown = name.endsWith(".md");
  const plain = name.endsWith(".txt");
  if (!markdown && !plain) return { ok: false, reason: "wrong file type" };
  if (markdown && mediaType !== "text/markdown") return { ok: false, reason: "wrong file type" };
  if (plain && mediaType !== "text/plain") return { ok: false, reason: "wrong file type" };
  if (buffer.includes(0)) return { ok: false, reason: "binary file" };
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return { ok: false, reason: "binary file" };
  }
  return { ok: true, text: buffer.toString("utf8"), sha256: createHash("sha256").update(buffer).digest("hex") };
}

export function mediaTypeForTorFilename(filename) {
  const name = String(filename ?? "").toLowerCase();
  if (name.endsWith(".md")) return "text/markdown";
  if (name.endsWith(".txt")) return "text/plain";
  return null;
}

export function slackUserFromUploader(uploadedBy) {
  const match = UPLOADER.exec(String(uploadedBy ?? ""));
  return match?.[1] ?? null;
}

export function renderStarterProjectYaml({
  id,
  title,
  uploader,
  uploadedAt,
  slackFileId,
  sourceSha256,
  mediaType,
  knowledgeCommit = null,
}) {
  const userId = slackUserFromUploader(uploader);
  // The organizational brain's version this project started from: the commit
  // of the default branch at setup, whose knowledge/ seeded the register.
  const pin = /^[0-9a-f]{40}$/.test(String(knowledgeCommit ?? "")) ? `companyKnowledge:\n  commit: ${knowledgeCommit}\n` : "";
  return `id: ${id}
title: ${quote(title)}
status: active
workflowDefinition: iso
intake:
  source:
    path: intake/tor-source.md
    sha256: ${sourceSha256}
    mediaType: ${mediaType}
    uploadedBy: ${quote(uploader)}
    uploadedAt: ${quote(uploadedAt)}
    slackFileId: ${slackFileId}
  setupPullRequest: null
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
${EMPTY_PROJECT_PLAN_BLOCK}srs:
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
    sourcePlanCommit: null
    sourcePlanSha256: null
  review:
    required: false
    reason: null
    flaggedAt: null
    previousSourcePlanCommit: null
    newPlanCommit: null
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
planning:
  path: docs/feature-issues.md
  status: none
  pullRequest: null
  branch: null
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
    sourceArchCommit: null
implementation:
  path: docs/implementation-report.md
  status: none
  pullRequest: null
  branch: null
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
    sourcePlanningCommit: null
testing:
  path: docs/test-report.md
  status: none
  pullRequest: null
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
    sourceImplementationCommit: null
uat:
  path: docs/uat-report.md
  status: none
  pullRequest: null
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
    sourceTestingCommit: null
release:
  path: docs/release-verification.md
  status: none
  pullRequest: null
  branch: null
  deployed: false
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
    sourceUatCommit: null
closure:
  path: docs/closure-report.md
  status: none
  pullRequest: null
  baseline:
    mergeCommit: null
    approvedAt: null
    approvedBy: null
    sha256: null
    sourceReleaseCommit: null
${pin}authorization:
  allowedSlackUserIds:
    - ${userId}
`;
}

async function defaultBranch(client) {
  const repository = await client.request("GET", `/repos/${client.owner}/${client.repo}`);
  if (typeof repository?.default_branch !== "string" || !repository.default_branch) {
    throw new Error("repository has no default branch");
  }
  return repository.default_branch;
}

export async function projectIdAvailable(client, projectId) {
  return projectIdAvailableIn(client, projectId);
}

async function projectIdAvailableIn(client, projectId) {
  const base = await defaultBranch(client);
  const existing = await client.request(
    "GET",
    `/repos/${client.owner}/${client.repo}/contents/projects/${projectId}?ref=${encodeURIComponent(base)}`,
    { allowNotFound: true },
  );
  if (existing) return { ok: false, reason: "project id already exists on the default branch" };
  // Only an open setup or TOR pull request holds the id. A leftover branch from
  // a closed or abandoned attempt does not (live 2026-11-29: branches from the
  // first runs blocked task-tracker-lite and -2 for good).
  const pulls = await client.request("GET", `/repos/${client.owner}/${client.repo}/pulls?state=open&per_page=100`);
  const open = (Array.isArray(pulls) ? pulls : []).find((pull) => {
    const head = String(pull?.head?.ref ?? "");
    return head.startsWith(`setup/${projectId}/`) || head.startsWith(`tor/${projectId}/`);
  });
  if (open) return { ok: false, reason: `project id already has an open setup or TOR pull request (#${open.number})` };
  return { ok: true, base };
}

export async function closeSetupProject(client, { projectId, pullNumber }) {
  const id = assessProjectId(projectId);
  if (!id.ok) throw new Error(id.reason);
  const status = await getPullRequestStatus(client, pullNumber);
  const head = String(status.headRef ?? "");
  // A reject pull request's branch, setup/<id>/reject/<stamp>, starts like a setup branch but is not one.
  if (!head.startsWith(`setup/${projectId}/`) || head.startsWith(`setup/${projectId}/reject/`)) {
    throw new Error("refusing to close a pull request that is not this project's setup");
  }
  if (status.merged) throw new Error("refusing to close a merged setup pull request");
  await closePullRequest(client, pullNumber);
  return { closed: true, merged: false, pullNumber };
}

async function verifiedDecision(client, { pullNumber, projectId, expectedAction, allowedUserIds, signingSecret, liveHeadSha }) {
  if (!client.identity?.botLogin) throw new Error("refusing to read a gate decision without a GitHub identity");
  const comments = await listIssueComments(client, pullNumber);
  let found = null;
  for (const comment of comments) {
    const result = verifyGateDecision({
      comment,
      expectedAuthorLogin: client.identity.botLogin,
      repo: `${client.owner}/${client.repo}`,
      pullNumber,
      liveHeadSha,
      allowedUserIds,
      projectId,
      signingSecret,
      requireCi: false,
      ciGreen: true,
      expectedAction,
    });
    if (result.ok) found = result.decision;
  }
  return found;
}

export async function openRejectedStatusPullRequest(client, input) {
  const id = assessProjectId(input.projectId);
  if (!id.ok) throw new Error(id.reason);
  if (!STAMP.test(input.stamp)) throw new Error(`invalid setup stamp: ${input.stamp}`);
  const status = await getPullRequestStatus(client, input.pullNumber);
  if (!status.headSha) throw new Error("the pull request has no head commit");
  const decision = await verifiedDecision(client, {
    pullNumber: input.pullNumber,
    projectId: input.projectId,
    expectedAction: "reject",
    allowedUserIds: input.allowedUserIds,
    signingSecret: input.signingSecret,
    liveHeadSha: status.headSha,
  });
  if (!decision || decision.action !== "reject") {
    throw new Error("refusing to mark a project rejected without a gate reject decision");
  }
  const base = await defaultBranch(client);
  const path = `projects/${input.projectId}/project.yaml`;
  const current = await readRepoTextFile(client, path, base);
  if (current == null) throw new Error("project.yaml was not found on the default branch");
  const projectYaml = markProjectRejected(current);
  const before = parseSimpleYaml(current);
  const after = parseSimpleYaml(projectYaml);
  if (after.status !== "rejected" || before.status === "rejected") {
    throw new Error("rejected status was not recorded");
  }
  const opened = await openProjectYamlPullRequest(client, {
    projectId: input.projectId,
    baseBranch: base,
    branch: `setup/${input.projectId}/reject/${input.stamp}`,
    title: `Reject ${input.projectId}`,
    message: `Mark ${input.projectId} rejected`,
    projectYamlPath: path,
    projectYaml,
    body: `Records status: rejected for \`${input.projectId}\` from gate decision on pull request #${input.pullNumber}. This pull request does not merge itself.`,
  });
  return { ...opened, merged: false, status: "rejected" };
}

export function starterYamlAcceptsWrites(yaml) {
  let next = yaml;
  for (const path of STARTER_SCALAR_PATHS) {
    const sample = path.endsWith("pullRequest") || path === "intake.setupPullRequest" ? 1 : "value";
    next = setYamlPath(next, path, sample);
  }
  return parseSimpleYaml(next);
}
