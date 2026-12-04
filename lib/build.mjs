// Phase 5 (build): GitHub issues for the approved feature-issue plan, one
// commit per issue in dependency order on a single impl/<id>/<stamp> branch,
// and one build pull request with one gate card once every issue is in.
// CD-029: the build is one step run. The workflow chooses its branch (the open
// build pull request's branch, or a new one), and a revision adds commits to
// that branch, so it stays the same pull request.
import {
  appendCommitOnBranch,
  branchCommitMessages,
  findOpenStepRun,
  keptOpenItemsFile,
  openStepRunPullRequest,
  readRepoTextFile,
  stepRunBranch,
} from "./github.mjs";
import { planImplementationPullRequest } from "./implementation.mjs";
import { addedPackages, ciConfigFromArchitecture, ciConfigMismatch } from "./run-config.mjs";
import { validateFeatureIssues } from "./issues-validate.mjs";
import { renderGateCard } from "./slack-gate.mjs";
import { VERCEL_JSON, vercelJsonMismatch } from "./vercel-previews.mjs";

const ISSUE_COMMIT = /^(ISS-\d{3}):/;

export function buildBranchPrefix(projectId) {
  return `impl/${projectId}/`;
}

export function assertBuildBranch(projectId, branch) {
  const prefix = buildBranchPrefix(projectId);
  if (typeof branch !== "string" || !branch.startsWith(prefix) || branch.includes("..") || branch.includes("/baseline/")) {
    throw new Error(`build branch must start with ${prefix}`);
  }
  return branch;
}

// The build run's branch, chosen by the workflow (CD-029).
export async function buildRunBranch(client, { projectId, stamp }) {
  const run = await stepRunBranch(client, { branchPrefix: buildBranchPrefix(projectId), stamp });
  return { branch: run.branch, pullNumber: run.pull?.number ?? null };
}

// A commit goes only to the build run's branch: the open build pull request's
// branch when there is one.
async function assertRunBranch(client, projectId, branch) {
  const open = await findOpenStepRun(client, { branchPrefix: buildBranchPrefix(projectId) });
  if (open && open.branch !== branch) {
    throw new Error(`the build run's branch is ${open.branch} (pull request #${open.number}); commit to that branch, not ${branch}`);
  }
  return open;
}

export function issueMarker(projectId, issueId) {
  return `<!-- iso-workflows-issue ${projectId} ${issueId} -->`;
}

async function listRepoIssues(client) {
  const existing = [];
  for (let page = 1; page <= 10; page += 1) {
    const batch = await client.request("GET", `/repos/${client.owner}/${client.repo}/issues?state=all&per_page=100&page=${page}`);
    if (!Array.isArray(batch) || batch.length === 0) break;
    existing.push(...batch);
    if (batch.length < 100) break;
  }
  return existing;
}

function markedIssue(existing, projectId, issueId) {
  const marker = issueMarker(projectId, issueId);
  return existing.find((item) => !item.pull_request && String(item.body ?? "").includes(marker)) ?? null;
}

// One GitHub issue per feature issue, created once. A repeated call finds the
// marker in the existing issue's body and does not create it again.
// CD-029: the workflow calls this when the build run starts (startBuildRun),
// not the agent.
export async function ensureBuildIssues(client, { projectId, issues, planPullRequest }) {
  const existing = await listRepoIssues(client);
  const result = [];
  for (const issue of issues) {
    const marker = issueMarker(projectId, issue.id);
    const found = markedIssue(existing, projectId, issue.id);
    if (found) {
      result.push({ id: issue.id, number: found.number, url: found.html_url, created: false });
      continue;
    }
    const created = await client.request("POST", `/repos/${client.owner}/${client.repo}/issues`, {
      body: {
        title: `${issue.id}: ${issue.title}`,
        body: [
          `Feature issue ${issue.id} for \`${projectId}\`.`,
          "",
          `Source: ${issue.source ?? ""}`,
          `Requirements: ${issue.requirements ?? ""}`,
          `Acceptance: ${issue.acceptance ?? ""}`,
          planPullRequest ? `Approved plan: #${planPullRequest}` : "",
          "",
          marker,
        ].filter((line) => line !== null).join("\n"),
      },
    });
    result.push({ id: issue.id, number: created.number, url: created.html_url, created: true });
  }
  return result;
}

