// CD-063 (owner, 21 Dec 2026): a project's workflow findings for the Closure
// Agent's tools, from the platform's database (workflow_finding_projects,
// migration 053). Without the database: undefined, and the closure checks
// fall back to an old projects/<id>/findings.md (lib/closure.mjs). A failed
// read throws: the closure must not report "no findings" it did not check.
import { FINDING_KINDS } from "./platform-schema.mjs";
import { databaseConfigured, platform } from "./platform-db.mjs";

export async function projectFindingsOrUndefined(projectId, { configured = databaseConfigured, store = platform } = {}) {
  if (!configured()) return undefined;
  return (await store()).projectFindings(projectId);
}

const LIMITS = { title: 300, foundIn: 500, whatHappened: 5000, caughtIn: 1000 };

// A proposal as the Closure Agent gives it, checked as the table checks it.
// Returns { proposal } or { refused }.
export function checkProposal(input) {
  const out = {};
  for (const [name, limit] of Object.entries(LIMITS)) {
    const value = String(input?.[name] ?? "").trim();
    if (!value) return { refused: `${name} is required` };
    if (value.length > limit) return { refused: `${name} is longer than ${limit} characters` };
    out[name] = value;
  }
  if (!FINDING_KINDS.includes(input?.kind)) return { refused: `kind must be one of: ${FINDING_KINDS.join(", ")}` };
  return { proposal: { ...out, kind: input.kind } };
}

// Writes one proposal for a project. The person the session works for is
// kept as for_principal. Returns { recorded: { id } } or { refused }.
export async function proposeProjectFinding({ projectId, principal, input }, { configured = databaseConfigured, store = platform } = {}) {
  if (!configured()) return { refused: "the platform has no database here: say the finding in the thread so the owner can record it" };
  const checked = checkProposal(input);
  if (checked.refused) return checked;
  const row = await (await store()).proposeFinding({ projectKey: projectId, ...checked.proposal, proposedBy: "closure", forPrincipal: String(principal ?? "").slice(0, 200) || "unknown" });
  return { recorded: { id: row.id } };
}
