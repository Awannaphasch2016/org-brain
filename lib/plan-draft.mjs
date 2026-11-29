import { createHash } from "node:crypto";
import { closeSupersededPullRequest, mergeRecordingPullRequest, openReviewedPullRequest, recordApprovedBaseline } from "./github.mjs";
import { validateProjectPlan } from "./project-plan-validate.mjs";
import { renderGateCard } from "./slack-gate.mjs";

// The last cell of the Total row in section 5's table, which is the final
// human figure. Live 2026-11-29: a pattern that ran across lines put the whole
// of section 5's prose on the Gate 2 card.
export function sectionFiveTotal(plan) {
  const lines = String(plan ?? "").split("\n");
  const start = lines.findIndex((line) => /^##\s+5\b/.test(line));
  if (start < 0) return null;
  for (const line of lines.slice(start + 1)) {
    if (/^##\s/.test(line)) break;
    if (!line.trim().startsWith("|")) continue;
    const cells = line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
    if (!/^\**Total\**$/i.test(cells[0] ?? "")) continue;
    const last = cells.at(-1);
    return last ? last : null;
  }
  return null;
}

export function planGateSummary({ plan, tor, elicitationLog }) {
  const validation = validateProjectPlan({ plan, tor, elicitationLog });
  const cycles = plan.match(/\bI-\d{3}\b/g) ?? [];
  const covered = new Set(plan.match(/\bIS-\d{3}\b/g) ?? []);
  const known = new Set(tor.match(/\bIS-\d{3}\b/g) ?? []);
  const total = sectionFiveTotal(plan);
  return [
    `Validation: ${validation.ok ? "pass" : "fail"}`,
    `Cycles: ${new Set(cycles).size}`,
    `IS coverage: ${[...known].filter((id) => covered.has(id)).length}/${known.size}`,
    `Section 5 total person-days: ${total ?? "not set"}`,
  ].join("\n");
}

export async function openPlanDraft(client, input) {
  if (!String(input.branch ?? "").startsWith(`project-plan/${input.projectId}/`) || String(input.branch).startsWith("plan/")) {
    throw new Error("branch prefix is project-plan/ not plan/");
  }
  const validation = validateProjectPlan({
    plan: input.plan,
    tor: input.tor,
    elicitationLog: input.elicitationLog,
    approverIds: input.approverIds,
  });
  if (!validation.ok) {
    throw new Error(`Refusing to open a project plan pull request while validation fails: ${validation.errors.join("; ")}`);
  }
  const prefix = `projects/${input.projectId}/docs/`;
  const files = [
    { path: `${prefix}project-plan.md`, content: input.plan },
    { path: `${prefix}plan-elicitation-log.md`, content: input.elicitationLog },
    { path: `${prefix}plan-feedback.md`, content: input.feedback ?? "" },
    { path: `${prefix}project-plan-validation.md`, content: validation.errors.join("\n") || "pass\n" },
  ];
  const projectYaml = input.projectYaml ?? "";
  const opened = await openReviewedPullRequest(client, {
    projectId: input.projectId,
    openItems: input.openItems,
    baseBranch: input.baseBranch,
    branch: input.branch,
    title: input.title || `Project plan for ${input.projectId}`,
    messagePrefix: "Draft project plan",
    planGrant: input.grant,
    files,
    body: `Project plan for \`${input.projectId}\`. Based on the agreed TOR. This pull request does not merge itself.`,
  });
  const card = renderGateCard({
    projectId: input.projectId,
    stage: "project-plan",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    humanCommits: input.humanCommits ?? [],
    note: planGateSummary({ plan: input.plan, tor: input.tor, elicitationLog: input.elicitationLog }),
  });
  const superseded = await closeSupersededPullRequest(client, {
    pullNumber: input.supersededPullNumber,
    newPullNumber: opened.number,
    branchPrefix: `project-plan/${input.projectId}/`,
  });
  return { ...opened, card, projectYaml, addedProjectPlanBlock: false, merged: false, validation, superseded };
}

export async function recordProjectPlanBaseline(client, input) {
  const opened = await recordApprovedBaseline(client, { ...input, block: "projectPlan" });
  const merged = await mergeRecordingPullRequest(client, {
    pullNumber: opened.number,
    allowedUserIds: input.allowedUserIds,
    signingSecret: input.signingSecret,
  });
  return { ...opened, merged, postEditSha256: opened.sha256 };
}

export function planSha256(text) {
  return createHash("sha256").update(String(text), "utf8").digest("hex");
}
