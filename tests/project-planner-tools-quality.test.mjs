// Edge cases and refusals behind the project-planner phase agent's tools:
// validate_project_plan (lib/project-plan-validate.mjs), load_plan_workspace
// (lib/project-files.mjs) and get_pr_status (getPullRequestStatus in
// lib/github.mjs). The happy paths and the fixture-driven checks are in
// tests/project-plan-validate.test.mjs and tests/project-files.test.mjs.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { sha256Bytes } from "../lib/baseline.mjs";
import { GithubClient, getPullRequestStatus } from "../lib/github.mjs";
import {
  classifyRef,
  loadApprovedPlan,
  loadProjectFiles,
  mergeMatchesBaseline,
  writeLoadedFiles,
} from "../lib/project-files.mjs";
import { PLAN_SECTIONS, parsePlanElicitation, validateProjectPlan } from "../lib/project-plan-validate.mjs";

const APPROVER = "U0CFRUV378D";

// ---------------------------------------------------------------------------
// A plan that passes validation, built section by section so one test can
// replace a single section.

const TOR = [
  "## 3.1 In Scope",
  "- IS-001 Publish a weekly note",
  "- IS-002 Record the decision",
  "## 3.2 Out of Scope",
  "- OS-001 External customer billing stays outside this work",
].join("\n");

const SECTIONS = {
  "1. About this plan": [
    "**Status:** draft",
    "",
    "| Version | Date | Agreed by (team) | What changed |",
    "| --- | --- | --- | --- |",
    "| 1 | 2026-11-14 | delivery team | First plan |",
  ].join("\n"),
  "2. Scope": "- **In scope:** IS-001, IS-002\n- **Out of scope:** OS-001",
  "3. How we will work together": [
    "We use a weekly Specification → Research → Prototype cycle.",
    "We complete at least one complete cycle per week.",
    "Evidence is evidence referenced from the Design Prototype.",
    "The end-of-cycle two questions use a requirements-gap route and a design-gap route.",
    "The TOR is never changed. A change to the TOR means a new project.",
  ].join("\n"),
  "4. Planned work": [
    "| Cycle | Week starting | Scope (IS-nnn) | Specification aim | Research question | Prototype aim |",
    "| --- | --- | --- | --- | --- | --- |",
    "| I-001 | 2026-11-16 | IS-001, IS-002 | Write the note | Which format | A one-page sample |",
  ].join("\n"),
  "5. Economic evaluation": [
    "| Cycle | Scope (IS-nnn) | Work required | Suggested duration | Final person-days (human) |",
    "| --- | --- | --- | --- | --- |",
    "| I-001 | IS-001 | Draft the note | 2 days suggestion | 3 |",
    "",
    "- Name: Delivery lead",
    "- Date: 2026-11-14",
  ].join("\n"),
  "6. Risks": [
    "| ID | Risk | Internal or external | Scope affected | What we will do | Owner |",
    "| --- | --- | --- | --- | --- | --- |",
    "| R-001 | A week slips | internal | IS-001 | Replan the next week | delivery lead |",
  ].join("\n"),
  "7. Documents we will produce": [
    "| Document | What it is for | Standard / reference | Status |",
    "| --- | --- | --- | --- |",
    "| Terms of Reference | Agreed scope | WP-PS-SOW-01 | agreed |",
    "| Requirements specification | What will be built | SRS | not yet |",
    "| Design and Design Prototype | Evidence | WP-SA-PT-01 | not yet |",
  ].join("\n"),
};

function planText(overrides = {}, order = PLAN_SECTIONS) {
  const sections = { ...SECTIONS, ...overrides };
  return order.map((title) => `## ${title}\n\n${sections[title]}`).join("\n\n");
}

function pelEntry(id, fields) {
  return [`## ${id}`, "", ...Object.entries(fields).map(([name, value]) => `${name}: ${value}`), ""].join("\n");
}

