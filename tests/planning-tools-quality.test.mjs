// Behaviour pins for the planning phase agent's tools
// (agents/planning/agent/tools/*.ts). The tools are TypeScript and cannot be
// imported here, so these tests drive the lib functions the tools call:
// validate_feature_issues / create_github_issues -> lib/issues-validate.mjs,
// create_issue_plan_pull_request -> lib/planning-draft.mjs,
// get_pr_status / record_planning_baseline -> lib/github.mjs,
// load_approved_architecture -> lib/project-files.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { getPullRequestStatus, recordApprovedBaseline } from "../lib/github.mjs";
import { parseIssues, planGithubIssueWrites, validateFeatureIssues } from "../lib/issues-validate.mjs";
import { openIssuePlanDraft, planningGateSummary } from "../lib/planning-draft.mjs";
import { loadApprovedArchitecture } from "../lib/project-files.mjs";

const ARCHITECTURE = `# Architecture

### C-001 Task store

### C-002 Status board
`;

function issue(id, fields) {
  return [`## ${id}`, "", ...Object.entries(fields).map(([name, value]) => `${name}: ${value}`), ""].join("\n");
}

const ISS_001 = { Title: "Create tasks", Source: "C-001", Requirements: "FR-001", Depends: "none", Acceptance: "A task is saved." };
const ISS_002 = { Title: "Move tasks", Source: "C-002", Requirements: "FR-002", Depends: "ISS-001", Acceptance: "A task moves to Done." };
const VALID = issue("ISS-001", ISS_001) + "\n" + issue("ISS-002", ISS_002);

function validate(issuesMarkdown, extra = {}) {
  return validateFeatureIssues({ issuesMarkdown, architecture: ARCHITECTURE, ...extra });
}

// A GitHub client that answers nothing: any request fails the test, so a
// refusal is proven to happen before the first network call.
function silentClient() {
  const calls = [];
  return {
    calls,
    client: {
      owner: "o",
      repo: "r",
      identity: { botLogin: "factory[bot]", kind: "app", label: "factory" },
      async request(method, path) {
        calls.push(`${method} ${path}`);
        throw new Error(`unexpected GitHub request: ${method} ${path}`);
      },
    },
  };
}

// A GitHub client that answers the pull request reads made by
// getPullRequestStatus and the comment read made by recordApprovedBaseline.
function pullClient({ pull, reviews = [], reviewComments = [], issueComments = [] }) {
  const calls = [];
  const routes = {
    "/repos/o/r/pulls/7": pull,
    "/repos/o/r/pulls/7/reviews": reviews,
    "/repos/o/r/pulls/7/comments": reviewComments,
    "/repos/o/r/issues/7/comments": issueComments,
  };
  return {
    calls,
    client: {
      owner: "o",
      repo: "r",
      identity: { botLogin: "factory[bot]", kind: "app", label: "factory" },
      async request(method, path) {
        calls.push(`${method} ${path}`);
        if (method === "GET" && Object.hasOwn(routes, path)) return routes[path];
        throw new Error(`unexpected GitHub request: ${method} ${path}`);
      },
    },
  };
}

// --- validate_feature_issues: lib/issues-validate.mjs -----------------------

test("an empty plan against a declared architecture also names every component left unbuilt", () => {
  assert.deepEqual(validate("").errors, ["no ISS-nnn issues were found", "no issue builds component C-001", "no issue builds component C-002"]);
});

test("a plan with no feature-issue text fails with 'no ISS-nnn issues were found' and an empty build order", () => {
  const noArchitecture = { architecture: "" };
  for (const result of [validateFeatureIssues({}), validate("", noArchitecture), validate("# Feature issues\n\nNothing planned yet.\n", noArchitecture)]) {
    assert.equal(result.ok, false);
    assert.deepEqual(result.errors, ["no ISS-nnn issues were found"]);
    assert.deepEqual(result.order, []);
    assert.deepEqual(result.issues, []);
  }
});

