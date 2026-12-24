// The SRS unit (docs/agent-architecture/srs.md). The writer commits each draft
// to a draft branch; this module reads a draft at its commit, runs the
// deterministic validator, gives the verifier its material, and, once the
// verifier accepts, records the verification and opens the pull request.
import { parseSimpleYaml } from "./project-yaml.mjs";
import {
  appendCommitOnBranch,
  assertSrsCommitPath,
  buildSrsPullRequestBody,
  keptOpenItemsFile,
  openItemsFile,
  openStepRunPullRequest,
  stepRunBranch,
  readRepoTextFile,
} from "./github.mjs";
import { REGISTER_FILE, addOpenItem, itemsDueAt, parseOpenItems } from "./open-items.mjs";
import { renderSrsGateCard, renderSrsGateNote } from "./srs-gate.mjs";
import { assessPhase3Gate, sha256, validateSrs } from "./srs-validate.mjs";
import { stoppedEarly } from "./intelligent-unit.mjs";

import { SRS_UNIT_ID, SRS_VERIFIER, SRS_WRITER, draftForGate, parseRubric, rubricVersion, srsDraftBranch, srsUnit } from "./srs-unit-core.mjs";

export { SRS_UNIT_ID, SRS_VERIFIER, SRS_WRITER, draftForGate, parseRubric, rubricVersion, srsDraftBranch, srsUnit };
export const VERIFICATION_FILE = "docs/srs-verification.md";
const DRAFT_DOCS = ["docs/srs.md", "docs/elicitation-log.md", "docs/traceability.md"];

// CD-029: the SRS step's branches. A revision drafts on the open SRS pull
// request's branch, so its commits land on the same pull request.
export function srsStepPrefix(projectId) {
  return `spec/${projectId}/srs/`;
}

