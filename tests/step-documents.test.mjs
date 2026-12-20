// The document steps on the step runner (lib/step-documents.mjs): each does
// what its Eve agent's tools do, with the same library functions, and is
// reached only once its harness moves it to the step runner
// (docs/agent-architecture/iso-step-runner.md, sections 8 and 11).
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { addOpenItem, parseOpenItems, renderOpenItems } from "../lib/open-items.mjs";
import { closureStep, documentStepAdapter, loadStopText, planningStep, planStep } from "../lib/step-documents.mjs";
import { stepKnowledge } from "../lib/step-knowledge.mjs";
import { STEP_TOOLS, stepRunGuide } from "../lib/step-runs.mjs";

const PROJECT = "acme-shop";
const ROOT = `projects/${PROJECT}`;
const DOCS = `${ROOT}/docs`;
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const register = addOpenItem(renderOpenItems(PROJECT, []), PROJECT, { neededBy: "project-plan", summary: "Who deploys to production", proposed: null, raisedIn: "tor" }).text;

// GitHub, as far as an adapter reaches it itself: the repository's default
// branch, the step's open pull request, and the register.
function github({ open = null } = {}) {
  const client = { owner: "o", repo: "r", request: async () => ({ default_branch: "main" }) };
  return { client, findOpen: async () => open, readText: async () => register };
}

// A loader as the Eve tool's: the project's files at a ref, or a stop.
function loader(files, { project = { id: PROJECT }, stopFor = {} } = {}) {
  const calls = [];
  const load = async (_client, input) => {
    calls.push(input);
    if (input.userId === "U9") return { denied: true, stop: true, reason: "not-allowed" };
    if (stopFor[input.headRef]) return { denied: false, stop: true, reason: stopFor[input.headRef] };
    return { denied: false, stop: false, sha: "c".repeat(40), project, files: { [`${ROOT}/project.yaml`]: "id: acme-shop\n", [`${ROOT}/open-items.md`]: register, ...files } };
  };
  return { load, calls };
}

const run = (extra = {}) => ({ id: "run-1", project_key: PROJECT, stage: "project-plan", started_by: "U1", workspace_id: "T1", draft: "", ...extra });
const deps = (gh, extra = {}) => ({ createClient: async () => gh.client, workersOf: async () => ["U1", "U0CFRUV378D"], now: () => new Date("2026-12-10T17:00:00.000Z"), findOpen: gh.findOpen, readText: gh.readText, ...extra });

test("a loader's stop is said in words the step's thread understands", () => {
  assert.equal(loadStopText("tor-hash-mismatch"), "the approved TOR no longer matches the hash recorded when it was approved (tor-hash-mismatch): revert it on the default branch, or start a new project");
  assert.equal(loadStopText("architecture-not-approved"), "the architecture this step starts from is not approved yet (architecture-not-approved)");
  assert.equal(loadStopText("release-rejected"), "the release this step starts from was rejected (release-rejected)");
  assert.equal(loadStopText("tree-truncated"), "the project's files were not loaded (tree-truncated)");
  assert.equal(loadStopText(""), "the project's files were not loaded (refused)");
});

