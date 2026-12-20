// Phase 9 (closure): the project closes with a record of what was delivered,
// every open item handed over with an owner, and the lessons the run taught
// about the workflow: the project's findings, read from the platform's
// database (CD-063). The tool checks the report against the record
// and adds the baselines; the owner's Approve closes it.
import { documentPathFor } from "./documents.mjs";
import { openReviewedPullRequest } from "./github.mjs";
import { checkBaselines } from "./release.mjs";
import { renderGateCard } from "./slack-gate.mjs";
import { parseDefects } from "./testing.mjs";
import { parseUatResults } from "./uat.mjs";

const SECTIONS = ["Outcome", "Open items handed over", "Lessons learned", "Proposed lessons"];

function section(markdown, heading) {
  const match = String(markdown ?? "").match(new RegExp(`^## ${heading}\\s*$([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m"));
  return match ? match[1].trim() : null;
}

export function parseFindings(markdown) {
  const text = String(markdown ?? "");
  const heads = [...text.matchAll(/^### (F-\d{3}) (.+)$/gm)];
  return heads.map((head, index) => {
    const body = text.slice(head.index, heads[index + 1]?.index ?? text.length);
    return { id: head[1], title: head[2].trim(), status: body.match(/^- Status: (\w+)/m)?.[1] ?? null };
  });
}

// What must be handed over: UAT results that are not fully met and open
// defects. Every finding must be cited as a lesson; open ones are inputs to
// the next improvement batch. findings: the project's findings from the
// database ({ id, title, status }, store.projectFindings), given by every
// caller that has the database (CD-063). Without it (no database) they are
// read from an old projects/<id>/findings.md, if one is still there.
export function closureInputs({ projectId, project, files, findings: recorded }) {
  const docs = `projects/${projectId}/docs`;
  const uat = parseUatResults(files[`projects/${projectId}/${documentPathFor("uat", project)}`] ?? "");
  const defects = parseDefects(files[`${docs}/defects.md`] ?? "");
  const findings = Array.isArray(recorded)
    ? recorded.map((finding) => ({ id: finding.id, title: finding.title, status: finding.status ?? null }))
    : parseFindings(files[`projects/${projectId}/findings.md`] ?? "");
  return {
    handover: [
      ...uat.filter((row) => row.result !== "met").map((row) => ({ id: row.item, what: row.result })),
      ...defects.filter((defect) => defect.status === "open").map((defect) => ({ id: defect.id, what: `${defect.severity || "unrated"} defect, open` })),
    ],
    findings,
  };
}

export function stripRecord(report) {
  return String(report ?? "").replace(/\n## Record\b[\s\S]*$/, "").trimEnd();
}

export function validateClosure({ projectId, project, files = {}, report = "", findings: recorded }) {
  const errors = [];
  const text = stripRecord(report);
  const baselines = checkBaselines(project, files, projectId, "closure");
  for (const row of baselines) {
    if (!row.approved) errors.push(`${row.block} is not approved; closure needs every earlier phase approved`);
    else if (!row.matches) errors.push(`${row.path} does not match its approved ${row.block} baseline`);
  }
  for (const heading of SECTIONS) if (!section(text, heading)) errors.push(`the closure report has no "## ${heading}" section`);
  const { handover, findings } = closureInputs({ projectId, project, files, findings: recorded });
  const open = section(text, "Open items handed over") ?? "";
  const lines = open.split("\n");
  for (const item of handover) {
    const line = lines.find((entry) => new RegExp(`\\b${item.id}\\b`).test(entry));
    if (!line) errors.push(`Open items handed over does not name ${item.id} (${item.what})`);
    else if (!/Owner:\s*\S/.test(line)) errors.push(`${item.id} is handed over without an Owner`);
  }
  const lessons = section(text, "Lessons learned") ?? "";
  // No findings file is not a reason to stop the closure (live 2026-11-30: the
  // closure waited until the development session wrote one). The report then
  // says plainly that none were recorded.
  if (findings.length === 0 && !/no workflow findings were recorded/i.test(lessons)) errors.push('this project has no recorded findings: say "No workflow findings were recorded." under Lessons learned, then add any lessons you see in your own words');
  for (const finding of findings) {
    if (!new RegExp(`\\b${finding.id}\\b`).test(lessons)) errors.push(`Lessons learned does not cite ${finding.id}`);
  }
  // The organizational brain (CD-014): closure proposes lessons from this
  // project's findings; the owner promotes one by merging a pull request into
  // knowledge/lessons/. Each line is a new lesson or an addition to an
  // existing one, and cites the findings it rests on.
  const proposals = section(text, "Proposed lessons");
  if (proposals !== null && proposals !== undefined) errors.push(...proposedLessonErrors(proposals, findings));
  if (/^\s*Deployed:\s*true\s*$/im.test(text)) errors.push("the report claims a deployment; agents never deploy (production deploys on the release gate's Approve): give the production link recorded in the register, or the reason there is none");
  return {
    ok: errors.length === 0,
    errors,
    baselines,
    handover,
    findings: { total: findings.length, open: findings.filter((finding) => finding.status === "open").map((finding) => finding.id) },
  };
}

const PROPOSAL = /^- (New|L-\d{3}): \S/;

export function proposedLessonErrors(text, findings) {
  const errors = [];
  const known = new Set(findings.map((finding) => finding.id));
  const lines = String(text ?? "").split("\n").filter((line) => line.trim());
  if (lines.length === 1 && /^No lessons proposed\.?$/i.test(lines[0].trim())) return errors;
  if (lines.length === 0) return ['Proposed lessons is empty: propose lessons, or write "No lessons proposed."'];
  for (const line of lines) {
    if (!PROPOSAL.test(line)) {
      errors.push(`Proposed lessons line is not "- New: ..." or "- L-nnn: ...": ${line.trim()}`);
      continue;
    }
    const cited = [...line.matchAll(/\bF-\d{3}\b/g)].map((match) => match[0]);
    if (cited.length === 0) errors.push(`a proposed lesson cites no finding: ${line.trim()}`);
    for (const id of cited) if (!known.has(id)) errors.push(`a proposed lesson cites ${id}, which is not one of this project's findings`);
  }
  return errors;
}

export function withClosureRecord(report, { validation, stamp }) {
  return [
    stripRecord(report),
    "",
    "## Record",
    "",
    `Written by the closure tool on ${stamp} from project.yaml and the delivered files.`,
    "",
    "| Document | Path | Merge commit | sha256 | Matches |",
    "| --- | --- | --- | --- | --- |",
    ...validation.baselines.map((row) => `| ${row.block} | ${row.path} | ${row.mergeCommit ?? "-"} | ${row.sha256 ?? "-"} | ${row.matches ? "yes" : "no"} |`),
    "",
    `Handed over open: ${validation.handover.map((item) => item.id).join(", ") || "none"}.`,
    `Findings: ${validation.findings.total}, open ${validation.findings.open.length}${validation.findings.open.length ? ` (${validation.findings.open.join(", ")})` : ""}.`,
    "",
  ].join("\n");
}

export function closureGateSummary(validation) {
  const verified = validation.baselines.filter((row) => row.approved && row.matches).length;
  return [
    `Validation: ${validation.ok ? "pass" : "fail"}`,
    `Approved baselines verified: ${verified}/${validation.baselines.length}`,
    `Handed over open, each with an owner: ${validation.handover.map((item) => item.id).join(", ") || "none"}`,
    `Findings cited as lessons: ${validation.findings.total} (open: ${validation.findings.open.length})`,
    "Approve closes the project.",
  ].join("\n");
}

export function assertClosurePath(projectId, path) {
  const normalized = String(path ?? "").replace(/\\/g, "/");
  if (normalized === `projects/${projectId}/docs/closure-report.md`) return normalized;
  throw new Error(`the Closure Agent writes only docs/closure-report.md: ${path}`);
}

export async function openClosurePullRequest(client, { projectId, baseBranch, stamp, title, project, files, report, openItems, findings }) {
  const validation = validateClosure({ projectId, project, files, report, findings });
  if (!validation.ok) throw new Error(`Refusing to open the closure pull request: ${validation.errors.join("; ")}`);
  const opened = await openReviewedPullRequest(client, {
    projectId,
    openItems,
    baseBranch,
    branch: `closure/${projectId}/${stamp}`,
    title: title || `Closure of ${projectId}`,
    messagePrefix: "Closure",
    files: [{ path: assertClosurePath(projectId, `projects/${projectId}/docs/closure-report.md`), content: withClosureRecord(report, { validation, stamp }) }],
    body: `Closure report for \`${projectId}\`. The owner's Approve on the gate card closes the project. This pull request does not merge itself.`,
  });
  const card = renderGateCard({
    projectId,
    stage: "closure",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    note: closureGateSummary(validation),
  });
  return { ...opened, card, merged: false };
}
