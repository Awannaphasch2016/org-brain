// Edges of the rules that guard the project's documents: the closure report
// (lib/closure.mjs), the project plan (lib/plan-guard.mjs), the web design
// specification's messages (lib/web-spec-step.mjs), and the decision commands'
// refusals before anything is written (lib/commands/decisions.mjs).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { assertClosurePath, closureInputs, proposedLessonErrors, stripRecord, validateClosure } from "../lib/closure.mjs";
import { decisionsAdd, decisionsImport, decisionsRevise, decisionsSupersede } from "../lib/commands/decisions.mjs";
import { issuePlanWriteGrant, planWriteAllowed } from "../lib/plan-guard.mjs";
import { authorRequestMessage, authorRevisionMessage, specGraderMessage } from "../lib/web-spec-step.mjs";

// --- closure ---------------------------------------------------------------

test("findings from the database replace an old findings file, even when there are none", () => {
  const files = { "projects/demo/findings.md": "### F-001 Old\n\n- Status: open\n" };
  const inputs = (findings) => closureInputs({ projectId: "demo", project: {}, files, findings }).findings;
  assert.deepEqual(inputs(undefined), [{ id: "F-001", title: "Old", status: "open" }]);
  assert.deepEqual(inputs([]), []);
  assert.deepEqual(inputs([{ id: "F-009", title: "New", extra: 1 }]), [{ id: "F-009", title: "New", status: null }]);
});

test("only open defects are handed over, and one without a severity says unrated", () => {
  const files = { "projects/demo/docs/defects.md": "### D-001 A\n\nStatus: open\n\n### D-002 B\n\nSeverity: major\nStatus: closed\n" };
  assert.deepEqual(closureInputs({ projectId: "demo", project: {}, files, findings: [] }).handover, [{ id: "D-001", what: "unrated defect, open" }]);
});

test("an empty report is refused for each section it lacks, and a claimed deployment is refused", () => {
  const errors = (report) => validateClosure({ projectId: "demo", project: {}, report, findings: [] }).errors;
  assert.deepEqual(errors(undefined).filter((error) => error.startsWith("the closure report has no")), ["Outcome", "Open items handed over", "Lessons learned", "Proposed lessons"].map((heading) => `the closure report has no "## ${heading}" section`));
  const claims = (line) => errors(`## Outcome\n\n${line}\n`).filter((error) => error.startsWith("the report claims a deployment")).length;
  assert.equal(claims("deployed: TRUE"), 1);
  assert.equal(claims("Deployed: false"), 0);
});

test("the Record section is cut off to the end, and a report without one is kept", () => {
  assert.equal(stripRecord("# R\n\ntext\n\n## Record\n\nold\n\n## More\n"), "# R\n\ntext");
  assert.equal(stripRecord("# R\n\n## Records kept\n"), "# R\n\n## Records kept");
  assert.equal(stripRecord(null), "");
});

test("proposed lessons: nothing is refused, no lessons must stand alone, and each unknown finding is named", () => {
  assert.equal(proposedLessonErrors(" \n", []).length, 1);
  assert.deepEqual(proposedLessonErrors("no lessons proposed", []), []);
  assert.equal(proposedLessonErrors("No lessons proposed.\n- New: a (F-001)", [{ id: "F-001" }]).length, 1);
  assert.deepEqual(
    proposedLessonErrors("- New: a (F-001, F-002, F-003)", [{ id: "F-002" }]).map((error) => error.match(/F-\d{3}/)[0]),
    ["F-001", "F-003"],
  );
});

test("the closure report's path is only this project's own, with either slash", () => {
  assert.equal(assertClosurePath("demo", "projects\\demo\\docs\\closure-report.md"), "projects/demo/docs/closure-report.md");
  for (const path of [null, "docs/closure-report.md", "projects/other/docs/closure-report.md", "projects/demo/docs/../docs/closure-report.md"]) {
    assert.throws(() => assertClosurePath("demo", path), /writes only docs\/closure-report\.md/);
  }
});

// --- the project plan ------------------------------------------------------

const GRANT = { agent: "project-planner", projectId: "demo", branchPrefix: "project-plan/demo/" };
const PLAN = "projects/demo/docs/project-plan.md";