test("the project plan step does what the project planner's tools do: loads at its open pull request, checks with the approved TOR, opens with the plan grant", async () => {
  const gh = github({ open: { number: 21, url: "https://github.com/o/r/pull/21", branch: `project-plan/${PROJECT}/20261210T160000Z`, headSha: "d".repeat(40) } });
  const { load, calls } = loader({ [`${DOCS}/tor.md`]: "# TOR\nIS-001 Online shop\n", [`${DOCS}/project-plan.md`]: "# Plan from the branch\n" });
  const opens = [];
  const step = planStep({
    load,
    grant: async () => ({ ok: true, grant: { agent: "project-planner", projectId: PROJECT, branchPrefix: `project-plan/${PROJECT}/` } }),
    open: async (_client, input) => {
      opens.push(input);
      return { number: 21, url: "https://github.com/o/r/pull/21", card: { text: "Project plan card" } };
    },
  });
  const adapter = documentStepAdapter(step, deps(gh));
  assert.deepEqual(adapter.writable(run()), [`${DOCS}/project-plan.md`, `${DOCS}/plan-elicitation-log.md`, `${DOCS}/plan-feedback.md`], "karant.ai writes the validation report itself");

  const draft = JSON.stringify([{ path: `${DOCS}/project-plan.md`, content: "# Plan from the last run\n" }]);
  const inputs = await adapter.inputs(run({ draft }));
  assert.equal(calls[0].headRef, `project-plan/${PROJECT}/20261210T160000Z`, "read at the step's open pull request, as a revision is");
  assert.deepEqual(calls[0].allowedUserIds, ["U1", "U0CFRUV378D"]);
  assert.equal(inputs.files.find((file) => file.path === `${DOCS}/project-plan.md`).content, "# Plan from the last run\n", "the draft is kept over the branch");
  assert.equal(inputs.files.find((file) => file.path === `${DOCS}/tor.md`).content, "# TOR\nIS-001 Online shop\n", "the approved TOR is among the files");
  assert.deepEqual(inputs.register.map((item) => item.id), ["OI-001"]);
  assert.equal(inputs.pr, 21);
  assert.match((await adapter.inputs(run({ started_by: "U9" }))).stop, /the person who started this run \(U9\) may not work in project acme-shop/);

  const problems = await adapter.check(run(), [{ path: `${DOCS}/project-plan.md`, content: "# Plan\n" }]);
  assert.ok(problems.some((problem) => /^missing section: /.test(problem)), "validate_project_plan's checks run on the draft");

  const answered = [{ question: "Who deploys?", answer: "Somchai", responder: "U0CFRUV378D", answered_at: new Date("2026-12-10T16:30:00Z") }];
  const report = { files: [{ path: `${DOCS}/project-plan.md`, content: "# Plan\n" }, { path: `${DOCS}/plan-elicitation-log.md`, content: "# PEL\n" }], register: [{ op: "resolve", id: "OI-001", decision: "Somchai deploys", question: "Q1" }], summary: "Drafted the plan." };
  const opened = await adapter.open(run(), report, { answered });
  assert.deepEqual(opened, { card: { text: "Project plan card" }, number: 21, url: "https://github.com/o/r/pull/21" });
  assert.equal(opens[0].branch, `project-plan/${PROJECT}/20261210T170000Z`, "a new branch only when the step has no open pull request: the opener decides (CD-029)");
  assert.deepEqual({ plan: opens[0].plan, tor: opens[0].tor, log: opens[0].elicitationLog, feedback: opens[0].feedback, base: opens[0].baseBranch, approvers: opens[0].approverIds }, { plan: "# Plan\n", tor: "# TOR\nIS-001 Online shop\n", log: "# PEL\n", feedback: "", base: "main", approvers: ["U0CFRUV378D"] });
  assert.equal(parseOpenItems(opens[0].openItems)[0].decidedBy, "U0CFRUV378D 2026-12-10", "the register is committed with the decision of the person who answered");
  assert.equal(opens[0].grant.agent, "project-planner");

  const refused = documentStepAdapter(planStep({ load, grant: async () => ({ ok: false, reason: "tor-hash-mismatch" }), open: async () => ({}) }), deps(gh));
  await assert.rejects(refused.open(run(), { files: [], register: [] }, { answered: [] }), /tor-hash-mismatch/);
});

test("a step whose approved document no longer matches its hash stops before the run works, and its checks cannot pass", async () => {
  const gh = github();
  const { load } = loader({}, { stopFor: { main: "tor-hash-mismatch" } });
  const adapter = documentStepAdapter(planStep({ load }), deps(gh));
  assert.match((await adapter.inputs(run())).stop, /the approved TOR no longer matches the hash recorded when it was approved/);
  await assert.rejects(adapter.check(run(), []), /tor-hash-mismatch/, "a check is never passed on a TOR that changed since its approval");
});

