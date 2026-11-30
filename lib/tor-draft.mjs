import { validateIntake } from "./intake-validate.mjs";
import { closeSupersededPullRequest, openReviewedPullRequest, recordApprovedBaseline } from "./github.mjs";
import { issueTorWriteGrant } from "./tor-guard.mjs";
import { renderGateCard } from "./slack-gate.mjs";
import { readFile } from "node:fs/promises";

async function structureMarkdown() {
  return readFile(new URL("../knowledge/guidelines/tor-structure.md", import.meta.url), "utf8");
}

export async function openTorDraft(client, input) {
  const issued = input.grant ? { ok: true, grant: input.grant } : await issueTorWriteGrant(client, input.projectId);
  if (!issued.ok) throw new Error(issued.reason);
  const validation = validateIntake({
    tor: input.tor,
    analysis: input.analysis,
    elicitationLog: input.elicitationLog,
    structureMarkdown: input.structureMarkdown ?? (await structureMarkdown()),
    ...(input.contractMarkdown ? { contractMarkdown: input.contractMarkdown } : {}),
  });
  if (!validation.ok) {
    throw new Error(`Refusing to open a TOR pull request while intake fails: ${validation.errors.join("; ")}`);
  }
  const prefix = `projects/${input.projectId}/docs/`;
  const opened = await openReviewedPullRequest(client, {
    projectId: input.projectId,
    openItems: input.openItems,
    baseBranch: input.baseBranch,
    branch: `tor/${input.projectId}/${input.stamp}`,
    title: input.title || `TOR for ${input.projectId}`,
    messagePrefix: "Draft TOR",
    torGrant: issued.grant,
    files: [
      { path: `${prefix}tor.md`, content: input.tor },
      { path: `${prefix}tor-analysis.md`, content: input.analysis },
      { path: `${prefix}tor-elicitation-log.md`, content: input.elicitationLog },
    ],
    body: `TOR draft for \`${input.projectId}\`. This pull request does not merge itself.`,
  });
  const card = renderGateCard({
    projectId: input.projectId,
    stage: "tor",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    humanCommits: input.humanCommits ?? [],
  });
  const superseded = await closeSupersededPullRequest(client, {
    pullNumber: input.supersededPullNumber,
    newPullNumber: opened.number,
    branchPrefix: `tor/${input.projectId}/`,
  });
  return { ...opened, card, supersededPullNumber: input.supersededPullNumber ?? null, superseded, merged: false };
}

export async function recordTorBaseline(client, input) {
  return recordApprovedBaseline(client, { ...input, block: "tor" });
}
