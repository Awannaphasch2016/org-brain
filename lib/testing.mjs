// Phase 6 (test): system tests, test cases traced to requirements and
// issues, a defect log, and a test report written by the tool from the real
// run. Agreed 13 Nov: every requirement has a test case, an open Critical
// defect blocks the gate, and a closed defect cites its retest. Since 11 Dec
// (owner) "blocks the gate" means the report cannot move on to acceptance: an
// open Critical defect is recorded in the report like a major one, and
// approving that report sends the build back to fix it (CD-030, TR-TST-12).
import { hasParentOrEmptySegment, openReviewedPullRequest, readRepoTextFile } from "./github.mjs";
import { listRequirementIds } from "./srs-validate.mjs";
import { renderGateCard } from "./slack-gate.mjs";

const SEVERITIES = new Set(["critical", "major", "minor"]);

function blocks(markdown, prefix) {
  const heads = [...String(markdown ?? "").matchAll(new RegExp(`^### (${prefix}-\\d{3})\\b.*$`, "gm"))];
  return heads.map((head, index) => ({
    id: head[1],
    body: markdown.slice(head.index + head[0].length, heads[index + 1]?.index ?? markdown.length),
  }));
}

// The fields a test case has, and the fields a defect has (agents/tester).
const CASE_FIELDS = "Requirements|Issues|Test|Expected|Proof";
const DEFECT_FIELDS = "Severity|Status|Issue|Retest";

// One field's value. The value may stand on the line below its name, but a
// field left empty does not take the next field or a heading as its value: a
// closed defect with "Retest:" and then "Issue: ISS-001" has no retest.
function line(body, name, fields) {
  const match = String(body ?? "").match(new RegExp(`^\\s*(?:[-*]\\s+)?${name}:(?!\\s*\\n\\s*(?:#{1,6}\\s|(?:[-*]\\s+)?(?:${fields}):))\\s*(.*)$`, "im"));
  return match ? match[1].trim() : null;
}

