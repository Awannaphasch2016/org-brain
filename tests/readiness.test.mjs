// CD-034 (owner, 2026-12-02): a gate card offers Approve only when every
// mandatory technical check of its phase has passed. While checks run the
// first button reads "Checks running (x of y)"; Reject and Request revision
// stay available. A failure is sent back to the agent automatically, at most
// twice per pull request.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { deliverPhaseOutput } from "../lib/orchestrator.mjs";
import { requiredChecksForBranch } from "../lib/gate-decision.mjs";
import {
  NOT_READY_ACTION,
  autoRevisionReason,
  mandatoryChecks,
  notReadyText,
  previewContext,
  readiness,
  readinessFromBlocks,
  readinessLine,
  withReadiness,
  withReadinessControls,
} from "../lib/readiness.mjs";
import { newestReadinessCard, readinessWatcher, cardsSeen } from "../lib/readiness-watch.mjs";
import { gateDecisionBlocks, renderGateCard } from "../lib/slack-gate.mjs";

const HEAD = "a".repeat(40);
const OWNER = "U0CFRUV378D";

const run = (name, conclusion = "success", status = "completed") => ({ name, status, conclusion: status === "completed" ? conclusion : null });

function card(stage = "testing") {
  return renderGateCard({ projectId: "demo", stage, repo: "o/r", pr: 302, headSha: HEAD });
}

function approveButton(blocks) {
  return blocks.find((block) => block.type === "actions").elements[0];
}

test("each phase has its mandatory checks: the platform check for documents, and the product's own checks for code", () => {
  assert.deepEqual(mandatoryChecks("srs").runs, ["check"]);
  assert.deepEqual(mandatoryChecks("release").runs, ["check"]);
  for (const stage of ["implementation", "testing", "uat"]) {
    const plan = mandatoryChecks(stage, { projectId: "task-tracker-lite-1675" });
    assert.deepEqual(plan.runs, ["check", "project", "verify"]);
    assert.deepEqual(plan.whenPresent, ["proof"]);
    assert.equal(plan.preview.context, "Vercel – iso-task-tracker-lite-1675");
  }
  assert.equal(previewContext("Demo_1"), "Vercel – iso-demo-1");
  // The merge requires browser verification on a code branch.
  assert.deepEqual(requiredChecksForBranch("impl/demo/20261202T000000Z"), ["check", "project", "verify"]);
  assert.deepEqual(requiredChecksForBranch("test/demo/20261202T000000Z"), ["check", "project"], "a test report's verification failures are its defects");
});

