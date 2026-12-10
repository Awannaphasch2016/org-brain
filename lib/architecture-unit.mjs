// The architecture unit (docs/agent-architecture/architecture.md): the same
// writer, validator, independent verifier and three rounds as the SRS unit
// (lib/srs-unit.mjs), for the architecture design.
import { architectureGateSummary } from "./architecture-draft.mjs";
import { architectureDraftBranch, architectureUnit, draftForGate, parseRubric, rubricVersion, ARCHITECTURE_UNIT_ID, ARCHITECTURE_VERIFIER, ARCHITECTURE_WRITER } from "./architecture-unit-core.mjs";
import { validateArchitecture } from "./architecture-validate.mjs";
import { appendCommitOnBranch, keptOpenItemsFile, openItemsFile, openStepRunPullRequest, readRepoTextFile, stepRunBranch } from "./github.mjs";
import { stoppedEarly } from "./intelligent-unit.mjs";
import { REGISTER_FILE, addOpenItem, itemsDueAt, parseOpenItems } from "./open-items.mjs";
import { parseSimpleYaml } from "./project-yaml.mjs";
import { renderGateCard } from "./slack-gate.mjs";

export { architectureDraftBranch, architectureUnit, draftForGate, parseRubric, rubricVersion, ARCHITECTURE_UNIT_ID, ARCHITECTURE_VERIFIER, ARCHITECTURE_WRITER };
export const ARCHITECTURE_VERIFICATION_FILE = "docs/architecture-verification.md";
const STAGE = "architecture";

// CD-029: the architecture step's branches. A revision drafts on the open
// architecture pull request's branch, so its commits land on that pull request.
export function architectureStepPrefix(projectId) {
  return `arch/${projectId}/`;
}

export async function architectureStepRun(client, { projectId, stamp }) {
  const run = await stepRunBranch(client, { branchPrefix: architectureStepPrefix(projectId), stamp });
  if (!run.pull) architectureDraftBranch(projectId, stamp);
  return { branch: run.branch, pullNumber: run.pull?.number ?? null };
}

function assertDraftBranch(projectId, branch) {
  if (!new RegExp(`^arch/${projectId}/\\d{8}T\\d{6}Z$`).test(String(branch))) throw new Error(`not an architecture draft branch for ${projectId}: ${branch}`);
  return branch;
}

// The writer's hand-off: the architecture, as it is in its workspace, becomes
// one commit on the draft branch. The commit is the work the verifier judges.
export async function commitArchitectureDraft(client, { projectId, baseBranch, branch, architecture, openItems, round }) {
  assertDraftBranch(projectId, branch);
  if (typeof architecture !== "string" || !architecture.trim()) throw new Error("the draft has no docs/architecture.md");
  const files = [
    { path: `projects/${projectId}/docs/architecture.md`, content: architecture },
    ...(await keptOpenItemsFile(client, { projectId, baseBranch, openItems })),
  ];
  const headSha = await appendCommitOnBranch(client, { baseBranch, branch, message: `Architecture draft for ${projectId}${round ? `, round ${round}` : ""}`, files });
  return { branch, headSha, files: files.map((file) => file.path) };
}

async function read(client, path, ref) {
  return (await readRepoTextFile(client, path, ref)) ?? "";
}

