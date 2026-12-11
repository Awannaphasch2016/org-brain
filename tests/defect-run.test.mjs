// CD-030 (owner, 2026-12-02): a defect found in testing that needs a code fix
// starts a new build run; testing runs again after that build is approved.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { routeFor } from "../lib/orchestrator.mjs";
import { codeFixDefects } from "../lib/testing.mjs";

const DEFECTS = [
  "# Defects",
  "",
  "### D-001 Status cannot be changed",
  "Severity: major",
  "Status: open",
  "Issue: ISS-004",
  "",
  "### D-002 Label typo",
  "Severity: minor",
  "Status: open",
  "",
  "### D-003 Crash on save",
  "Severity: critical",
  "Status: fixed",
  "",
].join("\n");

test("only open critical or major defects need a code fix", () => {
  assert.deepEqual(codeFixDefects(DEFECTS).map((defect) => defect.id), ["D-001"]);
  // An open critical defect is a code fix too (owner, 2026-12-11).
  assert.deepEqual(codeFixDefects("### D-004 No page served\nSeverity: critical\nStatus: open\n").map((defect) => defect.id), ["D-004"]);
  assert.deepEqual(codeFixDefects("# Defects\n\nNone found.\n"), []);
  assert.deepEqual(codeFixDefects(null), []);
});

test("with the build and testing marked for review, the router sends the project to the build, then to testing", () => {
  const approved = { status: "approved" };
  const state = { id: "demo", workflowDefinition: "iso", tor: approved, projectPlan: approved, srs: approved, architecture: approved, planning: approved, implementation: { status: "needs-review" }, testing: { status: "needs-review" } };
  assert.equal(routeFor(state).agent, "implementation");
  assert.equal(routeFor({ ...state, implementation: approved }).agent, "tester");
  assert.equal(routeFor({ ...state, implementation: approved, testing: approved }).agent, "acceptance");
});

test("an approved test report with code defects is recorded for review and starts a build run with the defects", async () => {
  const chain = await readFile(new URL("../lib/gate-chain.mjs", import.meta.url), "utf8");
  assert.match(chain, /codeFixNeeded: defects\.length > 0/);
  assert.match(chain, /defectRun \? defectBuildStart\(input, durable, defects\) : null/);
  const github = await readFile(new URL("../lib/github.mjs", import.meta.url), "utf8");
  assert.match(github, /block === "testing" && input\.codeFixNeeded === true/);
});
