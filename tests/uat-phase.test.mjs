import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ensureDocumentBlock } from "../lib/documents.mjs";
import { GithubClient } from "../lib/github.mjs";
import { PHASES } from "../lib/phases.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";
import { acceptanceCriteria, assertUatPath, openUatPullRequest, parseUatResults, uatGateSummary, validateUat, withUatRun } from "../lib/uat.mjs";

const TOR = "## Scope\n\n- IS-001 Create tasks\n- IS-002 Sign in\n\n## Out of scope\n\n- OS-001 Mobile app\n";
const SRS = "### AC-001\nVerifies: FR-001\n\n### AC-002\nVerifies: FR-002\n";
const CASES = "### TC-001 Create\n\nRequirements: FR-001\nTest: projects/demo/tests/system/a.test.mjs\n\n### TC-002 Sign in\n\nRequirements: FR-002\nTest: projects/demo/tests/system/b.test.mjs\n";
const REPORT = `# UAT report

## Results

| Item | Result | Evidence | Note |
| --- | --- | --- | --- |
| IS-001 | met | TC-001 | |
| IS-002 | partly met | TC-002 | Stub identity provider only (ISS-002). |
| AC-001 | met | TC-001 | |
| AC-002 | not met | | No real identity provider adapter. |
`;
const RUN = { ok: true, command: "node --test", exitCode: 0, stdout: "# tests 6\n# pass 6\n# fail 0\n", stderr: "" };
const BASE = { report: REPORT, tor: TOR, srs: SRS, testCases: CASES, defects: "", run: RUN };

test("UAT is the seventh phase, after testing, run by the Acceptance Evaluator", () => {
  const index = PHASES.findIndex((phase) => phase.id === "uat");
  assert.equal(PHASES[index - 1].id, "testing");
  assert.equal(PHASES[index].agent, "acceptance");
  assert.equal(PHASES[index].loader, "load_uat_workspace");
});

test("every in-scope item and acceptance criterion gets one result backed by approved test cases", () => {
  assert.deepEqual(acceptanceCriteria(SRS), ["AC-001", "AC-002"]);
  assert.equal(parseUatResults(REPORT).length, 4);
  const valid = validateUat(BASE);
  assert.deepEqual(valid.errors, []);
  assert.deepEqual(valid.summary, { isMet: 1, acMet: 1, open: ["IS-002 (partly met)", "AC-002 (not met)"] });

  const missing = validateUat({ ...BASE, report: REPORT.replace(/\| AC-002.*\n/, "") });
  assert.ok(missing.errors.includes("no UAT result for AC-002"));
  const unknownCase = validateUat({ ...BASE, report: REPORT.replace("| IS-001 | met | TC-001 |", "| IS-001 | met | TC-009 |") });
  assert.ok(unknownCase.errors.includes("IS-001 cites unknown test case TC-009"));
  const noNote = validateUat({ ...BASE, report: REPORT.replace("Stub identity provider only (ISS-002).", "") });
  assert.ok(noNote.errors.includes("IS-002 is partly met without a note saying why"));
  const noEvidence = validateUat({ ...BASE, report: REPORT.replace("| AC-001 | met | TC-001 |", "| AC-001 | met | |") });
  assert.ok(noEvidence.errors.includes("AC-001 cites no test case as evidence"));
  const badResult = validateUat({ ...BASE, report: REPORT.replace("| AC-001 | met |", "| AC-001 | done |") });
  assert.ok(badResult.errors.includes("AC-001 result must be met, partly met, or not met"));
});

test("out-of-scope items are not evaluated, a Critical defect blocks UAT, and the tests must pass", () => {
  const outOfScope = validateUat({ ...BASE, report: `${REPORT}| OS-001 | not met | | Not built. |\n` });
  assert.ok(outOfScope.errors.includes("OS-001 is out of scope: it is not evaluated and is not a defect"));
  const critical = validateUat({ ...BASE, defects: "### D-001 Lost task\n\nSeverity: critical\nStatus: open\n" });
  assert.ok(critical.errors.includes("D-001 is an open Critical defect; it blocks UAT"));
  assert.ok(validateUat({ ...BASE, run: { ...RUN, ok: false } }).errors.includes("the approved tests do not pass at UAT"));
});

test("the UAT run is added by the tool, and the card shows what is not fully met", () => {
  const report = withUatRun(`${REPORT}\n## Test run at UAT\n\nold\n`, RUN);
  assert.equal(report.match(/## Test run at UAT/g).length, 1);
  assert.match(report, /Tests: 6, pass 6, fail 0/);
  const summary = uatGateSummary(validateUat(BASE), "### FB-001 Client\n\nLooks good.\n");
  assert.match(summary, /TOR in-scope items met: 1\/2/);
  assert.match(summary, /SRS acceptance criteria met: 1\/2/);
  assert.match(summary, /Not fully met: IS-002 \(partly met\), AC-002 \(not met\)/);
  assert.match(summary, /Client feedback entries \(input, not sign-off\): 1/);
});

test("the Acceptance Evaluator writes only the UAT report and the feedback log", async () => {
  assert.equal(assertUatPath("demo", "projects/demo/docs/uat-report.md"), "projects/demo/docs/uat-report.md");
  assert.equal(assertUatPath("demo", "projects/demo/docs/uat-feedback.md"), "projects/demo/docs/uat-feedback.md");
  assert.throws(() => assertUatPath("demo", "projects/demo/src/app.mjs"));
  assert.throws(() => assertUatPath("demo", "projects/demo/docs/test-cases.md"));
  assert.throws(() => assertUatPath("demo", "projects/other/docs/uat-report.md"));
  const tools = "agents/acceptance/agent/tools";
  for (const name of ["agent", "web_fetch", "web_search", "edit_file"]) {
    assert.match(await readFile(`${tools}/${name}.ts`, "utf8"), /disableTool\(\)/);
  }
  assert.equal(await readFile(`${tools}/ask_question.ts`, "utf8"), await readFile("agents/tester/agent/tools/ask_question.ts", "utf8"));
});

test("the UAT pull request carries a uat gate card, and refuses an incomplete report", async () => {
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
        return json({ html_url: "u", number: 140, head: { sha: "e".repeat(40) } });
      }
      return json({ message: `unhandled ${method} ${pathname}` }, 500);
    },
  });
  const input = { projectId: "demo", baseBranch: "main", stamp: "20261130T000000Z", ...BASE, feedback: "" };
  const opened = await openUatPullRequest(client, input);
  assert.equal(opened.branch, "uat/demo/20261130T000000Z");
  const actions = opened.card.blocks.find((block) => block.type === "actions");
  assert.match(actions.block_id, /^gate:uat:140:/);
  assert.match(JSON.stringify(opened.card), /Not fully met: IS-002 \(partly met\), AC-002 \(not met\)/);
  await assert.rejects(() => openUatPullRequest(client, { ...input, report: REPORT.replace(/\| AC-002.*\n/, "") }), /no UAT result for AC-002/);
  assert.equal(pulls.length, 1);
});

test("an older project.yaml gets its uat block on the first recording", () => {
  const yaml = "id: demo\ntesting:\n  status: approved\nrelease:\n  status: none\nauthorization:\n  allowedSlackUserIds:\n    - U0CFRUV378D\n";
  const ensured = ensureDocumentBlock(yaml, "uat");
  const parsed = parseSimpleYaml(ensured);
  assert.equal(parsed.uat.path, "docs/uat-report.md");
  assert.equal(parsed.uat.baseline.sourceTestingCommit, null);
  assert.ok(ensured.indexOf("uat:") < ensured.indexOf("release:"));
});