// Reads a draft at its commit and runs the deterministic validator in
// structure 2. The material is what the verifier reads.
export async function readArchitectureDraft(client, { projectId, ref }) {
  const root = `projects/${projectId}`;
  const projectYaml = await read(client, `${root}/project.yaml`, ref);
  if (!projectYaml) return { ok: false, errors: [`${root}/project.yaml is not at ${ref}`], material: "" };
  const project = parseSimpleYaml(projectYaml);
  if (project.srs?.status !== "approved") return { ok: false, errors: ["the architecture is blocked: the SRS is not approved"], material: "" };
  const srs = await read(client, `${root}/${project.srs?.path ?? "docs/srs.md"}`, ref);
  const tor = await read(client, `${root}/${project.tor?.path ?? "docs/tor.md"}`, ref);
  const architecture = await read(client, `${root}/docs/architecture.md`, ref);
  const openItems = await read(client, `${root}/${REGISTER_FILE}`, ref);
  const validation = validateArchitecture({ architecture, srs, structure: 2 });
  const part = (title, text) => `===== ${title} =====\n${text || "(empty)"}`;
  return {
    ok: validation.ok,
    errors: validation.errors,
    warnings: validation.warnings,
    report: validation.report,
    validation,
    architecture,
    openItems,
    // Items on the register that a person must decide before the architecture gate.
    blocking: itemsDueAt(parseOpenItems(openItems), STAGE).map((item) => `Open item ${item.id} is due at the architecture gate and not resolved: ${item.summary}`),
    material: [
      `Architecture draft for ${projectId} at commit ${ref}.`,
      part("Approved TOR (ground truth)", tor),
      part("Approved SRS (ground truth)", srs),
      part("Open-items register", openItems),
      part("Deterministic validation (already passed)", validation.report),
      part("docs/architecture.md (the work to score)", architecture),
    ].join("\n\n"),
  };
}

export function renderArchitectureVerification({ projectId, commit, result, rubricVersion: version }) {
  const last = result.rounds.at(-1);
  const stopped = stoppedEarly(result);
  const outcome = result.status === "accepted"
    ? "every criterion at 8 or more, and no question waiting for a person"
    : stopped
      ? `the unit stopped early: round ${stopped.finished + 1} did not finish (${stopped.reason}), so the scores are round ${stopped.finished}'s`
      : `not accepted after the unit's rounds (${result.reason ?? result.status})`;
  return [
    `# Architecture verification record: ${projectId}`,
    "",
    `- Verified commit: ${commit}`,
    `- Rubric: architecture-verification-rubric, version ${version}`,
    `- Result: ${outcome}. The approver decides at the gate; these scores are decision support.`,
    `- Rounds: ${result.rounds.length} of 3`,
    "- Verifier: independent Architecture Verifier agent. This record is evidence for the approver; it is not the approval.",
    "",
    "## Scores",
    "",
    "| Criterion | Score | Evidence |",
    "| --- | --- | --- |",
    ...(last?.scores ?? []).map((entry) => `| ${entry.criterion} | ${entry.score ?? "not scored"}/10 | ${String(entry.evidence).replace(/\s*\n\s*/g, " ").replace(/\|/g, "/")} |`),
    "",
    "## Findings by round",
    "",
    ...result.rounds.flatMap((round) => [
      `### Round ${round.round}: commit ${round.work}; ${round.check.ok ? `lowest score ${Math.min(...round.scores.map((entry) => entry.score ?? 0))}/10` : `deterministic check failed (${round.check.errors.length} error(s))`}; ${round.accepted ? "accepted" : "not accepted"}`,
      "",
      ...((round.findings ?? []).length ? round.findings.map((entry) => `- [${entry.kind}] ${entry.text}`) : ["- none"]),
      "",
    ]),
  ].join("\n");
}

// What the approver sees on the card: decision support, not a condition.
export function architectureVerificationNote(result) {
  const scores = result.scores ?? result.rounds.at(-1)?.scores ?? [];
  if (scores.length === 0) return `Independent verification: no scores (${result.reason ?? result.status})`;
  const below = scores.filter((entry) => !entry.passed);
  const stopped = stoppedEarly(result);
  return [
    `Independent verification after ${result.rounds.length} round(s): ${scores.length - below.length}/${scores.length} criteria at 8 or more`,
    below.length ? `Below 8: ${below.map((entry) => `${entry.criterion} ${entry.score ?? "not scored"}`).join(", ")}` : "Below 8: none",
    ...(stopped ? [stopped.words] : []),
    ...((result.rounds.at(-1)?.findings ?? []).some((entry) => entry.kind === "person") ? ["Questions still waiting for your decision are listed as open items below. Use Request revision to answer them."] : []),
    "The scores inform your decision. Approve passes the gate; Request revision runs up to three more rounds.",
  ].join("\n");
}

