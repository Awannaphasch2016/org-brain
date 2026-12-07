import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { assessAgentDraftWrite, TOR_DRAFT_DOCS } from "../lib/draft-write.mjs";
import { readGuidelineText } from "../lib/knowledge-text.mjs";
import { planWriteAllowed } from "../lib/plan-guard.mjs";
import { torWriteAllowed } from "../lib/tor-guard.mjs";

const torGrant = { agent: "tor", projectId: "demo", branchPrefix: "tor/demo/" };
const planGrant = { agent: "project-planner", projectId: "demo", branchPrefix: "project-plan/demo/" };
const client = { owner: "o", repo: "r", request: async () => assert.fail("no GitHub call expected") };

function options(agent, overrides = {}) {
  const issued = [];
  return {
    issued,
    value: {
      agent,
      createClient: async () => client,
      issueTorGrant: async (_client, projectId) => {
        issued.push(["tor", projectId]);
        return overrides.tor ?? { ok: true, grant: torGrant };
      },
      issuePlanGrant: async (_client, projectId) => {
        issued.push(["plan", projectId]);
        return overrides.plan ?? { ok: true, grant: planGrant };
      },
    },
  };
}

test("a sandbox draft needs the project's grant but no branch; GitHub writes still need the branch", () => {
  const path = "projects/demo/docs/tor.md";
  assert.equal(torWriteAllowed({ filePath: path, grant: torGrant, sandbox: true }).allowed, true);
  assert.equal(torWriteAllowed({ filePath: path, grant: null, sandbox: true }).allowed, false);
  assert.equal(torWriteAllowed({ filePath: path, grant: { ...torGrant, projectId: "other" }, sandbox: true }).allowed, false);
  assert.equal(torWriteAllowed({ filePath: path, grant: torGrant }).allowed, false, "no branch outside the sandbox");
  assert.equal(torWriteAllowed({ filePath: path, grant: torGrant, branch: "tor/demo/20261129T000000Z" }).allowed, true);
  const plan = "projects/demo/docs/project-plan.md";
  assert.equal(planWriteAllowed({ filePath: plan, grant: planGrant, sandbox: true }).allowed, true);
  assert.equal(planWriteAllowed({ filePath: plan, grant: null, sandbox: true }).allowed, false);
  assert.equal(planWriteAllowed({ filePath: plan, grant: planGrant }).allowed, false);
});

test("the TOR agent drafts tor.md only while GitHub says the TOR is open, and its two companion files freely", async () => {
  // Live 2026-11-29: write_file refused all three TOR drafts for task-tracker-lite-3.
  const open = options("tor");
  for (const name of ["tor.md", ...TOR_DRAFT_DOCS]) {
    const decision = await assessAgentDraftWrite(`/workspace/projects/demo/docs/${name}`, open.value);
    assert.equal(decision.allowed, true, name);
  }
  assert.deepEqual(open.issued, [["tor", "demo"]], "only tor.md asks GitHub for a grant");

  const frozen = options("tor", { tor: { ok: false, reason: "docs/tor.md already exists on the default branch" } });
  const refused = await assessAgentDraftWrite("projects/demo/docs/tor.md", frozen.value);
  assert.equal(refused.allowed, false);
  assert.match(refused.reason, /not open for drafting: docs\/tor\.md already exists/);

  for (const path of [
    "projects/demo/docs/srs.md",
    "projects/demo/intake/tor-source.md",
    "projects/demo/project.yaml",
    "knowledge/guidelines/tor-structure.md",
    "/etc/passwd",
  ]) {
    assert.equal((await assessAgentDraftWrite(path, options("tor").value)).allowed, false, path);
  }
});

test("the Project Planner drafts its plan files only with a plan grant and never the TOR", async () => {
  const open = options("project-planner");
  for (const name of ["project-plan.md", "plan-elicitation-log.md", "plan-feedback.md"]) {
    assert.equal((await assessAgentDraftWrite(`projects/demo/docs/${name}`, open.value)).allowed, true, name);
  }
  assert.ok(open.issued.every(([kind]) => kind === "plan"));

  const closed = options("project-planner", { plan: { ok: false, reason: "TOR is not approved" } });
  const refused = await assessAgentDraftWrite("projects/demo/docs/project-plan.md", closed.value);
  assert.equal(refused.allowed, false);
  assert.match(refused.reason, /not open for drafting: TOR is not approved/);

  const tor = options("project-planner");
  assert.equal((await assessAgentDraftWrite("projects/demo/docs/tor.md", tor.value)).allowed, false);
  assert.deepEqual(tor.issued, [], "the planner never asks for a TOR grant");
});

test("guidelines are read from the agent sandbox first, then from the repository", async () => {
  // Live 2026-11-29: validate_intake failed with ENOENT /knowledge/guidelines/tor-structure.md.
  const reads = [];
  const sandbox = {
    async readTextFile({ path }) {
      reads.push(path);
      return "# from the sandbox\n";
    },
  };
  assert.equal(await readGuidelineText("tor-structure.md", sandbox), "# from the sandbox\n");
  assert.deepEqual(reads, ["knowledge/guidelines/tor-structure.md"]);

  const repository = await readFile(new URL("../knowledge/guidelines/tor-structure.md", import.meta.url), "utf8");
  const missing = { async readTextFile() { throw new Error("ENOENT"); } };
  assert.equal(await readGuidelineText("tor-structure.md", missing), repository);
  assert.equal(await readGuidelineText("tor-structure.md", { async readTextFile() { return null; } }), repository);
  assert.equal(await readGuidelineText("tor-structure.md"), repository);

  await assert.rejects(() => readGuidelineText("../secrets.md", sandbox), /invalid guideline name/);
});

// #364: since Setup makes every project its own repository (CD-047), the
// grant is checked there. The guard names the project to createClient, and
// every agent's write_file and edit_file must pass it on to the client.
test("the draft guard asks for the client of the project it writes to", async () => {
  for (const [agent, path] of [["tor", "projects/demo/docs/tor.md"], ["project-planner", "projects/demo/docs/project-plan.md"]]) {
    const asked = [];
    const { value } = options(agent);
    await assessAgentDraftWrite(path, { ...value, createClient: async (target) => (asked.push(target), client) });
    assert.deepEqual(asked, [{ projectId: "demo", repo: null }], agent);
  }
});

test("each agent's write_file and edit_file pass the project to the GitHub client", async () => {
  for (const agent of ["tor", "project-planner"]) {
    for (const tool of ["write_file", "edit_file"]) {
      const source = await readFile(new URL(`../agents/${agent}/agent/tools/${tool}.ts`, import.meta.url), "utf8");
      assert.match(source, /createClient: \(target\) => githubClientFromContext\(ctx, target\)/, `${agent} ${tool}`);
    }
  }
});
