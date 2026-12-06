import { REGISTER_FILE, seedOpenItems } from "./open-items.mjs";
import { createHash } from "node:crypto";
import { authorizeSlackActor } from "./authz.mjs";
import { markProjectRejected } from "./baseline.mjs";
import { verifyGateDecision } from "./gate-decision.mjs";
import {
  closePullRequest,
  getPullRequestStatus,
  listIssueComments,
  openProjectYamlPullRequest,
  openSetupPullRequest,
  readRepoTextFile,
} from "./github.mjs";
import { EMPTY_PROJECT_PLAN_BLOCK } from "./plan-yaml.mjs";
import { parseSimpleYaml, setYamlPath } from "./project-yaml.mjs";
import { renderGateCard } from "./slack-gate.mjs";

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

const ATTACHMENT_ROOT = "/workspace/.eve/attachments/";

export function resolveSlackAttachmentPath(inputPath) {
  if (typeof inputPath !== "string" || !inputPath.trim()) {
    return { ok: false, reason: "attachment path is missing" };
  }
  const raw = inputPath.trim().replace(/\\/g, "/");
  if (raw.includes("\0")) return { ok: false, reason: "attachment path is outside the Slack upload store" };
  const absolute = raw.startsWith("/workspace/")
    ? raw
    : raw.startsWith("/")
      ? `/workspace${raw}`
      : `/workspace/${raw.replace(/^\.\//, "")}`;
  const parts = [];
  for (const part of absolute.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") return { ok: false, reason: "attachment path is outside the Slack upload store" };
    parts.push(part);
  }
  const normalized = `/${parts.join("/")}`;
  if (!normalized.startsWith(ATTACHMENT_ROOT)) {
    return { ok: false, reason: "attachment path is outside the Slack upload store" };
  }
  const rest = normalized.slice(ATTACHMENT_ROOT.length);
  const segments = rest.split("/");
  if (segments.length !== 2 || segments.some((segment) => !segment || segment === "." || segment === "..")) {
    return { ok: false, reason: "attachment path is outside the Slack upload store" };
  }
  return {
    ok: true,
    path: normalized,
    filename: segments[1],
    attachmentId: segments[0],
  };
}

export function mediaTypeForTorFilename(filename) {
  const name = String(filename ?? "").toLowerCase();
  if (name.endsWith(".md")) return "text/markdown";
  if (name.endsWith(".txt")) return "text/plain";
  return null;
}

