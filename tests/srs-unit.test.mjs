import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { GithubClient } from "../lib/github.mjs";
import { runUnit } from "../lib/intelligent-unit.mjs";
import { annotateGateCards, assertOpenItemsResolved, seedOpenItems } from "../lib/open-items.mjs";
import { commitSrsDraft, openVerifiedSrsPullRequest, parseRubric, readSrsDraft, renderSrsVerification, srsDraftBranch, srsUnit } from "../lib/srs-unit.mjs";
import { sha256 } from "../lib/srs-validate.mjs";

const RUBRIC = await readFile(new URL("../knowledge/guidelines/srs-verification-rubric.md", import.meta.url), "utf8");
const SRS = await readFile(new URL("samples/srs-structure-2.md", import.meta.url), "utf8");
const TOR = "IS-001 record a note\nIS-002 team use\n";
const PLAN = "# Plan\n";
const TRACE = "| Requirement | Source IS | Status | Reason |\n| --- | --- | --- | --- |\n| FR-001 | IS-001 | covered | |\n| FR-002 | IS-002 | covered | |\n| NFR-001 | IS-002 | covered | |\n";
const MERGE = "a".repeat(40);
const YAML = `id: demo
title: Demo
status: active
tor:
  path: docs/tor.md
  status: approved
  pullRequest: 3
  branch: null
  baseline:
    mergeCommit: ${MERGE}
    approvedAt: "2026-11-14T08:00:00.000Z"
    approvedBy: "slack:T0TEAM:U0CFRUV378D"
    sha256: ${sha256(TOR)}
projectPlan:
  path: docs/project-plan.md
  status: approved
  pullRequest: 4
  baseline:
    mergeCommit: ${MERGE}
    approvedAt: "2026-11-14T09:00:00.000Z"
    approvedBy: "slack:T0TEAM:U0CFRUV378D"
    sha256: ${sha256(PLAN)}
srs:
  path: docs/srs.md
  status: none
authorization:
  allowedSlackUserIds:
    - U0CFRUV378D
`;

