// `ob findings` (lib/commands/findings.mjs): what each command refuses before
// it writes. tests/ob-scenarios.mjs runs the commands against a database;
// these are the input rules it does not reach.
import assert from "node:assert/strict";
import test from "node:test";
import { checkFinding, checkState, findingsLink, findingsMark, findingsProposals, findingsRecord, findingsRecordInput, findingStatements } from "../lib/commands/findings.mjs";

const PROPOSAL = "0a1b2c3d-0000-4000-8000-00000000abcd";
const finding = (extra = {}) => ({ id: "F-050", title: "t", found_in: "f", kind: "decision", what_happened: "w", caught_in: "c", disposition: "accepted", status: "closed", ...extra });
const refuses = (run, message) => assert.throws(run, (error) => error.code === "invalid_input" && message.test(error.message));
const recordCheck = (rowsOf, findings) => findingsRecord.check({ db: { query: async (text) => ({ rows: rowsOf(text) }) } }, { findings: findingsRecordInput({ findings }) });

test("a finding's texts are trimmed, required ones may not be blank, and each has a longest length", () => {
  assert.equal(checkFinding(finding({ title: "  spaced  " })).title, "spaced");
  refuses(() => checkFinding(finding({ title: "   " })), /^title is required$/);
  assert.equal(checkFinding(finding({ title: "x".repeat(300) })).title.length, 300);
  refuses(() => checkFinding(finding({ title: "x".repeat(301) })), /^title is longer than 300 characters$/);
  assert.equal(checkFinding(finding({ origin: " " })).origin, null, "an optional text left blank is absent");
});

