// Phase 5 (build): GitHub issues for the approved feature-issue plan, one
// commit per issue in dependency order on a single impl/<id>/<stamp> branch,
// and one build pull request with one gate card once every issue is in.
import {
  appendCommitOnBranch,
  branchCommitMessages,
  closeSupersededPullRequest,
  keptOpenItemsFile,
  openPullRequestForBranch,
  readRepoTextFile,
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

export function issueMarker(projectId, issueId) {
  return `<!-- iso-workflows-issue ${projectId} ${issueId} -->`;
}

// One GitHub issue per feature issue, created once. A repeated call finds the
// marker in the existing issue's body and does not create it again.
export async function ensureBuildIssues(client, { projectId, issues, planPullRequest }) {
  const existing = [];
  for (let page = 1; page <= 10; page += 1) {
    const batch = await client.request("GET", `/repos/${client.owner}/${client.repo}/issues?state=all&per_page=100&page=${page}`);
    if (!Array.isArray(batch) || batch.length === 0) break;
    existing.push(...batch);
    if (batch.length < 100) break;
  }
  const result = [];
  for (const issue of issues) {
    const marker = issueMarker(projectId, issue.id);
    const found = existing.find((item) => !item.pull_request && String(item.body ?? "").includes(marker));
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

export function builtIssueIds(messages) {
  return messages.map((message) => message.match(ISSUE_COMMIT)?.[1]).filter(Boolean);
}

// The next issue may be built only once every issue it depends on is built,
// and each issue is built once.
export function assessIssueCommit({ plan, built, issueId }) {
  const issue = plan.issues.find((item) => item.id === issueId);
  if (!issue) return { ok: false, reason: `${issueId} is not in the approved feature-issue plan` };
  if (built.includes(issueId)) return { ok: false, reason: `${issueId} is already built on this branch` };
  const missing = issue.depends.filter((dependency) => !built.includes(dependency));
  if (missing.length) return { ok: false, reason: `${issueId} depends on ${missing.join(", ")}, which is not built yet` };
  return { ok: true, issue };
}

export async function commitBuiltIssue(client, { projectId, baseBranch, branch, plan, issueId, testsOk, files }) {
  assertBuildBranch(projectId, branch);
  const built = builtIssueIds(await branchCommitMessages(client, { baseBranch, branch }));
  const assessed = assessIssueCommit({ plan, built, issueId });
  if (!assessed.ok) throw new Error(assessed.reason);
  const planned = planImplementationPullRequest({ fixture: false, testsOk, projectId, files });
  if (!planned.ok) throw new Error(planned.error);
  const sha = await appendCommitOnBranch(client, {
    baseBranch,
    branch,
    message: `${issueId}: ${assessed.issue.title}\n\nRequirements: ${assessed.issue.requirements ?? ""}`,
    files,
  });
  return { sha, branch, issueId, built: [...built, issueId] };
}

export function buildGateSummary({ plan, built, tests, packages = [] }) {
  return [
    `Feature issues built: ${built.length}/${plan.issues.length}`,
    `Build order: ${built.join(" → ") || "none"}`,
    `Tests: ${tests.ok ? "pass" : "fail"} (${tests.command})`,
    // CD-028: every package this build added or changed, so the person sees it.
    `Packages added or changed by this build: ${packages.length ? packages.join(", ") : "none"}`,
  ].join("\n");
}

export async function openBuildPullRequest(client, { projectId, baseBranch, branch, plan, tests, title, supersededPullNumber, issueLinks = [], openItems }) {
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
  // A build branch that already has an open pull request (for example after
  // "Update branch" on GitHub) gets a fresh gate card for its current head
  // instead of a second pull request.
  const existing = await client.request(
    "GET",
    `/repos/${client.owner}/${client.repo}/pulls?state=open&head=${encodeURIComponent(`${client.owner}:${branch}`)}`,
  );
  const open = Array.isArray(existing) ? existing.find((pull) => pull?.head?.ref === branch) : null;
  if (open) {
    const card = renderGateCard({
      projectId,
      stage: "implementation",
      repo: `${client.owner}/${client.repo}`,
      pr: open.number,
      headSha: open.head.sha,
      note: buildGateSummary({ plan, built, tests, packages }),
    });
    return { url: open.html_url, number: open.number, branch, headSha: open.head.sha, card, summary: buildGateSummary({ plan, built, tests, packages }), superseded: { status: "none" }, merged: false, recarded: true };
  }
  const opened = await openPullRequestForBranch(client, {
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
  const card = renderGateCard({
    projectId,
    stage: "implementation",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    note: buildGateSummary({ plan, built, tests, packages }),
  });
  const superseded = await closeSupersededPullRequest(client, {
    pullNumber: supersededPullNumber,
    newPullNumber: opened.number,
    branchPrefix: buildBranchPrefix(projectId),
  });
  return { ...opened, card, summary: buildGateSummary({ plan, built, tests, packages }), superseded, merged: false };
}

export function parsePlan(issuesMarkdown, architecture, srs) {
  return validateFeatureIssues({ issuesMarkdown, architecture, srs });
}