test("only headings of the exact form '## ISS-nnn' start an issue", () => {
  const malformed = ["## ISS-1", "## ISS-0001", "## iss-001", "### ISS-001", "## ISS-001 Create tasks", "##ISS-001"]
    .map((heading) => `${heading}\n\nTitle: x\n`)
    .join("\n");
  assert.deepEqual(parseIssues(malformed), []);
  assert.deepEqual(parseIssues("## ISS-001   \n\nTitle: x\n").map((parsed) => parsed.id), ["ISS-001"]);
});

test("a repeated issue id is reported as a duplicate", () => {
  const result = validate(VALID + "\n" + issue("ISS-001", { ...ISS_001, Title: "Create tasks again" }));
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes("duplicate issue id: ISS-001"), result.errors.join("\n"));
});

test("an issue without Title, Acceptance or a component Source is reported field by field", () => {
  const bare = issue("ISS-001", { Requirements: "FR-001", Depends: "none" });
  const result = validateFeatureIssues({ issuesMarkdown: bare, architecture: "" });
  assert.deepEqual(result.errors, [
    "ISS-001 is missing a Title",
    "ISS-001 is missing Acceptance",
    "ISS-001 is missing a component Source",
  ]);
});

test("a Source that names no C-nnn id counts as missing, and an undeclared C-nnn is unknown", () => {
  const prose = validate(issue("ISS-001", { ...ISS_001, Source: "the task store" }) + "\n" + issue("ISS-002", ISS_002));
  assert.ok(prose.errors.includes("ISS-001 is missing a component Source"), prose.errors.join("\n"));
  const ghost = validate(issue("ISS-001", { ...ISS_001, Source: "C-001, C-009" }) + "\n" + issue("ISS-002", ISS_002));
  assert.deepEqual(ghost.errors, ["ISS-001 cites unknown component C-009"]);
});

test("an issue's fields stay inside its own block and do not leak into the next issue", () => {
  const { Title, ...noTitle } = ISS_002;
  const result = validate(issue("ISS-001", ISS_001) + "\n" + issue("ISS-002", noTitle));
  assert.deepEqual(result.errors, ["ISS-002 is missing a Title"]);
});

test("an empty field is missing, never filled from the line under it", () => {
  const blanks = "## ISS-001\n\nTitle:\nSource: C-001\nRequirements: FR-001\nDepends:\nAcceptance: ISS-002 has landed.\n\n" + issue("ISS-002", { ...ISS_002, Depends: "none" });
  const [first] = parseIssues(blanks);
  assert.equal(first.title, null);
  assert.deepEqual(first.depends, []);
  assert.ok(validate(blanks).errors.includes("ISS-001 is missing a Title"));
});

test("fields may be written as '-' or '*' list items and in any letter case", () => {
  const listed = "## ISS-001\n\n- Title: Create tasks\n* source: C-001\n- REQUIREMENTS: FR-001\n- Depends: None\n- Acceptance: A task is saved.\n\n" + issue("ISS-002", ISS_002);
  const result = validate(listed);
  assert.equal(result.ok, true, result.errors.join("\n"));
  assert.equal(result.issues[0].title, "Create tasks");
  assert.deepEqual(result.issues[0].depends, []);
});

test("requirement ids are checked against the SRS only when an SRS is given", () => {
  const ghost = issue("ISS-001", { ...ISS_001, Requirements: "FR-099" }) + "\n" + issue("ISS-002", ISS_002);
  assert.equal(validate(ghost).ok, true);
  const prose = issue("ISS-001", { ...ISS_001, Requirements: "the create story" }) + "\n" + issue("ISS-002", ISS_002);
  assert.deepEqual(validate(prose).errors, ["ISS-001 is missing Requirements (FR-nnn or NFR-nnn)"]);
});

test("an issue that brings back external customer access is refused", () => {
  const external = issue("ISS-001", { ...ISS_001, Acceptance: "The system shall provide external customer login." }) + "\n" + issue("ISS-002", ISS_002);
  assert.deepEqual(validate(external).errors, ["ISS-001 reintroduces external customer access"]);
});

test("a dependency on an issue that is not in the plan is reported", () => {
  const result = validate(issue("ISS-001", ISS_001) + "\n" + issue("ISS-002", { ...ISS_002, Depends: "ISS-001, ISS-007" }));
  assert.deepEqual(result.errors, ["ISS-002 depends on unknown ISS-007"]);
});