// A one-word value as Markdown may wrap it: `minor`, "open".
function plain(value) {
  return value === null ? null : value.replace(/^[`'"]+|[`'"]+$/g, "").trim();
}

// Live 2026-12-11 (lunch-poll-runner-1): every Test line named its file in
// backticks, and the check compared the text with the backticks, so all 34
// test cases were refused although their files were in the pull request. A
// Test line's path is read as plain text, from the sandbox's /workspace or
// the project folder as well as from the repository root.
export function testPathOf(raw, projectId = null) {
  if (raw === null || raw === undefined) return null;
  let path = plain(String(raw)).replace(/^\/workspace\//, "").replace(/^\.\//, "");
  if (projectId && /^tests\/system\//.test(path)) path = `projects/${projectId}/${path}`;
  return path || null;
}

export function parseTestCases(markdown, projectId = null) {
  return blocks(markdown, "TC").map(({ id, body }) => ({
    id,
    requirements: line(body, "Requirements", CASE_FIELDS)?.match(/\b(?:FR|NFR)-\d{3}\b/g) ?? [],
    issues: line(body, "Issues", CASE_FIELDS)?.match(/\bISS-\d{3}\b/g) ?? [],
    test: testPathOf(line(body, "Test", CASE_FIELDS), projectId),
    expected: line(body, "Expected", CASE_FIELDS),
  }));
}

export function parseDefects(markdown) {
  return blocks(markdown, "D").map(({ id, body }) => ({
    id,
    severity: String(plain(line(body, "Severity", DEFECT_FIELDS)) ?? "").toLowerCase(),
    status: String(plain(line(body, "Status", DEFECT_FIELDS)) ?? "").toLowerCase(),
    issue: line(body, "Issue", DEFECT_FIELDS)?.match(/\bISS-\d{3}\b/)?.[0] ?? null,
    retest: line(body, "Retest", DEFECT_FIELDS),
  }));
}

// CD-030: open defects that need a code fix (critical or major). A minor
// defect stays in the report and does not send the build back.
export const CODE_FIX_SEVERITIES = Object.freeze(["critical", "major"]);

export function codeFixDefects(markdown) {
  return parseDefects(markdown ?? "").filter((defect) => defect.status === "open" && CODE_FIX_SEVERITIES.includes(defect.severity));
}

// Counts from Node's test runner, in either its TAP or spec output.
export function testCounts(output) {
  const text = String(output ?? "");
  const count = (name) => Number(text.match(new RegExp(`^(?:#|ℹ)\\s+${name}\\s+(\\d+)\\s*$`, "m"))?.[1] ?? 0);
  return { tests: count("tests"), pass: count("pass"), fail: count("fail") };
}

// The architecture's proof entries (### P-nnn under "Prototype and proof").
export function proofIds(architecture) {
  const text = String(architecture ?? "");
  const start = text.search(/^# Prototype and proof\s*$/m);
  if (start < 0) return [];
  const rest = text.slice(start).replace(/^# Prototype and proof\s*$/m, "");
  const end = rest.search(/^# /m);
  return [...new Set([...(end < 0 ? rest : rest.slice(0, end)).matchAll(/^### (P-\d{3})\b/gm)].map((match) => match[1]))];
}

// systemRuns: one run per system test file ({ file, ok, output }). Live
// 2026-11-30 (F-016): the project's test command skipped tests/system/, so
// the report counted none of the system tests. Each one now runs on its own.
export function validateTesting({ testCases = "", defects = "", srs = "", issues = "", testFiles = [], run, systemRuns = [], architecture = "", projectId = null }) {
  const errors = [];
  const cases = parseTestCases(testCases, projectId);
  const defectList = parseDefects(defects);
  const requirements = listRequirementIds(srs);
  const issueIds = new Set([...String(issues).matchAll(/^## (ISS-\d{3})\s*$/gm)].map((match) => match[1]));
  const files = new Set(testFiles);
  if (cases.length === 0) errors.push("test-cases.md has no TC-nnn test case");
  const seen = new Set();
  for (const item of cases) {
    if (seen.has(item.id)) errors.push(`duplicate test case ${item.id}`);
    seen.add(item.id);
    if (item.requirements.length === 0) errors.push(`${item.id} names no FR or NFR requirement`);
    for (const id of item.requirements) if (!requirements.includes(id)) errors.push(`${item.id} cites unknown requirement ${id}`);
    for (const id of item.issues) if (!issueIds.has(id)) errors.push(`${item.id} cites unknown issue ${id}`);
    if (!item.test) errors.push(`${item.id} names no Test file`);
    else if (!item.test.includes("/tests/system/") || !files.has(item.test)) errors.push(`${item.id} Test ${item.test} is not a system test in this pull request`);
    if (!item.expected) errors.push(`${item.id} is missing Expected`);
    if (item.test && files.has(item.test)) {
      const ran = systemRuns.find((entry) => entry.file === item.test);
      if (!ran) errors.push(`${item.id} Test ${item.test} did not run`);
      else if (!ran.ok) errors.push(`${item.id} Test ${item.test} failed`);
    }
  }
  // Once, after the refusals: what the check found, so the agent can see
  // whether its Test lines or its files are wrong.
  if (cases.some((item) => item.test && !(item.test.includes("/tests/system/") && files.has(item.test)))) {
    const found = testFiles.filter((path) => String(path).includes("/tests/system/"));
    errors.push(found.length ? `system test files in this pull request: ${found.length} (for example ${found[0]}); a Test line names one of them` : "no system test file was found under the project's tests/system/");
  }
  // F-043: the architecture's proof entries stayed "pending" through every
  // gate. Each one is shown by a test case, or listed as not shown.
  for (const id of proofIds(architecture)) {
    if (!new RegExp(`\\b${id}\\b`).test(testCases)) errors.push(`test-cases.md does not say which test case shows the architecture's proof ${id}, or why none can (a "Proof: ${id}" line)`);
  }
  const covered = new Set(cases.flatMap((item) => item.requirements));
  for (const id of requirements) if (!covered.has(id)) errors.push(`no test case covers ${id}`);
  for (const defect of defectList) {
    if (!SEVERITIES.has(defect.severity)) errors.push(`${defect.id} severity must be critical, major, or minor`);
    if (!["open", "closed"].includes(defect.status)) errors.push(`${defect.id} status must be open or closed`);
    if (defect.status === "closed" && !defect.retest) errors.push(`${defect.id} is closed without a Retest`);
    // An open Critical defect no longer stops the report (owner, 2026-12-11).
    // Live 2026-12-11: a product that served no page in any browser run was
    // recorded as critical; the report refused it, so no card could be
    // approved and nothing sent the build back to fix it.
  }
  if (!run?.ok) errors.push("the project's tests do not pass");
  for (const entry of systemRuns) if (!entry.ok) errors.push(`system test ${entry.file} failed`);
  return {
    ok: errors.length === 0,
    errors,
    cases,
    defects: defectList,
    requirements,
    covered: requirements.filter((id) => covered.has(id)),
    system: systemTotals(systemRuns),
  };
}

export function systemTotals(systemRuns = []) {
  return systemRuns.reduce(
    (total, entry) => {
      const counts = testCounts(entry.output);
      return { files: total.files + 1, tests: total.tests + counts.tests, pass: total.pass + counts.pass, fail: total.fail + counts.fail };
    },
    { files: 0, tests: 0, pass: 0, fail: 0 },
  );
}

// The report is written here from the run, never by the model.
export function renderTestReport({ projectId, run, validation, systemRuns = [] }) {
  const counts = testCounts(`${run.stdout}\n${run.stderr}`);
  const system = validation.system ?? systemTotals(systemRuns);
  const open = validation.defects.filter((defect) => defect.status === "open");
  return [
    `# Test report: ${projectId}`,
    "",
    `Command: \`${run.command}\``,
    `Result: ${run.ok ? "pass" : "fail"} (exit ${run.exitCode})`,
    `Project tests: ${counts.tests}, pass ${counts.pass}, fail ${counts.fail}`,
    `System tests: ${system.files} files, ${system.tests} tests, pass ${system.pass}, fail ${system.fail}`,
    `Requirements covered by a test case: ${validation.covered.length}/${validation.requirements.length}`,
    "",
    "## Test cases",
    "",
    "| Test case | Requirements | Issues | Test |",
    "| --- | --- | --- | --- |",
    ...validation.cases.map((item) => `| ${item.id} | ${item.requirements.join(", ")} | ${item.issues.join(", ") || "—"} | ${item.test ?? ""} |`),
    "",
    "## System test runs",
    "",
    "| File | Result | Tests | Pass | Fail |",
    "| --- | --- | --- | --- | --- |",
    ...systemRuns.map((entry) => {
      const result = testCounts(entry.output);
      return `| ${entry.file} | ${entry.ok ? "pass" : "fail"} | ${result.tests} | ${result.pass} | ${result.fail} |`;
    }),
    "",
    "## Open defects",
    "",
    ...(open.length ? open.map((defect) => `- ${defect.id} (${defect.severity}) ${defect.issue ?? ""}`) : ["- none"]),
    "",
    "## Run log (tail)",
    "",
    "```",
    String(`${run.stdout}\n${run.stderr}`).trim().split("\n").slice(-60).join("\n"),
    "```",
    "",
  ].join("\n");
}

export function testingGateSummary({ run, validation }) {
  const counts = testCounts(`${run.stdout}\n${run.stderr}`);
  const system = validation.system ?? { files: 0, tests: 0, pass: 0, fail: 0 };
  const bySeverity = (severity) => validation.defects.filter((defect) => defect.severity === severity && defect.status === "open").length;
  return [
    `Validation: ${validation.ok ? "pass" : "fail"}`,
    `Test cases: ${validation.cases.length}`,
    `Requirements covered: ${validation.covered.length}/${validation.requirements.length}`,
    `Project tests: ${counts.pass} pass, ${counts.fail} fail`,
    `System tests: ${system.pass} pass, ${system.fail} fail (${system.files} files)`,
    `Open defects: critical ${bySeverity("critical")}, major ${bySeverity("major")}, minor ${bySeverity("minor")}`,
  ].join("\n");
}

export function assertTestingPath(projectId, path) {
  const prefix = `projects/${projectId}/`;
  const normalized = String(path ?? "").replace(/\\/g, "/");
  if (hasParentOrEmptySegment(normalized) || !normalized.startsWith(prefix)) throw new Error(`refusing ${path}`);
  const rest = normalized.slice(prefix.length);
  if (/^tests\/system\/[^/].*/.test(rest) || /^tests\/e2e\/[a-z0-9][a-z0-9-]*\.scenario\.mjs$/.test(rest) || ["docs/test-cases.md", "docs/defects.md", "docs/test-report.md"].includes(rest)) return normalized;
  throw new Error(`the Tester Agent writes only tests/system/, tests/e2e/<name>.scenario.mjs, and its test documents: ${path}`);
}

export async function openTestPullRequest(client, { projectId, baseBranch, stamp, title, testCases, defects, systemTests, srs, issues, run, systemRuns = [], openItems, architecture }) {
  const approvedArchitecture = architecture ?? (await readRepoTextFile(client, `projects/${projectId}/docs/architecture.md`, baseBranch)) ?? "";
  const validation = validateTesting({ testCases, defects, srs, issues, testFiles: systemTests.map((file) => file.path), run, systemRuns, architecture: approvedArchitecture, projectId });
  if (!validation.ok) throw new Error(`Refusing to open the test pull request: ${validation.errors.join("; ")}`);
  const docs = `projects/${projectId}/docs`;
  const report = renderTestReport({ projectId, run, validation, systemRuns });
  const files = [
    ...systemTests,
    { path: `${docs}/test-cases.md`, content: testCases },
    { path: `${docs}/defects.md`, content: defects || "# Defects\n\nNone found.\n" },
    { path: `${docs}/test-report.md`, content: report },
  ].map((file) => ({ path: assertTestingPath(projectId, file.path), content: file.content }));
  const opened = await openReviewedPullRequest(client, {
    projectId,
    openItems,
    baseBranch,
    branch: `test/${projectId}/${stamp}`,
    title: title || `Test report for ${projectId}`,
    messagePrefix: "Test",
    files,
    body: `System tests and test report for \`${projectId}\`. The report was written by the tool from the test run. This pull request does not merge itself.`,
  });
  const card = renderGateCard({
    projectId,
    stage: "testing",
    repo: `${client.owner}/${client.repo}`,
    pr: opened.number,
    headSha: opened.headSha,
    note: testingGateSummary({ run, validation }),
  });
  return { ...opened, card, summary: testingGateSummary({ run, validation }), merged: false };
}