// The run's draft branch, chosen by the workflow: the open SRS pull request's
// branch when there is one (a revision), or a new stamped branch.
export async function srsStepRun(client, { projectId, stamp }) {
  const run = await stepRunBranch(client, { branchPrefix: srsStepPrefix(projectId), stamp });
  if (!run.pull) srsDraftBranch(projectId, stamp);
  return { branch: run.branch, pullNumber: run.pull?.number ?? null };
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
    ...(await keptOpenItemsFile(client, { projectId, baseBranch, openItems })),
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
    openItems,
    traceability,
    // What the verifier is given beside the work: where a finding's
    // quotation must stand (lib/srs-refusals.mjs, personQuote).
    ground: [torText, planText, analysis, elicitationLog, openItems].map((text) => String(text ?? "")).join("\n"),
    // Items on the register that a person must decide before the SRS gate.
    blocking: itemsDueAt(parseOpenItems(openItems), "srs").map((item) => `Open item ${item.id} is due at the SRS gate and not resolved: ${item.summary}`),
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

// What a real run of the step is given, as found at a commit: for the input
// check of lib/srs-refusals.mjs (missingSrsInputs).
export async function readSrsInputs(client, { projectId, ref }) {
  const root = `projects/${projectId}`;
  const project = parseSimpleYaml((await read(client, `${root}/project.yaml`, ref)) || "") ?? {};
  return {
    tor: await read(client, `${root}/${project.tor?.path ?? "docs/tor.md"}`, ref),
    plan: await read(client, `${root}/${project.projectPlan?.path ?? "docs/project-plan.md"}`, ref),
    analysis: await read(client, `${root}/docs/tor-analysis.md`, ref),
    register: await read(client, `${root}/${REGISTER_FILE}`, ref),
    torCommit: project.tor?.baseline?.mergeCommit ?? null,
    torSha256: project.tor?.baseline?.sha256 ?? null,
    planSha256: project.projectPlan?.baseline?.sha256 ?? null,
  };
}

export function renderSrsVerification({ projectId, commit, result, rubricVersion: version }) {
  const last = result.rounds.at(-1);
  const stopped = stoppedEarly(result);
  const outcome = result.status === "accepted"
    ? "every criterion at 8 or more"
    : stopped
      ? `the unit stopped early: round ${stopped.finished + 1} did not finish (${stopped.reason}), so the scores are round ${stopped.finished}'s`
      : "not every criterion at 8 or more after the unit's three rounds";
  return [
    `# SRS verification record: ${projectId}`,
    "",
    `- Verified commit: ${commit}`,
    `- Rubric: srs-verification-rubric, version ${version}`,
    `- Result: ${outcome}. The approver decides at the gate; these scores are decision support.`,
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
    // Every round's findings are kept, so it can be read later when a
    // question was first raised and whether it was put to the person.
    "## Findings by round",
    "",
    ...result.rounds.flatMap((round) => [
      `### Round ${round.round}`,
      "",
      ...((round.findings ?? []).length ? round.findings.map((entry) => `- [${entry.kind}] ${entry.text}`) : ["- none"]),
      "",
    ]),
  ].join("\n");
}

// Questions for a person that the last round left unanswered. Those already
// on the register are not repeated.
export function personFindingsLeft(result) {
  return (result?.rounds?.at(-1)?.findings ?? []).filter((entry) => entry.kind === "person" && !entry.recorded).map((entry) => entry.text);
}

// The unit has no round left to ask them, so each becomes an open item due at
// the SRS gate. The gate refuses Approve until a person decides it.
export function registerWithPersonFindings(projectId, register, findings) {
  let text = register;
  const added = [];
  for (const summary of findings) {
    const next = addOpenItem(text, projectId, { neededBy: "srs", summary, raisedIn: "srs-verification" });
    text = next.text;
    added.push(next.item);
  }
  return { text, added };
}

// What the approver sees on the card: decision support, not a condition.
export function verificationNote(result) {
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

// Every scored draft goes to the person's gate. The evaluation is decision
// support: the approver may approve an SRS with criteria below the threshold,
// or request a revision, which runs the unit again. The verification record
// is committed on the draft branch first, so the pull request carries it.
export async function openVerifiedSrsPullRequest(client, { projectId, baseBranch, branch, result, rubricMarkdown, title, summaryOfDecisions }) {
  assertDraftBranch(projectId, branch);
  const gate = draftForGate(result);
  if (!gate.ok) throw new Error(`Refusing to open the SRS pull request: ${gate.reason}`);
  const verified = gate.commit;
  const draft = await readSrsDraft(client, { projectId, ref: verified });
  if (!draft.ok) throw new Error(`Refusing to open the SRS pull request while validation fails: ${draft.errors.join("; ")}`);
  const root = `projects/${projectId}`;
  // A question the last round left for a person goes on the register in the
  // same commit as the verification record, before the pull request exists.
  // The gate card and the Approve check both read the register at that head.
  // Live 2026-11-30: the root agent added such an item after the pull request
  // was open, the gate never saw it, and Approve went through.
  const carried = registerWithPersonFindings(projectId, draft.openItems, personFindingsLeft(result));
  await appendCommitOnBranch(client, {
    baseBranch,
    branch,
    message: `SRS verification record for ${projectId}`,
    files: [
      { path: assertSrsCommitPath(projectId, `${root}/${VERIFICATION_FILE}`), content: renderSrsVerification({ projectId, commit: verified, result, rubricVersion: rubricVersion(rubricMarkdown) }) },
      { path: assertSrsCommitPath(projectId, `${root}/docs/validation-report.md`), content: draft.report },
      ...(carried.added.length ? openItemsFile(projectId, carried.text) : []),
    ],
  });
  const opened = await openStepRunPullRequest(client, {
    branchPrefix: srsStepPrefix(projectId),
    title: title || `SRS for ${projectId}`,
    branch,
    baseBranch,
    body: buildSrsPullRequestBody({ projectId, mergeCommit: draft.baseline.mergeCommit ?? null, sha256: draft.baseline.sha256, summaryOfDecisions: summaryOfDecisions || verificationNote(result).split("\n").slice(0, 2).join(". "), warnings: draft.warnings }),
  });
  const note = [renderSrsGateNote({ srs: draft.srs, torText: draft.torText, validationOk: true, url: opened.url }), verificationNote(result)].join("\n");
  const card = renderSrsGateCard({ projectId, repo: `${client.owner}/${client.repo}`, pr: opened.number, headSha: opened.headSha, note });
  const openItemsDue = itemsDueAt(parseOpenItems(carried.text), "srs").map((item) => `${item.id} ${item.summary}`);
  return { ...opened, card, merged: false, openItemsAdded: carried.added.map((item) => item.id), openItemsDue };
}

// A revision starts from the draft the approver reviewed: the documents and
// the verification record at the head of the step run's open pull request.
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
