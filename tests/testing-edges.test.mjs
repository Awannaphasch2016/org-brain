// The test report's checks (lib/testing.mjs) on input that is missing, left
// empty or wrong, and where the Tester Agent may write.
import assert from "node:assert/strict";
import test from "node:test";
import { assertTestingPath, codeFixDefects, openTestPullRequest, parseDefects, parseTestCases, proofIds, renderTestReport, systemTotals, testCounts, testingGateSummary, testPathOf, validateTesting } from "../lib/testing.mjs";

const FILE = "projects/demo/tests/system/create.test.mjs";
const CASE = `### TC-001 Create a task\n\nRequirements: FR-001\nIssues: ISS-001\nTest: ${FILE}\nExpected: the task is stored.\n`;
const PASSED = "# tests 2\n# pass 2\n# fail 0\n";
const GOOD = {
  testCases: CASE,
  srs: "### FR-001\nCreate tasks.\n",
  issues: "## ISS-001\n\nTitle: Create tasks\n",
  testFiles: [FILE],
  run: { ok: true, command: "node --test", exitCode: 0, stdout: PASSED, stderr: "" },
  systemRuns: [{ file: FILE, ok: true, output: PASSED }],
};
const errorsWith = (change) => validateTesting({ ...GOOD, ...change }).errors;

test("a complete set has no errors, and each single fault is named on its own", () => {
  assert.deepEqual(errorsWith({}), []);
  assert.deepEqual(errorsWith({ testCases: CASE + CASE }), ["duplicate test case TC-001"]);
  assert.deepEqual(errorsWith({ testCases: CASE.replace("ISS-001", "ISS-009") }), ["TC-001 cites unknown issue ISS-009"]);
  assert.deepEqual(errorsWith({ testCases: CASE.replace("FR-001", "FR-001, NFR-009") }), ["TC-001 cites unknown requirement NFR-009"]);
  assert.deepEqual(errorsWith({ testCases: CASE.replace(/^Expected.*$/m, "") }), ["TC-001 is missing Expected"]);
  assert.deepEqual(errorsWith({ testCases: CASE.replace(/^Requirements.*$/m, "") }), ["TC-001 names no FR or NFR requirement", "no test case covers FR-001"]);
  assert.deepEqual(errorsWith({ testCases: CASE.replace(/^Test:.*$/m, "") }), ["TC-001 names no Test file"]);
  assert.deepEqual(errorsWith({ testCases: "" }), ["test-cases.md has no TC-nnn test case", "no test case covers FR-001"]);
});

test("a run that is missing or failed is refused, and so is a failed system test no test case names", () => {
  assert.deepEqual(errorsWith({ run: undefined }), ["the project's tests do not pass"]);
  assert.deepEqual(errorsWith({ run: { ...GOOD.run, ok: false } }), ["the project's tests do not pass"]);
  const extra = "projects/demo/tests/system/extra.test.mjs";
  assert.deepEqual(errorsWith({ systemRuns: [...GOOD.systemRuns, { file: extra, ok: false, output: "" }] }), [`system test ${extra} failed`]);
});

test("a test case cannot rest on a test outside tests/system, even one in the pull request", () => {
  const unit = "projects/demo/tests/unit/create.test.mjs";
  assert.deepEqual(errorsWith({ testCases: CASE.replace(FILE, unit), testFiles: [unit], systemRuns: [{ file: unit, ok: true, output: PASSED }] }), [
    `TC-001 Test ${unit} is not a system test in this pull request`,
    "no system test file was found under the project's tests/system/",
  ]);
});

test("a defect needs a known severity and status", () => {
  assert.deepEqual(errorsWith({ defects: "### D-001 Slow\n\nSeverity: huge\nStatus: waiting\n" }), ["D-001 severity must be critical, major, or minor", "D-001 status must be open or closed"]);
  assert.deepEqual(errorsWith({ defects: "### D-001 Slow\n" }), ["D-001 severity must be critical, major, or minor", "D-001 status must be open or closed"]);
});

test("a field left empty does not take the next field as its value", () => {
  const closed = "### D-001 Slow\n\nSeverity: major\nStatus: closed\nRetest:\nIssue: ISS-001\n";
  assert.deepEqual(errorsWith({ defects: closed }), ["D-001 is closed without a Retest"]);
  assert.deepEqual(errorsWith({ defects: closed.replace("Retest:\nIssue", "- Retest:  \n\n- Issue") }), ["D-001 is closed without a Retest"]);
  const [item] = parseTestCases(`### TC-001 x\n\nRequirements:\nIssues: ISS-001 for FR-001\nExpected:\nTest: ${FILE}\n`);
  assert.deepEqual({ requirements: item.requirements, issues: item.issues, test: item.test, expected: item.expected }, { requirements: [], issues: ["ISS-001"], test: FILE, expected: null });
});

test("a value on the line below its field's name is still read", () => {
  const [item] = parseTestCases("### TC-001 x\n\nRequirements:\n- FR-001, NFR-002\nExpected:\n\nThe task is stored.\n");
  assert.deepEqual(item.requirements, ["FR-001", "NFR-002"]);
  assert.equal(item.expected, "The task is stored.");
  // Status is a field of a defect, not of a test case.
  assert.equal(parseTestCases("### TC-001 x\n\nExpected:\nStatus: 200 and the new task\n")[0].expected, "Status: 200 and the new task");
  assert.equal(parseDefects("### D-001 x\nRetest: Status: passed on 3 Dec\n")[0].retest, "Status: passed on 3 Dec");
});

test("a field left empty does not take a heading below it as its value", () => {
  assert.equal(parseDefects("### D-001 x\nStatus: closed\nRetest:\n\n#### Notes\n")[0].retest, null);
});