// A small in-memory GitHub: branches point at commits, a commit is a full file map.
function repo() {
  const main = "c".repeat(40);
  const state = {
    commits: { [main]: { "projects/demo/project.yaml": YAML, "projects/demo/docs/tor.md": TOR, "projects/demo/docs/project-plan.md": PLAN, "projects/demo/docs/tor-analysis.md": "## Gap register\n" } },
    refs: { main },
    blobs: {},
    trees: {},
    pulls: [],
    next: 1,
  };
  const json = (body, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const id = (prefix) => `${prefix}${String(state.next++).padStart(39, "0")}`;
  const client = new GithubClient({
    token: "t",
    owner: "o",
    repo: "r",
    fetchImpl: async (url, init = {}) => {
      const method = String(init.method ?? "GET").toUpperCase();
      const parsed = new URL(url);
      const path = decodeURIComponent(parsed.pathname);
      const body = init.body ? JSON.parse(init.body) : undefined;
      let m;
      if (method === "GET" && (m = path.match(/\/git\/ref\/heads\/(.+)$/))) return state.refs[m[1]] ? json({ object: { sha: state.refs[m[1]] } }) : json({ message: "Not Found" }, 404);
      if (method === "POST" && path.endsWith("/git/refs")) {
        state.refs[body.ref.replace("refs/heads/", "")] = body.sha;
        return json({ ref: body.ref, object: { sha: body.sha } });
      }
      if (method === "PATCH" && (m = path.match(/\/git\/refs\/heads\/(.+)$/))) {
        state.refs[m[1]] = body.sha;
        return json({ object: { sha: body.sha } });
      }
      if (method === "GET" && (m = path.match(/\/git\/commits\/([0-9a-f]{40})$/))) return json({ sha: m[1], tree: { sha: `tree-of-${m[1]}` } });
      if (method === "POST" && path.endsWith("/git/blobs")) {
        const sha = id("b");
        state.blobs[sha] = body.content;
        return json({ sha });
      }
      if (method === "POST" && path.endsWith("/git/trees")) {
        const sha = id("d");
        const parent = body.base_tree.replace("tree-of-", "");
        state.trees[sha] = { ...state.commits[parent], ...Object.fromEntries(body.tree.map((entry) => [entry.path, state.blobs[entry.sha]])) };
        return json({ sha });
      }
      if (method === "POST" && path.endsWith("/git/commits")) {
        const sha = id("e");
        state.commits[sha] = state.trees[body.tree];
        return json({ sha });
      }
      if (method === "GET" && (m = path.match(/\/contents\/(.+)$/))) {
        const ref = parsed.searchParams.get("ref");
        const text = state.commits[state.refs[ref] ?? ref]?.[m[1]];
        return text == null ? json({ message: "Not Found" }, 404) : json({ encoding: "base64", content: Buffer.from(text).toString("base64"), type: "file" });
      }
      if (method === "GET" && path.endsWith("/pulls")) return json(state.openPulls ?? []);
      if (method === "PATCH" && (m = path.match(/\/pulls\/(\d+)$/))) {
        (state.pullUpdates ??= []).push({ number: Number(m[1]), ...body });
        return json({ number: Number(m[1]) });
      }
      if (method === "POST" && path.endsWith("/pulls")) {
        state.pulls.push(body);
        return json({ html_url: "https://example.test/pr/200", number: 200, head: { sha: state.refs[body.head] } });
      }
      return json({ message: `unhandled ${method} ${path}` }, 500);
    },
  });
  return { client, state };
}

const draftFiles = (srs = SRS) => [
  { path: "projects/demo/docs/srs.md", content: srs },
  { path: "projects/demo/docs/traceability.md", content: TRACE },
  { path: "projects/demo/docs/elicitation-log.md", content: "" },
  { path: "projects/demo/src/app.mjs", content: "not a draft document" },
];
const BRANCH = srsDraftBranch("demo", "20261201T000000Z");

test("the unit's rubric comes from the guideline: ten criteria, threshold 8, three rounds", () => {
  const unit = srsUnit(RUBRIC);
  assert.equal(unit.rubric.length, 10);
  assert.deepEqual(unit.rubric.map((criterion) => criterion.id).slice(0, 3), ["structural-completeness", "content-completeness", "tor-coverage"]);
  assert.equal(unit.threshold, 8);
  assert.equal(unit.maxRounds, 3);
  assert.notEqual(unit.writer, unit.verifier);
  assert.deepEqual(parseRubric("| Criterion | 8 or more means |\n| --- | --- |\n"), []);
});

test("the writer's draft becomes a commit on the draft branch, limited to SRS documents", async () => {
  const { client, state } = repo();
  const committed = await commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, files: draftFiles(), round: 1 });
  assert.equal(state.refs[BRANCH], committed.headSha);
  assert.deepEqual(committed.files, ["projects/demo/docs/srs.md", "projects/demo/docs/traceability.md"]);
  assert.equal(state.commits[committed.headSha]["projects/demo/src/app.mjs"], undefined);
  await assert.rejects(() => commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch: "main", files: draftFiles() }), /not an SRS draft branch/);
  await assert.rejects(() => commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, files: [] }), /no docs\/srs\.md/);
});

test("a draft is validated at its commit, and the verifier's material carries the ground truth", async () => {
  const { client } = repo();
  const good = await commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, files: draftFiles() });
  const read = await readSrsDraft(client, { projectId: "demo", ref: good.headSha });
  assert.deepEqual(read.errors, []);
  for (const part of ["Approved TOR (ground truth)", "IS-001 record a note", "Elicitation log", "Open-items register", "docs/srs.md (the work to score)", "## 16. Traceability and references"]) {
    assert.ok(read.material.includes(part), part);
  }
  const bad = await commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, files: draftFiles(SRS.replace("## 4. Definitions", "## 4. Glossary")) });
  const failed = await readSrsDraft(client, { projectId: "demo", ref: bad.headSha });
  assert.equal(failed.ok, false);
  assert.ok(failed.errors.includes('section 4 must be titled "Definitions"'));
});

