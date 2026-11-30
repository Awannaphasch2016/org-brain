// Phase 4a: open the architecture pull request with its gate card, like the
// TOR, plan, and SRS drafts. The gate chain merges and records it after the
// owner's Approve.
import { validateArchitecture } from "./architecture-validate.mjs";
import { closeSupersededPullRequest, openReviewedPullRequest } from "./github.mjs";
import { renderGateCard } from "./slack-gate.mjs";

export function architectureGateSummary(validation) {
  return [
    `Validation: ${validation.ok ? "pass" : "fail"}`,
    `Components: ${validation.components.length}`,
    `Requirements cited by a component: ${validation.covered.length}/${validation.requirements.length}`,
    `Design decisions compared: ${validation.decisions.length}`,
    validation.proofsPending.length
      ? `Proof evidence pending: ${validation.proofsPending.join(", ")} (check before approving)`
      : "Proof evidence: linked for every entry",
  ].join("\n");
}

export async function openArchitectureDraft(client, input) {
  const validation = validateArchitecture({ architecture: input.architecture, srs: input.srs });
  if (!validation.ok) {
    throw new Error(`Refusing to open an architecture pull request while validation fails: ${validation.errors.join("; ")}`);
  }
  const prefix = `projects/${input.projectId}/docs/`;
  const opened = await openReviewedPullRequest(client, {
    projectId: input.projectId,
    openItems: input.openItems,
    baseBranch: input.baseBranch,
    branch: `arch/${input.projectId}/${input.stamp}`,
    title: input.title || `Architecture for ${input.projectId}`,
    messagePrefix: "Architecture",
    files: [
      { path: `${prefix}architecture.md`, content: input.architecture },
      { path: `${prefix}architecture-validation.md`, content: validation.report },
    ],
    body: [
      `Architecture design for \`${input.projectId}\`.`,
      "",
      `SRS baseline hash: \`${validation.srsSha256}\``,
      "",
      "Validation passed. This pull request does not merge itself.",
    ].join("\n"),
  });
  const card = renderGateCard({
    projectId: input.projectId,
    stage: "architecture",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    humanCommits: input.humanCommits ?? [],
    note: architectureGateSummary(validation),
  });
  const superseded = await closeSupersededPullRequest(client, {
    pullNumber: input.supersededPullNumber,
    newPullNumber: opened.number,
    branchPrefix: `arch/${input.projectId}/`,
  });
  return { ...opened, card, superseded, merged: false, validation: { ok: validation.ok, warnings: validation.warnings } };
}