test("a severity and a status count in any letter case, in the check and as a code fix", () => {
  const defects = "### D-001 x\n\nSeverity: `Critical`\nStatus: Open\n";
  assert.deepEqual(errorsWith({ defects }), []);
  assert.deepEqual(codeFixDefects(defects).map(({ id, severity }) => ({ id, severity })), [{ id: "D-001", severity: "critical" }]);
});

test("proof entries are read only from the architecture's proof section, each once", () => {
  assert.deepEqual(proofIds("# Introduction\n### P-009 Elsewhere\n# Prototype and proof\n### P-001 A\n### P-002 B\n### P-001 A again\n# Risks\n### P-003 Later\n"), ["P-001", "P-002"]);
  assert.deepEqual(proofIds("# Prototype and proof\n### P-004 Last section\n"), ["P-004"]);
  assert.deepEqual(proofIds("### P-001 No section\n"), []);
  assert.deepEqual(proofIds(null), []);
});

test("output with no counts is zero tests, and totals add up over the files", () => {
  const none = { tests: 0, pass: 0, fail: 0 };
  assert.deepEqual(testCounts(undefined), none);
  assert.deepEqual(testCounts("the server printed: tests 5"), none);
  assert.deepEqual(systemTotals(), { files: 0, ...none });
  assert.deepEqual(systemTotals([{ output: PASSED }, { output: "ℹ tests 3\nℹ pass 1\nℹ fail 2\n" }, { output: "crashed" }]), { files: 3, tests: 5, pass: 3, fail: 2 });
});

test("a Test path that is empty is none, and the project folder is added only when the project is known", () => {
  assert.equal(testPathOf(undefined, "demo"), null);
  assert.equal(testPathOf("``", "demo"), null);
  assert.equal(testPathOf("./tests/system/a.test.mjs", "demo"), "projects/demo/tests/system/a.test.mjs");
  assert.equal(testPathOf("tests/system/a.test.mjs"), "tests/system/a.test.mjs");
});

test("the Tester Agent cannot write outside its project or its own files", () => {
  const refused = /^(refusing |the Tester Agent writes only )/;
  for (const path of [
    null,
    "",
    "projects/other/tests/system/a.test.mjs",
    "projects/demo-2/tests/system/a.test.mjs",
    "/projects/demo/tests/system/a.test.mjs",
    "projects/demo/tests/system/../../src/a.mjs",
    "projects\\demo\\tests\\system\\..\\..\\src\\a.mjs",
    "projects/demo/tests/system/",
    "projects/demo/tests/e2e/Checkout.scenario.mjs",
    "projects/demo/tests/e2e/deep/checkout.scenario.mjs",
    "projects/demo/docs/test-cases.md.bak",
    "projects/demo/docs/srs.md",
  ]) assert.throws(() => assertTestingPath("demo", path), { message: refused }, String(path));
  assert.equal(assertTestingPath("demo", "projects/demo/tests/e2e/check-out.scenario.mjs"), "projects/demo/tests/e2e/check-out.scenario.mjs");
  assert.equal(assertTestingPath("demo", "projects\\demo\\tests\\system\\a.test.mjs"), "projects/demo/tests/system/a.test.mjs");
});

test("the report shows a failed run, the open defects only, and the last 60 log lines", () => {
  const log = Array.from({ length: 70 }, (_, index) => `line ${index + 1}`).join("\n");
  const run = { ok: false, command: "node --test", exitCode: 1, stdout: log, stderr: "" };
  const defects = "### D-001 a\nSeverity: major\nStatus: open\nIssue: ISS-001\n### D-002 b\nSeverity: minor\nStatus: closed\nRetest: passed\n";
  const validation = validateTesting({ ...GOOD, run, defects });
  const report = renderTestReport({ projectId: "demo", run, validation, systemRuns: GOOD.systemRuns }).split("\n");
  assert.ok(report.includes("Result: fail (exit 1)"));
  assert.ok(report.includes(`| ${FILE} | pass | 2 | 2 | 0 |`));
  const open = report.indexOf("## Open defects");
  assert.deepEqual(report.slice(open, open + 5), ["## Open defects", "", "- D-001 (major) ISS-001", "", "## Run log (tail)"]);
  assert.deepEqual(report.filter((entry) => /^line \d+$/.test(entry)), Array.from({ length: 60 }, (_, index) => `line ${index + 11}`));
  assert.deepEqual(testingGateSummary({ run, validation }).split("\n"), [
    "Validation: fail",
    "Test cases: 1",
    "Requirements covered: 1/1",
    "Project tests: 0 pass, 0 fail",
    "System tests: 2 pass, 0 fail (1 files)",
    "Open defects: critical 0, major 1, minor 0",
  ]);
});

test("a refused set, or a test file outside the project, reaches GitHub with nothing", async () => {
  const client = new Proxy({ owner: "o", repo: "r" }, {
    get(target, key) {
      if (key in target) return target[key];
      throw new Error(`GitHub was used: ${String(key)}`);
    },
  });
  const open = (change) => openTestPullRequest(client, { projectId: "demo", baseBranch: "main", stamp: "1", defects: "", architecture: "", systemTests: [{ path: FILE, content: "" }], ...GOOD, ...change });
  await assert.rejects(open({ run: { ...GOOD.run, ok: false } }), { message: "Refusing to open the test pull request: the project's tests do not pass" });
  await assert.rejects(open({ systemTests: [{ path: FILE, content: "" }, { path: "projects/demo/src/app.mjs", content: "" }] }), { message: /^the Tester Agent writes only .*: projects\/demo\/src\/app\.mjs$/ });
});
