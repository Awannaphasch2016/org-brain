import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { assertClosurePath, closureGateSummary, openClosurePullRequest, parseFindings, validateClosure, withClosureRecord } from "../lib/closure.mjs";
import { ensureDocumentBlock } from "../lib/documents.mjs";
import { GithubClient } from "../lib/github.mjs";
import { PHASES } from "../lib/phases.mjs";
import { parseSimpleYaml } from "../lib/project-yaml.mjs";

const hash = (text) => createHash("sha256").update(Buffer.from(text)).digest("hex");
const COMMIT = "a".repeat(40);
const DOCS = {
  tor: "docs/tor.md",
  projectPlan: "docs/project-plan.md",
  srs: "docs/srs.md",
  architecture: "docs/architecture.md",
  planning: "docs/feature-issues.md",
  implementation: "docs/implementation-report.md",
  testing: "docs/test-report.md",
  uat: "docs/uat-report.md",
  release: "docs/release-verification.md",
};
const UAT = "| Item | Result | Evidence | Note |\n| --- | --- | --- | --- |\n| IS-001 | met | TC-001 | |\n| IS-006 | partly met | TC-002 | Test sign-in only. |\n";
const FINDINGS = "# Workflow findings\n\n### F-001 Hosting was never asked\n\n- Status: open\n\n### F-002 A fixed bug\n\n- Status: closed\n";

function fixture() {
  const files = {
    "projects/demo/docs/defects.md": "### D-001 Session\n\nSeverity: minor\nStatus: open\n",
    "projects/demo/findings.md": FINDINGS,
  };
  const project = {};
  for (const [block, path] of Object.entries(DOCS)) {
    const text = block === "uat" ? UAT : `# ${block}\n`;
    files[`projects/demo/${path}`] = text;
    project[block] = { path, status: "approved", baseline: { mergeCommit: COMMIT, sha256: hash(text) } };
  }
  return { project, files };
}

const REPORT = `# Closure report

## Outcome

Source and docs delivered; 1 of 2 UAT items met.

## Open items handed over

- IS-006 (partly met): real sign-in. Owner: the owner. Next step: choose a provider.
- D-001 (minor defect): session survives browser close. Owner: the owner. Next step: fix before use.

## Lessons learned

Architecture: F-001 (open, input to the improvement batch). Platform: F-002.

## Proposed lessons

- New: decide hosting before the architecture gate (F-001).
- L-101: a second case of a merge stranding a run (F-002).
`;

test("closure is the ninth and last phase, after delivery", () => {
  assert.equal(PHASES.at(-1).id, "closure");
  assert.equal(PHASES.at(-2).id, "release");
  assert.equal(PHASES.at(-1).loader, "load_closure_workspace");
});

