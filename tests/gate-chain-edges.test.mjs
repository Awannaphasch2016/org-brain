// The gate chain after an approval: refusals, failures, a testing report with
// open defects, and the small readers around it (lib/gate-chain.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { approvedCodeDefects, completionText, RECORDING_POINTER_KIND, rememberPhaseSession, renderPhaseSession, repositoryNotice, runApprovedGateChain, stampForDecision, STEP_RUN_KIND, TRANSITION_KIND, workflowOutlook } from "../lib/gate-chain.mjs";
import { parseFencedRecord } from "../lib/gate-decision.mjs";
import { PHASES } from "../lib/phases.mjs";
import { IDENTITY } from "./gate-harness.mjs";

const MERGE = "b".repeat(40);
const BLOCKS = PHASES.map((phase) => phase.block);
const DEFECTS = "# Defects\n\n### D-001 Status cannot be changed\nSeverity: major\nStatus: open\nIssue: ISS-004\n";

// project.yaml with every block up to and including `last` approved.
function yamlUpTo(last, { definition = "iso", review = [] } = {}) {
  const lines = ["id: demo", "status: active"];
  if (definition) lines.push(`workflowDefinition: ${definition}`);
  for (const block of BLOCKS.slice(0, BLOCKS.indexOf(last) + 1)) lines.push(`${block}:`, `  status: ${review.includes(block) ? "needs-review" : "approved"}`);
  return `${lines.join("\n")}\n`;
}

// GitHub with the approved pull request 12 and its recording 31.
function github({ yaml = yamlUpTo("tor"), defects = null, recordingMerged = false, ci = "success" } = {}) {
  const comments = [];
  const calls = [];
  const pulls = {
    12: { number: 12, state: "closed", merged: true, merge_commit_sha: MERGE, head: { sha: "a".repeat(40), ref: "x" }, base: { sha: "c".repeat(40) }, body: "" },
    31: { number: 31, state: "open", merged: recordingMerged, merge_commit_sha: null, head: { sha: "d".repeat(40), ref: "y" }, base: { sha: "c".repeat(40) }, body: "" },
  };
  const file = (text) => ({ encoding: "base64", content: Buffer.from(text).toString("base64") });
  const client = {
    owner: "o",
    repo: "r",
    identity: IDENTITY,
    async request(method, path, options) {
      calls.push(`${method} ${path}`);
      if (path.endsWith("/issues/12/comments")) {
        if (method === "GET") return [...comments];
        comments.push({ id: comments.length + 1, body: options.body.body, user: { login: IDENTITY.botLogin } });
        return comments.at(-1);
      }
      if (path.endsWith("/issues/31/comments") || /\/pulls\/\d+\/(reviews|comments)$/.test(path)) return [];
      const pull = path.match(/\/pulls\/(\d+)$/);
      if (pull) return pulls[pull[1]];
      if (path === "/repos/o/r") return { default_branch: "main" };
      if (path.includes("/contents/projects/demo/project.yaml") && yaml) return file(yaml);
      if (path.includes("/docs/defects.md") && defects) return file(defects);
      if (path.includes("/check-runs")) return { check_runs: [{ name: "check", status: "completed", conclusion: ci }] };
      if (path.includes("/status")) return { state: ci };
      throw new Error(`unhandled ${method} ${path}`);
    },
  };
  const records = (kind) => comments.map((comment) => parseFencedRecord(comment.body, kind)).filter(Boolean);
  return { client, comments, calls, pulls, records };
}

const decision = (stage) => ({ stage, projectId: "demo", pr: 12, decidedAt: "2026-11-16T02:00:00.123Z", idempotencyKey: `gate:${stage}` });

// Runs the chain with everything faked; `starts` lists the phase agents started.
async function approve(hub, stage, more = {}) {
  const starts = [];
  const result = await runApprovedGateChain({
    client: hub.client,
    decision: decision(stage),
    env: {},
    now: () => 0,
    sleep: async () => {},
    recordBaseline: async () => ({ number: 31 }),
    mergeRecording: async () => { hub.pulls[31].merged = true; },
    startStep: async () => ({ status: "not-step-runner" }),
    startAgent: async (call) => { starts.push(call); return { agent: call.agent, sessionId: `sess-${call.agent}` }; },
    ...more,
  });
  return { result, starts };
}

test("a decision with no known stage does nothing, not even a read", async () => {
  const hub = github();
  for (const given of [undefined, null, {}, { ...decision("tor"), stage: "nothing" }]) {
    assert.deepEqual(await runApprovedGateChain({ client: hub.client, decision: given }), { status: "skipped", notices: [], event: null });
  }
  assert.deepEqual(hub.calls, []);
});