// The build's GitHub issues as the workflow created them. It only reads: an
// issue the workflow has not created has no number.
export async function findBuildIssues(client, { projectId, issues }) {
  const existing = await listRepoIssues(client);
  return issues.map((issue) => {
    const found = markedIssue(existing, projectId, issue.id);
    return { id: issue.id, number: found?.number ?? null, url: found?.html_url ?? null };
  });
}

// The workflow step that starts a build run (CD-029): once the feature-issue
// plan is approved and recorded, it reads the approved plan from the default
// branch and creates the run's GitHub issues, before the build agent starts.
export async function startBuildRun(client, { projectId, planPullRequest = null, baseBranch = null }) {
  const ref = baseBranch ?? (await client.request("GET", `/repos/${client.owner}/${client.repo}`))?.default_branch;
  if (typeof ref !== "string" || !ref) throw new Error("repository has no default branch");
  const docs = `projects/${projectId}/docs`;
  const plan = parsePlan(
    (await readRepoTextFile(client, `${docs}/feature-issues.md`, ref)) ?? "",
    (await readRepoTextFile(client, `${docs}/architecture.md`, ref)) ?? "",
    (await readRepoTextFile(client, `${docs}/srs.md`, ref)) ?? "",
  );
  if (!plan.ok) throw new Error(`the approved plan does not validate: ${plan.errors.join("; ")}`);
  const issues = await ensureBuildIssues(client, { projectId, issues: plan.issues, planPullRequest });
  return { issues, created: issues.filter((issue) => issue.created).length };
}

export function builtIssueIds(messages) {
  return messages.map((message) => message.match(ISSUE_COMMIT)?.[1]).filter(Boolean);
}

// The next issue may be built only once every issue it depends on is built,
// and each issue is built once. A revision of an open build pull request
// (CD-029) adds a further commit for an issue that is already built.
export function assessIssueCommit({ plan, built, issueId, revision = false }) {
  const issue = plan.issues.find((item) => item.id === issueId);
  if (!issue) return { ok: false, reason: `${issueId} is not in the approved feature-issue plan` };
  if (built.includes(issueId)) {
    if (revision) return { ok: true, issue, revision: true };
    return { ok: false, reason: `${issueId} is already built on this branch` };
  }
  const missing = issue.depends.filter((dependency) => !built.includes(dependency));
  if (missing.length) return { ok: false, reason: `${issueId} depends on ${missing.join(", ")}, which is not built yet` };
  return { ok: true, issue };
}

export async function commitBuiltIssue(client, { projectId, baseBranch, branch, plan, issueId, testsOk, files }) {
  assertBuildBranch(projectId, branch);
  const open = await assertRunBranch(client, projectId, branch);
  const built = builtIssueIds(await branchCommitMessages(client, { baseBranch, branch }));
  const assessed = assessIssueCommit({ plan, built, issueId, revision: Boolean(open) });
  if (!assessed.ok) throw new Error(assessed.reason);
  const planned = planImplementationPullRequest({ fixture: false, testsOk, projectId, files });
  if (!planned.ok) throw new Error(planned.error);
  const sha = await appendCommitOnBranch(client, {
    baseBranch,
    branch,
    message: `${issueId}: ${assessed.revision ? "revise " : ""}${assessed.issue.title}\n\nRequirements: ${assessed.issue.requirements ?? ""}`,
    files,
  });
  return { sha, branch, issueId, built: assessed.revision ? built : [...built, issueId], pullNumber: open?.number ?? null };
}

// built lists one id per issue commit, so a revision of an issue (CD-029)
// repeats its id. The card counts issues, not commits (owner, 2026-12-04:
// it showed "14/12"), and names the revised ones on a line of their own.
export function builtSummary(built) {
  const order = [...new Set(built)];
  const revised = order.filter((id) => built.filter((entry) => entry === id).length > 1);
  return { order, revised };
}

