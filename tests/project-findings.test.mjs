// CD-063: the Closure Agent reads a project's workflow findings from the
// platform's database and proposes new ones there; only `ob findings record`
// turns a proposal into a finding (tests/ob-scenarios.mjs covers that part).
import assert from "node:assert/strict";
import test from "node:test";
import { checkProposal, projectFindingsOrUndefined, proposeProjectFinding } from "../lib/project-findings.mjs";
import { closureStep } from "../lib/step-documents.mjs";
import { platformFixture } from "./platform-harness.mjs";

const PROPOSAL = Object.freeze({
  title: "The release note named no rollback",
  foundIn: "Closure of nrct-ecert",
  kind: "process gap",
  whatHappened: "The approved release note had no rollback step.",
  caughtIn: "the Release gate",
});

async function recordFinding(db, { id, project, proposal = null, status = "open" }) {
  const actedFor = (await db.query("select gen_random_uuid() as id", [])).rows[0].id;
  await db.query(
    "insert into workflow_findings (id, title, found_in, kind, what_happened, caught_in, acted_for_id) values ($1, $2, 'a test', 'decision', 'w', 'c', $3)",
    [id, `Finding ${id}`, actedFor],
  );
  await db.query("insert into workflow_finding_events (finding_id, disposition, status, acted_for_id) values ($1, 'accepted', $2, $3)", [id, status, actedFor]);
  if (project) await db.query("insert into workflow_finding_projects (finding_id, project_key, proposal_id, acted_for_id) values ($1, $2, $3, $4)", [id, project, proposal, actedFor]);
}

test("a project's findings are the ones linked to it, with their latest state", async () => {
  const { db, store } = await platformFixture();
  await recordFinding(db, { id: "F-010", project: "nrct-ecert", status: "closed" });
  await recordFinding(db, { id: "F-002", project: "nrct-ecert" });
  await recordFinding(db, { id: "F-003", project: "other-project" });
  await recordFinding(db, { id: "F-004", project: null });
  const found = await store.projectFindings("nrct-ecert");
  assert.deepEqual(found.map((f) => [f.id, f.status]), [["F-002", "open"], ["F-010", "closed"]]);
  assert.deepEqual(await store.projectFindings("nobody"), []);
});

test("a proposal stays open until a recorded finding names it, and nobody changes either table", async () => {
  const { db, store } = await platformFixture();
  const first = await store.proposeFinding({ projectKey: "nrct-ecert", ...PROPOSAL, proposedBy: "closure", forPrincipal: "slack:T0CFZ4ZT20Z:U0CFRUV378D" });
  const second = await store.proposeFinding({ projectKey: "nrct-ecert", ...PROPOSAL, title: "Second", proposedBy: "closure", forPrincipal: "slack:T0CFZ4ZT20Z:U0CFRUV378D" });
  assert.deepEqual((await store.openFindingProposals("nrct-ecert")).map((p) => p.id), [first.id, second.id]);
  await recordFinding(db, { id: "F-020", project: "nrct-ecert", proposal: first.id });
  assert.deepEqual((await store.openFindingProposals("nrct-ecert")).map((p) => p.id), [second.id]);
  await assert.rejects(store.proposeFinding({ projectKey: "nrct-ecert", ...PROPOSAL, proposedBy: "plan", forPrincipal: "x" }));
  await assert.rejects(store.proposeFinding({ projectKey: "Not A Key", ...PROPOSAL, proposedBy: "closure", forPrincipal: "x" }));
  await assert.rejects(db.query("update workflow_finding_proposals set title = 'changed'", []));
  await assert.rejects(db.query("delete from workflow_finding_proposals", []));
  await assert.rejects(db.query("delete from workflow_finding_projects", []));
});

test("the closure step hands the project's findings to its checks", async () => {
  const step = closureStep({
    load: async () => ({ ok: true, document: "release" }),
    findingsOf: async (projectId) => [{ id: "F-001", title: `for ${projectId}`, status: "open" }],
  });
  const loaded = await step.load({}, { projectId: "nrct-ecert" });
  assert.deepEqual(loaded.context.findings, [{ id: "F-001", title: "for nrct-ecert", status: "open" }]);
  // Without findingsOf the context carries none, and the checks fall back to the old file.
  const plain = await closureStep({ load: async () => ({ ok: true }) }).load({}, { projectId: "nrct-ecert" });
  assert.equal(plain.context?.findings ?? null, null);
  // A refused load reads no findings.
  const refused = await closureStep({ load: async () => ({ denied: true }), findingsOf: async () => { throw new Error("must not read"); } }).load({}, { projectId: "nrct-ecert" });
  assert.equal(refused.denied, true);
});

test("a proposal is checked as the table checks it", () => {
  assert.deepEqual(checkProposal(PROPOSAL).proposal, PROPOSAL);
  assert.match(checkProposal({ ...PROPOSAL, title: " " }).refused, /title is required/);
  assert.match(checkProposal({ ...PROPOSAL, caughtIn: "x".repeat(1001) }).refused, /caughtIn is longer/);
  assert.match(checkProposal({ ...PROPOSAL, kind: "lesson" }).refused, /kind must be one of/);
});

test("without the database the tools say so and never report no findings", async () => {
  const none = { configured: () => false, store: async () => { throw new Error("must not connect"); } };
  assert.equal(await projectFindingsOrUndefined("nrct-ecert", none), undefined);
  assert.match((await proposeProjectFinding({ projectId: "nrct-ecert", principal: "p", input: PROPOSAL }, none)).refused, /no database/);
  const broken = { configured: () => true, store: async () => ({ projectFindings: async () => { throw new Error("down"); } }) };
  await assert.rejects(projectFindingsOrUndefined("nrct-ecert", broken), /down/);
});

test("a proposal is written with the person it was made for", async () => {
  const { store } = await platformFixture();
  const live = { configured: () => true, store: async () => store };
  const out = await proposeProjectFinding({ projectId: "nrct-ecert", principal: "slack:T0CFZ4ZT20Z:U0CFRUV378D", input: PROPOSAL }, live);
  assert.ok(out.recorded.id);
  const [open] = await store.openFindingProposals("nrct-ecert");
  assert.equal(open.title, PROPOSAL.title);
});