test("the feature-issue plan step checks the issues against the approved architecture and SRS, and creates no GitHub issues", async () => {
  const gh = github();
  const { load } = loader({ [`${DOCS}/architecture.md`]: "# Architecture\n### C-001 Shop\n", [`${DOCS}/srs.md`]: "# SRS\nFR-001\n" });
  const opens = [];
  const adapter = documentStepAdapter(planningStep({ load, open: async (_client, input) => (opens.push(input), { number: 30, card: { text: "Plan card" } }) }), deps(gh));
  assert.deepEqual(adapter.writable(run({ stage: "planning" })), [`${DOCS}/feature-issues.md`]);
  assert.deepEqual(await adapter.check(run({ stage: "planning" }), []), ["Architecture and feature-issues drafts must both be present."]);
  const problems = await adapter.check(run({ stage: "planning" }), [{ path: `${DOCS}/feature-issues.md`, content: "# Issues\n" }]);
  assert.ok(problems.includes("no ISS-nnn issues were found"), "validate_feature_issues's checks run");
  await adapter.open(run({ stage: "planning" }), { files: [{ path: `${DOCS}/feature-issues.md`, content: "# Issues\n" }], register: [] }, { answered: [] });
  assert.deepEqual({ issues: opens[0].issues, architecture: opens[0].architecture, srs: opens[0].srs, openItems: opens[0].openItems }, { issues: "# Issues\n", architecture: "# Architecture\n### C-001 Shop\n", srs: "# SRS\nFR-001\n", openItems: "" });
  assert.equal(opens[0].stamp, "20261210T170000Z");
});

test("the closure step gives the run what load_closure_workspace returns, and checks the report against every other file", async () => {
  const gh = github();
  const findings = "### F-001 Slow approvals\n- Status: open\n";
  const { load, calls } = loader({ [`${ROOT}/findings.md`]: findings, [`${DOCS}/closure-report.md`]: "# Old report\n" }, { project: { id: PROJECT, status: "active" } });
  const opens = [];
  const adapter = documentStepAdapter(closureStep({ load, open: async (_client, input) => (opens.push(input), { number: 40, card: { text: "Closure card" } }) }), deps(gh));
  const inputs = await adapter.inputs(run({ stage: "closure" }));
  assert.equal(calls[0].headRef, "main");
  const told = JSON.parse(inputs.files.find((file) => file.path === "karant/load_closure_workspace.json").content);
  assert.deepEqual(told.findings, [{ id: "F-001", title: "Slow approvals", status: "open" }]);
  assert.equal(told.reportPath, `${DOCS}/closure-report.md`);
  assert.ok(Array.isArray(told.baselines) && Array.isArray(told.handover));
  assert.ok(!adapter.writable(run({ stage: "closure" })).includes("karant/load_closure_workspace.json"), "what karant.ai tells the run is never written back");

  const problems = await adapter.check(run({ stage: "closure" }), [{ path: `${DOCS}/closure-report.md`, content: "# Closure\n" }]);
  assert.ok(problems.some((problem) => /## Outcome/.test(problem)), "validate_closure's checks run on the reported report");
  await adapter.open(run({ stage: "closure" }), { files: [{ path: `${DOCS}/closure-report.md`, content: "# Closure\n" }], register: [] }, { answered: [] });
  assert.equal(opens[0].report, "# Closure\n");
  assert.equal(opens[0].files[`${DOCS}/closure-report.md`], undefined, "the report is not among the files it is checked against");
  assert.equal(opens[0].files[`${ROOT}/findings.md`], findings);
  assert.equal(opens[0].project.status, "active");
});

test("each document step's tools have a line in the run's tool table, and its company knowledge is packaged", async () => {
  for (const agent of ["project-planner", "planning", "closure"]) {
    const guide = stepRunGuide(agent, agent === "project-planner" ? "project-plan" : agent);
    for (const tool of STEP_TOOLS[agent]) assert.match(guide, new RegExp(`\\| \`${tool}\` \\| \\S`), `${agent}: ${tool}`);
    assert.doesNotMatch(guide, /undefined/);
    assert.ok((await stepKnowledge(agent))?.length > 0, `${agent}'s knowledge`);
  }
  assert.match(stepRunGuide("closure", "closure"), /karant\/load_closure_workspace\.json/);
  assert.match(stepRunGuide("planning", "planning"), /\| `create_github_issues` \| Not for this run/);
  const platform = await read("lib/step-platform.ts");
  for (const wired of ['"project-plan": documentStepAdapter(planStep({ approvers: planApprovers }), deps)', "planning: documentStepAdapter(planningStep(), deps)", "closure: documentStepAdapter(closureStep({ findingsOf: (projectId: string) => store.projectFindings(projectId) }), deps)"]) assert.ok(platform.includes(wired), wired);
});