const FINAL_APPROVED = pelEntry("PEL-001", {
  field: "s5.work.I-001.final",
  value: "3",
  responder: APPROVER,
  resolution: "approved",
});

function validate({ plan = planText(), tor = TOR, elicitationLog = FINAL_APPROVED, approverIds = [APPROVER] } = {}) {
  return validateProjectPlan({ plan, tor, elicitationLog, approverIds });
}

test("the base plan of this file passes, so each refusal below is caused by its own change", () => {
  assert.deepEqual(validate().errors, []);
});

// ---------------------------------------------------------------------------
// validateProjectPlan: empty and missing input

test("validateProjectPlan with no input at all refuses with every section missing and does not throw", () => {
  for (const input of [undefined, {}, { plan: "", tor: "", elicitationLog: "" }, { plan: null, tor: null, elicitationLog: null }]) {
    const result = validateProjectPlan(input);
    assert.equal(result.ok, false);
    assert.deepEqual(
      result.errors,
      PLAN_SECTIONS.map((title) => `missing section: ${title}`),
      "an absent section adds no section-specific errors on top of 'missing section'",
    );
    assert.deepEqual(result.details, []);
  }
});

test("a missing TOR makes every in-scope id the plan cites unknown", () => {
  const result = validate({ tor: "" });
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes("§2 cites unknown IS-001"), result.errors.join("\n"));
  assert.ok(result.errors.includes("§2 cites unknown IS-002"));
});

test("§2 citing an IS id the TOR does not have is refused, and the TOR's own ids are not", () => {
  const errors = validate({ plan: planText({ "2. Scope": "- **In scope:** IS-001, IS-002, IS-009\n- **Out of scope:** OS-001" }) }).errors;
  assert.deepEqual(errors, ["§2 cites unknown IS-009"]);
});

test("a section heading counts only as '## <title>' on its own line", () => {
  for (const heading of ["### 6. Risks", "## 6. Risks (to review)", "## 6 Risks", " ## 6. Risks"]) {
    const plan = planText().replace("## 6. Risks", heading);
    assert.ok(validate({ plan }).errors.includes("missing section: 6. Risks"), heading);
  }
});

test("sections in the wrong order are refused by name", () => {
  const order = [...PLAN_SECTIONS];
  [order[4], order[5]] = [order[5], order[4]];
  assert.deepEqual(validate({ plan: planText({}, order) }).errors, ["section out of order: 6. Risks"]);
});

// ---------------------------------------------------------------------------
// validateProjectPlan: approvers and the elicitation log

test("with an empty approver list no final figure can be approved", () => {
  const result = validate({ approverIds: [] });
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes("final figure without matching PEL answer"), result.errors.join("\n"));
  assert.ok(result.details.some((detail) => detail.startsWith('I-001: final cell "3" needs a PEL entry')));
});

test("a malformed elicitation log never satisfies a final figure and never throws", () => {
  for (const log of [
    "PEL-001 field: s5.work.I-001.final value: 3 resolution: approved", // no heading
    "### PEL-001\nfield: s5.work.I-001.final\nvalue: 3\nresponder: U0CFRUV378D\nresolution: approved", // wrong level
    "## PEL-1\nfield: s5.work.I-001.final\nvalue: 3\nresponder: U0CFRUV378D\nresolution: approved", // id not 3 digits
    "## PEL-001\n", // heading and nothing else
    "not a log at all",
  ]) {
    const result = validate({ elicitationLog: log });
    assert.ok(result.errors.includes("final figure without matching PEL answer"), log);
  }
});

test("an approved answer for another cycle, or one marked only as input, does not satisfy a final figure", () => {
  const otherCycle = FINAL_APPROVED.replace("s5.work.I-001.final", "s5.work.I-002.final");
  assert.ok(validate({ elicitationLog: otherCycle }).errors.includes("final figure without matching PEL answer"));
  const input = FINAL_APPROVED.replace("resolution: approved", "resolution: input");
  // Reported as "from a non-approver" even though the responder is one: the
  // message covers any answer logged as input only.
  assert.ok(validate({ elicitationLog: input }).errors.includes("PEL answer from a non-approver cannot satisfy a final figure"));
});

