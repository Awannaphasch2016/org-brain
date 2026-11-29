// Phase 7 (UAT): every in-scope TOR item and every SRS acceptance criterion
// gets a result (met, partly met, not met) that cites the approved test
// cases. Agreed 13 Nov: acceptance is the team's (the owner's Approve);
// client feedback is recorded as input, not sign-off; an out-of-scope item is
// not a defect; an open Critical defect blocks the gate.
import { closeSupersededPullRequest, openReviewedPullRequest } from "./github.mjs";
import { parseScopeIds } from "./scope-ids.mjs";
import { renderGateCard } from "./slack-gate.mjs";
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

export function uatGateSummary(validation, feedback = "") {
  const entries = (String(feedback).match(/^### FB-\d{3}/gm) ?? []).length;
  return [
    `Validation: ${validation.ok ? "pass" : "fail"}`,
    `TOR in-scope items met: ${validation.summary.isMet}/${validation.inScope.length}`,
    `SRS acceptance criteria met: ${validation.summary.acMet}/${validation.criteria.length}`,
    `Not fully met: ${validation.summary.open.join(", ") || "none"}`,
    `Client feedback entries (input, not sign-off): ${entries}`,
  ].join("\n");
}

export function assertUatPath(projectId, path) {
  const normalized = String(path ?? "").replace(/\\/g, "/");
  if (normalized === `projects/${projectId}/docs/uat-report.md` || normalized === `projects/${projectId}/docs/uat-feedback.md`) return normalized;
  throw new Error(`the Acceptance Evaluator writes only docs/uat-report.md and docs/uat-feedback.md: ${path}`);
}

export async function openUatPullRequest(client, { projectId, baseBranch, stamp, title, supersededPullNumber, report, feedback, tor, srs, testCases, defects, run, openItems }) {
  const validation = validateUat({ report, tor, srs, testCases, defects, run });
  if (!validation.ok) throw new Error(`Refusing to open the UAT pull request: ${validation.errors.join("; ")}`);
  const docs = `projects/${projectId}/docs`;
  const files = [{ path: `${docs}/uat-report.md`, content: withUatRun(report, run) }];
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
    note: uatGateSummary(validation, feedback),
  });
  const superseded = await closeSupersededPullRequest(client, { pullNumber: supersededPullNumber, newPullNumber: opened.number, branchPrefix: `uat/${projectId}/` });
  return { ...opened, card, superseded, merged: false };
}
