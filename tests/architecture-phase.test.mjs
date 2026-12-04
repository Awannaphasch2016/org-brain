import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { openArchitectureDraft } from "../lib/architecture-draft.mjs";
import { openIssuePlanDraft } from "../lib/planning-draft.mjs";
import { GithubClient } from "../lib/github.mjs";
import { phaseTaskMessage } from "../lib/phase-hop.mjs";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

function draftClient() {
  const state = { pulls: [], closes: [], updates: [], trees: [], commits: [], openPulls: [], heads: {} };
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const fetchImpl = async (url, init = {}) => {
    const method = String(init.method ?? "GET").toUpperCase();
    const { pathname } = new URL(url);
    const body = init.body ? JSON.parse(init.body) : undefined;
    if (method === "GET" && pathname.includes("/git/ref/heads/main")) return json({ object: { sha: "c".repeat(40) } });
    if (method === "GET" && pathname.includes("/git/ref/heads/")) {
      const head = state.heads[decodeURIComponent(pathname.split("/git/ref/heads/")[1])];
      return head ? json({ object: { sha: head } }) : json({ message: "Not Found" }, 404);
    }
    if (method === "GET" && pathname.endsWith("/pulls")) return json(state.openPulls);
    if (method === "GET" && pathname.includes("/git/commits/")) return json({ sha: "c".repeat(40), tree: { sha: "tree-base" } });
    if (method === "GET" && pathname.includes("/contents/")) return json({ message: "Not Found" }, 404);
    if (method === "POST" && pathname.endsWith("/git/blobs")) return json({ sha: "blob" });
    if (method === "POST" && pathname.endsWith("/git/trees")) {
      state.trees.push(body);
      return json({ sha: "tree-new" });
    }
    if (method === "POST" && pathname.endsWith("/git/commits")) {
      state.commits.push(body);
      return json({ sha: "e".repeat(40) });
    }
    if (method === "POST" && pathname.endsWith("/git/refs")) return json({ ref: body.ref, object: { sha: body.sha } });
    if (method === "PATCH" && pathname.includes("/git/refs/heads/")) return json({ object: { sha: body.sha } });
    if (method === "POST" && pathname.endsWith("/pulls")) {
      state.pulls.push(body);
      return json({ html_url: "https://github.com/o/r/pull/101", number: 101, head: { sha: "e".repeat(40) } });
    }
    if (method === "GET" && /\/pulls\/100$/.test(pathname)) return json({ number: 100, state: "open", merged: false, head: { ref: state.oldRef ?? "arch/demo/20261129T000000Z" } });
    if (method === "POST" && pathname.endsWith("/issues/100/comments")) return json({ id: 1 });
    if (method === "PATCH" && /\/pulls\/100$/.test(pathname)) {
      if (body.state === "closed") state.closes.push(100);
      else state.updates.push(body);
      return json({ number: 100 });
    }
    return json({ message: `unhandled ${method} ${pathname}` }, 500);
  };
  return { state, client: new GithubClient({ fetchImpl, token: "t", owner: "o", repo: "r" }) };
}

test("the architecture pull request returns a Phase 4 gate card, and a revision stays in the open pull request (CD-029)", async () => {
  const srs = await read("fixtures/test/p2-approved-srs/srs.md");
  const architecture = await read("fixtures/test/p2-approved-srs/architecture-valid.md");
  const harness = draftClient();
  harness.state.openPulls = [{ number: 100, state: "open", html_url: "https://github.com/o/r/pull/100", head: { ref: "arch/demo/20261129T000000Z", sha: "d".repeat(40) } }];
  harness.state.heads["arch/demo/20261129T000000Z"] = "d".repeat(40);
  const opened = await openArchitectureDraft(harness.client, {
    projectId: "demo",
    stamp: "20261130T000000Z",
    baseBranch: "main",
    srs,
    architecture,
  });
  assert.equal(opened.branch, "arch/demo/20261129T000000Z", "the open pull request's branch, not a new stamp");
  assert.equal(opened.number, 100);
  assert.equal(opened.reused, true);
  assert.equal(harness.state.pulls.length, 0, "no new pull request");
  assert.deepEqual(harness.state.closes, [], "nothing is closed");
  assert.deepEqual(harness.state.commits[0].parents, ["d".repeat(40)], "the revision commits on top of the branch head");
  const actions = opened.card.blocks.find((block) => block.type === "actions");
  assert.match(actions.block_id, /^gate:/);
  assert.deepEqual(actions.elements.map((element) => element.action_id), ["gate:approve", "gate:reject", "gate:revise"]);
  assert.match(JSON.stringify(opened.card), /Components: \d+/);
  assert.match(JSON.stringify(opened.card), /Requirements cited by a component: \d+\/\d+/);
  assert.deepEqual(harness.state.trees[0].tree.map((entry) => entry.path).sort(), [
    "projects/demo/docs/architecture-validation.md",
    "projects/demo/docs/architecture.md",
  ]);
});

test("a failing architecture never opens a pull request", async () => {
  const harness = draftClient();
  await assert.rejects(
    () => openArchitectureDraft(harness.client, {
      projectId: "demo",
      stamp: "20261130T000000Z",
      baseBranch: "main",
      srs: "# SRS\n",
      architecture: "# Introduction\n",
    }),
    /validation fails/,
  );
  assert.equal(harness.state.pulls.length, 0);
});