test("the PEL resolution is read case-insensitively", () => {
  assert.deepEqual(validate({ elicitationLog: FINAL_APPROVED.replace("approved", "Approved") }).errors, []);
});

test("one PEL entry's fields never fill in another entry's missing fields", () => {
  // Each entry stands alone: an approval with no figure, no responder or no
  // resolution must not borrow them from the entry logged after it.
  const later = pelEntry("PEL-002", {
    field: "s5.work.total.final",
    value: "3",
    responder: APPROVER,
    resolution: "approved",
  });
  const noValue = pelEntry("PEL-001", { field: "s5.work.I-001.final", responder: APPROVER, resolution: "approved" });
  const noResponder = pelEntry("PEL-001", { field: "s5.work.I-001.final", value: "3", resolution: "approved" });
  const noResolution = pelEntry("PEL-001", { field: "s5.work.I-001.final", value: "3", responder: APPROVER });
  for (const first of [noValue, noResponder, noResolution]) {
    const log = `${first}\n${later}`;
    assert.ok(validate({ elicitationLog: log }).errors.includes("final figure without matching PEL answer"), first);
  }
  const [item] = parsePlanElicitation(`${noValue}\n${later}`);
  assert.equal(item.value, null);
});

test("parsePlanElicitation reads each entry's fields and lowercases the resolution", () => {
  const log = [
    "# Plan elicitation log",
    "",
    pelEntry("PEL-001", { field: "s5.work.I-001.final", value: "3", responder: APPROVER, resolution: "APPROVED" }),
    pelEntry("PEL-002", { field: "s6.risks", value: "none identified", responder: "UOTHER123", resolution: "input" }),
  ].join("\n");
  const items = parsePlanElicitation(log);
  assert.deepEqual(
    items.map(({ id, field, value, responder, resolution }) => ({ id, field, value, responder, resolution })),
    [
      { id: "PEL-001", field: "s5.work.I-001.final", value: "3", responder: APPROVER, resolution: "approved" },
      { id: "PEL-002", field: "s6.risks", value: "none identified", responder: "UOTHER123", resolution: "input" },
    ],
  );
  assert.deepEqual(parsePlanElicitation(""), []);
  assert.deepEqual(parsePlanElicitation(null), []);
});

// ---------------------------------------------------------------------------
// validateProjectPlan: section rules not covered elsewhere

test("'none identified' risks pass only with an approved s6.risks answer", () => {
  const plan = planText({ "6. Risks": "None identified." });
  assert.ok(validate({ plan }).errors.includes("empty §6 without confirmed none"));
  const confirmed = `${FINAL_APPROVED}\n${pelEntry("PEL-002", { field: "s6.risks", value: "none", responder: APPROVER, resolution: "approved" })}`;
  assert.deepEqual(validate({ plan, elicitationLog: confirmed }).errors, []);
  const inputOnly = confirmed.replace(/resolution: approved\n*$/, "resolution: input\n");
  assert.ok(validate({ plan, elicitationLog: inputOnly }).errors.includes("empty §6 without confirmed none"));
});

test("an OS id in a §4 cycle row or a §5 effort row is refused as in-scope", () => {
  const planned = SECTIONS["4. Planned work"].replace("IS-001, IS-002 |", "IS-001, IS-002, OS-001 |");
  assert.ok(validate({ plan: planText({ "4. Planned work": planned }) }).errors.includes("OS id as in-scope: OS-001"));
  const economics = SECTIONS["5. Economic evaluation"].replace("| I-001 | IS-001 |", "| I-001 | IS-001, OS-001 |");
  assert.ok(validate({ plan: planText({ "5. Economic evaluation": economics }) }).errors.includes("OS id as in-scope: OS-001"));
});

