// Phase 8 (delivery): the approved build is handed over as source and docs
// only. Agreed 13 Nov: the pilot does not deploy; a delivery that needs a
// target environment says so as a known limitation. The tool writes the
// delivery record from what it checked; the Release Agent writes the notes.
import { createHash } from "node:crypto";
import { documentPathFor } from "./documents.mjs";
import { openReviewedPullRequest } from "./github.mjs";
import { stepById } from "./phases.mjs";
import { definitionOf, WORKFLOW_DEFINITIONS } from "./workflows.mjs";
import { renderGateCard } from "./slack-gate.mjs";
import { parseDefects, testCounts } from "./testing.mjs";
import { parseUatResults } from "./uat.mjs";

export const DEPLOY_DISABLED = "The pilot delivers source and docs only. No deploy request is sent.";

const DEPLOY_URL = /vercel\.com|\/v13\/deployments|\/deployments/i;

export function assertNoDeployRequest(url) {
  if (DEPLOY_URL.test(String(url))) throw new Error(DEPLOY_DISABLED);
}

export const RECORD_FILE = "docs/release-verification.md";
export const NOTES_FILE = "docs/release-notes.md";
const NOTE_SECTIONS = ["What is delivered", "How to run", "Known limitations"];

// Plan #347: a UI/UX design in Figma is delivered as that design, not a
// build. It has no tests, no acceptance step and nothing to run. Its delivery
// is checked against Figma instead: every page must still be as it was when
// the design was approved (lib/design-runs.mjs figmaAtDelivery).
// Owner, 2026-12-09: every UI/UX workflow ends with its design in Figma,
// whoever made it: the designer draws it (UI/UX v1, and the first revision
// of the UI/UX workflow), or the uiux agent designs it and it is imported
// unchanged (UI/UX v2). So a workflow with a UI/UX design step delivers a
// design.
export function isDesignHandover(project) {
  return Boolean(definitionOf(project)?.phases.some((phase) => phase?.id === "uiux"));
}

// Whether the project's workflow has a user acceptance step to report on.
function hasAcceptance(project) {
  const phases = definitionOf(project)?.phases ?? null;
  return !phases || phases.some((phase) => phase?.id === "uat");
}
const HANDOVER_SECTIONS = ["What is delivered", "Known limitations"];
export function noteSectionsFor(project) {
  return isDesignHandover(project) ? HANDOVER_SECTIONS : NOTE_SECTIONS;
}
// The step whose approval Release starts from: the one just before it in the
// project's workflow (UAT on ISO, the UI/UX design on UI/UX).
export function releaseSourceBlock(project) {
  const phases = definitionOf(project)?.phases ?? null;
  const at = phases ? phases.findIndex((phase) => phase.id === "release") : -1;
  return at > 0 ? phases[at - 1].block : "uat";
}

function sha256(text) {
  return createHash("sha256").update(Buffer.from(String(text))).digest("hex");
}