function agentsFor(client, { verdicts, drafts }) {
  let written = 0;
  let judged = 0;
  const seen = [];
  const unit = srsUnit(RUBRIC);
  // A verdict is the lowest score, or { low, findings } to set the findings.
  const verdict = (entry) => {
    const low = typeof entry === "number" ? entry : entry.low;
    const findings = typeof entry === "number" ? (low < 8 ? [{ text: "Section 13 gives no scenario.", kind: "writer" }] : []) : entry.findings;
    return { scores: unit.rubric.map((criterion, index) => ({ criterion: criterion.id, score: index === 0 ? low : 9, evidence: "seen in the draft" })), findings };
  };
  return {
    seen,
    openAgent: (name) => ({
      async send(message) {
        seen.push({ name, message });
        return {
          async result() {
            if (name === "srs-writer") {
              const committed = await commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, files: draftFiles(drafts[written++]), round: written });
              return { status: "completed", data: { work: committed.headSha, decisions: [{ question: "One user or many?", answer: "Many", decidedBy: "U0CFRUV378D" }] } };
            }
            return { status: "completed", data: verdict(verdicts[judged++]) };
          },
        };
      },
    }),
  };
}

test("the loop validates each draft, sends findings back, and submits the result to the gate", async () => {
  const { client, state } = repo();
  const broken = SRS.replace("Priority: Must\nVerification: AC-001", "Verification: AC-001");
  const fake = agentsFor(client, { drafts: [broken, SRS, `${SRS}\nRevised.\n`], verdicts: [6, 9] });
  const result = await runUnit({ unit: srsUnit(RUBRIC), input: "Project demo.", openAgent: fake.openAgent, check: (work) => readSrsDraft(client, { projectId: "demo", ref: work }) });
  assert.equal(result.status, "accepted");
  assert.equal(result.rounds.length, 3);
  assert.equal(result.rounds[0].check.ok, false);
  assert.equal(fake.seen.filter((entry) => entry.name === "srs-verifier").length, 2);
  assert.match(fake.seen.filter((entry) => entry.name === "srs-writer")[1].message, /Deterministic check: FR-001 needs Priority: Must or Should/);
  assert.match(fake.seen.find((entry) => entry.name === "srs-verifier").message, /Approved TOR \(ground truth\)/);

  const opened = await openVerifiedSrsPullRequest(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, result, rubricMarkdown: RUBRIC });
  assert.equal(state.pulls.length, 1);
  assert.equal(state.pulls[0].head, BRANCH);
  const head = state.commits[state.refs[BRANCH]];
  assert.match(head["projects/demo/docs/srs-verification.md"], /Result: every criterion at 8 or more/);
  assert.match(head["projects/demo/docs/srs-verification.md"], /\| structural-completeness \| 9\/10 \|/);
  assert.match(head["projects/demo/docs/srs-verification.md"], /Round 1: commit e\d+; deterministic check failed/);
  assert.ok(head["projects/demo/docs/validation-report.md"]);
  const actions = opened.card.blocks.find((block) => block.type === "actions");
  assert.match(actions.block_id, /^gate:srs:200:/);
  assert.match(JSON.stringify(opened.card), /Sections: 16\/16/);
  assert.match(JSON.stringify(opened.card), /Independent verification after 3 round\(s\): 10\/10 criteria at 8 or more/);
});

