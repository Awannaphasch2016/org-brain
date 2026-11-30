// Phase 4b: open the feature-issue plan pull request with its gate card. The
// gate chain merges and records it after the owner's Approve.
import { closeSupersededPullRequest, openReviewedPullRequest } from "./github.mjs";
import { validateFeatureIssues } from "./issues-validate.mjs";
import { renderGateCard } from "./slack-gate.mjs";

export function planningGateSummary(validation, architecture) {
  const components = new Set([...String(architecture ?? "").matchAll(/^### (C-\d{3})\b/gm)].map((match) => match[1]));
  const covered = new Set(validation.issues.flatMap((issue) => issue.source?.match(/\bC-\d{3}\b/g) ?? []).filter((id) => components.has(id)));
  return [
    `Validation: ${validation.ok ? "pass" : "fail"}`,
    `Feature issues: ${validation.issues.length}`,
    `Components with an issue: ${covered.size}/${components.size}`,
    `Build order: ${validation.order.join(" → ") || "none"}`,
  ].join("\n");
}

export async function openIssuePlanDraft(client, input) {
  const validation = validateFeatureIssues({ issuesMarkdown: input.issues, architecture: input.architecture, srs: input.srs ?? "" });
  if (!validation.ok) {
    throw new Error(`Refusing to open a feature-issue plan pull request while validation fails: ${validation.errors.join("; ")}`);
  }
  const prefix = `projects/${input.projectId}/docs/`;
  const opened = await openReviewedPullRequest(client, {
    projectId: input.projectId,
    openItems: input.openItems,
    baseBranch: input.baseBranch,
    branch: `plan/${input.projectId}/${input.stamp}`,
    title: input.title || `Feature issues for ${input.projectId}`,
    messagePrefix: "Plan",
    files: [
      { path: `${prefix}feature-issues.md`, content: input.issues },
      { path: `${prefix}issues-validation.md`, content: validation.report },
    ],
    body: "Feature-issue plan. This pull request does not merge itself and does not create GitHub issues.",
  });
  const card = renderGateCard({
    projectId: input.projectId,
    stage: "planning",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    humanCommits: input.humanCommits ?? [],
    note: planningGateSummary(validation, input.architecture),
  });
  const superseded = await closeSupersededPullRequest(client, {
    pullNumber: input.supersededPullNumber,
    newPullNumber: opened.number,
    branchPrefix: `plan/${input.projectId}/`,
  });
  return { ...opened, card, superseded, merged: false };
}