function section(markdown, heading) {
  const match = String(markdown ?? "").match(new RegExp(`^## ${heading}\\s*$([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m"));
  return match ? match[1].trim() : null;
}

// Every phase before delivery must be approved, and each approved document
// must still hash to its recorded baseline in the delivered tree.
// The phases are the project's own: the ones its workflow definition lists,
// in its order (lib/workflows.mjs). A step that is not part of the project's
// workflow is never asked for, so a step added to the platform later does
// not hold back a project that began without it (plan #347). A project that
// names no valid definition is checked against every phase, as before.
export function checkBaselines(project, files, projectId, until = "release") {
  const rows = [];
  for (const phase of definitionOf(project)?.phases ?? WORKFLOW_DEFINITIONS.iso.phases.map(stepById)) {
    if (phase.id === until) break;
    const block = project?.[phase.block];
    const path = documentPathFor(phase.block, project);
    const text = files[`projects/${projectId}/${path}`];
    const recorded = String(block?.baseline?.sha256 ?? "").toLowerCase();
    rows.push({
      block: phase.block,
      path,
      approved: block?.status === "approved",
      mergeCommit: block?.baseline?.mergeCommit ?? null,
      sha256: recorded || null,
      matches: typeof text === "string" && recorded !== "" && sha256(text) === recorded,
    });
  }
  return rows;
}

export function validateDelivery({ projectId, project, files = {}, notes = "", run, figma = null }) {
  const errors = [];
  const baselines = checkBaselines(project, files, projectId);
  for (const row of baselines) {
    if (!row.approved) errors.push(`${row.block} is not approved; delivery needs every earlier phase approved`);
    else if (!row.matches) errors.push(`${row.path} does not match its approved ${row.block} baseline`);
  }
  if (isDesignHandover(project)) {
    for (const heading of HANDOVER_SECTIONS) {
      if (!section(notes, heading)) errors.push(`${NOTES_FILE} has no "## ${heading}" section`);
    }
    if (!figma) errors.push("the Figma file was not read, so the design cannot be checked against what was approved");
    else if (figma.error) errors.push(`the Figma file could not be checked: ${figma.error}`);
    else if (figma.changed.length) errors.push(`the Figma pages changed after the design was approved (${figma.changed.map((page) => `${page.name}: ${page.change}`).join(", ")}); a changed design needs a new design run and approval, not a delivery`);
    if (/^\s*Deployed:\s*true\s*$/im.test(notes)) errors.push("the notes claim a deployment; a design hand-over deploys nothing");
    return { ok: errors.length === 0, errors, baselines, limitations: [], openDefects: [], uat: null, figma };
  }
  const uat = parseUatResults(files[`projects/${projectId}/${documentPathFor("uat", project)}`] ?? "");
  const limitations = uat.filter((row) => row.result !== "met");
  for (const heading of NOTE_SECTIONS) {
    if (!section(notes, heading)) errors.push(`${NOTES_FILE} has no "## ${heading}" section`);
  }
  const known = section(notes, "Known limitations") ?? "";
  for (const row of limitations) {
    if (!known.includes(row.item)) errors.push(`Known limitations does not name ${row.item} (${row.result} at UAT)`);
  }
  const openDefects = [];
  for (const defect of parseDefects(files[`projects/${projectId}/docs/defects.md`] ?? "")) {
    if (defect.status !== "open") continue;
    openDefects.push(`${defect.id} (${defect.severity || "unrated"}, open)`);
    if (defect.severity === "critical") errors.push(`${defect.id} is an open Critical defect; it blocks delivery`);
    else if (!known.includes(defect.id)) errors.push(`Known limitations does not name open defect ${defect.id}`);
  }
  if (/^\s*Deployed:\s*true\s*$/im.test(notes)) errors.push("the notes claim a deployment; the pilot delivers source and docs only");
  if (!run?.ok) errors.push("the tests do not pass at delivery");
  return {
    ok: errors.length === 0,
    errors,
    baselines,
    limitations: limitations.map((row) => `${row.item} (${row.result})`),
    // Live 2026-11-30 (F-023): the card listed the UAT items only; the open
    // defects were in the notes alone.
    openDefects,
    uat: hasAcceptance(project) ? { total: uat.length, met: uat.length - limitations.length } : null,
  };
}

export function packageManifest(projectId, files) {
  const prefix = `projects/${projectId}/`;
  return Object.keys(files)
    .filter((path) => path.startsWith(prefix) && path !== `${prefix}${RECORD_FILE}`)
    .sort()
    .map((path) => ({ path: path.slice(prefix.length), bytes: Buffer.byteLength(files[path]), sha256: sha256(files[path]) }));
}

// The delivery record of a design hand-over: the approved baselines, the
// Figma file as read at delivery, and the package.
function renderHandoverRecord({ projectId, validation, manifest }) {
  const { figma } = validation;
  return [
    `# Delivery record: ${projectId}`,
    "",
    "Delivery: the approved UI/UX design and its documents. Nothing is built or deployed.",
    "",
    "## Approved baselines",
    "",
    "| Document | Path | Merge commit | sha256 | Matches the delivered file |",
    "| --- | --- | --- | --- | --- |",
    ...validation.baselines.map((row) => `| ${row.block} | ${row.path} | ${row.mergeCommit ?? "-"} | ${row.sha256 ?? "-"} | ${row.matches ? "yes" : "no"} |`),
    "",
    "## Figma at delivery",
    "",
    `File: ${figma.url}`,
    `Version approved: ${figma.approvedVersion}. Version read at delivery: ${figma.currentVersion}, last edited ${figma.lastModified || "unknown"}, read at ${figma.readAt}.`,
    `Pages unchanged since approval: ${figma.pages.length}/${figma.pages.length}.`,
    "",
    "| Page | Id | sha256 |",
    "| --- | --- | --- |",
    ...figma.pages.map((page) => `| ${page.name} | ${page.id} | ${page.sha256} |`),
    "",
    "## Package",
    "",
    "| File | Bytes | sha256 |",
    "| --- | --- | --- |",
    ...manifest.map((file) => `| ${file.path} | ${file.bytes} | ${file.sha256} |`),
    "",
  ].join("\n");
}

export function renderDeliveryRecord({ projectId, validation, manifest, run }) {
  if (validation.figma) return renderHandoverRecord({ projectId, validation, manifest });
  const counts = testCounts(`${run.stdout}\n${run.stderr}`);
  return [
    `# Delivery record: ${projectId}`,
    "",
    "Delivery: source and docs only. Deployment: not executed.",
    "",
    DEPLOY_DISABLED,
    "",
    "## Approved baselines",
    "",
    "| Document | Path | Merge commit | sha256 | Matches the delivered file |",
    "| --- | --- | --- | --- | --- |",
    ...validation.baselines.map((row) => `| ${row.block} | ${row.path} | ${row.mergeCommit ?? "-"} | ${row.sha256 ?? "-"} | ${row.matches ? "yes" : "no"} |`),
    "",
    "## Acceptance",
    "",
    validation.uat ? `UAT results met: ${validation.uat.met}/${validation.uat.total}. Not fully met: ${validation.limitations.join(", ") || "none"}.` : "This project's workflow has no user acceptance step.",
    "",
    `Open defects: ${validation.openDefects.join(", ") || "none"}.`,
    "",
    "## Test run at delivery",
    "",
    `Command: \`${run.command}\` (from the project folder). Result: ${run.ok ? "pass" : "fail"}. Tests: ${counts.tests}, pass ${counts.pass}, fail ${counts.fail}.`,
    "",
    "## Package",
    "",
    "| File | Bytes | sha256 |",
    "| --- | --- | --- |",
    ...manifest.map((file) => `| ${file.path} | ${file.bytes} | ${file.sha256} |`),
    "",
  ].join("\n");
}

export function releaseGateSummary({ validation, manifest }) {
  const verified = validation.baselines.filter((row) => row.approved && row.matches).length;
  if (validation.figma) {
    return [
      `Validation: ${validation.ok ? "pass" : "fail"}`,
      "Delivery: the approved UI/UX design. Nothing is built or deployed",
      `Approved baselines verified: ${verified}/${validation.baselines.length}`,
      `Figma pages unchanged since approval: ${validation.figma.pages.length}/${validation.figma.pages.length} (version ${validation.figma.currentVersion})`,
      `Files in the package: ${manifest.length}`,
    ].join("\n");
  }
  return [
    `Validation: ${validation.ok ? "pass" : "fail"}`,
    "Delivery: source and docs only. Deployment: not executed",
    `Approved baselines verified: ${verified}/${validation.baselines.length}`,
    `Files in the package: ${manifest.length}`,
    `Known limitations: ${[...validation.limitations, ...validation.openDefects].join(", ") || "none"}`,
  ].join("\n");
}

export function assertReleasePath(projectId, path) {
  const normalized = String(path ?? "").replace(/\\/g, "/");
  if (normalized === `projects/${projectId}/${NOTES_FILE}`) return normalized;
  throw new Error(`the Release Agent writes only ${NOTES_FILE}: ${path}`);
}

export async function openReleasePullRequest(client, { projectId, baseBranch, stamp, title, project, files, notes, run, openItems, figma = null }) {
  const all = { ...files, [`projects/${projectId}/${NOTES_FILE}`]: notes };
  const validation = validateDelivery({ projectId, project, files: all, notes, run, figma });
  if (!validation.ok) throw new Error(`Refusing to open the delivery pull request: ${validation.errors.join("; ")}`);
  const manifest = packageManifest(projectId, all);
  const docs = `projects/${projectId}/docs`;
  const opened = await openReviewedPullRequest(client, {
    projectId,
    openItems,
    baseBranch,
    branch: `release/${projectId}/${stamp}`,
    title: title || `Delivery for ${projectId}`,
    messagePrefix: "Delivery",
    files: [
      { path: assertReleasePath(projectId, `${docs}/release-notes.md`), content: notes },
      { path: `${docs}/release-verification.md`, content: renderDeliveryRecord({ projectId, validation, manifest, run }) },
    ],
    body: validation.figma
      ? `Delivery of \`${projectId}\`: the approved UI/UX design, checked against Figma (${validation.figma.url}). It builds and deploys nothing, and this pull request does not merge itself.`
      : `Delivery of \`${projectId}\`: source and docs only. It does not deploy, and this pull request does not merge itself.`,
  });
  const card = renderGateCard({
    projectId,
    stage: "release",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    note: releaseGateSummary({ validation, manifest }),
  });
  return { ...opened, card, merged: false, deployed: false };
}