function personFindingsLeft(result) {
  return (result?.rounds?.at(-1)?.findings ?? []).filter((entry) => entry.kind === "person" && !entry.recorded).map((entry) => entry.text);
}

// Every validated, scored draft goes to the person's gate. A question the
// last round left for a person goes on the register in the same commit as the
// verification record, before the pull request exists, so the gate card and
// the Approve check both see it.
export async function openVerifiedArchitecturePullRequest(client, { projectId, baseBranch, branch, result, rubricMarkdown, title }) {
  assertDraftBranch(projectId, branch);
  const gate = draftForGate(result);
  if (!gate.ok) throw new Error(`Refusing to open the architecture pull request: ${gate.reason}`);
  const draft = await readArchitectureDraft(client, { projectId, ref: gate.commit });
  if (!draft.ok) throw new Error(`Refusing to open the architecture pull request while validation fails: ${draft.errors.join("; ")}`);
  const root = `projects/${projectId}`;
  let register = draft.openItems;
  const added = [];
  for (const summary of personFindingsLeft(result)) {
    const next = addOpenItem(register, projectId, { neededBy: STAGE, summary, raisedIn: "architecture-verification" });
    register = next.text;
    added.push(next.item.id);
  }
  await appendCommitOnBranch(client, {
    baseBranch,
    branch,
    message: `Architecture verification record for ${projectId}`,
    files: [
      { path: `${root}/${ARCHITECTURE_VERIFICATION_FILE}`, content: renderArchitectureVerification({ projectId, commit: gate.commit, result, rubricVersion: rubricVersion(rubricMarkdown) }) },
      { path: `${root}/docs/architecture-validation.md`, content: draft.report },
      ...(added.length ? openItemsFile(projectId, register) : []),
    ],
  });
  const note = [architectureGateSummary(draft.validation), architectureVerificationNote(result)].join("\n");
  const opened = await openStepRunPullRequest(client, {
    branchPrefix: architectureStepPrefix(projectId),
    title: title || `Architecture for ${projectId}`,
    branch,
    baseBranch,
    body: [`Architecture design for \`${projectId}\`.`, "", `SRS baseline hash: \`${draft.validation.srsSha256}\``, "", architectureVerificationNote(result).split("\n").slice(0, 2).join(". "), "", "This pull request does not merge itself."].join("\n"),
  });
  const card = renderGateCard({ projectId, stage: STAGE, repo: `${client.owner}/${client.repo}`, pr: opened.number, headSha: opened.headSha, note });
  const openItemsDue = itemsDueAt(parseOpenItems(register), STAGE).map((item) => `${item.id} ${item.summary}`);
  return { ...opened, card, merged: false, openItemsAdded: added, openItemsDue, ciConfig: draft.validation.ciConfig };
}

// A revision starts from the draft the approver reviewed.
export async function readPreviousArchitectureDraft(client, { projectId, pullNumber }) {
  const pull = await client.request("GET", `/repos/${client.owner}/${client.repo}/pulls/${pullNumber}`);
  const branch = String(pull?.head?.ref ?? "");
  if (!branch.startsWith(`arch/${projectId}/`)) throw new Error(`#${pullNumber} is not an architecture pull request for ${projectId}`);
  const ref = String(pull.head.sha);
  const root = `projects/${projectId}`;
  const files = {};
  for (const path of ["docs/architecture.md", ARCHITECTURE_VERIFICATION_FILE, REGISTER_FILE]) {
    const text = await readRepoTextFile(client, `${root}/${path}`, ref);
    if (typeof text === "string" && text) files[`${root}/${path}`] = text;
  }
  return { pullNumber, branch, commit: ref, files };
}
