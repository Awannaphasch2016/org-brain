// The SRS unit (docs/agent-architecture/srs.md). The writer commits each draft
// to a draft branch; this module reads a draft at its commit, runs the
// deterministic validator, gives the verifier its material, and, once the
// verifier accepts, records the verification and opens the pull request.
import { parseSimpleYaml } from "./project-yaml.mjs";
import {
  appendCommitOnBranch,
  assertSrsCommitPath,
  buildSrsPullRequestBody,
  closeSupersededPullRequest,
  openItemsFile,
  openPullRequestForBranch,
  readRepoTextFile,
} from "./github.mjs";
import { REGISTER_FILE } from "./open-items.mjs";
import { renderSrsGateCard, renderSrsGateNote } from "./srs-gate.mjs";
import { assessPhase3Gate, sha256, validateSrs } from "./srs-validate.mjs";

export const SRS_UNIT_ID = "srs";
export const SRS_WRITER = "srs-writer";
export const SRS_VERIFIER = "srs-verifier";
export const VERIFICATION_FILE = "docs/srs-verification.md";
const DRAFT_DOCS = ["docs/srs.md", "docs/elicitation-log.md", "docs/traceability.md"];

// The rubric's criteria come from the guideline's table, so the verifier's
// ground truth and the unit's rubric cannot drift apart.
export function parseRubric(markdown) {
  const rubric = [];
  for (const line of String(markdown ?? "").split("\n")) {
    const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
    if (cells.length === 2 && /^[a-z][a-z-]+$/.test(cells[0])) rubric.push({ id: cells[0], description: cells[1] });
  }
  return rubric;
}

export function rubricVersion(markdown) {
  return String(markdown ?? "").match(/^Version (\d+)\./m)?.[1] ?? "unknown";
}

export function srsUnit(rubricMarkdown) {
  return {
    id: SRS_UNIT_ID,
    task: "Produce the Software Requirements Specification for the project, in structure 2, from the approved TOR and project plan.",
    writer: SRS_WRITER,
    verifier: SRS_VERIFIER,
    rubric: parseRubric(rubricMarkdown),
    threshold: 8,
    maxRounds: 3,
  };
}

export function srsDraftBranch(projectId, stamp) {
  if (!/^\d{8}T\d{6}Z$/.test(String(stamp))) throw new Error(`invalid stamp: ${stamp}`);
  return `spec/${projectId}/srs/${stamp}`;
}

function assertDraftBranch(projectId, branch) {
  if (!new RegExp(`^spec/${projectId}/srs/\\d{8}T\\d{6}Z$`).test(String(branch))) throw new Error(`not an SRS draft branch for ${projectId}: ${branch}`);
  return branch;
}

// The writer's hand-off: its documents, as they are in its sandbox, become one
// commit on the draft branch. The commit is the work the verifier judges.
export async function commitSrsDraft(client, { projectId, baseBranch, branch, files, openItems, round }) {
  assertDraftBranch(projectId, branch);
  const root = `projects/${projectId}`;
  const wanted = DRAFT_DOCS.map((path) => `${root}/${path}`);
  const draft = (files ?? []).filter((file) => wanted.includes(file.path) && typeof file.content === "string" && file.content.trim());
  if (!draft.some((file) => file.path === `${root}/docs/srs.md`)) throw new Error("the draft has no docs/srs.md");
  const commit = [
    ...draft.map((file) => ({ path: assertSrsCommitPath(projectId, file.path), content: file.content })),
    ...openItemsFile(projectId, openItems),
  ];
  const headSha = await appendCommitOnBranch(client, { baseBranch, branch, message: `SRS draft for ${projectId}${round ? `, round ${round}` : ""}`, files: commit });
  return { branch, headSha, files: commit.map((file) => file.path) };
}

async function read(client, path, ref) {
  return (await readRepoTextFile(client, path, ref)) ?? "";
}

