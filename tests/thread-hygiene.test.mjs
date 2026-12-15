// What people see in the thread carries no run plumbing: no JSON records, no
// (ref …) or (resume …) markers, no session ids. The records stay in each
// message's text, where the readers parse them; Slack shows the blocks.
// Live 2026-11-30 (task-tracker-lite-7655): a JSON block after every approval,
// "(resume implementation wrun_41M8… 9072)", "Gate recorded approved for …".
import assert from "node:assert/strict";
import test from "node:test";
import { bindingMessage, phaseSessionFromThread, renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { decisionNotice } from "../lib/slack-gate.mjs";
import { FINISHED_NOTICE, activeReader, pendingResume, unfinishedNotice, visibleText, workingNotice } from "../lib/thread-work.mjs";
import { watchThread } from "../lib/phase-watch.mjs";
import { stepTitle } from "../lib/phases.mjs";

const PLUMBING = /```|"kind"|\(ref |\(resume |wrun_|sess-/;

function shown(payload) {
  // A sent B2 card: its title is the message's own block, the rest is in its colour bar.
  return (payload.attachments?.length ? [...(payload.blocks ?? []), ...(payload.attachments[0].blocks ?? [])] : payload.blocks ?? [])
    .flatMap((block) => [block.text?.text, ...(block.elements ?? []).map((element) => element.text)])
    .filter(Boolean)
    .join("\n");
}

test("notices show text without run markers, and keep the markers in the text", () => {
  const working = workingNotice("a:wrun_1-ask-1");
  assert.match(working.text, /\(ref a:wrun_1-ask-1\)$/);
  assert.equal(shown(working), "*⏳ 🟢 Working on it*\nThis can take a few minutes.\n*Waiting on   Nobody: the agent is working*");
  const unfinished = unfinishedNotice({ agent: "implementation", sessionId: "wrun_9", nextIndex: 9072, lastActivity: Date.UTC(2026, 10, 30, 16, 5) });
  assert.match(unfinished.text, /\(resume implementation wrun_9 9072\)$/);
  assert.doesNotMatch(shown(unfinished), PLUMBING);
  assert.match(shown(unfinished), /^\*⏳ 🟢 Build · working\*\nProgress   ⬜⬜⬜\nLast activity   <!date\^1796054700\^\{time\}\|16:05 UTC>/);
  assert.doesNotMatch(shown(FINISHED_NOTICE), PLUMBING);
  assert.equal(visibleText("a (ref x) b (resume tester s 1)"), "a b");
});

test("the readers still find the markers in the text", () => {
  const notice = unfinishedNotice({ agent: "tester", sessionId: "wrun_7", nextIndex: 3570 });
  const resume = pendingResume([{ bot_id: "B", text: notice.text, ts: "1.0" }], "wrun_7");
  assert.equal(resume.startIndex, 3570);
  const now = Date.now();
  assert.ok(activeReader([{ bot_id: "B", text: workingNotice("m:1.2").text, ts: String((now - 1000) / 1000) }], now));
});

test("the session binding shows one line naming the step, and the record still binds the thread", () => {
  const binding = renderThreadProjectBinding({ projectId: "task-tracker-lite-7655", threadTs: "1.2", agent: "implementation", sessionId: "wrun_41M8", idempotencyKey: "k", pr: 169 });
  const message = bindingMessage(binding);
  assert.equal(shown(message), "Build started for `task-tracker-lite-7655`.");
  assert.doesNotMatch(shown(message), PLUMBING);
  assert.match(message.text, /^Build started/);
  const bound = phaseSessionFromThread([{ bot_id: "B", text: message.text }]);
  assert.equal(bound.sessionId, "wrun_41M8");
  assert.equal(bound.agent, "implementation");
});

test("a recorded decision names the step and what happens next, not the plumbing", () => {
  assert.equal(
    decisionNotice("approved", { stage: "planning", pr: 169 }, { next: "implementation" }).text,
    "Approved: Feature-issue plan (pull request #169). Recording it as the new baseline. Build starts next.",
  );
  assert.equal(decisionNotice("approved", { stage: "closure", pr: 195 }).text, "Approved: Closure (pull request #195). Recording it as the new baseline.");
  assert.match(decisionNotice("rejected", { stage: "uat", pr: 191 }).text, /^Rejected: User acceptance \(UAT\).*Nothing was merged\.$/);
  assert.match(decisionNotice("revise", { stage: "srs", pr: 163 }).text, /^Revision requested: Requirements \(SRS\)/);
});

test("every step has a name for people", () => {
  for (const agent of ["tor", "project-planner", "specification", "architecture", "planning", "implementation", "tester", "acceptance", "release", "closure"]) {
    assert.notEqual(stepTitle({ agent }), "This step", agent);
  }
  assert.equal(stepTitle({ stage: "setup" }), "Project setup");
});

test("the watch rewrites a notice with its blocks, so the old text does not stay on screen", async () => {
  const sessionId = "wrun_5";
  const notice = unfinishedNotice({ agent: "implementation", sessionId, nextIndex: 10 });
  const binding = renderThreadProjectBinding({ projectId: "p", threadTs: "1.0", agent: "implementation", sessionId });
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "conversations.replies") {
      return { ok: true, messages: [{ bot_id: "B", ts: "1.1", text: bindingMessage(binding).text }, { bot_id: "B", ts: "1.2", text: notice.text }] };
    }
    return { ok: true };
  };
  const moved = await watchThread({ slack, channelId: "C", teamId: "T", threadTs: "1.0", readReply: async () => ({ reply: "", cards: [], question: null, ended: false, nextIndex: 20 }) });
  assert.equal(moved.status, "advanced");
  const update = calls.find((call) => call.method === "chat.update");
  assert.ok(update.body.attachments?.[0]?.blocks?.length, "update carries blocks, in the colour bar");
  // Slack shows a message's text when the message has no blocks of its own:
  // the title is that block, so the readers' text is never on screen.
  assert.equal(update.body.blocks.length, 1);
  assert.match(update.body.blocks[0].text.text, /^\*.*Build · .*\*$/);
  assert.match(update.body.text, /\(resume implementation wrun_5 20\)/, "the readers' text is unchanged");
  assert.doesNotMatch(shown(update.body), PLUMBING);
  calls.length = 0;
  const ended = await watchThread({ slack, channelId: "C", teamId: "T", threadTs: "1.0", readReply: async () => ({ reply: "", cards: [], question: null, ended: true, nextIndex: 20 }) });
  assert.equal(ended.status, "finished");
  assert.equal(shown(calls.find((call) => call.method === "chat.update").body), "*Build · replied, no card*\nThe reply is below. No approval card was posted, so nothing waits for a decision.\n*Waiting on   Nobody*");
});