test("a recording that can't be opened fails with its own error once no other run's recording shows up", async () => {
  const hub = github();
  const waits = [];
  await assert.rejects(approve(hub, "tor", {
    pointerAttempts: 3,
    sleep: async (ms) => { waits.push(ms); },
    recordBaseline: async () => { throw new Error("branch is protected"); },
  }), { message: "branch is protected" });
  assert.deepEqual(waits, [2_000, 2_000, 2_000]);
  assert.deepEqual(hub.comments, [], "no transition is written");
});

test("a failed merge stops the chain when the recording is still open", async () => {
  const hub = github();
  await assert.rejects(approve(hub, "tor", { mergeRecording: async () => { throw new Error("not authorized"); } }), { message: "not authorized" });
  assert.deepEqual(hub.records(TRANSITION_KIND), []);
  assert.deepEqual(hub.records(RECORDING_POINTER_KIND).map((record) => record.recordingPr), [31], "a retry finds the recording that is open");
});

test("a retry uses the recording already opened, and does not merge one that is merged", async () => {
  const hub = github();
  await assert.rejects(approve(hub, "tor", { mergeRecording: async () => { throw new Error("GitHub is down"); } }));
  hub.pulls[31].merged = true;
  const never = async () => { throw new Error("must not run again"); };
  const { result } = await approve(hub, "tor", { recordBaseline: never, mergeRecording: never });
  assert.equal(result.status, "transitioned");
  assert.equal(result.recordingPr, 31);
  assert.deepEqual(hub.records(TRANSITION_KIND).map(({ completedStage, next, baselineMergeCommit }) => ({ completedStage, next, baselineMergeCommit })), [{ completedStage: "tor", next: "project-planner", baselineMergeCommit: MERGE }]);
});

test("an approved test report with an open defect is recorded for a code fix and starts the build, not acceptance", async () => {
  const hub = github({ yaml: yamlUpTo("testing", { review: ["implementation", "testing"] }), defects: DEFECTS });
  const recorded = [];
  const { result, starts } = await approve(hub, "testing", {
    recordBaseline: async (client, input) => { recorded.push(input.codeFixNeeded); return { number: 31 }; },
    startStep: async () => { throw new Error("the defect run is never the step runner's"); },
  });
  assert.deepEqual(recorded, [true]);
  assert.deepEqual(starts.map((call) => call.agent), ["implementation"]);
  assert.match(starts[0].message, /D-001 \(major, ISS-004\)/);
  assert.equal(result.handoff.agent, "implementation");
  assert.equal(result.notices.length, 1);
  assert.match(result.notices[0].text, /^Testing found 1 open defect .*\(D-001\)\. A new build run starts/);
});

test("an approved test report with no open defect goes on to acceptance", async () => {
  const hub = github({ yaml: yamlUpTo("testing"), defects: "# Defects\n\nNone found.\n" });
  const recorded = [];
  const { starts, result } = await approve(hub, "testing", { recordBaseline: async (client, input) => { recorded.push(input.codeFixNeeded); return { number: 31 }; } });
  assert.deepEqual(recorded, [false]);
  assert.deepEqual(starts.map((call) => call.agent), ["acceptance"]);
  assert.deepEqual(result.notices, []);
});

test("the last step's approval says the workflow is complete and starts nothing", async () => {
  const last = PHASES.at(-1);
  const hub = github({ yaml: yamlUpTo(last.block) });
  const { result, starts } = await approve(hub, last.stage);
  assert.deepEqual([result.status, result.event.next, result.handoff, starts], ["transitioned", null, null, []]);
  assert.deepEqual(result.notices, [{ text: "iteration complete", blocks: [] }]);
});

test("a project that names no workflow starts nothing, and the thread is told", async () => {
  const hub = github({ yaml: yamlUpTo("tor", { definition: null }) });
  const { result, starts } = await approve(hub, "tor");
  assert.deepEqual([result.status, result.handoff, starts], ["transitioned", null, []]);
  assert.equal(result.notices.length, 1);
  assert.match(result.notices[0].text, /^Project `demo` names no valid workflow definition/);
});