// Reads a draft at its commit and runs the deterministic validator. The
// material is what the verifier reads: the same ground truth the writer had,
// and the draft.
export async function readSrsDraft(client, { projectId, ref }) {
  const root = `projects/${projectId}`;
  const projectYaml = await read(client, `${root}/project.yaml`, ref);
  if (!projectYaml) return { ok: false, errors: [`${root}/project.yaml is not at ${ref}`], material: "" };
  const project = parseSimpleYaml(projectYaml);
  const torText = await read(client, `${root}/${project.tor?.path ?? "docs/tor.md"}`, ref);
  const planText = await read(client, `${root}/${project.projectPlan?.path ?? "docs/project-plan.md"}`, ref);
  const planSha = project.projectPlan?.baseline?.sha256;
  const planPaused = typeof planSha === "string" && planSha.length > 0 && sha256(planText) !== planSha;
  const baseline = assessPhase3Gate({ project, torText, planPaused });
  if (!baseline.ok || !baseline.sha256) return { ok: false, errors: [`the SRS is blocked: ${baseline.reason ?? "projectPlan-not-approved"}`], material: "" };
  const srs = await read(client, `${root}/docs/srs.md`, ref);
  const elicitationLog = await read(client, `${root}/docs/elicitation-log.md`, ref);
  const analysis = await read(client, `${root}/docs/tor-analysis.md`, ref);
  const traceability = await read(client, `${root}/docs/traceability.md`, ref);
  const openItems = await read(client, `${root}/${REGISTER_FILE}`, ref);
  const validation = validateSrs({ srs, torText, expectedTorSha256: baseline.sha256, elicitationLog, analysis, traceability, changedPaths: [], structure: 2 });
  const part = (title, text) => `===== ${title} =====\n${text || "(empty)"}`;
  return {
    ok: validation.ok,
    errors: validation.errors,
    warnings: validation.warnings,
    report: validation.report,
    baseline,
    srs,
    torText,
    material: [
      `SRS draft for ${projectId} at commit ${ref}.`,
      part("Approved TOR (ground truth)", torText),
      part("Approved project plan (ground truth)", planText),
      part("TOR analysis", analysis),
      part("Elicitation log (decisions and who made them)", elicitationLog),
      part("Open-items register", openItems),
      part("docs/traceability.md", traceability),
      part("docs/srs.md (the work to score)", srs),
    ].join("\n\n"),
  };
}

export function renderSrsVerification({ projectId, commit, result, rubricVersion: version }) {
  const last = result.rounds.at(-1);
  return [
    `# SRS verification record: ${projectId}`,
    "",
    `- Verified commit: ${commit}`,
    `- Rubric: srs-verification-rubric, version ${version}`,
    `- Result: ${result.status === "accepted" ? "every criterion at 8 or more" : "not every criterion at 8 or more after the unit's three rounds"}. The approver decides at the gate; these scores are decision support.`,
    `- Rounds: ${result.rounds.length} of 3`,
    "- Verifier: independent SRS Verifier agent. This record is evidence for the approver; it is not the approval.",
    "",
    "## Scores",
    "",
    "| Criterion | Score | Evidence |",
    "| --- | --- | --- |",
    ...(last?.scores ?? []).map((entry) => `| ${entry.criterion} | ${entry.score ?? "not scored"}/10 | ${String(entry.evidence).replace(/\s*\n\s*/g, " ").replace(/\|/g, "/")} |`),
    "",
    "## Findings in the last round",
    "",
    ...((last?.findings ?? []).length ? last.findings.map((entry) => `- [${entry.kind}] ${entry.text}`) : ["- none"]),
    "",
    "## Rounds",
    "",
    ...result.rounds.map((round) => `- Round ${round.round}: commit ${round.work}; ${round.check.ok ? `lowest score ${Math.min(...round.scores.map((entry) => entry.score ?? 0))}/10` : `deterministic check failed (${round.check.errors.length} error(s))`}; ${round.accepted ? "accepted" : "not accepted"}`),
    "",
  ].join("\n");
}

// What the approver sees on the card: decision support, not a condition.
export function verificationNote(result) {
  const scores = result.scores ?? result.rounds.at(-1)?.scores ?? [];
  if (scores.length === 0) return `Independent verification: no scores (${result.reason ?? result.status})`;
  const below = scores.filter((entry) => !entry.passed);
  return [
    `Independent verification after ${result.rounds.length} round(s): ${scores.length - below.length}/${scores.length} criteria at 8 or more`,
    below.length ? `Below 8: ${below.map((entry) => `${entry.criterion} ${entry.score ?? "not scored"}`).join(", ")}` : "Below 8: none",
    "The scores inform your decision. Approve passes the gate; Request revision runs up to three more rounds.",
  ].join("\n");
}