test("a plan write needs the planner's grant and its branch; a draft in the workspace needs only the grant", () => {
  const allowed = (input) => planWriteAllowed({ filePath: PLAN, grant: GRANT, branch: "project-plan/demo/1", ...input }).allowed;
  assert.equal(allowed({}), true);
  assert.equal(allowed({ grant: { ...GRANT, agent: "planning" } }), false);
  assert.equal(allowed({ grant: { ...GRANT, branchPrefix: "" } }), false, "a grant without a branch allows none");
  assert.equal(allowed({ branch: undefined }), false);
  assert.equal(allowed({ branch: "project-plan/demo/../../main" }), false);
  assert.equal(allowed({ branch: undefined, sandbox: true }), true);
  assert.equal(allowed({ grant: null, sandbox: true }), false);
  assert.equal(allowed({ filePath: "projects\\other\\docs\\project-plan.md" }), false, "backslashes do not hide another project");
  for (const name of ["plan-elicitation-log", "plan-feedback", "project-plan-validation"]) assert.equal(allowed({ filePath: `projects/demo/docs/${name}.md`, grant: null }), false, name);
  assert.deepEqual(planWriteAllowed({ filePath: "projects/demo/docs/srs.md" }), { applies: false, allowed: true });
});

test("no plan grant for a missing or inactive project, or once the TOR on the default branch changed", async () => {
  const tor = "approved tor\n";
  const sha = createHash("sha256").update(tor).digest("hex");
  const MERGE = "a".repeat(40);
  const yaml = (status) => `id: demo\nstatus: ${status}\ntor:\n  path: docs/tor.md\n  status: approved\n  baseline:\n    mergeCommit: ${MERGE}\n    sha256: ${sha}\n`;
  const grantFor = ({ project = yaml("active"), head = tor, repository = { default_branch: "main" } }) =>
    issuePlanWriteGrant({
      owner: "o",
      repo: "r",
      async request(_method, path) {
        if (path === "/repos/o/r") return repository;
        const text = path.includes("project.yaml") ? project : path.endsWith(`ref=${MERGE}`) ? tor : head;
        return text === null ? null : { encoding: "base64", content: Buffer.from(text).toString("base64") };
      },
    }, "demo");
  assert.deepEqual(await grantFor({}), { ok: true, grant: GRANT });
  assert.deepEqual(await grantFor({ project: null }), { ok: false, reason: "project.yaml is not on the default branch" });
  assert.deepEqual(await grantFor({ project: yaml("rejected") }), { ok: false, reason: "the project is rejected" });
  assert.deepEqual(await grantFor({ project: yaml("closed") }), { ok: false, reason: "the project is not active" });
  assert.deepEqual(await grantFor({ head: "edited\n" }), { ok: false, reason: "tor-hash-mismatch" });
  assert.deepEqual(await grantFor({ head: null }), { ok: false, reason: "tor-hash-mismatch" });
  await assert.rejects(grantFor({ repository: {} }), /^Error: repository has no default branch$/);
});

// --- the web design specification's messages --------------------------------

test("every specification message refuses a project id that is not one, and a bad workflow key", () => {
  const messages = [
    (input) => authorRequestMessage({ reason: "r", ...input }),
    (input) => authorRevisionMessage({ round: 1, findings: "f", first: true, ...input }),
    (input) => specGraderMessage({ round: 1, commit: "abc", ...input }),
  ];
  for (const message of messages) {
    for (const projectId of [undefined, "", "../x", "Shop", "shop\nWorkflow other"]) assert.throws(() => message({ projectId }), /^Error: invalid project id/);
    assert.throws(() => message({ projectId: "shop", workflow: "a b" }), /^Error: invalid workflow key: a b$/);
  }
});

test("the approver's request is cut at 2000 characters, and the standard's requirements are told only when given", () => {
  const request = authorRequestMessage({ projectId: "shop", reason: `${"x".repeat(2000)}END` });
  assert.ok(request.includes(`"${"x".repeat(2000)}"`));
  const grader = (requirements) => specGraderMessage({ projectId: "shop", round: 1, commit: "abc", requirements });
  assert.equal(grader("  THE RULES \n"), grader(null).replace("\n\nReturn the verdict", "\n\nTHE RULES\n\nReturn the verdict"));
});

// --- the decision commands --------------------------------------------------