test("a unit stopped by a failed model call still goes to the gate, and its card and record say where it stopped, without the provider's link (live 10 Dec, #435)", async () => {
  // Live: round 1 scored 7/10, round 2's writer call failed on the OpenRouter
  // key's limit, and the card showed round 1's scores as if the unit had run
  // its course.
  const { client, state } = repo();
  const fake = agentsFor(client, { drafts: [SRS], verdicts: [7] });
  let writes = 0;
  const limit = { status: "failed", error: { message: "This request requires more credits, or fewer max_tokens. You requested up to 64000 tokens, but can only afford 48176. To increase, visit https://openrouter.ai/workspaces/default/keys/abc123 and adjust the key's total limit." } };
  const openAgent = (name) => {
    const agent = fake.openAgent(name);
    if (name !== "srs-writer") return agent;
    return { send: async (message, options) => ((writes += 1) === 1 ? agent.send(message, options) : { result: async () => limit }) };
  };
  const result = await runUnit({ unit: srsUnit(RUBRIC), input: "Project demo.", openAgent, check: (work) => readSrsDraft(client, { projectId: "demo", ref: work }) });
  assert.equal(result.status, "failed");
  assert.equal(result.rounds.length, 1);
  const opened = await openVerifiedSrsPullRequest(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, result, rubricMarkdown: RUBRIC });
  const card = JSON.stringify(opened.card);
  assert.match(card, /Independent verification after 1 round\(s\): 9\/10 criteria at 8 or more/);
  assert.match(card, /Stopped early: round 2 did not finish \(writer failed: This request requires more credits, or fewer max_tokens\. You requested up to 64000 tokens, but can only afford 48176\), so these are round 1's scores\./);
  const record = state.commits[state.refs[BRANCH]]["projects/demo/docs/srs-verification.md"];
  assert.match(record, /- Result: the unit stopped early: round 2 did not finish \(writer failed: .*afford 48176\), so the scores are round 1's\. The approver decides at the gate/);
  for (const text of [card, record]) assert.doesNotMatch(text, /openrouter\.ai|abc123/, "the provider's link stays out of the card and the project's repository");
});

test("a draft below the threshold after three rounds still goes to the gate, with the scores as decision support", async () => {
  const { client, state } = repo();
  const fake = agentsFor(client, { drafts: [SRS, `${SRS}\nA.\n`, `${SRS}\nB.\n`], verdicts: [6, 6, 7] });
  const result = await runUnit({ unit: srsUnit(RUBRIC), input: "Project demo.", openAgent: fake.openAgent, check: (work) => readSrsDraft(client, { projectId: "demo", ref: work }) });
  assert.equal(result.status, "escalated");
  assert.equal(result.rounds.length, 3);
  const opened = await openVerifiedSrsPullRequest(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, result, rubricMarkdown: RUBRIC });
  assert.equal(state.pulls.length, 1);
  const card = JSON.stringify(opened.card);
  assert.match(card, /Independent verification after 3 round\(s\): 9\/10 criteria at 8 or more/);
  assert.match(card, /Below 8: structural-completeness 7/);
  assert.match(card, /Approve passes the gate; Request revision runs up to three more rounds/);
  assert.ok(opened.card.blocks.find((block) => block.type === "actions"));
  const record = state.commits[state.refs[BRANCH]]["projects/demo/docs/srs-verification.md"];
  assert.match(record, /not every criterion at 8 or more after the unit's three rounds\. The approver decides at the gate/);
  assert.match(record, /- \[writer\] Section 13 gives no scenario\./);
});

test("only a run with no validated, scored draft has nothing to submit", async () => {
  const { draftForGate } = await import("../lib/srs-unit.mjs");
  assert.deepEqual(draftForGate({ rounds: [], reason: "writer failed: boom" }), { ok: false, reason: "the unit produced no draft (writer failed: boom)" });
  const invalid = draftForGate({ rounds: [{ work: "x", check: { ok: false, errors: ["missing section 4. Definitions"] }, scores: [] }] });
  assert.match(invalid.reason, /does not pass validate_srs: missing section 4/);
  assert.deepEqual(draftForGate({ rounds: [{ work: "abc", check: { ok: true, errors: [] }, scores: [{ criterion: "a", score: 5, passed: false }] }] }), { ok: true, commit: "abc" });
});

test("a revision starts from the draft the approver reviewed", async () => {
  const { readPreviousSrsDraft } = await import("../lib/srs-unit.mjs");
  const { client, state } = repo();
  const committed = await commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, files: draftFiles() });
  const original = client.fetchImpl;
  const previous = await readPreviousSrsDraft(
    { owner: "o", repo: "r", request: async (method, path, options) => (/\/pulls\/200$/.test(path) ? { head: { ref: BRANCH, sha: committed.headSha } } : client.request(method, path, options)) },
    { projectId: "demo", pullNumber: 200 },
  );
  assert.equal(previous.commit, committed.headSha);
  assert.ok(previous.files["projects/demo/docs/srs.md"].includes("## 16. Traceability and references"));
  await assert.rejects(
    () => readPreviousSrsDraft({ owner: "o", repo: "r", request: async () => ({ head: { ref: "arch/demo/x", sha: "f".repeat(40) } }) }, { projectId: "demo", pullNumber: 9 }),
    /is not an SRS pull request for demo/,
  );
  void original;
  void state;
});