// The last validated draft with scores, whether or not every criterion was met.
export function draftForGate(result) {
  const last = result?.rounds?.at(-1);
  if (!last) return { ok: false, reason: `the unit produced no draft (${result?.reason ?? "no rounds"})` };
  if (!last.check.ok) return { ok: false, reason: `the last draft does not pass validate_srs: ${last.check.errors.slice(0, 5).join("; ")}` };
  if (last.scores.length === 0) return { ok: false, reason: `the last draft was not scored (${result.reason ?? result.status})` };
  return { ok: true, commit: last.work };
}

// Every scored draft goes to the person's gate. The evaluation is decision
// support: the approver may approve an SRS with criteria below the threshold,
// or request a revision, which runs the unit again. The verification record
// is committed on the draft branch first, so the pull request carries it.
export async function openVerifiedSrsPullRequest(client, { projectId, baseBranch, branch, result, rubricMarkdown, title, summaryOfDecisions, supersededPullNumber }) {
  assertDraftBranch(projectId, branch);
  const gate = draftForGate(result);
  if (!gate.ok) throw new Error(`Refusing to open the SRS pull request: ${gate.reason}`);
  const verified = gate.commit;
  const draft = await readSrsDraft(client, { projectId, ref: verified });
  if (!draft.ok) throw new Error(`Refusing to open the SRS pull request while validation fails: ${draft.errors.join("; ")}`);
  const root = `projects/${projectId}`;
  await appendCommitOnBranch(client, {
    baseBranch,
    branch,
    message: `SRS verification record for ${projectId}`,
    files: [
      { path: assertSrsCommitPath(projectId, `${root}/${VERIFICATION_FILE}`), content: renderSrsVerification({ projectId, commit: verified, result, rubricVersion: rubricVersion(rubricMarkdown) }) },
      { path: assertSrsCommitPath(projectId, `${root}/docs/validation-report.md`), content: draft.report },
    ],
  });
  const opened = await openPullRequestForBranch(client, {
    title: title || `SRS for ${projectId}`,
    branch,
    baseBranch,
    body: buildSrsPullRequestBody({ projectId, mergeCommit: draft.baseline.mergeCommit ?? null, sha256: draft.baseline.sha256, summaryOfDecisions: summaryOfDecisions || verificationNote(result).split("\n").slice(0, 2).join(". "), warnings: draft.warnings }),
  });
  const superseded = await closeSupersededPullRequest(client, { pullNumber: supersededPullNumber, newPullNumber: opened.number, branchPrefix: `spec/${projectId}/srs/` });
  const note = [renderSrsGateNote({ srs: draft.srs, torText: draft.torText, validationOk: true, url: opened.url }), verificationNote(result)].join("\n");
  const card = renderSrsGateCard({ projectId, repo: `${client.owner}/${client.repo}`, pr: opened.number, headSha: opened.headSha, note });
  return { ...opened, superseded, card, merged: false };
}

// A revision starts from the draft the approver reviewed: the documents and
// the verification record at the head of the superseded pull request.
export async function readPreviousSrsDraft(client, { projectId, pullNumber }) {
  const pull = await client.request("GET", `/repos/${client.owner}/${client.repo}/pulls/${pullNumber}`);
  const branch = String(pull?.head?.ref ?? "");
  if (!branch.startsWith(`spec/${projectId}/srs/`)) throw new Error(`#${pullNumber} is not an SRS pull request for ${projectId}`);
  const ref = String(pull.head.sha);
  const root = `projects/${projectId}`;
  const files = {};
  for (const path of [...DRAFT_DOCS, VERIFICATION_FILE, REGISTER_FILE]) {
    const text = await readRepoTextFile(client, `${root}/${path}`, ref);
    if (typeof text === "string" && text) files[`${root}/${path}`] = text;
  }
  return { pullNumber, branch, commit: ref, files };
}