const decisionText = (id, { status = "approved", extra = "", title = "A title" } = {}) => `---\nid: ${id}\nclass: decision\ntitle: ${title}\nstatus: ${status}\naudience: delivery\nphases: [all]\n${extra}---\n\nText.\n`;
// parse() with files in memory: any file not named here does not exist.
const parsed = (command, files, { options = {}, positional = [], readDir } = {}) =>
  command.parse(
    { options: { file: "draft.md", ...options }, positional },
    {
      readDir,
      readFile(path) {
        if (!(path in files)) throw new Error("no such file");
        return files[path];
      },
    },
  );
const invalid = (pattern) => (error) => {
  assert.equal(error.code, "invalid_input");
  assert.match(error.message, pattern);
  return true;
};
// A database that holds these texts as the current versions.
const holding = (...rows) => ({
  db: { query: async () => ({ rows: rows.map(({ id, text, status = "approved", version = 1 }) => ({ decision_id: id, version, status, source_text: text })) }) },
});

test("a decision draft that is missing, unreadable or incomplete is refused as invalid input", () => {
  assert.throws(() => parsed(decisionsAdd, {}, { options: { file: " " } }), invalid(/^--file names the draft/));
  assert.throws(() => parsed(decisionsAdd, {}), invalid(/^cannot read draft\.md: no such file$/));
  assert.throws(() => parsed(decisionsAdd, { "draft.md": "no front matter" }), invalid(/Fix the draft, then run the command again$/));
  assert.throws(() => parsed(decisionsAdd, { "draft.md": decisionText("CD-1") }), invalid(/id must be CD-nnn/));
  assert.throws(() => parsed(decisionsAdd, { "draft.md": decisionText("CD-901", { status: "superseded" }) }), invalid(/cannot be superseded already/));
});

test("import reads only files named CD-nnn.md, and refuses a folder without any", () => {
  const readDir = () => ["README.md", "CD-002.md", "CD-001.md", "CD-001.md.bak", "CD-12.md"];
  const args = parsed(decisionsImport, { "d/CD-001.md": decisionText("CD-001"), "d/CD-002.md": decisionText("CD-002") }, { options: { dir: "d//" }, readDir });
  assert.equal(args.dir, "d");
  assert.deepEqual(args.decisions.map((decision) => decision.id), ["CD-001", "CD-002"]);
  assert.throws(() => parsed(decisionsImport, {}, { readDir: () => ["README.md"] }), invalid(/^knowledge\/decisions has no decision files/));
});

test("add refuses an id whose file exists though the database does not hold it", async () => {
  const text = decisionText("CD-901");
  const args = parsed(decisionsAdd, { "draft.md": text, "knowledge/decisions/CD-901.md": text });
  const refusal = await decisionsAdd.check(holding(), args);
  assert.equal(refusal.code, "exists");
  assert.match(refusal.message, /CD-901\.md already exists/);
});

test("revise cannot change what a decision supersedes, and refuses when its file is gone", async () => {
  const now = decisionText("CD-010");
  const file = "knowledge/decisions/CD-010.md";
  assert.throws(() => parsed(decisionsRevise, { [file]: now, "draft.md": decisionText("CD-010", { extra: "supersedes: CD-001\n" }) }), invalid(/keeps supersedes and supersededBy/));
  const gone = await decisionsRevise.check(holding({ id: "CD-010", text: now }), parsed(decisionsRevise, { "draft.md": decisionText("CD-010", { title: "New" }) }));
  assert.equal(gone.code, "out_of_sync");
  assert.match(gone.message, /is missing, but the database holds CD-010/);
});

test("supersede refuses a bad id, a decision the database does not hold, one already superseded, and a new id that is taken", async () => {
  const old = decisionText("CD-010");
  const files = { "knowledge/decisions/CD-010.md": old, "draft.md": decisionText("CD-011", { extra: "supersedes: CD-010\n" }) };
  for (const positional of [[], ["CD-10"], ["cd-010"]]) assert.throws(() => parsed(decisionsSupersede, files, { positional }), invalid(/^name the decision to supersede/));
  const code = async (...rows) => (await decisionsSupersede.check(holding(...rows), parsed(decisionsSupersede, files, { positional: ["CD-010"] })))?.code ?? null;
  assert.equal(await code(), "not_found");
  assert.equal(await code({ id: "CD-010", text: old, status: "superseded" }), "superseded");
  assert.equal(await code({ id: "CD-010", text: old }, { id: "CD-011", text: "x" }), "exists");
  assert.equal(await code({ id: "CD-010", text: old }), null);
});