test("a final cell still to be agreed, a dash or a template placeholder is not a final figure", () => {
  for (const cell of ["—", "-", "to be agreed", "{final}"]) {
    const economics = [
      "| Cycle | Scope | Work | Suggested | Final |",
      "| --- | --- | --- | --- | --- |",
      `| I-001 | IS-001 | Draft | — | ${cell} |`,
    ].join("\n");
    assert.deepEqual(validate({ plan: planText({ "5. Economic evaluation": economics }), elicitationLog: "" }).errors, [], cell);
  }
});

test("§1 refuses a status other than draft or agreed, a missing version history, and a Slack id or bot as approver", () => {
  const about = SECTIONS["1. About this plan"];
  assert.ok(validate({ plan: planText({ "1. About this plan": about.replace("draft", "final") }) }).errors.includes("§1 status must be draft or agreed"));
  assert.deepEqual(validate({ plan: planText({ "1. About this plan": about.replace("draft", "agreed") }) }).errors, []);
  assert.ok(validate({ plan: planText({ "1. About this plan": "**Status:** draft" }) }).errors.includes("§1 version history is missing"));
  for (const agreedBy of ["U0ABC1234", "karant bot"]) {
    const plan = planText({ "1. About this plan": about.replace("| delivery team |", `| ${agreedBy} |`) });
    assert.ok(validate({ plan }).errors.includes("§1 agreed-by cell contains a Slack id or bot"), agreedBy);
  }
});

test("each factory term is refused with its line number, and ordinary words that contain one are not", () => {
  const terms = [
    ["See project.yaml.", "project.yaml"],
    ["Raised in PR #12.", "PR #"],
    ["Eve drafted it.", "Eve"],
    ["The gate card shows it.", "gate card"],
    ["Answered in PEL-001.", "EL-/TEL-/PEL-"],
    [`Merged as ${"a".repeat(40)}.`, "merge commit SHA"],
    ["Work on project-plan/demo.", "branch prefix"],
    ["The project planner agent wrote it.", "agent name"],
  ];
  for (const [sentence, label] of terms) {
    const plan = planText({ "3. How we will work together": `${SECTIONS["3. How we will work together"]}\n${sentence}` });
    const line = plan.split("\n").indexOf(sentence) + 1;
    assert.ok(validate({ plan }).errors.includes(`factory term on line ${line}: ${label}`), sentence);
  }
  const plain = planText({ "3. How we will work together": `${SECTIONS["3. How we will work together"]}\nWe meet every evening; Steve reviews.` });
  assert.deepEqual(validate({ plan: plain }).errors, []);
});

// ---------------------------------------------------------------------------
// project-files: refs, loading and writing into the sandbox

test("classifyRef refuses anything that is not a pull number, a full commit SHA or a plain branch name", () => {
  for (const ref of [undefined, null, 7, "", "pull/01", "/main", "main/", "a//b", "a..b", "main branch", "main;rm", "~1"]) {
    assert.deepEqual(classifyRef(ref), { ok: false, reason: "ref-not-found" }, String(ref));
  }
  assert.deepEqual(classifyRef(" pull/12 "), { ok: true, kind: "pull", pullNumber: 12 });
  assert.deepEqual(classifyRef("A".repeat(40)), { ok: true, kind: "commit", sha: "a".repeat(40) });
  assert.deepEqual(classifyRef("project-plan/demo/20261228T000000Z"), {
    ok: true,
    kind: "branch",
    branch: "project-plan/demo/20261228T000000Z",
  });
  assert.equal(classifyRef("pull/x").kind, "branch", "only pull/<number> reads as a pull request");
  assert.equal(classifyRef("a".repeat(39)).kind, "branch", "a short SHA is read as a branch name, never as a commit");
});

const PROJECT = "p1-new-format";
const HEAD = "c".repeat(40);
const TOR_MERGE = "a".repeat(40);
const PLAN_MERGE = "9".repeat(40);
const YAML_PATH = `projects/${PROJECT}/project.yaml`;
const TOR_PATH = `projects/${PROJECT}/docs/tor.md`;
const PLAN_PATH = `projects/${PROJECT}/docs/project-plan.md`;
const actor = { projectId: PROJECT, userId: APPROVER, allowedUserIds: [APPROVER] };

