// The document validators at their edges: the feature-issue plan
// (lib/issues-validate.mjs) and structure 2 of the SRS (lib/srs-structure.mjs).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseIssues, planGithubIssueWrites, validateFeatureIssues } from "../lib/issues-validate.mjs";
import { acceptanceCheckers, structureErrors, usesStructure2 } from "../lib/srs-structure.mjs";

const SAMPLE = await readFile(new URL("samples/srs-structure-2.md", import.meta.url), "utf8");
const ARCHITECTURE = "### C-001 Web\n\n### C-002 Store\n\nC-001 calls C-002.\n";

function issue(id, fields = {}) {
  const all = { Title: `Build ${id}`, Source: "C-001", Requirements: "FR-001", Depends: "none", Acceptance: "it works", ...fields };
  return [`## ${id}`, ...Object.entries(all).filter(([, value]) => value !== null).map(([name, value]) => `${name}: ${value}`.trimEnd()), ""].join("\n");
}
const plan = (...issues) => validateFeatureIssues({ issuesMarkdown: issues.join("\n"), architecture: ARCHITECTURE });

test("an empty plan is refused, and names every component nobody builds", () => {
  const result = validateFeatureIssues({ issuesMarkdown: "", architecture: ARCHITECTURE });
  assert.equal(result.ok, false);
  assert.deepEqual(result.errors, ["no ISS-nnn issues were found", "no issue builds component C-001", "no issue builds component C-002"]);
  assert.match(result.report, /Result: fail/);
});

test("an issue without its fields gets one error for each", () => {
  assert.deepEqual(plan("## ISS-001\n", issue("ISS-002", { Source: "C-001, C-002" })).errors, [
    "ISS-001 is missing a Title",
    "ISS-001 is missing Acceptance",
    "ISS-001 is missing a component Source",
    "ISS-001 is missing Requirements (FR-nnn or NFR-nnn)",
  ]);
});

test("an empty field is missing; the next field's line is not its value", () => {
  const [parsed] = parseIssues(issue("ISS-001", { Title: "", Requirements: "", Depends: "" }));
  assert.deepEqual([parsed.title, parsed.requirements, parsed.depends, parsed.acceptance], [null, null, [], "it works"]);
  assert.deepEqual(plan(issue("ISS-001", { Title: "", Source: "C-001, C-002" })).errors, ["ISS-001 is missing a Title"]);
});

test("an empty field is missing when a heading follows; the heading is not its value", () => {
  const [parsed] = parseIssues("## ISS-001\nTitle: Notes page\nAcceptance:\n\n### Notes\nLater.\n");
  assert.deepEqual([parsed.title, parsed.acceptance], ["Notes page", null]);
});

test("a field may be a list item, and its value may start on the line below", () => {
  const [parsed] = parseIssues("## ISS-001\n- Title: Notes page\n* Source: C-001\nAcceptance:\n- a note is kept\n");
  assert.deepEqual([parsed.title, parsed.source, parsed.acceptance], ["Notes page", "C-001", "- a note is kept"]);
});

test("a repeated id, an unknown component and an unknown dependency are each named", () => {
  assert.deepEqual(plan(issue("ISS-001", { Source: "C-001, C-002" }), issue("ISS-001"), issue("ISS-002", { Source: "C-009", Depends: "ISS-007" })).errors, [
    "duplicate issue id: ISS-001",
    "ISS-002 cites unknown component C-009",
    "ISS-002 depends on unknown ISS-007",
  ]);
});

test("the order puts dependencies first, whatever order the plan lists them in; a cycle keeps the issues outside it", () => {
  const first = issue("ISS-001", { Depends: "ISS-003" });
  const third = issue("ISS-003", { Source: "C-002" });
  const ordered = plan(first, issue("ISS-002", { Depends: "ISS-001, ISS-003" }), third);
  assert.deepEqual(ordered.errors, []);
  assert.deepEqual(ordered.order, ["ISS-003", "ISS-001", "ISS-002"]);

  const cyclic = plan(first, issue("ISS-002", { Depends: "ISS-002" }), third);
  assert.deepEqual(cyclic.errors, ["ISS-002 depends on itself", "dependency cycle among ISS-002"]);
  assert.deepEqual(cyclic.order, ["ISS-003", "ISS-001"]);
});

test("no GitHub issue is planned before the plan's pull request is merged", () => {
  assert.deepEqual(planGithubIssueWrites({ fixture: false, merged: false, issues: [{ title: "x" }] }), {
    ok: false,
    error: "Refusing to create GitHub issues before the plan pull request is merged.",
  });
});

test("SRS: an empty Category is missing; the next field's line is not its value", () => {
  assert.deepEqual(structureErrors(SAMPLE.replace("Category: Notes\nSource: IS-001", "Category:\nSource: IS-001")), ["FR-001 needs a Category"]);
});

test("SRS: an acceptance criterion with no known checker is refused, and read as it stands", () => {
  const line = SAMPLE.match(/^.*Checked by:.*$/m)[0];
  const id = acceptanceCheckers(SAMPLE)[0].id;
  for (const [changed, checker] of [["", ""], ["Checked by: Somebody", "somebody"]]) {
    const srs = SAMPLE.replace(line, changed);
    assert.deepEqual(acceptanceCheckers(srs)[0], { id, checker });
    assert.deepEqual(structureErrors(srs), [`${id} needs "Checked by: Automated test, Browser, Hosting, or Person"`]);
  }
});

test("SRS: with one user, sections 6 and 7 ask for no accounts and no matrix", () => {
  const noMatrix = SAMPLE.replace(/(## 7\. Permission matrix\n)[\s\S]*?(?=## 8\.)/, "$1\nThe one user may do everything.\n\n");
  assert.equal(structureErrors(noMatrix).length, 1);
  assert.deepEqual(structureErrors(noMatrix.replace(/Users: multiple/, "Users: single")), []);
});

test("SRS: only structure 2 is structure 2, and no document is not", () => {
  assert.equal(usesStructure2("- SRS structure: 2\n"), true);
  assert.equal(usesStructure2("SRS structure: 20\n"), false);
  assert.equal(usesStructure2(null), false);
});
