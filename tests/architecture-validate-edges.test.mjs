// The refusals of the architecture check that decide whether a draft may
// reach its gate, and what the check reports about a draft it accepts.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { validateArchitecture } from "../lib/architecture-validate.mjs";

const fixture = (name) => readFile(new URL(`../fixtures/test/p2-approved-srs/${name}`, import.meta.url), "utf8");
const srs = await fixture("srs.md");
const valid = await fixture("architecture-valid.md");

// The errors after one change to the valid architecture.
function errorsAfter(from, to) {
  assert.ok(valid.includes(from), `the fixture holds ${from}`);
  return validateArchitecture({ architecture: valid.replace(from, to), srs }).errors;
}

test("an accepted architecture reports its components, the requirements they cover and the proof still pending", () => {
  const result = validateArchitecture({ architecture: valid, srs });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.components, ["C-001", "C-002"]);
  assert.deepEqual(result.covered, ["FR-001", "NFR-001"]);
  assert.deepEqual(result.warnings, ["P-001 evidence is pending"]);
  assert.equal(result.structure, 1);
  assert.equal(result.ciConfig, null);
});

test("a component's source must be there, cite a requirement, and cite one the SRS has", () => {
  assert.deepEqual(errorsAfter("Source: FR-001\n", ""), ["C-001 is missing a Source"]);
  assert.deepEqual(errorsAfter("Source: FR-001", "Source: the kickoff meeting"), ["C-001 Source must cite an FR or NFR id"]);
  const unknown = validateArchitecture({ architecture: valid.replace("Source: FR-001", "Source: FR-001, FR-999"), srs });
  assert.deepEqual(unknown.errors, ["C-001 cites unknown requirement FR-999"]);
  assert.deepEqual(unknown.covered, ["FR-001", "NFR-001"], "an unknown requirement is never counted as covered");
});

test("a component id used twice is refused", () => {
  const errors = errorsAfter("# Interfaces", "### C-001\n\nA second one.\n\nSource: FR-001\n\n# Interfaces");
  assert.deepEqual(errors, ["duplicate component id: C-001"]);
});

test("a component that gives external customers access is refused", () => {
  assert.deepEqual(errorsAfter("Records a task with", "It shall allow external customer sign-in. Records a task with"), ["C-001 reintroduces external customer access"]);
});

test("the architecture must name the hash of the very SRS it was checked against", () => {
  assert.deepEqual(errorsAfter("SRS baseline:", "Baseline of the SRS:"), ["architecture is missing an SRS baseline sha256"]);
  assert.deepEqual(validateArchitecture({ architecture: valid, srs: `${srs}\n` }).errors, ["SRS baseline hash does not match the supplied SRS"]);
});

test("a decision field left empty is missing: it does not take the text of the field after it", () => {
  assert.deepEqual(errorsAfter("Chosen: one shared store for the team", "Chosen:"), ["D-001 is missing Chosen"]);
  assert.deepEqual(errorsAfter("Reason: every team member needs a consistent view of the same tasks.", "Reason:"), ["D-001 is missing Reason"]);
});

test("a proof field left empty is missing: it does not take the text of the field after it", () => {
  assert.deepEqual(errorsAfter("Claim: a task saved in one session is shown in the next.", "- Claim:"), ["P-001 is missing Claim"]);
  assert.deepEqual(errorsAfter("Result: the saved task is listed.", "Result:"), ["P-001 is missing Result"]);
});

test("a field's value may start on the line after its name", () => {
  assert.deepEqual(errorsAfter("Chosen: one shared store for the team", "Chosen:\n  one shared store for the team"), []);
});

test("options may be listed one per line, and one line is not a comparison", () => {
  const inline = "Options: one shared store for the team; a separate store per person";
  assert.deepEqual(errorsAfter(inline, "- Option A: one shared store\n- Option B: a store per person"), []);
  assert.deepEqual(errorsAfter(inline, "- Option A: one shared store"), ["D-001 compares fewer than two options"]);
});

test("structure 2 asked for by the caller is refused when the document does not declare it", () => {
  const result = validateArchitecture({ architecture: valid, srs, structure: 2 });
  assert.equal(result.errors[0], 'the architecture must declare "Architecture structure: 2" in its Introduction');
  assert.equal(result.structure, 2);
});

test("an empty draft fails with its missing parts instead of throwing", () => {
  const result = validateArchitecture({});
  assert.equal(result.ok, false);
  assert.equal(result.errors.filter((error) => error.startsWith("missing required section: ")).length, 9);
  assert.ok(result.errors.includes("architecture has no C-nnn components"));
  assert.ok(result.errors.includes("the SRS has no functional or nonfunctional requirement ids"));
});
