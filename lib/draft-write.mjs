import { issuePlanWriteGrant, planWriteAllowed } from "./plan-guard.mjs";
import { issueTorWriteGrant } from "./tor-guard.mjs";
import { assessWrite, toWorkspaceRelative } from "./write-policy.mjs";

// Drafts the TOR agent writes into its workspace before create_tor_pull_request
// reads them. tor.md also needs a grant (below).
export const TOR_DRAFT_DOCS = Object.freeze(["tor-analysis.md", "tor-elicitation-log.md"]);

const DOC_PATH = /^projects\/([a-z0-9][a-z0-9-]*)\/docs\/([^/]+)$/;

// A phase agent's write_file and edit_file. A guarded draft (the TOR, or the
// project plan files) is written only while GitHub says it is open for
// drafting, which is what issueTorWriteGrant and issuePlanWriteGrant check.
// The branch rule still applies when the drafts are written to GitHub.
export async function assessAgentDraftWrite(filePath, {
  agent,
  createClient,
  issueTorGrant = issueTorWriteGrant,
  issuePlanGrant = issuePlanWriteGrant,
} = {}) {
  const normalized = toWorkspaceRelative(filePath);
  if (!normalized.ok) return { allowed: false, reason: normalized.reason };
  const match = normalized.relative.match(DOC_PATH);
  if (agent === "tor") {
    if (match?.[2] === "tor.md") {
      const issued = await issueTorGrant(await createClient({ projectId: match[1], repo: null }), match[1]);
      if (!issued.ok) return { allowed: false, reason: `the TOR is not open for drafting: ${issued.reason}` };
      return assessWrite(filePath, { allowedDocs: TOR_DRAFT_DOCS, torGrant: issued.grant, sandboxDraft: true });
    }
    return assessWrite(filePath, { allowedDocs: TOR_DRAFT_DOCS });
  }
  if (agent === "project-planner" && planWriteAllowed({ filePath: normalized.relative }).applies) {
    const projectId = match?.[1];
    if (!projectId) return { allowed: false, reason: "writes are limited to projects/<id>/docs draft files" };
    const issued = await issuePlanGrant(await createClient({ projectId, repo: null }), projectId);
    if (!issued.ok) return { allowed: false, reason: `the project plan is not open for drafting: ${issued.reason}` };
    return assessWrite(filePath, { planGrant: issued.grant, sandboxDraft: true });
  }
  return assessWrite(filePath);
}
