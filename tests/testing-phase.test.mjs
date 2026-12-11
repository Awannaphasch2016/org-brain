import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ensureDocumentBlock } from "../lib/documents.mjs";
import { GithubClient } from "../lib/github.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { assertTestingPath, codeFixDefects, openTestPullRequest, parseTestCases, renderTestReport, testCounts, testingGateSummary, testPathOf, validateTesting } from "../lib/testing.mjs";

const SRS = "### FR-001\nCreate tasks.\n### NFR-001\nWorks in a browser.\n";
const ISSUES = "## ISS-001\n\nTitle: Create tasks\n";
const CASES = `### TC-001 Create a task

Requirements: FR-001
Issues: ISS-001
Test: projects/demo/tests/system/create.test.mjs
Expected: the task is stored.

### TC-002 Browser use

Requirements: NFR-001
Test: projects/demo/tests/system/browser.test.mjs
Expected: the page loads in a browser.
`;
const FILES = ["projects/demo/tests/system/create.test.mjs", "projects/demo/tests/system/browser.test.mjs"];
const RUN = { ok: true, command: "node --test", exitCode: 0, stdout: "# tests 5\n# pass 5\n# fail 0\n", stderr: "" };
const SYSTEM_RUNS = FILES.map((file) => ({ file, ok: true, output: "# tests 2\n# pass 2\n# fail 0\n" }));

test("every requirement needs a test case backed by a system test, and the run must pass", () => {
  assert.equal(validateTesting({ testCases: CASES, srs: SRS, issues: ISSUES, testFiles: FILES, run: RUN, systemRuns: SYSTEM_RUNS }).ok, true);
  const uncovered = validateTesting({ testCases: CASES.split("### TC-002")[0], srs: SRS, issues: ISSUES, testFiles: FILES, run: RUN, systemRuns: SYSTEM_RUNS });
  assert.ok(uncovered.errors.includes("no test case covers NFR-001"));
  const missingFile = validateTesting({ testCases: CASES, srs: SRS, issues: ISSUES, testFiles: FILES.slice(0, 1), run: RUN, systemRuns: SYSTEM_RUNS });
  assert.ok(missingFile.errors.some((error) => /TC-002 Test .* is not a system test/.test(error)));
  const failing = validateTesting({ testCases: CASES, srs: SRS, issues: ISSUES, testFiles: FILES, run: { ...RUN, ok: false }, systemRuns: SYSTEM_RUNS });
  assert.ok(failing.errors.includes("the project's tests do not pass"));
});

test("a Test line's path counts in backticks, from the sandbox's /workspace, or from the project folder", () => {
  // Live 2026-12-11 (lunch-poll-runner-1): every Test line was written as
  // Test: `projects/<id>/tests/system/<file>`, and all 34 test cases were
  // refused although their files were in the pull request.
  const base = { srs: SRS, issues: ISSUES, testFiles: FILES, run: RUN, systemRuns: SYSTEM_RUNS };
  const backticks = CASES.replace("Test: projects/demo/tests/system/create.test.mjs", "Test: `projects/demo/tests/system/create.test.mjs`");
  const workspace = CASES.replace("Test: projects/demo/tests/system/browser.test.mjs", "Test: /workspace/projects/demo/tests/system/browser.test.mjs");
  assert.deepEqual(validateTesting({ ...base, testCases: backticks }).errors, []);
  assert.deepEqual(validateTesting({ ...base, testCases: workspace }).errors, []);
  const relative = CASES.replace("Test: projects/demo/tests/system/create.test.mjs", "Test: tests/system/create.test.mjs");
  assert.deepEqual(validateTesting({ ...base, testCases: relative, projectId: "demo" }).errors, []);
  assert.equal(parseTestCases(backticks, "demo")[0].test, "projects/demo/tests/system/create.test.mjs");
  assert.equal(testPathOf("\"./tests/system/a.test.mjs\"", "demo"), "projects/demo/tests/system/a.test.mjs");
  // A file that is not in the pull request is still refused, and the check
  // says what it found.
  const missing = validateTesting({ ...base, testCases: backticks, testFiles: FILES.slice(1) });
  assert.ok(missing.errors.includes("TC-001 Test projects/demo/tests/system/create.test.mjs is not a system test in this pull request"));
  assert.ok(missing.errors.includes("system test files in this pull request: 1 (for example projects/demo/tests/system/browser.test.mjs); a Test line names one of them"));
  const none = validateTesting({ ...base, testCases: CASES, testFiles: [] });
  assert.ok(none.errors.includes("no system test file was found under the project's tests/system/"));
  // A defect's severity and status count in backticks too.
  const defect = validateTesting({ ...base, testCases: CASES, defects: "### D-001 Typo\n\nSeverity: `minor`\nStatus: `open`\nIssue: ISS-001\n" });
  assert.equal(defect.ok, true);
  assert.equal(defect.defects[0].severity, "minor");
});