export function buildGateSummary({ plan, built, tests, packages = [] }) {
  const { order, revised } = builtSummary(built);
  return [
    `Feature issues built: ${order.length}/${plan.issues.length}`,
    `Build order: ${order.join(" → ") || "none"}`,
    ...(revised.length ? [`Revised: ${revised.join(", ")}`] : []),
    `Tests: ${tests.ok ? "pass" : "fail"} (${tests.command})`,
    // CD-028: every package this build added or changed, so the person sees it.
    `Packages added or changed by this build: ${packages.length ? packages.join(", ") : "none"}`,
  ].join("\n");
}

export async function openBuildPullRequest(client, { projectId, baseBranch, branch, plan, tests, title, issueLinks = [], openItems }) {
  assertBuildBranch(projectId, branch);
  if (!tests?.ok) throw new Error("Refusing to open the build pull request while tests fail.");
  const built = builtIssueIds(await branchCommitMessages(client, { baseBranch, branch }));
  const missing = plan.issues.map((issue) => issue.id).filter((id) => !built.includes(id));
  if (missing.length) throw new Error(`Refusing to open the build pull request before every issue is built: ${missing.join(", ")}`);
  // T2: the project's ci.json must be what the architecture decided. Projects
  // whose architecture has no Technology decisions table are not checked.
  const architecture = (await readRepoTextFile(client, `projects/${projectId}/docs/architecture.md`, baseBranch)) ?? "";
  if (ciConfigFromArchitecture(architecture)) {
    const mismatch = ciConfigMismatch(await readRepoTextFile(client, `projects/${projectId}/ci.json`, branch), architecture);
    if (mismatch.length) throw new Error(`Refusing to open the build pull request: ${mismatch.join("; ")}`);
  }
  // The project's vercel.json must be what its architecture implies, so its
  // deployment settings cannot drift (2026-12-02).
  const vercelMismatch = vercelJsonMismatch(await readRepoTextFile(client, `projects/${projectId}/${VERCEL_JSON}`, branch), architecture);
  if (vercelMismatch.length) throw new Error(`Refusing to open the build pull request: ${vercelMismatch.join("; ")}`);
  const packages = addedPackages(
    await readRepoTextFile(client, `projects/${projectId}/package.json`, baseBranch),
    await readRepoTextFile(client, `projects/${projectId}/package.json`, branch),
  );
  // T1: the register goes on the build branch as its own commit when the
  // agent changed it.
  const register = await keptOpenItemsFile(client, { projectId, baseBranch, openItems });
  if (register.length && (await readRepoTextFile(client, register[0].path, branch)) !== register[0].content) {
    await appendCommitOnBranch(client, { baseBranch, branch, message: `Open items for ${projectId}`, files: register });
  }
  // CD-029: the build run's open pull request (for example after a revision,
  // or after "Update branch" on GitHub) gets a fresh gate card for its current
  // head instead of a second pull request.
  const opened = await openStepRunPullRequest(client, {
    branchPrefix: buildBranchPrefix(projectId),
    title: title || `Build for ${projectId}`,
    branch,
    baseBranch,
    body: [
      `Build for \`${projectId}\`: one commit per approved feature issue.`,
      "",
      ...issueLinks.map((link) => `- ${link.id}: #${link.number}`),
      "",
      `Tests: ${tests.ok ? "pass" : "fail"} (\`${tests.command}\`). This pull request does not merge itself.`,
    ].join("\n"),
  });
  const summary = buildGateSummary({ plan, built, tests, packages });
  const card = renderGateCard({
    projectId,
    stage: "implementation",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    note: summary,
  });
  return { ...opened, card, summary, merged: false, recarded: opened.reused };
}

export function parsePlan(issuesMarkdown, architecture, srs) {
  return validateFeatureIssues({ issuesMarkdown, architecture, srs });
}