test("readiness counts each mandatory check: running until all pass, failed as soon as one fails", () => {
  const running = readiness({ stage: "testing", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify", null, "in_progress")] });
  assert.equal(running.state, "running");
  assert.equal(`${running.passed} of ${running.total}`, "2 of 3");

  // Proof and the preview count once they appear.
  const all = readiness({
    stage: "testing",
    projectId: "demo",
    checkRuns: [run("check"), run("project"), run("verify"), run("proof")],
    statuses: [{ context: "Vercel – iso-demo", state: "success" }, { context: "Vercel – platform-app", state: "failure" }],
  });
  assert.equal(all.state, "passed");
  assert.equal(all.total, 5, "another Vercel project's status is not this project's preview");

  // A build whose verification and preview failed is not ready.
  const failed = readiness({ stage: "implementation", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify", "failure"), run("proof", null, "in_progress")], statuses: [{ context: "Vercel – iso-demo", state: "failure" }] });
  assert.equal(failed.state, "failed");
  assert.equal(notReadyText(failed, 302), "Approve is not available for pull request #302: these mandatory checks failed: Browser verification, Vercel preview. Use Request revision or Reject.");
  assert.match(notReadyText(running, 302), /2 of 3 mandatory checks have passed/);

  // Testing (owner, 2026-12-04): the same failures are the test report's
  // defects. Live 2026-12-02, #302: verification and the preview failed, and
  // approving the report is what starts the build run that fixes them.
  const report = readiness({ stage: "testing", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify", "failure"), run("proof", "failure")], statuses: [{ context: "Vercel – iso-demo", state: "failure" }] });
  assert.equal(report.state, "passed");
  assert.match(readinessLine(report), /✓ Browser verification \(ran; its failures go in the report as defects\)/);
  assert.equal(readiness({ stage: "testing", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify", null, "in_progress")] }).state, "running", "it must still finish");
  assert.equal(readiness({ stage: "testing", projectId: "demo", checkRuns: [run("check"), run("project", "failure"), run("verify")] }).state, "failed", "the project's own build and tests must pass");

  // UAT hosted on Vercel: the preview is expected before it appears.
  assert.equal(readiness({ stage: "uat", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify")], expectPreview: true }).state, "running");

  // Only the newest run of a check counts.
  const rerun = readiness({ stage: "srs", checkRuns: [{ ...run("check", "failure"), id: 1 }, { ...run("check"), id: 2 }] });
  assert.equal(rerun.state, "passed");
});

test("the card's first button shows the checks running, then Approve; Reject and Request revision stay", () => {
  const running = withReadiness(card(), readiness({ stage: "testing", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify", null, "in_progress")] }));
  const first = approveButton(running.blocks);
  assert.equal(first.action_id, NOT_READY_ACTION);
  assert.equal(first.text.text, "⏳ Checks running (2 of 3)");
  assert.equal(first.style, undefined);
  assert.deepEqual(running.blocks.find((block) => block.type === "actions").elements.slice(1).map((element) => element.action_id), ["gate:reject", "gate:revise"]);
  assert.match(JSON.stringify(running.blocks), /\*Mandatory checks\* \(2 of 3 passed\): ✓ Platform checks  ·  ✓ Project build and tests  ·  ⏳ Browser verification/);
  assert.deepEqual(readinessFromBlocks(running.blocks), { state: "running", passed: 2, total: 3 });

  // Updated in place: one readiness line, and the button becomes Approve.
  const passed = withReadiness(running, readiness({ stage: "testing", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify")] }));
  assert.equal(passed.blocks.filter((block) => String(block.block_id ?? "").startsWith("gate:readiness")).length, 1);
  assert.equal(approveButton(passed.blocks).action_id, "gate:approve");
  assert.equal(approveButton(passed.blocks).text.text, "Approve");
  assert.equal(approveButton(passed.blocks).style, "primary");

  const failed = withReadiness(passed, readiness({ stage: "implementation", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify", "failure")] }), { note: "Sent back." });
  assert.equal(approveButton(failed.blocks).text.text, "✗ Checks failed");
  assert.match(JSON.stringify(failed.blocks), /✗ Browser verification\\nSent back\./);

  // Cancel on a reason field brings back the buttons as the card last showed them.
  const restored = withReadinessControls(gateDecisionBlocks({ projectId: "demo", stage: "testing", repo: "o/r", pr: 302, headSha: HEAD }), readinessFromBlocks(failed.blocks));
  assert.equal(approveButton(restored).action_id, NOT_READY_ACTION);
  // The not-ready button still carries the card's pull request and commit.
  assert.equal(JSON.parse(approveButton(restored).value).headSha, HEAD);
});

// Issue #435: after the check passed on a re-run, the Build card offered
// Approve beside "Automatic send-back used 2 of 2 attempts. Decide with
// Request revision or Reject."
test("a note that sends the person to Request revision or Reject goes once every check has passed", () => {
  const failing = readiness({ stage: "implementation", projectId: "demo", checkRuns: [run("check"), run("project", "failure"), run("verify")] });
  const passing = readiness({ stage: "implementation", projectId: "demo", checkRuns: [run("check"), run("project"), run("verify")] });
  for (const note of ["Automatic send-back used 2 of 2 attempts. Decide with Request revision or Reject.", "Not sent back automatically: the thread's owner is not an allowed user. Decide with Request revision or Reject."]) {
    const failed = withReadiness(card("implementation"), failing, { note });
    assert.ok(JSON.stringify(failed.blocks).includes(note.slice(0, 40)), "kept while a check fails");
    assert.ok(JSON.stringify(withReadiness(failed, failing).blocks).includes(note.slice(0, 40)), "kept by a refresh that still fails");
    const passed = withReadiness(failed, passing);
    assert.equal(JSON.stringify(passed.blocks).includes(note.slice(0, 40)), false, note);
    assert.equal(approveButton(passed.blocks).action_id, "gate:approve");
  }
  // That the work went back to the agent stays true, and stays said.
  const sentBack = withReadiness(card("implementation"), failing, { note: "Sent back to the agent automatically (attempt 1 of 2). A new card follows when it pushes a fix." });
  assert.match(JSON.stringify(withReadiness(sentBack, passing).blocks), /Sent back to the agent automatically \(attempt 1 of 2\)/);
});

test("a posted gate card shows its readiness, read at its own commit", async () => {
  const posts = [];
  const reads = [];
  await deliverPhaseOutput({
    cards: [card()],
    threadTs: "1.0",
    post: async (payload) => posts.push(payload),
    review: null,
    readinessFor: async (target) => (reads.push(target), readiness({ stage: target.stage, projectId: target.projectId, checkRuns: [run("check", null, "queued")] })),
  });
  assert.deepEqual(reads, [{ stage: "testing", pr: 302, headSha: HEAD, projectId: "demo", repo: "o/r" }]);
  assert.equal(approveButton(posts.at(-2).blocks).text.text, "⏳ Checks running (0 of 3)");
  assert.equal(posts.at(-1).text, "Next step for you: decide on the Testing card above (pull request #302): Approve, Reject, or Request revision. Approve appears on it once its checks pass; the other buttons work now.");

  // A phase with no Approve (a baseline) is left as it is.
  const quiet = [];
  await deliverPhaseOutput({ cards: [card("implementation-baseline")], post: async (payload) => quiet.push(payload), review: null, readinessFor: async () => assert.fail("not read") });
  assert.equal(readinessFromBlocks(quiet.at(-2).blocks), null);
});

function fakeGithub({ checkRuns, statuses = [], comments = [], headSha = HEAD, state = "open" }) {
  const calls = [];
  const client = {
    owner: "o",
    repo: "r",
    identity: { botLogin: "factory[bot]", kind: "app", label: "factory" },
    async request(method, path, options = {}) {
      calls.push({ method, path, body: options.body });
      if (method === "GET" && path === "/repos/o/r/pulls/302") return { number: 302, state, head: { sha: headSha, ref: "test/demo/x" }, base: { sha: "b".repeat(40) } };
      if (method === "GET" && /\/pulls\/302\/(reviews|comments)$/.test(path)) return [];
      if (method === "GET" && path === "/repos/o/r/issues/302/comments") return comments;
      if (method === "GET" && path.endsWith("/status")) return { state: "pending", statuses };
      if (method === "GET" && path.endsWith("/check-runs")) return { check_runs: checkRuns() };
      if (method === "POST" && path === "/repos/o/r/issues/302/comments") {
        comments.push({ id: comments.length + 1, body: options.body.body, user: { login: "factory[bot]" } });
        return { html_url: "c" };
      }
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  return { client, calls, comments };
}

function fakeSlack() {
  const calls = [];
  return { calls, slack: async (method, body) => (calls.push({ method, body }), { ok: true }) };
}

function threadWith(cardPayload) {
  return [{ ts: "1.0", user: OWNER, text: "root" }, { ts: "5.0", bot_id: "B1", text: cardPayload.text, blocks: cardPayload.blocks }];
}

test("the phase watch turns the button into Approve once every check passes, and leaves an unchanged card alone", async () => {
  let runs = [run("check"), run("project"), run("verify", null, "in_progress")];
  const { client } = fakeGithub({ checkRuns: () => runs });
  const posted = withReadiness(card(), readiness({ stage: "testing", projectId: "demo", checkRuns: runs }));
  const { slack, calls } = fakeSlack();
  const watch = readinessWatcher({ createClient: async () => client, deliver: async () => assert.fail("nothing is sent back") });
  const common = { slack, channelId: "C1", teamId: "T1", threadTs: "1.0", rootUser: OWNER, allowedUserIds: [OWNER] };

  assert.equal(await watch({ ...common, messages: threadWith(posted) }), null, "nothing changed, nothing edited");
  assert.equal(calls.length, 0);

  runs = [run("check"), run("project"), run("verify")];
  assert.deepEqual(await watch({ ...common, messages: threadWith(posted) }), { status: "readiness-passed" });
  assert.equal(calls[0].method, "chat.update");
  assert.equal(calls[0].body.ts, "5.0");
  assert.equal(approveButton(calls[0].body.blocks).action_id, "gate:approve");

  // A card already showing Approve, or one whose pull request moved on, is not read.
  assert.equal(newestReadinessCard(threadWith({ text: "x", blocks: calls[0].body.blocks })).shown.state, "passed");
  assert.equal(await watch({ ...common, messages: threadWith({ text: "x", blocks: calls[0].body.blocks }) }), null);
  // A card posted before CD-034 gets its readiness line on the first run.
  calls.length = 0;
  assert.deepEqual(await watch({ ...common, messages: threadWith(card()) }), { status: "readiness-passed" });
  assert.match(JSON.stringify(calls[0].body.blocks), /Mandatory checks\* \(3 of 3 passed\)/);
  const moved = fakeGithub({ checkRuns: () => runs, headSha: "c".repeat(40) });
  assert.equal(await readinessWatcher({ createClient: async () => moved.client })({ ...common, messages: threadWith(posted) }), null);
});

test("a failed check sends the work back to the agent automatically, at most twice per pull request", async () => {
  const runs = [run("check"), run("project"), run("verify", "failure")];
  const github = fakeGithub({ checkRuns: () => runs });
  const posted = withReadiness(card("implementation"), readiness({ stage: "implementation", projectId: "demo", checkRuns: [run("check", null, "in_progress")] }));
  const { slack, calls } = fakeSlack();
  const delivered = [];
  const watch = readinessWatcher({ createClient: async () => github.client, deliver: async (input) => (delivered.push(input), { status: "sent" }), now: () => "2026-12-02T22:00:00.000Z" });
  const common = { slack, channelId: "C1", teamId: "T1", threadTs: "1.0", rootUser: OWNER, allowedUserIds: [OWNER] };

  const first = await watch({ ...common, messages: threadWith(posted) });
  assert.deepEqual(first, { status: "auto-revision", attempt: 1, sent: "sent" });
  assert.match(github.comments[0].body, /^\*\*Sent back to the agent automatically\*\* \(attempt 1 of 2\): mandatory checks failed on commit `aaaaaaa`: Browser verification \(CD-034\)\./);
  assert.equal(delivered.length, 1);
  assert.deepEqual(delivered[0].actor, { userId: OWNER, teamId: "T1", channelId: "C1", threadTs: "1.0" });
  assert.equal(delivered[0].decision.action, "revise");
  assert.equal(delivered[0].decision.reason, autoRevisionReason({ pr: 302, headSha: HEAD, failed: ["Browser verification"], attempt: 1 }));
  assert.match(delivered[0].decision.reason, /do not weaken or skip a check/);
  assert.equal(approveButton(calls[0].body.blocks).text.text, "✗ Checks failed");
  assert.match(JSON.stringify(calls[0].body.blocks), /Sent back to the agent automatically \(attempt 1 of 2\)/);

  // The next run of the watch does not send the same commit back again.
  const again = await watch({ ...common, messages: threadWith({ text: "x", blocks: calls[0].body.blocks }) });
  assert.equal(again, null);
  assert.equal(delivered.length, 1);

  // A second failed commit is attempt 2; a third is not sent back.
  github.comments.push({ body: github.comments[0].body.replace(HEAD, "d".repeat(40)).replace('"attempt": 1', '"attempt": 2'), user: { login: "factory[bot]" } });
  const third = await watch({ ...common, messages: threadWith(posted) });
  assert.deepEqual(third, { status: "readiness-failed" }, "attempt 1 is recorded for this commit: the card says so, nothing is sent");
  assert.equal(delivered.length, 1);
  github.comments.splice(0, github.comments.length,
    { body: github.comments[0].body.replace(HEAD, "e".repeat(40)), user: { login: "factory[bot]" } },
    { body: github.comments[1].body, user: { login: "factory[bot]" } });
  calls.length = 0;
  const limited = await watch({ ...common, messages: threadWith(posted) });
  assert.deepEqual(limited, { status: "readiness-failed" });
  assert.equal(delivered.length, 1);
  assert.match(JSON.stringify(calls[0].body.blocks), /Automatic send-back used 2 of 2 attempts\. Decide with Request revision or Reject\./);

  // A send-back by someone else's bot account does not count, and a thread
  // whose owner is not an allowed user is not sent back.
  const unowned = fakeGithub({ checkRuns: () => runs });
  const none = [];
  const result = await readinessWatcher({ createClient: async () => unowned.client, deliver: async (input) => none.push(input) })({ ...common, rootUser: "U0OTHER", messages: threadWith(posted) });
  assert.deepEqual(result, { status: "readiness-failed" });
  assert.equal(none.length, 0);
  assert.equal(unowned.comments.length, 0);
});

test("the gate, the phase watch, and the card's controls are wired to the readiness", async () => {
  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.match(gate, /if \(action\.actionId === NOT_READY_ACTION\) \{\n\s+try \{\n\s+await explainNotReady\(ctx, action, options\.createClient\);/);
  assert.match(gate, /await whisper\(slackOf\(ctx\), .*, action\.user\.id, text\);/);
  assert.match(gate, /withReadinessControls\(gateDecisionBlocks\(/);
  const gateMjs = await readFile(new URL("../lib/slack-gate.mjs", import.meta.url), "utf8");
  assert.match(gateMjs, /const ready = await commitReadiness\(input\.client, \{ sha: button\.headSha, stage: button\.stage, projectId: button\.projectId/);
  const github = await readFile(new URL("../lib/github.mjs", import.meta.url), "utf8");
  assert.match(github, /if \(ready\.state !== "passed"\) throw new Error\(`merge refused: \$\{notReadyText\(ready, pullNumber\)\}`\);/);
  const schedule = await readFile(new URL("../agents/specification/agent/schedules/phase-watch.ts", import.meta.url), "utf8");
  assert.match(schedule, /readinessWatch: readinessWatcher\(\{ createClient: createGateGithubClient/);
  const orchestrator = await readFile(new URL("../lib/orchestrator.mjs", import.meta.url), "utf8");
  assert.match(orchestrator, /readinessFor = readinessReader\(readRegister\?\.createClient\)/);
});

test("a test report whose verification found failures is not sent back: its card offers Approve", async () => {
  const runs = [run("check"), run("project"), run("verify", "failure")];
  const github = fakeGithub({ checkRuns: () => runs });
  const posted = withReadiness(card("testing"), readiness({ stage: "testing", projectId: "demo", checkRuns: [run("check", null, "in_progress")] }));
  const { slack, calls } = fakeSlack();
  const watch = readinessWatcher({ createClient: async () => github.client, deliver: async () => assert.fail("a test report is not sent back for its findings") });
  const result = await watch({ slack, channelId: "C1", teamId: "T1", threadTs: "1.0", rootUser: OWNER, allowedUserIds: [OWNER], messages: threadWith(posted) });
  assert.deepEqual(result, { status: "readiness-passed" });
  assert.equal(approveButton(calls[0].body.blocks).action_id, "gate:approve");
  assert.equal(github.comments.length, 0);
});

test("in a project's own repository the card names the check for what it is there", () => {
  const runs = [{ id: 1, name: "check", status: "completed", conclusion: "success", startedAt: "2026-12-05T00:00:00Z" }];
  const label = (input) => readiness({ stage: "tor", projectId: "demo", checkRuns: runs, ...input }).items.find((item) => item.name === "check").label;
  assert.equal(label({}), "Platform checks");
  assert.equal(label({ ownRepository: true }), "Repository layout");
});

// L-111: the watch says what it read and did, and reads Slack's answer to an edit.
test("each run logs one line for a thread's card, and a refused edit is logged with Slack's reason", async () => {
  const runs = [run("check"), run("project"), run("verify")];
  const { client } = fakeGithub({ checkRuns: () => runs });
  const lines = [];
  const common = { channelId: "C1", teamId: "T1", threadTs: "1.0", rootUser: OWNER, allowedUserIds: [OWNER] };
  const watch = readinessWatcher({ createClient: async () => client, log: (line) => lines.push(line) });

  // Edited: what was shown, what the checks say, and that Slack took the edit.
  const { slack } = fakeSlack();
  await watch({ ...common, slack, messages: threadWith(card()) });
  assert.match(lines[0], /^\[readiness\] thread=1\.0 result=edited pr=302 sha=[0-9a-f]{7} stage=testing shown=unknown state=passed checks=check:passed,project:passed,verify:passed edit=ok note=none$/);

  // Slack refuses the edit: the card stays as it was, and the log says why.
  const errors = [];
  const original = console.error;
  console.error = (line) => errors.push(String(line));
  try {
    await watch({ ...common, slack: async () => ({ ok: false, error: "invalid_blocks", response_metadata: { messages: ["[ERROR] must be less than 3001 characters"] } }), messages: threadWith(card()) });
  } finally {
    console.error = original;
  }
  assert.match(lines[1], /result=edited .* edit=invalid_blocks \[ERROR\] must be less than 3001 characters/);
  assert.match(errors[0], /^\[readiness\] thread=1\.0 pr=302 the card could not be edited: invalid_blocks/);

  // A card the watch does not take up, and a card the thread only points to.
  const person = [{ ts: "5.0", user: OWNER, text: "copied", blocks: card().blocks }];
  assert.equal(await watch({ ...common, slack, messages: person }), null);
  assert.match(lines[2], /result=no-card-taken messages=1 withBlocks=1 cards=1 pr=302 sha=[0-9a-f]{7} fromApp=false shown=none approve=true$/);
  assert.deepEqual(cardsSeen(person).newest.fromApp, false);
  await watch({ ...common, slack, messages: [{ ts: "6.0", bot_id: "B1", text: "Next step for you: decide on the Testing card above (pull request #302): Approve, Reject, or Request revision." }] });
  assert.match(lines[3], /result=no-card-in-messages messages=1 withBlocks=0$/);
  // A thread with no card at all stays quiet.
  await watch({ ...common, slack, messages: [{ ts: "1.0", user: OWNER, text: "root" }] });
  assert.equal(lines.length, 4);

  // A pull request that moved on, and a card already showing Approve.
  const moved = fakeGithub({ checkRuns: () => runs, headSha: "c".repeat(40) });
  await readinessWatcher({ createClient: async () => moved.client, log: (line) => lines.push(line) })({ ...common, slack, messages: threadWith(card()) });
  assert.match(lines[4], /result=pull-moved-or-closed pr=302 .* repo=o\/r pull=open head=ccccccc$/);
  await watch({ ...common, slack, messages: threadWith(withReadiness(card(), readiness({ stage: "testing", projectId: "demo", checkRuns: runs }))) });
  assert.match(lines[5], /result=shown-passed pr=302/);
});

// Owner, 2026-12-06: the card that follows an automatic send-back gets its draft document.
test("an automatic send-back hands the thread's draft-document step to the revision", async () => {
  const runs = [run("check"), run("project"), run("verify", "failure")];
  const github = fakeGithub({ checkRuns: () => runs });
  const { slack } = fakeSlack();
  const delivered = [];
  const asked = [];
  const attacher = async () => ({ permalink: "https://slack/files/draft" });
  const watch = readinessWatcher({
    createClient: async () => github.client,
    documentsFor: (where) => (asked.push(where), attacher),
    deliver: async (input) => (delivered.push(input), { status: "sent" }),
    now: () => "2026-12-06T09:20:00.000Z",
    log: () => undefined,
  });
  const result = await watch({ slack, channelId: "C1", teamId: "T1", threadTs: "1.0", rootUser: OWNER, allowedUserIds: [OWNER], messages: threadWith(card("implementation")) });
  assert.equal(result.status, "auto-revision");
  assert.deepEqual(asked, [{ channelId: "C1", threadTs: "1.0" }]);
  assert.equal(delivered[0].attachDocument, attacher);
  // Without it, as before: the revision is sent with no draft step.
  const bare = fakeGithub({ checkRuns: () => runs });
  const plain = [];
  await readinessWatcher({ createClient: async () => bare.client, deliver: async (input) => (plain.push(input), { status: "sent" }), log: () => undefined })({ slack, channelId: "C1", teamId: "T1", threadTs: "1.0", rootUser: OWNER, allowedUserIds: [OWNER], messages: threadWith(card("implementation")) });
  assert.equal(plain[0].attachDocument, null);
});
