import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { renderSrsGateNote } from "../lib/srs-gate.mjs";
import { NFR_CATEGORIES, SRS_SECTIONS, sectionStatus, structureErrors } from "../lib/srs-structure.mjs";
import { sha256, validateSrs } from "../lib/srs-validate.mjs";

const SAMPLE = await readFile(new URL("samples/srs-structure-2.md", import.meta.url), "utf8");
const TOR = "IS-001 record a note\nIS-002 team use\n";
const TRACE = "| Requirement | Source IS | Status | Reason |\n| --- | --- | --- | --- |\n| FR-001 | IS-001 | covered | |\n| FR-002 | IS-002 | covered | |\n| NFR-001 | IS-002 | covered | |\n";

test("a complete structure-2 SRS passes the structural rules and the full validator", () => {
  assert.equal(SRS_SECTIONS.length, 16);
  assert.deepEqual(structureErrors(SAMPLE), []);
  const result = validateSrs({ srs: SAMPLE, torText: TOR, expectedTorSha256: sha256(TOR), analysis: "## Gap register\n", traceability: TRACE, structure: 2 });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(sectionStatus(SAMPLE).filter((section) => section.state !== "present"), [{ number: 13, title: "End-to-end reference scenarios", state: "not applicable" }]);
  assert.match(renderSrsGateNote({ srs: SAMPLE, torText: TOR, validationOk: true, url: "u" }), /Sections: 16\/16\n13\. End-to-end reference scenarios: not applicable/);
});

test("every section is present, or absent with a reason; core sections cannot be skipped", () => {
  assert.deepEqual(structureErrors("# SRS\n"), ['the SRS must declare "SRS structure: 2" in its document control section']);
  const missing = SAMPLE.replace(/## 13\. End-to-end reference scenarios[\s\S]*?(?=## 14\.)/, "");
  assert.ok(structureErrors(missing).includes("missing section 13. End-to-end reference scenarios"));
  const skipped = SAMPLE.replace(/(## 14\. Constraints, assumptions and dependencies\n)[\s\S]*?(?=## 15\.)/, "$1\nNot applicable: there are no constraints at all here.\n\n");
  assert.ok(structureErrors(skipped).includes('section 14. Constraints, assumptions and dependencies cannot be "Not applicable"'));
  const renamed = SAMPLE.replace("## 4. Definitions", "## 4. Glossary");
  assert.ok(structureErrors(renamed).includes('section 4 must be titled "Definitions"'));
});

test("the version register, the context diagram, and diagram references are required", () => {
  assert.ok(structureErrors(SAMPLE.replace("| Change request ", "")).some((error) => /version register table/.test(error)));
  const noContext = SAMPLE.replace(/```mermaid\nflowchart LR[\s\S]*?```/, "");
  assert.ok(structureErrors(noContext).includes("section 8 needs a system context diagram (a mermaid block)"));
  assert.ok(structureErrors(SAMPLE.replace("Shows: FR-002", "")).includes('diagram 1 in section 9 needs a "Shows:" line naming the requirements it shows'));
  assert.ok(structureErrors(SAMPLE.replace("Shows: FR-002", "Shows: FR-009")).includes("diagram 1 in section 9 shows unknown FR-009"));
});

test("with more than one user, the account lifecycle and the permission matrix are required", () => {
  const noAccounts = SAMPLE.replace(/(## 6\. Account lifecycle and access control\n)[\s\S]*?(?=## 7\.)/, "$1\nNot applicable: sign-in is left to the design phase.\n\n");
  assert.ok(structureErrors(noAccounts).some((error) => /section 6 cannot be "Not applicable" when Users: multiple/.test(error)));
  const noMatrix = SAMPLE.replace(/(## 7\. Permission matrix\n)[\s\S]*?(?=## 8\.)/, "$1\nMembers write notes.\n\n");
  assert.ok(structureErrors(noMatrix).some((error) => /section 7 needs a permission matrix table/.test(error)));
});

test("every requirement carries category, priority, verification, and status; a withdrawn one keeps its ID", () => {
  assert.ok(structureErrors(SAMPLE.replace("Priority: Must\nVerification: AC-001", "Verification: AC-001")).includes("FR-001 needs Priority: Must or Should"));
  assert.ok(structureErrors(SAMPLE.replace("Verification: AC-001", "Verification: later")).some((error) => /FR-001 needs a Verification/.test(error)));
  assert.ok(structureErrors(SAMPLE.replace("Verification: AC-001", "Verification: AC-009")).includes("FR-001 Verification cites unknown AC-009"));
  const withdrawn = SAMPLE.replace("Category: Notes\nSource: IS-001\nPriority: Must\nVerification: AC-001\nStatus: Approved", "Source: IS-001\nStatus: Withdrawn");
  assert.deepEqual(structureErrors(withdrawn), []);
});

test("every non-functional category gets an applicability decision with a reference or a reason", () => {
  assert.equal(NFR_CATEGORIES.length, 12);
  assert.ok(structureErrors(SAMPLE.replace(/\| Availability \|.*\n/, "")).includes("section 11 applicability table has no row for Availability"));
  assert.ok(structureErrors(SAMPLE.replace("| Availability | Open item | OI-012 |", "| Availability | Later | OI-012 |")).some((error) => /Availability: Decision must be/.test(error)));
  assert.ok(structureErrors(SAMPLE.replace("| Reliability | Not applicable | No figure agreed |", "| Reliability | Not applicable | |")).includes("Reliability: give the requirement, default, open item, or reason"));
});

test("the first run's six-section SRS reports the structural gaps it has", async () => {
  const old = await readFile(new URL("../projects/task-tracker-lite/docs/srs.md", import.meta.url), "utf8");
  const errors = structureErrors(`- SRS structure: 2\n${old}`);
  for (const number of [1, 6, 7, 8, 9, 13, 16]) assert.ok(errors.some((error) => error.startsWith(`missing section ${number}.`)), `section ${number}`);
});