function projectYaml({ planStatus = "approved", planSha256 = "0".repeat(64) } = {}) {
  const approved = planStatus === "approved";
  return `id: ${PROJECT}
title: Plan fixture
status: active
tor:
  path: docs/tor.md
  status: approved
  pullRequest: 3
  branch: null
  baseline:
    mergeCommit: ${TOR_MERGE}
    approvedAt: "2026-11-14T08:00:00.000Z"
    approvedBy: "slack:T0TEAM:${APPROVER}"
    sha256: 35121d55f8985c22d355e53725154c5513d775b112f35b098b8f800c9d33457e
projectPlan:
  path: docs/project-plan.md
  status: ${planStatus}
  pullRequest: ${approved ? 5 : "null"}
  branch: null
  baseline:
    mergeCommit: ${approved ? PLAN_MERGE : "null"}
    approvedAt: ${approved ? '"2026-11-15T08:00:00.000Z"' : "null"}
    approvedBy: ${approved ? `"slack:T0TEAM:${APPROVER}"` : "null"}
    sha256: ${approved ? planSha256 : "null"}
authorization:
  allowedSlackUserIds:
    - ${APPROVER}
`;
}

function fakeRepo({ branches = { main: HEAD }, filesBySha = {}, tree = null } = {}) {
  const calls = [];
  const respond = (body, status = 200) => ({ ok: status < 300, status, statusText: "", text: async () => JSON.stringify(body) });
  const fetchImpl = async (url) => {
    const parsed = new URL(url);
    const { pathname } = parsed;
    calls.push(pathname);
    if (pathname === "/repos/o/r") return respond({ default_branch: "main" });
    if (pathname.startsWith("/repos/o/r/git/ref/heads/")) {
      const sha = branches[decodeURIComponent(pathname.slice("/repos/o/r/git/ref/heads/".length))];
      return sha ? respond({ object: { sha } }) : respond({ message: "Not Found" }, 404);
    }
    if (pathname.includes("/git/trees/")) {
      const files = filesBySha[pathname.split("/git/trees/")[1]];
      if (!files) return respond({ message: "Not Found" }, 404);
      return respond(tree ?? { truncated: false, tree: Object.keys(files).map((path) => ({ path, type: "blob" })) });
    }
    if (pathname.includes("/contents/")) {
      const text = filesBySha[parsed.searchParams.get("ref")]?.[decodeURIComponent(pathname.split("/contents/")[1])];
      if (text == null) return respond({ message: "Not Found" }, 404);
      return respond({ encoding: "base64", content: Buffer.from(text).toString("base64") });
    }
    return respond({ message: `unhandled ${pathname}` }, 500);
  };
  return { client: new GithubClient({ fetchImpl, token: "test-token", owner: "o", repo: "r" }), calls };
}

test("loadProjectFiles stops on an unreadable ref before reading any file", async () => {
  const bad = fakeRepo();
  const refused = await loadProjectFiles(bad.client, { ...actor, ref: "../main" });
  assert.equal(refused.stop, true);
  assert.equal(refused.reason, "ref-not-found");
  assert.deepEqual(bad.calls, [], "a malformed ref makes no GitHub request");
  const unknown = await loadProjectFiles(fakeRepo().client, { ...actor, ref: "no-such-branch" });
  assert.equal(unknown.reason, "ref-not-found");
  assert.deepEqual(unknown.files, {});
});