test("the modules the run_srs_unit workflow body uses import nothing", async () => {
  // Live 2026-11-30: production builds failed from #154 on, because the
  // workflow body reached node:crypto through lib/srs-unit.mjs. Vercel builds
  // check this; a local `eve build` does not.
  const { readFile } = await import("node:fs/promises");
  // W2-1: the unit's caps come from lib/loop-policy.mjs, which imports only
  // lib/vocabulary.mjs; neither reaches anything else.
  const pure = { "lib/srs-unit-core.mjs": [], "lib/intelligent-unit.mjs": ["./loop-policy.mjs"], "lib/loop-policy.mjs": ["./vocabulary.mjs"], "lib/vocabulary.mjs": [] };
  for (const [file, allowed] of Object.entries(pure)) {
    const text = await readFile(new URL(`../${file}`, import.meta.url), "utf8");
    const imported = [...text.matchAll(/^\s*import\s[^;]*?from\s+"([^"]+)";/gm)].map(([, from]) => from);
    assert.equal(imported.length, (text.match(/^\s*import\s/gm) ?? []).length, `${file}: every import is read`);
    assert.deepEqual(imported, allowed, file);
  }
  const tool = await readFile(new URL("../agents/specification/agent/tools/run_srs_unit.ts", import.meta.url), "utf8");
  const body = tool.slice(tool.indexOf('"use workflow"'), tool.indexOf("async function prepare"));
  for (const name of ["readSrsDraft", "openVerifiedSrsPullRequest", "githubClientFromContext"]) assert.ok(!body.includes(name), `${name} must run inside a step`);
});