test("the hopped architecture session loads the approved SRS first", async () => {
  assert.match(phaseTaskMessage({ agent: "architecture", projectId: "demo", threadTs: "9.9" }), /Call load_approved_srs first/);
  const channel = await read("agents/architecture/agent/channels/eve.ts");
  assert.match(channel, /trustedForwarders: phaseTrustedForwarders/);
  const tool = await read("agents/architecture/agent/tools/create_architecture_pull_request.ts");
  assert.match(tool, /openArchitectureDraft/);
  assert.doesNotMatch(tool, /approval: always\(\)/);
});

const ISSUES = `## ISS-001

Title: Create tasks
Source: C-001
Requirements: FR-001
Depends: none
Acceptance: A team member creates a task with a title.

## ISS-002

Title: Update task status
Source: C-002
Requirements: NFR-001
Depends: ISS-001
Acceptance: The assignee moves a task to Done.
`;

test("the feature-issue plan pull request returns a planning gate card, on a new branch when the step has no open pull request", async () => {
  const architecture = await read("fixtures/test/p2-approved-srs/architecture-valid.md");
  const harness = draftClient();
  // Another step's and a baseline record's open pull requests are not this step run.
  harness.state.openPulls = [
    { number: 90, state: "open", head: { ref: "arch/demo/20261129T000000Z", sha: "a".repeat(40) } },
    { number: 91, state: "open", head: { ref: "plan/demo/baseline/20261129T000000Z", sha: "b".repeat(40) } },
  ];
  const opened = await openIssuePlanDraft(harness.client, {
    projectId: "demo",
    stamp: "20261130T000000Z",
    baseBranch: "main",
    architecture,
    issues: ISSUES,
  });
  assert.equal(opened.branch, "plan/demo/20261130T000000Z");
  assert.equal(opened.number, 101);
  assert.equal(harness.state.pulls.length, 1);
  assert.deepEqual(harness.state.closes, []);
  const actions = opened.card.blocks.find((block) => block.type === "actions");
  assert.deepEqual(actions.elements.map((element) => element.action_id), ["gate:approve", "gate:reject", "gate:revise"]);
  assert.match(JSON.stringify(opened.card), /Feature issues: 2/);
  assert.match(JSON.stringify(opened.card), /Build order: ISS-001 → ISS-002/);
});

test("Phase 4b loads the hash-checked architecture and records from the gate decision", async () => {
  const loader = await read("agents/planning/agent/tools/load_approved_architecture.ts");
  assert.match(loader, /loadApprovedArchitecture/);
  const record = await read("agents/planning/agent/tools/record_planning_baseline.ts");
  assert.match(record, /recordApprovedBaseline/);
  assert.doesNotMatch(record, /approvedBy: z\./);
  assert.match(phaseTaskMessage({ agent: "planning", projectId: "demo" }), /Call load_approved_architecture first/);
});

test("an architecture compares options, cites proof, and traces every requirement", async () => {
  const { validateArchitecture } = await import("../lib/architecture-validate.mjs");
  const srs = await read("fixtures/test/p2-approved-srs/srs.md");
  const valid = await read("fixtures/test/p2-approved-srs/architecture-valid.md");
  const ok = validateArchitecture({ architecture: valid, srs });
  assert.equal(ok.ok, true, ok.errors.join("\n"));
  assert.deepEqual(ok.proofsPending, ["P-001"]);
  assert.deepEqual(ok.decisions, ["D-001"]);

  const oneOption = valid.replace("Options: one shared store for the team; a separate store per person", "Options: one shared store for the team");
  assert.ok(validateArchitecture({ architecture: oneOption, srs }).errors.includes("D-001 compares fewer than two options"));
  const noEvidence = valid.replace("Evidence: pending — run with the first prototype build.", "Evidence: none");
  assert.ok(validateArchitecture({ architecture: noEvidence, srs }).errors.includes("P-001 is missing Evidence"));
  const untraced = valid.replace("| FR-002 | N/A | Status values stay an open decision until design approves them. |\n", "");
  assert.ok(validateArchitecture({ architecture: untraced, srs }).errors.includes("Traceability does not trace FR-002"));
  const bareNa = valid.replace("| FR-002 | N/A | Status values stay an open decision until design approves them. |", "| FR-002 | N/A | |");
  assert.ok(validateArchitecture({ architecture: bareNa, srs }).errors.some((error) => /FR-002 to no component and gives no N\/A reason/.test(error)));
  const ghost = valid.replace("| NFR-001 | C-002 | |", "| NFR-001 | C-009 | |");
  assert.ok(validateArchitecture({ architecture: ghost, srs }).errors.includes("Traceability cites unknown component C-009"));
});

test("a feature-issue plan builds every component and names the requirements of each issue", async () => {
  const { validateFeatureIssues } = await import("../lib/issues-validate.mjs");
  const srs = await read("fixtures/test/p2-approved-srs/srs.md");
  const architecture = await read("fixtures/test/p2-approved-srs/architecture-valid.md");
  assert.equal(validateFeatureIssues({ issuesMarkdown: ISSUES, architecture, srs }).ok, true);
  const missingComponent = ISSUES.replace("Source: C-002", "Source: C-001");
  assert.ok(validateFeatureIssues({ issuesMarkdown: missingComponent, architecture, srs }).errors.includes("no issue builds component C-002"));
  const noRequirements = ISSUES.replace("Requirements: FR-001\n", "");
  assert.ok(validateFeatureIssues({ issuesMarkdown: noRequirements, architecture, srs }).errors.includes("ISS-001 is missing Requirements (FR-nnn or NFR-nnn)"));
  const unknown = ISSUES.replace("Requirements: FR-001", "Requirements: FR-099");
  assert.ok(validateFeatureIssues({ issuesMarkdown: unknown, architecture, srs }).errors.includes("ISS-001 cites unknown requirement FR-099"));
});