test("loadProjectFiles stops when project.yaml is missing, invalid UTF-8, or the tree is truncated", async () => {
  const yaml = projectYaml();
  const missing = await loadProjectFiles(fakeRepo({ filesBySha: { [HEAD]: { [TOR_PATH]: "tor\n" } } }).client, { ...actor, ref: "main" });
  assert.equal(missing.reason, "project-not-found");

  const notUtf8 = await loadProjectFiles(
    fakeRepo({ filesBySha: { [HEAD]: { [YAML_PATH]: yaml, [TOR_PATH]: Buffer.from([0xff, 0xfe, 0x00]) } } }).client,
    { ...actor, ref: "main" },
  );
  assert.equal(notUtf8.reason, "not-utf8");
  assert.deepEqual(notUtf8.files, {});

  const truncated = await loadProjectFiles(
    fakeRepo({ filesBySha: { [HEAD]: { [YAML_PATH]: yaml } }, tree: { truncated: true, tree: [] } }).client,
    { ...actor, ref: "main" },
  );
  assert.equal(truncated.reason, "tree-truncated");
});

test("loadProjectFiles loads only this project's blobs from the tree", async () => {
  const { client } = fakeRepo({
    filesBySha: {
      [HEAD]: {
        [YAML_PATH]: projectYaml(),
        [TOR_PATH]: "tor\n",
        "projects/p1-new-format-2/docs/tor.md": "a sibling project with the same prefix\n",
        "README.md": "platform file\n",
      },
    },
  });
  const loaded = await loadProjectFiles(client, { ...actor, ref: "main" });
  assert.equal(loaded.stop, false, loaded.reason);
  assert.deepEqual(Object.keys(loaded.files).sort(), [TOR_PATH, YAML_PATH]);
});

async function planRepo({ planAtHead, planAtMerge, recordedSha256 = sha256Bytes(Buffer.from(planAtMerge)), planStatus } = {}) {
  const tor = await readFile(new URL("../fixtures/test/p1-new-format/docs/tor.md", import.meta.url));
  const yaml = projectYaml({ planStatus, planSha256: recordedSha256 });
  return fakeRepo({
    filesBySha: {
      [HEAD]: { [YAML_PATH]: yaml, [TOR_PATH]: tor, ...(planAtHead == null ? {} : { [PLAN_PATH]: planAtHead }) },
      [TOR_MERGE]: { [TOR_PATH]: tor },
      [PLAN_MERGE]: { [PLAN_PATH]: planAtMerge },
    },
  }).client;
}

test("loadApprovedPlan loads an approved plan whose bytes match at HEAD and at the merge commit", async () => {
  const plan = "## 1. About this plan\n\nStatus: agreed\n";
  const loaded = await loadApprovedPlan(await planRepo({ planAtHead: plan, planAtMerge: plan }), actor);
  assert.equal(loaded.stop, false, loaded.reason);
  assert.equal(loaded.paused, false);
  assert.equal(loaded.documentPath, PLAN_PATH);
  assert.equal(loaded.documentText, plan);
  assert.equal(loaded.files[PLAN_PATH], plan);
});

test("loadApprovedPlan pauses, without stopping or handing back files, when the plan changed after approval", async () => {
  // load_plan_workspace writes plan.files into the sandbox; a paused plan
  // must not overwrite the workspace with the changed text.
  const plan = "## 1. About this plan\n\nStatus: agreed\n";
  for (const repo of [
    await planRepo({ planAtHead: `${plan}edited after approval\n`, planAtMerge: plan }),
    await planRepo({ planAtHead: plan, planAtMerge: plan, recordedSha256: "1".repeat(64) }),
  ]) {
    const loaded = await loadApprovedPlan(repo, actor);
    assert.equal(loaded.paused, true);
    assert.equal(loaded.stop, false);
    assert.equal(loaded.denied, false);
    assert.equal(loaded.reason, "projectPlan-hash-mismatch");
    assert.equal(loaded.files, undefined);
  }
});

test("loadApprovedPlan stops, not pauses, when the plan is not approved or the actor is not allowed", async () => {
  const plan = "draft\n";
  const notApproved = await loadApprovedPlan(await planRepo({ planAtHead: plan, planAtMerge: plan, planStatus: "none" }), actor);
  assert.equal(notApproved.stop, true);
  assert.equal(notApproved.paused, false);
  assert.equal(notApproved.reason, "projectPlan-not-approved");

  const denied = await loadApprovedPlan(await planRepo({ planAtHead: plan, planAtMerge: plan }), { ...actor, userId: "UOTHER123" });
  assert.equal(denied.denied, true);
  assert.equal(denied.paused, false);
});