test("an issue that depends on itself is reported and blocks the build order as a cycle", () => {
  const result = validate(issue("ISS-001", { ...ISS_001, Depends: "ISS-001" }) + "\n" + issue("ISS-002", ISS_002));
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes("ISS-001 depends on itself"), result.errors.join("\n"));
  assert.ok(result.errors.includes("dependency cycle among ISS-001, ISS-002"), result.errors.join("\n"));
});

test("the build order puts each dependency before the issue that needs it, whatever the text order", () => {
  const reversed = validate(issue("ISS-002", ISS_002) + "\n" + issue("ISS-001", ISS_001));
  assert.equal(reversed.ok, true, reversed.errors.join("\n"));
  assert.deepEqual(reversed.order, ["ISS-001", "ISS-002"]);
});

test("the validation report says pass or fail and lists every error", () => {
  assert.match(validate(VALID).report, /^# Issue-plan validation report\n\nResult: pass\n\n## Errors\n\n- none\n$/);
  const failed = validate(issue("ISS-001", { ...ISS_001, Depends: "ISS-003" }));
  assert.equal(failed.report.includes("Result: fail"), true);
  for (const error of failed.errors) assert.ok(failed.report.includes(`- ${error}`), error);
});

// --- create_github_issues: lib/issues-validate.mjs --------------------------

test("GitHub issues are refused from a fixture even when the plan pull request is merged", () => {
  assert.deepEqual(planGithubIssueWrites({ fixture: true, merged: false, issues: [] }), {
    ok: false,
    error: "Refusing to create GitHub issues from a fixture.",
  });
});

test("GitHub issues are refused until the plan pull request is merged", () => {
  const { issues } = validate(VALID);
  assert.deepEqual(planGithubIssueWrites({ fixture: false, merged: false, issues }), {
    ok: false,
    error: "Refusing to create GitHub issues before the plan pull request is merged.",
  });
});

test("a merged plan plans one POST per issue, in plan order, titled from the issue", () => {
  const { issues } = validate(VALID);
  const plan = planGithubIssueWrites({ fixture: false, merged: true, issues });
  assert.equal(plan.ok, true);
  assert.deepEqual(plan.requests, [
    { method: "POST", path: "/issues", title: "Create tasks" },
    { method: "POST", path: "/issues", title: "Move tasks" },
  ]);
});

// --- create_issue_plan_pull_request: lib/planning-draft.mjs -----------------

test("an invalid feature-issue plan is refused before any GitHub request", async () => {
  const { client, calls } = silentClient();
  await assert.rejects(
    () => openIssuePlanDraft(client, { projectId: "demo", stamp: "20261130T000000Z", baseBranch: "main", architecture: ARCHITECTURE, issues: "" }),
    /^Error: Refusing to open a feature-issue plan pull request while validation fails: no ISS-nnn issues were found; no issue builds component C-001; no issue builds component C-002$/,
  );
  await assert.rejects(
    () => openIssuePlanDraft(client, { projectId: "demo", stamp: "20261130T000000Z", baseBranch: "main", architecture: ARCHITECTURE, issues: issue("ISS-001", ISS_001) }),
    /no issue builds component C-002/,
  );
  assert.deepEqual(calls, []);
});

test("the planning gate summary counts only declared components that an issue builds", () => {
  const validation = validate(issue("ISS-001", { ...ISS_001, Source: "C-001, C-009" }));
  assert.equal(
    planningGateSummary(validation, ARCHITECTURE),
    ["Validation: fail", "Feature issues: 1", "Components with an issue: 1/2", "Build order: ISS-001"].join("\n"),
  );
  assert.match(planningGateSummary(validate(""), null), /Components with an issue: 0\/0\nBuild order: none$/);
});

// --- get_pr_status: lib/github.mjs ------------------------------------------

test("pull request status counts as merged only when GitHub says merged: true", async () => {
  for (const merged of [false, undefined, "true", 1]) {
    const { client } = pullClient({ pull: { number: 7, state: "closed", merged } });
    assert.equal((await getPullRequestStatus(client, 7)).merged, false, String(merged));
  }
  const { client } = pullClient({ pull: { number: 7, state: "closed", merged: true, merge_commit_sha: "a".repeat(40) } });
  const status = await getPullRequestStatus(client, 7);
  assert.equal(status.merged, true);
  assert.equal(status.mergeCommitSha, "a".repeat(40));
});

test("pull request status keeps only non-empty change requests and comments and only reads", async () => {
  const { client, calls } = pullClient({
    pull: { number: 7, state: "open", head: { sha: "b".repeat(40), ref: "plan/demo/20261130T000000Z" } },
    reviews: [
      { state: "CHANGES_REQUESTED", body: "Split ISS-002." },
      { state: "CHANGES_REQUESTED", body: "" },
      { state: "APPROVED", body: "Looks fine." },
    ],
    reviewComments: [{ body: "line note" }, { body: null }],
    issueComments: [{ body: "thread note" }],
  });
  const status = await getPullRequestStatus(client, 7);
  assert.deepEqual(status.requestedChanges, ["Split ISS-002."]);
  assert.deepEqual(status.comments, ["line note", "thread note"]);
  assert.equal(status.headRef, "plan/demo/20261130T000000Z");
  assert.equal(status.mergeCommitSha, null);
  assert.equal(status.body, "");
  assert.equal(calls.every((call) => call.startsWith("GET ")), true, calls.join("\n"));
});

// --- record_planning_baseline: lib/github.mjs -------------------------------

const RECORD = { projectId: "demo", block: "planning", pullNumber: 7, stamp: "20261130T000000Z", allowedUserIds: ["U0CFRUV378D"] };

test("a planning baseline is refused while the GitHub identity is unresolved, before any request", async () => {
  const { client, calls } = silentClient();
  client.identity = undefined;
  await assert.rejects(() => recordApprovedBaseline(client, RECORD), /GitHub identity is unresolved/);
  assert.deepEqual(calls, []);
});

test("a planning baseline is refused before the plan pull request is merged", async () => {
  const { client, calls } = pullClient({ pull: { number: 7, state: "open", merged: false, head: { sha: "b".repeat(40), ref: "plan/demo/20261130T000000Z" } } });
  await assert.rejects(() => recordApprovedBaseline(client, RECORD), /Refusing to record a .* baseline before the pull request is merged\./);
  assert.equal(calls.some((call) => !call.startsWith("GET ")), false, calls.join("\n"));
});

test("a planning baseline is refused from a merged pull request on another phase's branch", async () => {
  const { client } = pullClient({
    pull: { number: 7, state: "closed", merged: true, merge_commit_sha: "a".repeat(40), head: { sha: "b".repeat(40), ref: "arch/demo/20261130T000000Z" } },
  });
  await assert.rejects(() => recordApprovedBaseline(client, RECORD), /foreign branch/);
});

test("a planning baseline is refused once a recording for the decision is already on the pull request", async () => {
  const pointer = '```json\n{"kind":"factory-recording-opened","pullRequest":8}\n```';
  const { client, calls } = pullClient({ pull: { number: 7 }, issueComments: [{ body: pointer }] });
  await assert.rejects(() => recordApprovedBaseline(client, RECORD), /already opened for this decision/);
  assert.deepEqual(calls, ["GET /repos/o/r/issues/7/comments"]);
});

// --- load_approved_architecture: lib/project-files.mjs ----------------------

test("loading the approved architecture denies a user off the allowlist, and an empty allowlist, before any request", async () => {
  const { client, calls } = silentClient();
  const offList = await loadApprovedArchitecture(client, { projectId: "demo", userId: "U0OTHER", allowedUserIds: ["U0CFRUV378D"] });
  assert.equal(offList.denied, true);
  assert.equal(offList.stop, true);
  assert.equal(offList.fetch, false);
  assert.deepEqual(offList.files, {});
  const nobody = await loadApprovedArchitecture(client, { projectId: "demo", userId: "U0CFRUV378D", allowedUserIds: [] });
  assert.equal(nobody.denied, true);
  assert.match(nobody.reason, /fail-closed/);
  assert.deepEqual(calls, []);
});
