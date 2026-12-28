// The edges of the SRS checks (lib/srs-validate.mjs): user accounts (D-5),
// traceability rows, acceptance criteria, the conflict rule, and the order in
// which the phase gate refuses.
import assert from "node:assert/strict";
import test from "node:test";
import { accountProvisioningErrors, assessPhase3Gate, assessSrsGate, isTorPath, listRequirementIds, parseElicitationItems, parseGapRegister, sha256, validateSrs } from "../lib/srs-validate.mjs";

const TOR = "IS-001 keep\nIS-002 later\n";
const SRS = "# Introduction\n\n# Scope\n\nUsers: single\n\n# Functional Requirements\n\n### FR-001\n\nSource: IS-001\n\n# Nonfunctional Requirements\n\n# Acceptance Criteria\n\n### AC-001\n\nVerifies: FR-001\n\n# Constraints and References\n";
const TRACE = "| Requirement | Source IS | Status | Reason |\n| --- | --- | --- | --- |\n| FR-001 | IS-001 | covered | keep |\n| IS-002 | IS-002 | N/A | later release |";
const errorsOf = (over = {}) => validateSrs({ srs: SRS, torText: TOR, expectedTorSha256: sha256(TOR), analysis: "## Gap register\n", traceability: TRACE, ...over }).errors;

const accounts = ({ type = "Account type: real", verifies = "FR-002" } = {}) => `Users: multiple\n\n### FR-002\n\nAccount provisioning: an admin invites each person\n${type}\n\n### AC-002\n\nVerifies: ${verifies}\n`;

test("the SRS these tests change has no errors of its own", () => {
  assert.deepEqual(errorsOf(), []);
});

test("an SRS says whether it has one user or many", () => {
  assert.deepEqual(accountProvisioningErrors("# Scope\n"), ["the SRS must state Users: single or Users: multiple (under Scope, with the actors)"]);
  assert.deepEqual(accountProvisioningErrors("Users: some\n"), ["the SRS must state Users: single or Users: multiple (under Scope, with the actors)"]);
  assert.deepEqual(accountProvisioningErrors("- Users: Single.\n"), []);
});

test("with many users, accounts need a requirement, a known type and a criterion that verifies it", () => {
  assert.deepEqual(accountProvisioningErrors(accounts()), []);
  assert.deepEqual(accountProvisioningErrors("Users: multiple\n"), ["Users: multiple needs a functional requirement with Account provisioning: how user accounts are created and made available"]);
  assert.deepEqual(accountProvisioningErrors(accounts({ type: "Account type: pretend" })), ["FR-002 must give Account type: real, simulated, or both"]);
  assert.deepEqual(accountProvisioningErrors(accounts({ type: "" })), ["FR-002 must give Account type: real, simulated, or both"]);
  assert.deepEqual(accountProvisioningErrors(accounts({ verifies: "FR-001" })), ["no acceptance criterion verifies account provisioning (FR-002)"]);
});

test("a traceability row for a requirement the SRS does not have covers nothing", () => {
  assert.deepEqual(errorsOf({ traceability: TRACE.replace("| FR-001 |", "| FR-009 |") }), ["row FR-009 disagrees with srs.md", "IS-001 is neither covered nor N/A"]);
});

test("an acceptance criterion names at least one requirement", () => {
  assert.deepEqual(errorsOf({ srs: SRS.replace("Verifies: FR-001", "It works.") }), ["AC-001 is missing a Verifies line"]);
  assert.deepEqual(errorsOf({ srs: SRS.replace("Verifies: FR-001", "Verifies: everything") }), ["AC-001 does not reference a requirement id"]);
});

test("with no recorded TOR hash the SRS is refused", () => {
  assert.deepEqual(errorsOf({ expectedTorSha256: "" }), ["TOR hash does not match the frozen baseline in project.yaml"]);
});

test("a conflict is settled only by rejecting or escalating it", () => {
  const log = (resolution) => `## EL-001\n\n- class: conflict\n- resolution: ${resolution}\n`;
  const refused = ["EL-001 conflicts with the TOR and has no resolution (rejected or escalated)"];
  assert.deepEqual(errorsOf({ elicitationLog: log("Rejected") }), []);
  assert.deepEqual(errorsOf({ elicitationLog: log("escalated") }), []);
  assert.deepEqual(errorsOf({ elicitationLog: log("accepted") }), refused);
  assert.deepEqual(errorsOf({ elicitationLog: "## EL-001\n\n- class: conflict\n" }), refused);
});

test("registers are read by their own prefix, and an unknown state is not a gap", () => {
  const register = "- G-1 | blocking | unresolved | who signs\n- G-2 | nonblocking | resolved | colour\n- P-1 | blocking | resolved | budget\n- G-3 | maybe | resolved | x\n";
  assert.deepEqual(parseGapRegister(register), [{ id: "G-1", blocking: true, resolved: false, summary: "who signs" }, { id: "G-2", blocking: false, resolved: true, summary: "colour" }]);
  assert.deepEqual(parseGapRegister(register, { prefix: "P" }).map((gap) => gap.id), ["P-1"]);
  assert.deepEqual([parseGapRegister(""), parseElicitationItems(undefined)], [[], []]);
});

test("requirement ids leave out acceptance criteria, and the frozen TOR is known by its path", () => {
  assert.deepEqual(listRequirementIds(`${SRS}\n### NFR-001\n`), ["FR-001", "NFR-001"]);
  assert.deepEqual(["docs/tor.md", "projects/x/docs/tor.md", "projects\\x\\docs\\tor.md"].map(isTorPath), [true, true, true]);
  assert.deepEqual(["docs/tor.md.bak", "mydocs/tor.md", "docs/tor-analysis.md"].map(isTorPath), [false, false, false]);
});

test("the phase gate refuses in order: the TOR, an SRS to review, a paused plan, an unapproved plan", () => {
  const commit = "a".repeat(40);
  const tor = { status: "approved", path: "docs/tor.md", baseline: { mergeCommit: commit, approvedAt: "2026-12-01", approvedBy: "U1", sha256: sha256(TOR) } };
  const plan = { status: "approved", baseline: { mergeCommit: "b".repeat(40) } };
  const gate = (project, over = {}) => assessPhase3Gate({ project: { tor, projectPlan: plan, ...project }, torText: TOR, ...over });
  assert.deepEqual(gate({ srs: { status: "needs-review" } }, { torText: `${TOR}changed`, planPaused: true }), { ok: false, reason: "tor-hash-mismatch" });
  assert.deepEqual(gate({ srs: { status: "needs-review" } }, { planPaused: true }), { ok: false, reason: "srs-needs-review" });
  assert.deepEqual(gate({ projectPlan: null }, { planPaused: true }), { ok: false, reason: "projectPlan-paused" });
  assert.deepEqual(gate({ projectPlan: { status: "approved", baseline: { mergeCommit: "" } } }), { ok: false, reason: "projectPlan-not-approved" });
  assert.deepEqual(gate({}), { ok: true, sha256: sha256(TOR), mergeCommit: commit, sourcePlanCommit: "b".repeat(40), sourcePlanSha256: null });
  assert.deepEqual(assessSrsGate({ project: null, torText: TOR }), { ok: false, reason: "old-format" });
});