test("mergeMatchesBaseline refuses a projectPlan merge without text or without a recorded approval date", () => {
  const atMerge = { text: "plan\n", sha256: "x" };
  assert.equal(mergeMatchesBaseline("projectPlan", atMerge, "y", {}), false);
  assert.equal(mergeMatchesBaseline("projectPlan", atMerge, "y", { projectPlan: { baseline: { approvedAt: "" } } }), false);
  assert.equal(mergeMatchesBaseline("projectPlan", { sha256: "x" }, "y", { projectPlan: { baseline: { approvedAt: "2026-11-15" } } }), false);
  assert.equal(mergeMatchesBaseline("projectPlan", atMerge, "x", {}), true, "an exact hash match needs no approval date");
});

test("writeLoadedFiles writes new and unchanged files, treats an unreadable file as new, and keeps a changed one", async () => {
  const existing = { "a.md": "same\n", "b.md": "edited in the sandbox\n" };
  const written = {};
  const sandbox = {
    async readTextFile({ path }) {
      if (path === "c.md") throw new Error("ENOENT");
      return existing[path] ?? null;
    },
    async writeTextFile({ path, content }) {
      written[path] = content;
    },
  };
  const conflict = await writeLoadedFiles(sandbox, { "a.md": "same\n", "b.md": "from GitHub\n", "c.md": "new\n", "d.md": "new\n" });
  assert.deepEqual(conflict, ["b.md"]);
  assert.deepEqual(written, { "a.md": "same\n", "c.md": "new\n", "d.md": "new\n" });
  assert.deepEqual(await writeLoadedFiles(sandbox, undefined), []);
});

// ---------------------------------------------------------------------------
// get_pr_status

function prClient(responses) {
  const paths = [];
  return {
    owner: "o",
    repo: "r",
    paths,
    async request(method, path) {
      assert.equal(method, "GET", "get_pr_status only reads");
      paths.push(path);
      return responses[path.split("/repos/o/r")[1]];
    },
  };
}

test("getPullRequestStatus reports an open pull request with nulls, not undefined, for what it lacks", async () => {
  const client = prClient({
    "/pulls/7": { number: 7, state: "open", html_url: "https://example.test/pr/7" },
    "/pulls/7/reviews": [
      { state: "CHANGES_REQUESTED", body: "Split cycle I-002." },
      { state: "CHANGES_REQUESTED", body: "" },
      { state: "APPROVED", body: "fine" },
    ],
    "/pulls/7/comments": [{ body: "line note" }, { body: null }],
    "/issues/7/comments": [{ body: "general note" }],
  });
  const status = await getPullRequestStatus(client, 7);
  assert.deepEqual(status, {
    number: 7,
    state: "open",
    merged: false,
    mergeCommitSha: null,
    url: "https://example.test/pr/7",
    headSha: null,
    headRef: null,
    baseSha: null,
    mergedBy: null,
    body: "",
    requestedChanges: ["Split cycle I-002."],
    comments: ["line note", "general note"],
  });
  assert.equal(client.paths.length, 4);
});

test("getPullRequestStatus counts a pull request as merged only when GitHub says merged: true", async () => {
  for (const merged of [true, "true", 1, null]) {
    const client = prClient({
      "/pulls/8": { number: 8, state: "closed", merged, merge_commit_sha: "b".repeat(40), merged_by: { login: "owner" } },
      "/pulls/8/reviews": [],
      "/pulls/8/comments": [],
      "/issues/8/comments": [],
    });
    const status = await getPullRequestStatus(client, 8);
    assert.equal(status.merged, merged === true, String(merged));
    assert.equal(status.mergeCommitSha, "b".repeat(40));
    assert.equal(status.mergedBy, "owner");
  }
});
