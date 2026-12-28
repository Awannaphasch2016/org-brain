// Edge cases of the intake check (lib/intake-validate.mjs): what counts as a
// filled field, how the contract is read, and malformed ids.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { bundledTorContract, missingIntakeFields, torContractFields, validateIntake } from "../lib/intake-validate.mjs";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const FIXTURE = "fixtures/test/p1-intake-complete";
const complete = async () => ({
  tor: await read(`${FIXTURE}/tor.md`),
  analysis: await read(`${FIXTURE}/tor-analysis.md`),
  elicitationLog: await read(`${FIXTURE}/tor-elicitation-log.md`),
  structureMarkdown: await read("knowledge/guidelines/tor-structure.md"),
});
const CONTRACT = {
  required: [{ name: "owner", label: "Owner", min: 1 }, { name: "stakeholders", label: "Stakeholders", min: 2 }],
  optional: [{ name: "target dates", label: "Target dates", min: 1 }],
};
const OWNER_MISSING = "missing required intake field: owner";
const STAKEHOLDERS_MISSING = "missing required intake field: stakeholders";

test("a blank field is missing: the next field or heading is not its value", async () => {
  assert.deepEqual(missingIntakeFields("Owner:\nStakeholders: Ann, Bo", CONTRACT), [OWNER_MISSING]);
  assert.deepEqual(missingIntakeFields("- Owner:\n- Target dates: 2027-01-01\n- Stakeholders: Ann, Bo", CONTRACT), [OWNER_MISSING]);
  assert.deepEqual(missingIntakeFields("Stakeholders: Ann, Bo\nOwner:\n\n### 2.1 Background", CONTRACT), [OWNER_MISSING]);
  const input = await complete();
  const result = validateIntake({ ...input, tor: input.tor.replace(/^Customer contact:.*$/m, "Customer contact:") });
  assert.deepEqual(result.errors, ["missing required intake field: customer contact"]);
});

test("a value on its label's own line may itself name another field", () => {
  assert.deepEqual(missingIntakeFields("Owner: Anak\nStakeholders: Owner: Anak; Users: staff\n", CONTRACT), []);
});

test("a value on the line after its label still counts", () => {
  assert.deepEqual(missingIntakeFields("Owner:\n- Ann\n\nStakeholders:\nAnn; Bo", CONTRACT), []);
});

test("placeholder values do not fill a field and are not counted towards its minimum", () => {
  for (const value of ["none", "N/A", "TBD", "unknown", "not set", "-", ""]) {
    assert.deepEqual(missingIntakeFields(`Stakeholders: Ann, Bo\nOwner: ${value}`, CONTRACT), [OWNER_MISSING], value);
  }
  assert.deepEqual(missingIntakeFields("Owner: Ann\nStakeholders: Bo, TBD", CONTRACT), [STAKEHOLDERS_MISSING]);
  assert.deepEqual(missingIntakeFields("owner: Ann\n* Stakeholders: Bo; Cy", CONTRACT), []);
  assert.deepEqual(missingIntakeFields(null, CONTRACT), [OWNER_MISSING, STAKEHOLDERS_MISSING]);
});

test("the contract's fields are read by section, with a minimum of one unless it gives another", () => {
  assert.deepEqual(torContractFields("- name: stray | label: Stray\n## Required\n- name: a | label: A\n- name: b | label: B | min: 3\nnot a field\n## Optional\n- name: c | label: C"), {
    required: [{ name: "a", label: "A", min: 1 }, { name: "b", label: "B", min: 3 }],
    optional: [{ name: "c", label: "C", min: 1 }],
  });
  assert.deepEqual(torContractFields(null), { required: [], optional: [] });
  assert.equal(torContractFields(bundledTorContract()).required.length, 7);
});

test("a scope id without three digits is refused and does not count as a scope item", async () => {
  const input = await complete();
  const result = validateIntake({ ...input, tor: input.tor.replaceAll("OS-001", "OS-1") });
  assert.deepEqual(result.errors, ["OS-1 is not well-formed", "at least one OS-nnn is required"]);
  assert.equal(result.ok, false);
  assert.ok(result.report.includes("Result: fail"));
  assert.ok(result.report.includes("- OS-1 is not well-formed\n- at least one OS-nnn is required"));
});

test("a missing work product or analysis section is named", async () => {
  const input = await complete();
  assert.deepEqual(validateIntake({ ...input, analysis: input.analysis.replaceAll("WP-PS-PR-01", "") }).errors, ["work-product list is missing WP-PS-PR-01"]);
  assert.deepEqual(validateIntake({ ...input, analysis: input.analysis.replace(/^## Risks\s*$/m, "") }).errors, ["tor-analysis is missing Risks"]);
});
