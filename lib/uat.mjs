// Phase 7 (UAT): every in-scope TOR item and every SRS acceptance criterion
// gets a result (met, partly met, not met) that cites the approved test
// cases. Agreed 13 Nov: acceptance is the team's (the owner's Approve);
// client feedback is recorded as input, not sign-off; an out-of-scope item is
// not a defect; an open Critical defect blocks the gate.
import { openReviewedPullRequest } from "./github.mjs";
import { DECISIONS_HEADING, decisionsSection, parseOpenItems } from "./open-items.mjs";
import { stepTitle } from "./phases.mjs";
import { parseScopeIds } from "./scope-ids.mjs";
import { documentLead, renderGateCard } from "./slack-gate.mjs";
import { parseDefects, parseTestCases, testCounts } from "./testing.mjs";

const RESULTS = new Set(["met", "partly met", "not met"]);

export function acceptanceCriteria(srs) {
  return [...new Set([...String(srs ?? "").matchAll(/^### (AC-\d{3})\b/gm)].map((match) => match[1]))];
}

// Rows of the report's results table: | Item | Result | Evidence | Note |
export function parseUatResults(report) {
  const rows = [];
  for (const line of String(report ?? "").split("\n")) {
    const cells = line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
    if (cells.length < 3 || !/^(?:IS|AC|OS)-\d{3}$/.test(cells[0])) continue;
    rows.push({
      item: cells[0],
      result: cells[1].toLowerCase(),
      evidence: cells[2].match(/\bTC-\d{3}\b/g) ?? [],
      note: cells[3] ?? "",
    });
  }
  return rows;
}

export function validateUat({ report = "", tor = "", srs = "", testCases = "", defects = "", run }) {
  const errors = [];
  const rows = parseUatResults(report);
  const scope = parseScopeIds(tor);
  const criteria = acceptanceCriteria(srs);
  const cases = new Set(parseTestCases(testCases).map((item) => item.id));
  const expected = [...scope.inScope, ...criteria];
  const seen = new Map();
  for (const row of rows) {
    if (row.item.startsWith("OS-")) {
      errors.push(`${row.item} is out of scope: it is not evaluated and is not a defect`);
      continue;
    }
    if (seen.has(row.item)) errors.push(`${row.item} has more than one result`);
    seen.set(row.item, row);
    if (!expected.includes(row.item)) errors.push(`${row.item} is not an in-scope TOR item or an SRS acceptance criterion`);
    if (!RESULTS.has(row.result)) errors.push(`${row.item} result must be met, partly met, or not met`);
    if (row.result !== "not met" && row.evidence.length === 0) errors.push(`${row.item} cites no test case as evidence`);
    for (const id of row.evidence) if (!cases.has(id)) errors.push(`${row.item} cites unknown test case ${id}`);
    if (row.result !== "met" && !row.note) errors.push(`${row.item} is ${row.result} without a note saying why`);
  }
  for (const id of expected) if (!seen.has(id)) errors.push(`no UAT result for ${id}`);
  for (const defect of parseDefects(defects)) {
    if (defect.status === "open" && defect.severity === "critical") errors.push(`${defect.id} is an open Critical defect; it blocks UAT`);
  }
  if (!run?.ok) errors.push("the approved tests do not pass at UAT");
  const results = [...seen.values()];
  const count = (prefix, result) => results.filter((row) => row.item.startsWith(prefix) && row.result === result).length;
  return {
    ok: errors.length === 0,
    errors,
    results,
    inScope: scope.inScope,
    criteria,
    summary: {
      isMet: count("IS-", "met"),
      acMet: count("AC-", "met"),
      open: results.filter((row) => row.result !== "met").map((row) => `${row.item} (${row.result})`),
    },
  };
}

// The tool adds the test run it made at UAT; the evaluator writes the rest.
export function withUatRun(report, run) {
  const counts = testCounts(`${run.stdout}\n${run.stderr}`);
  return [
    String(report ?? "").replace(/\n## Test run at UAT[\s\S]*$/, "").trimEnd(),
    "",
    "## Test run at UAT",
    "",
    `Command: \`${run.command}\` (from the project folder). Result: ${run.ok ? "pass" : "fail"}. Tests: ${counts.tests}, pass ${counts.pass}, fail ${counts.fail}.`,
    "",
  ].join("\n");
}

// L-112: the full list of what a person decided for this gate is kept in
// the report (and so in its PDF); the card and the pull request comment carry
// counts and a link. The tool writes the section from the register, the way
// it writes the test run.
export function withUatDecisions(report, openItems) {
  const section = decisionsSection(openItems ?? null, "uat");
  const without = String(report ?? "").replace(new RegExp(`\\n## ${DECISIONS_HEADING}[\\s\\S]*?(?=\\n## |$)`), "").trimEnd();
  return section ? `${without}\n\n${section}\n` : `${without}\n`;
}

// The report's own summary: the first paragraph under "## Summary". It is the
// same text on the card and in the pull request comment.
export function reportSummary(report, limit = 600) {
  const body = String(report ?? "").match(/\n## Summary\s*\n+(?!## )([\s\S]*?)(?=\n\s*\n|\n## |$)/)?.[1] ?? "";
  const plain = body.replace(/\s*\n\s*/g, " ").trim();
  if (plain.length <= limit) return plain;
  const cut = plain.slice(0, limit);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "));
  return end > 80 ? cut.slice(0, end + 1) : `${cut.slice(0, limit - 1)}…`;
}

// Why each result that is not "met" is so, from the report and the register:
// a decision a person made for this gate, or an item still open for a later
// gate. No judgement: a result counts when its note cites the item.
export function uatAttention(results, openItems) {
  const items = openItems ? parseOpenItems(openItems) : [];
  const decided = new Set(items.filter((item) => item.status === "resolved" && item.neededBy === "uat").map((item) => item.id));
  const later = new Map(items.filter((item) => item.status === "open").map((item) => [item.id, item.neededBy]));
  const byDecision = [];
  const untilLater = [];
  for (const row of (results ?? []).filter((entry) => entry.result !== "met")) {
    const cited = [...new Set(String(row.note ?? "").match(/\bOI-\d{3}\b/g) ?? [])];
    const own = cited.filter((id) => decided.has(id));
    const open = cited.filter((id) => later.has(id));
    if (own.length) byDecision.push(`${row.item} ${row.result} (${own.join(", ")})`);
    else if (open.length) untilLater.push(`${row.item} ${row.result} (${open.map((id) => `${id}, due at ${stepTitle({ stage: later.get(id) })}`).join("; ")})`);
  }
  const lines = [];
  if (byDecision.length) lines.push(`Not fully met by a decision made for this gate: ${byDecision.join("; ")}`);
  if (untilLater.length) lines.push(`Not fully met until a later gate: ${untilLater.join("; ")}`);
  return lines;
}

export function uatGateSummary(validation, feedback = "", { openItems = null } = {}) {
  const entries = (String(feedback).match(/^### FB-\d{3}/gm) ?? []).length;
  return [
    `Validation: ${validation.ok ? "pass" : "fail"}`,
    `TOR in-scope items met: ${validation.summary.isMet}/${validation.inScope.length}`,
    `SRS acceptance criteria met: ${validation.summary.acMet}/${validation.criteria.length}`,
    `Not fully met: ${validation.summary.open.join(", ") || "none"}`,
    ...uatAttention(validation.results, openItems),
    `Client feedback entries (input, not sign-off): ${entries}`,
  ].join("\n");
}

export function assertUatPath(projectId, path) {
  const normalized = String(path ?? "").replace(/\\/g, "/");
  if (normalized === `projects/${projectId}/docs/uat-report.md` || normalized === `projects/${projectId}/docs/uat-feedback.md`) return normalized;
  throw new Error(`the Acceptance Evaluator writes only docs/uat-report.md and docs/uat-feedback.md: ${path}`);
}

export async function openUatPullRequest(client, { projectId, baseBranch, stamp, title, report, feedback, tor, srs, testCases, defects, run, openItems }) {
  const validation = validateUat({ report, tor, srs, testCases, defects, run });
  if (!validation.ok) throw new Error(`Refusing to open the UAT pull request: ${validation.errors.join("; ")}`);
  const docs = `projects/${projectId}/docs`;
  const files = [{ path: `${docs}/uat-report.md`, content: withUatDecisions(withUatRun(report, run), openItems) }];
  if (String(feedback ?? "").trim()) files.push({ path: `${docs}/uat-feedback.md`, content: feedback });
  const opened = await openReviewedPullRequest(client, {
    projectId,
    openItems,
    baseBranch,
    branch: `uat/${projectId}/${stamp}`,
    title: title || `UAT report for ${projectId}`,
    messagePrefix: "UAT",
    files: files.map((file) => ({ path: assertUatPath(projectId, file.path), content: file.content })),
    body: `User acceptance report for \`${projectId}\`. Acceptance is the owner's Approve on the gate card; client feedback is input. This pull request does not merge itself.`,
  });
  const card = renderGateCard({
    projectId,
    stage: "uat",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    note: uatGateSummary(validation, feedback, { openItems }),
    summary: documentLead({ stage: "uat", summary: reportSummary(report) }),
  });
  return { ...opened, card, merged: false };
}