test("only a JSON object with an F- number of three digits or more is a finding", () => {
  for (const input of [null, "F-050", [finding()]]) refuses(() => checkFinding(input), /a finding is a JSON object/);
  for (const id of ["F-05", "f-050", "F-050x", undefined]) refuses(() => checkFinding(finding({ id })), /a finding's id is F- and a number/);
  assert.equal(checkFinding(finding({ id: "F-1000" })).id, "F-1000");
});

test("a record is refused when it is empty or names a finding twice", () => {
  refuses(() => findingsRecordInput({ findings: [] }), /holds no finding/);
  refuses(() => findingsRecordInput({ findings: [finding(), finding({ id: "F-051" }), finding()] }), /^F-050 is in the record twice$/);
});

test("two findings of one record may not name the same proposal: a proposal is recorded once", () => {
  const both = (second) => () => findingsRecordInput({ findings: [finding({ project: "acme", proposal: PROPOSAL }), finding({ id: "F-051", project: "acme", proposal: second })] });
  refuses(both(PROPOSAL), /^F-051 names a proposal that another finding in the record names$/);
  refuses(both(PROPOSAL.toUpperCase()), /^F-051 names a proposal/);
  assert.equal(both(PROPOSAL.replace("abcd", "abce"))().length, 2);
});

test("pull requests are read from a list or from comma-separated text, and anything but a positive whole number is refused", () => {
  const state = (pull_requests) => checkState({ disposition: "fixed", status: "closed", pull_requests }).pullRequests;
  assert.deepEqual(state("#165, 166"), [165, 166]);
  assert.deepEqual(state([702]), [702]);
  for (const bad of ["165,", "0", "-3", "1.5", "abc"]) refuses(() => state(bad), /a pull request is a number/);
  refuses(() => state([]), /is fixed: name its pull request/);
});

test("a proposal needs a well-formed id and the project it belongs to", () => {
  refuses(() => checkFinding(finding({ proposal: "12", project: "acme" })), /F-050's proposal is the id/);
  refuses(() => checkFinding(finding({ proposal: PROPOSAL })), /names a proposal: give its project too/);
  refuses(() => checkFinding(finding({ project: "Not A Key" })), /F-050's project is a project key/);
  const { project, proposal } = checkFinding(finding({ project: "acme", proposal: PROPOSAL }));
  assert.deepEqual({ project, proposal }, { project: "acme", proposal: PROPOSAL });
});

test("a finding is tied to a project only when it names one, always under the same act", () => {
  const tables = (input) => findingStatements([checkFinding(input)], "record-1").map(({ text, params }) => [text.match(/insert into (\w+)/)[1], params.at(-1)]);
  assert.deepEqual(tables(finding()), [["workflow_findings", "record-1"], ["workflow_finding_events", "record-1"]]);
  assert.deepEqual(tables(finding({ project: "acme" })), [["workflow_findings", "record-1"], ["workflow_finding_events", "record-1"], ["workflow_finding_projects", "record-1"]]);
});

test("recording refuses a proposal that is missing, another project's, or already used", async () => {
  const named = [finding({ project: "acme", proposal: PROPOSAL.toUpperCase() })];
  const withProposal = (rows) => recordCheck((text) => (text.includes("workflow_finding_proposals") ? rows : []), named);
  assert.equal(await withProposal([{ id: PROPOSAL, project_key: "acme", taken: false }]), null, "the id's letter case does not matter");
  assert.match((await withProposal([])).message, /does not exist$/);
  assert.match((await withProposal([{ id: PROPOSAL, project_key: "other", taken: false }])).message, /belongs to project other, not acme$/);
  assert.match((await withProposal([{ id: PROPOSAL, project_key: "acme", taken: true }])).message, /already recorded as a finding$/);
});

test("recording says which findings exist, before it looks at any proposal", async () => {
  const asked = [];
  const refusal = await recordCheck((text) => (asked.push(text), [{ id: "F-050" }]), [finding({ project: "acme", proposal: PROPOSAL })]);
  assert.equal(refusal.code, "exists");
  assert.match(refusal.message, /^already recorded: F-050\./);
  assert.equal(asked.length, 1);
});

test("two people recording the same finding at once: the second is told it exists, any other database error is not hidden", () => {
  for (const command of [findingsRecord, findingsLink]) {
    assert.equal(command.refusedBy(new Error('duplicate key value violates unique constraint "x"')).code, "exists");
    assert.equal(command.refusedBy(new Error("connection reset")), null);
  }
});

test("mark and link name themselves when the id is wrong, and link needs a project", () => {
  refuses(() => findingsMark.parse({ positional: ["050"], options: {} }), /^ob findings mark <id>: .*\(not "050"\)$/);
  refuses(() => findingsLink.parse({ positional: [], options: { project: "acme" } }), /^ob findings link <id>: .*\(not ""\)$/);
  refuses(() => findingsLink.parse({ positional: ["F-050"], options: { project: " " } }), /^--project is required$/);
  assert.deepEqual(findingsLink.parse({ positional: [" F-050 "], options: { project: "acme" } }), { id: "F-050", project: "acme" });
});

test("a record file that is missing or not JSON is invalid input, not a crash", () => {
  const parse = (readFile, options = { file: "a.json" }) => () => findingsRecord.parse({ options }, { readFile });
  refuses(parse(() => "{}", {}), /^--file is required/);
  refuses(parse(() => "{ not json"), /could not be read as JSON/);
  refuses(parse(() => { throw new Error("ENOENT"); }), /could not be read as JSON: ENOENT/);
});

test("proposals are asked for one project or for all, and each is given with its time as ISO text", async () => {
  assert.deepEqual(findingsProposals.parse({ options: {} }), { project: null });
  assert.deepEqual(findingsProposals.parse({ options: { project: " acme " } }), { project: "acme" });
  const row = { id: PROPOSAL, project_key: "acme", title: "t", kind: "decision", found_in: "f", what_happened: "w", caught_in: "c", proposed_by: "closure", recorded_at: new Date("2026-12-22T10:00:00Z") };
  const asked = [];
  const { proposals } = await findingsProposals.read({ query: async (_text, params) => (asked.push(params), { rows: [row] }) }, { project: "acme" });
  assert.deepEqual(asked, [["acme"]]);
  assert.deepEqual(proposals, [{ id: PROPOSAL, project: "acme", title: "t", kind: "decision", foundIn: "f", whatHappened: "w", caughtIn: "c", proposedBy: "closure", at: "2026-12-22T10:00:00.000Z" }]);
});