test("an open Critical defect goes on the report as a code fix, and a closed defect needs its retest", () => {
  const base = { testCases: CASES, srs: SRS, issues: ISSUES, testFiles: FILES, run: RUN, systemRuns: SYSTEM_RUNS };
  // Owner, 2026-12-11: the report shows an open Critical defect like a major
  // one, so approving it sends the build back to fix it (CD-030); it never
  // moves on to acceptance (lib/uat.mjs still refuses it).
  const criticalDefects = "### D-001 Lost task\n\nSeverity: critical\nStatus: open\nIssue: ISS-001\n";
  const critical = validateTesting({ ...base, defects: criticalDefects });
  assert.equal(critical.ok, true, critical.errors.join("; "));
  assert.match(testingGateSummary({ run: RUN, validation: critical }), /Open defects: critical 1, major 0, minor 0/);
  assert.deepEqual(codeFixDefects(criticalDefects).map((defect) => defect.id), ["D-001"]);
  const minor = validateTesting({ ...base, defects: "### D-001 Typo\n\nSeverity: minor\nStatus: open\nIssue: ISS-001\n" });
  assert.equal(minor.ok, true);
  const closed = validateTesting({ ...base, defects: "### D-001 Lost task\n\nSeverity: critical\nStatus: closed\nIssue: ISS-001\n" });
  assert.ok(closed.errors.includes("D-001 is closed without a Retest"));
});

test("the test report comes from the run, in TAP or spec output", () => {
  assert.deepEqual(testCounts("# tests 5\n# pass 4\n# fail 1\n"), { tests: 5, pass: 4, fail: 1 });
  assert.deepEqual(testCounts("ℹ tests 3\nℹ pass 3\nℹ fail 0\n"), { tests: 3, pass: 3, fail: 0 });
  const validation = validateTesting({ testCases: CASES, srs: SRS, issues: ISSUES, testFiles: FILES, run: RUN, systemRuns: SYSTEM_RUNS });
  const report = renderTestReport({ projectId: "demo", run: RUN, validation });
  assert.match(report, /Result: pass \(exit 0\)/);
  assert.match(report, /Project tests: 5, pass 5, fail 0/);
  assert.match(report, /Requirements covered by a test case: 2\/2/);
});

test("the Tester Agent writes only system tests and its test documents", async () => {
  assert.equal(assertTestingPath("demo", "projects/demo/tests/system/a.test.mjs"), "projects/demo/tests/system/a.test.mjs");
  assert.equal(assertTestingPath("demo", "projects/demo/docs/defects.md"), "projects/demo/docs/defects.md");
  assert.throws(() => assertTestingPath("demo", "projects/demo/src/tasks.mjs"), /writes only tests\/system/);
  assert.throws(() => assertTestingPath("demo", "projects/demo/tests/unit.test.mjs"), /writes only tests\/system/);
  assert.throws(() => assertTestingPath("demo", "projects/other/tests/system/a.mjs"), /refusing/);
  assert.equal(assertTestingPath("demo", "projects/demo/tests/system/[...slug].test.mjs"), "projects/demo/tests/system/[...slug].test.mjs");
  assert.throws(() => assertTestingPath("demo", "projects/demo/tests/system/../../src/x.mjs"), /refusing/);
  const tool = await readFile(new URL("../agents/tester/agent/tools/write_file.ts", import.meta.url), "utf8");
  assert.match(tool, /test report is written by create_test_pull_request/);
});

test("the test pull request carries a testing gate card, and refuses a failing set", async () => {
  const pulls = [];
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const client = new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url, init = {}) => {
      const method = String(init.method ?? "GET").toUpperCase();
      const { pathname } = new URL(url);
      const body = init.body ? JSON.parse(init.body) : undefined;
      if (method === "GET" && pathname.includes("/git/ref/heads/main")) return json({ object: { sha: "c".repeat(40) } });
      if (method === "GET" && pathname.includes("/git/ref/heads/")) return json({ message: "Not Found" }, 404);
      if (method === "GET" && pathname.includes("/git/commits/")) return json({ sha: "c".repeat(40), tree: { sha: "t" } });
      if (method === "GET" && pathname.includes("/contents/")) return json({ message: "Not Found" }, 404);
      if (method === "POST" && pathname.endsWith("/git/blobs")) return json({ sha: "b" });
      if (method === "POST" && pathname.endsWith("/git/trees")) return json({ sha: "t2" });
      if (method === "POST" && pathname.endsWith("/git/commits")) return json({ sha: "e".repeat(40) });
      if (method === "POST" && pathname.endsWith("/git/refs")) return json({ ref: body.ref, object: { sha: body.sha } });
      if (method === "PATCH" && pathname.includes("/git/refs/heads/")) return json({ object: { sha: body.sha } });
      if (method === "GET" && pathname.endsWith("/pulls")) return json([]);
      if (method === "POST" && pathname.endsWith("/pulls")) {
        pulls.push(body);
        return json({ html_url: "u", number: 130, head: { sha: "e".repeat(40) } });
      }
      return json({ message: `unhandled ${method} ${pathname}` }, 500);
    },
  });
  const input = {
    projectId: "demo",
    baseBranch: "main",
    stamp: "20261130T000000Z",
    testCases: CASES,
    defects: "",
    systemTests: FILES.map((path) => ({ path, content: "import test from 'node:test';\n" })),
    srs: SRS,
    issues: ISSUES,
    run: RUN,
    systemRuns: SYSTEM_RUNS,
  };
  const opened = await openTestPullRequest(client, input);
  assert.equal(opened.branch, "test/demo/20261130T000000Z");
  const actions = opened.card.blocks.find((block) => block.type === "actions");
  assert.match(actions.block_id, /^gate:testing:130:/);
  assert.match(JSON.stringify(opened.card), /Requirements covered: 2\/2/);
  assert.match(JSON.stringify(opened.card), /Open defects: critical 0, major 0, minor 0/);
  assert.match(JSON.stringify(opened.card), /System tests: 4 pass, 0 fail \(2 files\)/);
  await assert.rejects(() => openTestPullRequest(client, { ...input, run: { ...RUN, ok: false } }), /tests do not pass/);
  assert.equal(pulls.length, 1);
});