test("a question the last round leaves for a person reaches the gate as an open item", async () => {
  // Live 2026-11-30 (pull request #163): the verifier's last round asked what
  // happens to an open session when the account is removed. Every criterion
  // was met, the pull request opened, the card said "due by this gate: none",
  // and Approve went through with the question unanswered.
  const { client, state } = repo();
  const question = { text: "What happens to an open session when the account is removed?", kind: "person" };
  const asked = { low: 9, findings: [question] };
  const fake = agentsFor(client, { drafts: [SRS, `${SRS}\nA.\n`, `${SRS}\nB.\n`], verdicts: [asked, asked, asked] });
  const result = await runUnit({ unit: srsUnit(RUBRIC), input: "Project demo.", openAgent: fake.openAgent, check: (work) => readSrsDraft(client, { projectId: "demo", ref: work }) });
  // Scores alone no longer end the unit: it used its rounds to get the answer.
  assert.equal(result.rounds.length, 3);
  assert.equal(result.status, "escalated");
  assert.match(fake.seen.filter((entry) => entry.name === "srs-writer")[1].message, /\[person\] What happens to an open session/);

  const opened = await openVerifiedSrsPullRequest(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, result, rubricMarkdown: RUBRIC });
  assert.deepEqual(opened.openItemsAdded, ["OI-001"]);
  assert.match(opened.openItemsDue[0], /^OI-001 What happens to an open session/);
  // The register at the pull request's head is what the card and Approve read.
  assert.equal(opened.headSha, state.refs[BRANCH]);
  const head = state.commits[opened.headSha];
  assert.match(head["projects/demo/open-items.md"], /- OI-001 \| needed-by: srs \| open \| What happens to an open session.*raised-in: srs-verification/);
  const [card] = await annotateGateCards([opened.card], async () => head["projects/demo/open-items.md"]);
  assert.match(JSON.stringify(card), /Open items due by this gate: 1\./);
  await assert.rejects(assertOpenItemsResolved(async () => head["projects/demo/open-items.md"], { projectId: "demo", stage: "srs", ref: opened.headSha }), /approval refused: open items due by the srs gate are not resolved: OI-001/);
  assert.match(JSON.stringify(opened.card), /Questions still waiting for your decision are listed as open items/);
  // Each round's findings are kept in the record.
  assert.match(head["projects/demo/docs/srs-verification.md"], /## Findings by round[\s\S]*### Round 1[\s\S]*### Round 3\n\n- \[person\] What happens to an open session/);
});

test("a question answered in a later round leaves nothing on the register", async () => {
  const { client, state } = repo();
  const fake = agentsFor(client, { drafts: [SRS, `${SRS}\nAnswered.\n`], verdicts: [{ low: 9, findings: [{ text: "Who may reopen a task?", kind: "person" }] }, 9] });
  const result = await runUnit({ unit: srsUnit(RUBRIC), input: "Project demo.", openAgent: fake.openAgent, check: (work) => readSrsDraft(client, { projectId: "demo", ref: work }) });
  assert.equal(result.status, "accepted");
  assert.equal(result.rounds.length, 2);
  const opened = await openVerifiedSrsPullRequest(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, result, rubricMarkdown: RUBRIC });
  assert.deepEqual(opened.openItemsAdded, []);
  assert.deepEqual(opened.openItemsDue, []);
  assert.equal(state.commits[opened.headSha]["projects/demo/open-items.md"], undefined);
});

test("an open item due at the SRS gate is put to the writer as a question for the person", async () => {
  const { client, state } = repo();
  state.commits[state.refs.main]["projects/demo/open-items.md"] = seedOpenItems("demo");
  const draft = await commitSrsDraft(client, { projectId: "demo", baseBranch: "main", branch: BRANCH, files: draftFiles(), round: 1 });
  const read = await readSrsDraft(client, { projectId: "demo", ref: draft.headSha });
  assert.equal(read.blocking.length, 4);
  assert.match(read.blocking.at(-1), /^Open item OI-004 is due at the SRS gate and not resolved: Whether the product has one user or many/);
});

test("every acceptance criterion says who or what checks it, and the card shows the ones the workflow cannot", async () => {
  // Live 2026-11-30: nine criteria needed a live deployment or the owner's
  // phone. That first showed at UAT, where the owner was asked to check them.
  const { structureErrors } = await import("../lib/srs-structure.mjs");
  const { renderSrsGateNote } = await import("../lib/srs-gate.mjs");
  assert.deepEqual(structureErrors(SRS), []);
  const missing = SRS.replace("Checked by: Browser\n\n", "");
  assert.match(structureErrors(missing).join("\n"), /AC-001 needs "Checked by: Automated test, Browser, Hosting, or Person"/);
  const byHand = SRS.replace("Checked by: Browser", "Checked by: Person");
  assert.match(renderSrsGateNote({ srs: byHand, torText: TOR, validationOk: true, url: "" }), /Acceptance criteria the workflow cannot check itself: AC-001 \(person\)/);
  assert.doesNotMatch(renderSrsGateNote({ srs: SRS, torText: TOR, validationOk: true, url: "" }), /cannot check itself/);
});