test("the report hands over every open item with an owner and cites every finding", () => {
  const { project, files } = fixture();
  const valid = validateClosure({ projectId: "demo", project, files, report: REPORT });
  assert.deepEqual(valid.errors, []);
  assert.equal(valid.baselines.length, 9);
  assert.deepEqual(valid.handover.map((item) => item.id), ["IS-006", "D-001"]);
  assert.deepEqual(valid.findings, { total: 2, open: ["F-001"] });

  const base = { projectId: "demo", project, files };
  assert.ok(validateClosure({ ...base, report: REPORT.replace(/- D-001.*\n/, "") }).errors.includes("Open items handed over does not name D-001 (minor defect, open)"));
  assert.ok(validateClosure({ ...base, report: REPORT.replace("Owner: the owner. Next step: choose", "Next step: choose") }).errors.includes("IS-006 is handed over without an Owner"));
  assert.ok(validateClosure({ ...base, report: REPORT.replace(" Platform: F-002.", "") }).errors.includes("Lessons learned does not cite F-002"));
  assert.ok(validateClosure({ ...base, report: REPORT.replace("## Outcome", "## Summary") }).errors.includes('the closure report has no "## Outcome" section'));
  // Live 2026-11-30: closure stopped until the development session wrote the
  // findings file. Without findings, the report says so and the closure goes on.
  const noFindings = { ...base, files: { ...files, "projects/demo/findings.md": "" } };
  assert.ok(validateClosure({ ...noFindings, report: REPORT }).errors.some((error) => /this project has no recorded findings: say "No workflow findings were recorded\."/.test(error)));
  const noLessons = REPORT.replace("## Lessons learned", "## Lessons learned\n\nNo workflow findings were recorded.").replace(/(## Proposed lessons\n\n)[\s\S]*$/, "$1No lessons proposed.\n");
  assert.deepEqual(validateClosure({ ...noFindings, report: noLessons }).errors, []);
});

test("every earlier phase, delivery included, must be approved and unchanged", () => {
  const { project, files } = fixture();
  const pending = validateClosure({ projectId: "demo", project: { ...project, release: { ...project.release, status: "needs-review" } }, files, report: REPORT });
  assert.ok(pending.errors.includes("release is not approved; closure needs every earlier phase approved"));
  const changed = validateClosure({ projectId: "demo", project, files: { ...files, "projects/demo/docs/srs.md": "# edited\n" }, report: REPORT });
  assert.ok(changed.errors.includes("docs/srs.md does not match its approved srs baseline"));
});

test("the tool writes the Record section, replacing any the agent wrote", () => {
  const { project, files } = fixture();
  const validation = validateClosure({ projectId: "demo", project, files, report: REPORT });
  const written = withClosureRecord(`${REPORT}\n## Record\n\nmade up\n`, { validation, stamp: "20261130T000000Z" });
  assert.equal(written.match(/## Record/g).length, 1);
  assert.doesNotMatch(written, /made up/);
  assert.match(written, /\| release \| docs\/release-verification\.md \| a{40} \| [0-9a-f]{64} \| yes \|/);
  assert.match(written, /Findings: 2, open 1 \(F-001\)\./);
  assert.match(closureGateSummary(validation), /Approved baselines verified: 9\/9/);
  assert.deepEqual(parseFindings(FINDINGS).map((finding) => finding.status), ["open", "closed"]);
});

test("the Closure Agent writes only its report and needs no approval prompt", async () => {
  assert.equal(assertClosurePath("demo", "projects/demo/docs/closure-report.md"), "projects/demo/docs/closure-report.md");
  assert.throws(() => assertClosurePath("demo", "projects/demo/findings.md"));
  assert.throws(() => assertClosurePath("demo", "projects/demo/src/app.mjs"));
  const tools = "agents/closure/agent/tools";
  for (const name of ["agent", "web_fetch", "web_search", "edit_file"]) assert.match(await readFile(`${tools}/${name}.ts`, "utf8"), /disableTool\(\)/);
  for (const name of (await readdir(tools)).filter((file) => file.endsWith(".ts"))) {
    assert.equal((await readFile(`${tools}/${name}`, "utf8")).includes("approval: always()"), false, name);
  }
  assert.equal(await readFile(`${tools}/ask_question.ts`, "utf8"), await readFile("agents/tester/agent/tools/ask_question.ts", "utf8"));
});

test("the closure pull request carries a closure gate card, and refuses an incomplete report", async () => {
  const pulls = [];
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const client = new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url, init = {}) => {
      const method = String(init.method ?? "GET").toUpperCase();
      const { pathname } = new URL(url);
      const body = init.body ? JSON.parse(init.body) : undefined;
      if (method === "GET" && pathname.includes("/git/ref/heads/main")) return json({ object: { sha: "c".repeat(40) } });
      if (method === "GET" && pathname.includes("/git/ref/heads/")) return json({ message: "Not Found" }, 404);
      if (method === "GET" && pathname.includes("/git/commits/")) return json({ sha: "c".repeat(40), tree: { sha: "t" } });
      if (method === "GET" && pathname.includes("/contents/")) return json({ message: "Not Found" }, 404);
      if (method === "POST" && pathname.endsWith("/git/blobs")) return json({ sha: "b" });
      if (method === "POST" && pathname.endsWith("/git/trees")) return json({ sha: "t2" });
      if (method === "POST" && pathname.endsWith("/git/commits")) return json({ sha: "e".repeat(40) });
      if (method === "POST" && pathname.endsWith("/git/refs")) return json({ ref: body.ref, object: { sha: body.sha } });
      if (method === "PATCH" && pathname.includes("/git/refs/heads/")) return json({ object: { sha: body.sha } });
      if (method === "GET" && pathname.endsWith("/pulls")) return json([]);
      if (method === "POST" && pathname.endsWith("/pulls")) {
        pulls.push(body);
        return json({ html_url: "u", number: 160, head: { sha: "e".repeat(40) } });
      }
      return json({ message: `unhandled ${method} ${pathname}` }, 500);
    },
  });
  const { project, files } = fixture();
  const input = { projectId: "demo", baseBranch: "main", stamp: "20261130T000000Z", project, files, report: REPORT };
  const opened = await openClosurePullRequest(client, input);
  assert.equal(opened.branch, "closure/demo/20261130T000000Z");
  const actions = opened.card.blocks.find((block) => block.type === "actions");
  assert.match(actions.block_id, /^gate:closure:160:/);
  assert.match(JSON.stringify(opened.card), /Handed over open, each with an owner: IS-006, D-001/);
  await assert.rejects(() => openClosurePullRequest(client, { ...input, report: REPORT.replace(" Platform: F-002.", "") }), /does not cite F-002/);
  assert.equal(pulls.length, 1);
});

test("an older project.yaml gets its closure block after release", () => {
  const yaml = "id: demo\nrelease:\n  status: approved\nauthorization:\n  allowedSlackUserIds:\n    - U0CFRUV378D\n";
  const ensured = ensureDocumentBlock(yaml, "closure");
  assert.equal(parseSimpleYaml(ensured).closure.baseline.sourceReleaseCommit, null);
  assert.ok(ensured.indexOf("release:") < ensured.indexOf("closure:"));
  assert.ok(ensured.indexOf("closure:") < ensured.indexOf("authorization:"));
});

test("a requested revision reaches the agent of every later phase", async () => {
  // F-039: for planning onward the decision was recorded and nothing was sent.
  const { revisionInstruction } = await import("../lib/slack-gate.mjs");
  const tools = { planning: "create_issue_plan_pull_request", implementation: "open_reviewed_build", testing: "open_verified_test_pull_request", uat: "create_uat_pull_request", release: "create_release_pull_request", closure: "create_closure_pull_request" };
  for (const [stage, tool] of Object.entries(tools)) {
    assert.match(revisionInstruction({ stage, pr: 9, projectId: "demo", reason: "fix it" }), new RegExp(`then call ${tool} again\\. The new commits go into the same pull request #9;`), stage);
  }
});

test("the report proposes lessons from this project's findings, or says it proposes none (CD-014)", () => {
  const { project, files } = fixture();
  const base = { projectId: "demo", project, files };
  assert.ok(validateClosure({ ...base, report: REPORT.replace(/\n## Proposed lessons[\s\S]*$/, "\n") }).errors.includes('the closure report has no "## Proposed lessons" section'));
  const none = REPORT.replace(/(## Proposed lessons\n\n)[\s\S]*$/, "$1No lessons proposed.\n");
  assert.deepEqual(validateClosure({ ...base, report: none }).errors, []);
  assert.ok(validateClosure({ ...base, report: REPORT.replace("(F-001).", "(F-404).") }).errors.includes("a proposed lesson cites F-404, which is not one of this project's findings"));
  assert.ok(validateClosure({ ...base, report: REPORT.replace(" (F-002).", ".") }).errors.some((error) => error.startsWith("a proposed lesson cites no finding")));
  assert.ok(validateClosure({ ...base, report: REPORT.replace("- New:", "- Lesson:") }).errors.some((error) => error.startsWith("Proposed lessons line is not")));
});