test("a step run is written on the pull request only when it started, and then starts once", async () => {
  const hub = github();
  const posted = [];
  const refused = await approve(hub, "tor", { post: async (message) => posted.push(message), startStep: async () => ({ status: "blocked", run: { id: "run-0" } }) });
  assert.deepEqual([refused.result.status, refused.result.stepRun], ["step-run-failed", { status: "blocked", run: "run-0" }]);
  assert.deepEqual(hub.records(STEP_RUN_KIND), []);
  const started = await approve(hub, "tor", { startStep: async () => ({ status: "started", run: { id: "run-1" } }) });
  assert.deepEqual(started.result.stepRun, { status: "started", run: "run-1" });
  assert.deepEqual(hub.records(STEP_RUN_KIND).map((record) => record.run), ["run-1"]);
  const again = await approve(hub, "tor", { startStep: async () => { throw new Error("must not start twice"); } });
  assert.deepEqual([again.result.status, again.result.stepRun], ["already-transitioned", { status: "recorded", run: null }]);
  assert.deepEqual([...refused.starts, ...started.starts, ...again.starts], [], "no phase agent stands in");
});

test("the first reply is read as text or as a full answer, and a failed read keeps the hand-over", async () => {
  const handoff = async (readReply) => (await approve(github(), "tor", { readReply })).result.handoff;
  const picked = ({ reply, question, cards, ended, nextIndex }) => ({ reply, question, cards, ended, nextIndex });
  const none = { reply: null, question: null, cards: [], ended: true, nextIndex: null };
  assert.deepEqual(picked(await handoff(async () => "Hello")), { ...none, reply: "Hello" });
  assert.deepEqual(picked(await handoff(async () => "")), none);
  assert.deepEqual(picked(await handoff(async () => ({ reply: "", question: { id: "q" }, cards: "no list", ended: false, nextIndex: 4 }))), { ...none, question: { id: "q" }, ended: false, nextIndex: 4 });
  assert.deepEqual(picked(await handoff(async () => ({ reply: "Hi", nextIndex: "4" }))), { ...none, reply: "Hi" });
  const failed = await handoff(async () => { throw new Error("stream closed"); });
  assert.deepEqual(picked(failed), none);
  assert.equal(failed.invoked.sessionId, "sess-project-planner");
});

test("a phase session is remembered once per decision, and never without a session id", async () => {
  const hub = github();
  const record = { idempotencyKey: "k", projectId: "demo", agent: "tor", sessionId: "s-1" };
  for (const bad of [undefined, { ...record, sessionId: "" }, { ...record, sessionId: 7 }]) assert.equal(await rememberPhaseSession(hub.client, 12, bad), null);
  assert.equal(hub.comments.length, 0);
  // A record of a start that failed carries no session and does not count.
  hub.comments.push({ body: renderPhaseSession({ ...record, sessionId: null }) });
  assert.deepEqual(await rememberPhaseSession(hub.client, 12, record), record);
  assert.equal((await rememberPhaseSession(hub.client, 12, { ...record, sessionId: "s-2" })).sessionId, "s-1", "the first session wins");
  assert.equal((await rememberPhaseSession(hub.client, 12, { ...record, idempotencyKey: "other", sessionId: "s-3" })).sessionId, "s-3");
  assert.equal(hub.comments.length, 3);
});

test("the approval notice tells no defects, open defects and unreadable defects apart", async () => {
  assert.equal(await approvedCodeDefects(github().client, decision("srs")), undefined);
  assert.deepEqual((await approvedCodeDefects(github({ defects: DEFECTS }).client, decision("testing"))).map((defect) => defect.id), ["D-001"]);
  assert.deepEqual(await approvedCodeDefects(github({ defects: "# Defects\n" }).client, decision("testing")), []);
  assert.equal(await approvedCodeDefects(github().client, decision("testing")), null, "the read failed");
});

test("the outlook names the next step, null after the last one, and nothing when the project can't be read", async () => {
  assert.deepEqual(await workflowOutlook(github().client, decision("tor")), { next: "project-planner" });
  assert.deepEqual(await workflowOutlook(github().client, decision(PHASES.at(-1).stage)), { next: null });
  assert.deepEqual(await workflowOutlook(github({ yaml: null }).client, decision("tor")), {});
});

test("small texts: the decision's stamp, one copied file, and the end of a project with no workflow", () => {
  assert.equal(stampForDecision(decision("tor")), "20261116T020000Z");
  assert.equal(stampForDecision(null), "");
  assert.match(repositoryNotice("demo", { created: false, imported: true, files: 1, url: "u", repo: "o/demo" }).text, /^Repository ready for `demo`: <u\|o\/demo>\. 1 file copied as approved;/);
  assert.equal(completionText({ id: "demo" }), "iteration complete");
});