export function loadSlackUpload({ attachmentPath, bytes }) {
  const located = resolveSlackAttachmentPath(attachmentPath);
  if (!located.ok) return located;
  const mediaType = mediaTypeForTorFilename(located.filename);
  if (!mediaType) return { ok: false, reason: "wrong file type" };
  const upload = assessTorUpload({ filename: located.filename, mediaType, bytes });
  if (!upload.ok) return upload;
  return {
    ok: true,
    ...upload,
    path: located.path,
    filename: located.filename,
    mediaType,
    slackFileId: `attachment:${located.attachmentId}`,
  };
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

// The head commit of a branch, or null when it cannot be read.
async function branchHead(client, branch) {
  try {
    const ref = await client.request("GET", `/repos/${client.owner}/${client.repo}/git/ref/heads/${encodeURIComponent(branch)}`);
    const sha = ref?.object?.sha;
    return /^[0-9a-f]{40}$/.test(String(sha ?? "")) ? sha : null;
  } catch {
    return null;
  }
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

// Two pastes of the same TOR differ only in spacing, so whitespace is folded.
export function torFingerprint(text) {
  const folded = String(text ?? "").replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
  return createHash("sha256").update(folded, "utf8").digest("hex");
}

// A setup for a TOR that is already a project on the default branch, or in an
// open setup pull request, is a duplicate. A rejected project does not count.
export async function findDuplicateSetup(client, { text, base }) {
  const fingerprint = torFingerprint(text);
  const listing = await client.request(
    "GET",
    `/repos/${client.owner}/${client.repo}/contents/projects?ref=${encodeURIComponent(base)}`,
    { allowNotFound: true },
  );
  for (const entry of Array.isArray(listing) ? listing.slice(0, 200) : []) {
    if (entry?.type !== "dir" || typeof entry.name !== "string") continue;
    const yaml = await readRepoTextFile(client, `projects/${entry.name}/project.yaml`, base);
    if (!yaml) continue;
    let project;
    try {
      project = parseSimpleYaml(yaml);
    } catch {
      continue;
    }
    if (project?.status === "rejected") continue;
    const source = await readRepoTextFile(client, `projects/${entry.name}/${project?.intake?.source?.path ?? "intake/tor-source.md"}`, base);
    if (source != null && torFingerprint(source) === fingerprint) return { projectId: entry.name, where: "default branch", pullNumber: null };
  }
  const pulls = await client.request("GET", `/repos/${client.owner}/${client.repo}/pulls?state=open&per_page=100`);
  for (const pull of Array.isArray(pulls) ? pulls : []) {
    const match = String(pull?.head?.ref ?? "").match(/^setup\/([a-z0-9][a-z0-9-]*)\//);
    if (!match) continue;
    const source = await readRepoTextFile(client, `projects/${match[1]}/intake/tor-source.md`, pull.head.ref);
    if (source != null && torFingerprint(source) === fingerprint) return { projectId: match[1], where: "open setup pull request", pullNumber: pull.number };
  }
  return null;
}

function resolveIntake(input) {
  if (input.source === "slack-file") {
    const fileId = String(input.slackFileId ?? "");
    if (!/^F[A-Z0-9]+$/.test(fileId)) return { ok: false, reason: "Slack file id is missing" };
    const mediaType = mediaTypeForTorFilename(input.filename);
    if (!mediaType) return { ok: false, reason: "wrong file type" };
    const bytes = Buffer.from(typeof input.text === "string" ? input.text : "", "utf8");
    const upload = assessTorUpload({ filename: input.filename, mediaType, bytes });
    if (!upload.ok) return upload;
    // The Slack channel downloaded the file and gave its hash; text that
    // differs was changed on the way to this tool.
    if (upload.sha256 !== String(input.fileSha256 ?? "").toLowerCase()) {
      return { ok: false, reason: "file text does not match the Slack file; pass it unchanged" };
    }
    return { ok: true, text: upload.text, sha256: upload.sha256, mediaType, slackFileId: `file:${fileId}` };
  }
  if (input.source === "slack-message") {
    const text = typeof input.text === "string" ? input.text : "";
    if (text.trim().length === 0) return { ok: false, reason: "empty file" };
    const channel = String(input.slackChannelId ?? "");
    const ts = String(input.slackMessageTs ?? "");
    if (!channel || !ts || /\s/.test(channel) || /\s/.test(ts)) {
      return { ok: false, reason: "message reference is missing" };
    }
    const upload = assessTorUpload({
      filename: "message.md",
      mediaType: "text/markdown",
      bytes: Buffer.from(text, "utf8"),
    });
    if (!upload.ok) return upload;
    return {
      ok: true,
      text: upload.text,
      sha256: upload.sha256,
      mediaType: "text/markdown",
      slackFileId: `msg:${channel}:${ts}`,
    };
  }
  const upload = assessTorUpload({ filename: input.filename, mediaType: input.mediaType, bytes: input.bytes });
  if (!upload.ok) return upload;
  return {
    ok: true,
    text: upload.text,
    sha256: upload.sha256,
    mediaType: input.mediaType,
    slackFileId: input.slackFileId,
  };
}

// A taken project id gets a random numeric suffix instead of blocking the
// setup (owner's request, 2026-11-29): task-tracker-lite becomes, for
// example, task-tracker-lite-4821. Each candidate is checked like the
// requested id, so the result is never another project's id.
export async function chooseProjectId(client, requested, { random = Math.random, attempts = 10, available = null } = {}) {
  // CD-041: with a registry, an id is free when no project and no repository
  // has it (available); without one, when the platform's repository has none.
  const projectIdAvailable = typeof available === "function" ? available : (id) => projectIdAvailableIn(client, id);
  const first = await projectIdAvailable(requested);
  if (first.ok) return { projectId: requested, requestedProjectId: requested, renamed: false, base: first.base };
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const suffix = String(1000 + Math.floor(random() * 9000));
    const stem = requested.slice(0, PROJECT_ID_MAX - suffix.length - 1).replace(/-+$/, "");
    const candidate = `${stem}-${suffix}`;
    if (!assessProjectId(candidate).ok) continue;
    const free = await projectIdAvailable(candidate);
    if (free.ok) {
      return { projectId: candidate, requestedProjectId: requested, renamed: true, reason: first.reason, base: free.base };
    }
  }
  throw new Error(`no free project id near ${requested} after ${attempts} tries`);
}

export async function createProjectSetup(client, input) {
  const id = assessProjectId(input.projectId);
  if (!id.ok) throw new Error(id.reason);
  const actor = authorizeSlackActor({ userId: input.userId, allowedUserIds: input.allowedUserIds });
  if (!actor.allowed) throw new Error(actor.reason);
  const uploaderId = slackUserFromUploader(input.uploadedBy);
  if (!uploaderId || uploaderId !== input.userId) {
    throw new Error("uploader is not the signed-in Slack user");
  }
  const upload = resolveIntake(input);
  if (!upload.ok) throw new Error(upload.reason);
  // The duplicate check runs before the id check, so a repeated TOR is named
  // as the existing project instead of failing on its id.
  // CD-041: with a project registry (input.home), the project gets its own
  // repository now, in its organisation's GitHub organisation, and nothing of
  // it is written to the platform's repository. `client` stays the platform's
  // repository; `project` is where the project's files go.
  const home = input.home ?? null;
  if (input.allowDuplicate !== true) {
    const duplicate = await findDuplicateSetup(client, { text: upload.text, base: await defaultBranch(client) });
    if (duplicate) {
      const where = duplicate.pullNumber ? `${duplicate.where} #${duplicate.pullNumber}` : `the ${duplicate.where}`;
      throw new Error(
        `duplicate setup: this TOR is already project ${duplicate.projectId} (${where}). Ask the user whether to continue that project or set up a new one; only if they choose a new one, call create_project again with allowDuplicate true.`,
      );
    }
  }
  // An id the platform's repository holds from before CD-041 stays taken.
  const free = home
    ? async (candidate) => {
        const before = await projectIdAvailableIn(client, candidate);
        return before.ok ? home.available(candidate) : before;
      }
    : null;
  const chosen = await chooseProjectId(client, input.projectId, { random: input.random, available: free });
  const projectId = chosen.projectId;
  const created = home ? await home.create(projectId) : null;
  const project = created ? created.client : client;
  const available = { base: created ? created.branch : chosen.base };
  const stamp = input.stamp;
  if (!STAMP.test(stamp)) throw new Error(`invalid setup stamp: ${stamp}`);
  const projectYaml = renderStarterProjectYaml({
    id: projectId,
    title: input.title,
    uploader: input.uploadedBy,
    uploadedAt: input.uploadedAt,
    slackFileId: upload.slackFileId,
    sourceSha256: upload.sha256,
    mediaType: upload.mediaType,
    // The platform knowledge this project started from is the platform's, wherever the project lives.
    knowledgeCommit: await branchHead(client, created ? await defaultBranch(client) : available.base),
  });
  const prefix = `projects/${projectId}/`;
  const opened = await openSetupPullRequest(project, {
    projectId: projectId,
    baseBranch: available.base,
    stamp,
    title: `Set up ${projectId}`,
    body: [
      `Project setup for \`${projectId}\`.`,
      "",
      "This pull request contains only `project.yaml`, `intake/tor-source.md`, and `open-items.md` (the open items every project must decide, with proposed defaults).",
      "Reject closes it. Nothing is merged by the agent.",
    ].join("\n"),
    files: [
      { path: `${prefix}project.yaml`, content: projectYaml },
      { path: `${prefix}intake/tor-source.md`, content: upload.text },
      { path: `${prefix}${REGISTER_FILE}`, content: seedOpenItems(projectId) },
    ],
  });
  const card = renderGateCard({
    projectId: projectId,
    stage: "setup",
    repo: `${project.owner}/${project.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
  });
  return {
    ...opened,
    projectId,
    repository: created ? { repo: created.repo, url: created.url, created: created.created } : null,
    requestedProjectId: chosen.requestedProjectId,
    renamed: chosen.renamed,
    renameReason: chosen.renamed ? chosen.reason : null,
    projectYaml,
    card,
    merged: false,
  };
}

export async function closeSetupProject(client, { projectId, pullNumber }) {
  const status = await getPullRequestStatus(client, pullNumber);
  if (!String(status.headRef ?? "").startsWith(`setup/${projectId}/`)) {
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
      requireMac: client.identity.kind === "personal-token",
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