test("an older project.yaml gets its testing block on the first recording", () => {
  const yaml = "id: demo\nimplementation:\n  status: approved\nrelease:\n  status: none\nauthorization:\n  allowedSlackUserIds:\n    - U0CFRUV378D\n";
  const ensured = ensureDocumentBlock(yaml, "testing");
  const parsed = parseSimpleYaml(ensured);
  assert.equal(parsed.testing.path, "docs/test-report.md");
  assert.equal(parsed.testing.baseline.sourceImplementationCommit, null);
  assert.ok(ensured.indexOf("testing:") < ensured.indexOf("release:"));
  assert.equal(ensureDocumentBlock(ensured, "testing"), ensured);
});

test("every test case's system test must actually run and pass, and the report counts them", () => {
  // Live 2026-11-30 (F-016): the report counted the build's 52 tests and none
  // of the 25 system tests, because they never ran.
  const base = { testCases: CASES, srs: SRS, issues: ISSUES, testFiles: FILES, run: RUN };
  const notRun = validateTesting({ ...base, systemRuns: SYSTEM_RUNS.slice(0, 1) });
  assert.ok(notRun.errors.includes("TC-002 Test projects/demo/tests/system/browser.test.mjs did not run"));
  const failed = validateTesting({ ...base, systemRuns: [SYSTEM_RUNS[0], { ...SYSTEM_RUNS[1], ok: false }] });
  assert.ok(failed.errors.includes("TC-002 Test projects/demo/tests/system/browser.test.mjs failed"));
  const ok = validateTesting({ ...base, systemRuns: SYSTEM_RUNS });
  assert.equal(ok.ok, true, ok.errors.join("\n"));
  assert.deepEqual(ok.system, { files: 2, tests: 4, pass: 4, fail: 0 });
  const report = renderTestReport({ projectId: "demo", run: RUN, validation: ok, systemRuns: SYSTEM_RUNS });
  assert.match(report, /System tests: 2 files, 4 tests, pass 4, fail 0/);
  assert.match(report, /\| projects\/demo\/tests\/system\/create\.test\.mjs \| pass \| 2 \| 2 \| 0 \|/);
});

test("each of the architecture's proof entries is shown by a test case, or the test cases say why not", () => {
  // F-043: five proof entries stayed "evidence pending" through every gate.
  const architecture = "# Introduction\n\nx\n\n# Prototype and proof\n\n### P-001 Records survive a restart\n\nEvidence: pending\n\n### P-002 Protection blocks visitors\n\nEvidence: pending\n\n# Traceability\n\n### P-009 not a proof\n";
  const errors = validateTesting({ testCases: CASES, srs: SRS, issues: ISSUES, testFiles: FILES, run: RUN, systemRuns: SYSTEM_RUNS, architecture }).errors;
  assert.deepEqual(errors.filter((error) => /proof/.test(error)), [
    'test-cases.md does not say which test case shows the architecture\'s proof P-001, or why none can (a "Proof: P-001" line)',
    'test-cases.md does not say which test case shows the architecture\'s proof P-002, or why none can (a "Proof: P-002" line)',
  ]);
  const cited = `${CASES}\nProof: P-001 is shown by TC-001.\nProof: P-002 cannot be shown before hosting; it is handed to UAT.\n`;
  assert.equal(validateTesting({ testCases: cited, srs: SRS, issues: ISSUES, testFiles: FILES, run: RUN, systemRuns: SYSTEM_RUNS, architecture }).ok, true);
});
