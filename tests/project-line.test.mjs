// Plan #347 (owner, 2026-12-06): three things a person sees about a run.
//   1. A project's message in the channel says where the project is now and
//      who has to act next.
//   2. A run that may have stopped has a Check now button on its status.
//   3. A run that moved again after that says since when.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { checkedWords } from "../lib/phase-watch.mjs";
import { lineWords, movedProjectLine, NO_STATE, projectLineOf, projectNamedLine } from "../lib/project-line.mjs";
import { projectNamedLine as fromSetup } from "../lib/project-setup-slack.mjs";
import { finalNotice, followProjectLine, pendingResume, refreshedRunStatus, RUN_CHECK, STALL_MS, startedNotice, startRunStatus, statusHandle, unfinishedNotice, visibleText } from "../lib/thread-messages.mjs";

const ROOT = "1796500000.000100";
const START = Date.UTC(2026, 11, 6, 12, 0, 0);
const shown = (card) => card.blocks.map((block) => block.text?.text ?? block.elements?.[0]?.text ?? "").join("\n");

// A Slack thread whose first message is `root`. Every call is recorded.
function slackWith(root) {
  const calls = [];
  const state = { root };
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "conversations.replies") return { ok: true, messages: state.root ? [state.root] : [] };
    if (method === "chat.update" && body.ts === ROOT) state.root = { ...state.root, text: body.text, blocks: body.blocks };
    return { ok: true, ts: "1796500100.000200" };
  };
  return { slack, calls, state, updates: () => calls.filter((call) => call.method === "chat.update" && call.body.ts === ROOT) };
}

const projectRoot = (extra = {}) => ({ ts: ROOT, bot_id: "B0APP", ...projectNamedLine({ starter: "U1", projectId: "example-project", workflow: "ISO" }), ...extra });

test("the project's message says where the project is and who acts next, for every state", () => {
  const first = projectNamedLine({ starter: "U1", projectId: "example-project", workflow: "ISO" });
  assert.equal(shown(first), `:file_folder: *example-project* · ISO · started by <@U1>\n${NO_STATE}`);
  assert.equal(fromSetup, projectNamedLine, "Setup posts the same line");
  const words = (state) => lineWords(state);
  assert.deepEqual(words({ agent: "tor", state: "running" }), { now: "TOR · karant.ai is working.", next: "nobody yet; the result is posted in the thread." });
  assert.deepEqual(words({ agent: "implementation", state: "stalled" }), { now: "Build · the run may have stopped.", next: "anyone on the project: press Check now in the thread." });
  assert.deepEqual(words({ agent: "tor", state: "decision", waitingFor: ["U1", "U2", "U1", null, "not-an-id"] }), { now: "TOR · waiting for approval.", next: "<@U1>, <@U2>." });
  assert.match(words({ agent: "tor", state: "decision" }).next, /^nobody is allowed to approve this step yet/);
  assert.deepEqual(words({ agent: "tor", state: "waiting", waitingFor: ["U9"] }), { now: "TOR · the agent asked a question.", next: "<@U9>." });
  assert.match(words({ agent: "tester", state: "failed" }).now, /^Testing · stopped with an error\.$/);
  assert.match(words({ agent: "tor", state: "done" }).now, /^TOR · the agent replied in the thread\.$/);
  assert.deepEqual(words({ stage: "tor", state: "approved" }), { now: "TOR approved · the next step is starting.", next: "nobody yet." });
  assert.deepEqual(words({ stage: "closure", state: "complete" }), { now: "Closure approved · every step of this project is approved.", next: "nobody." });
  assert.match(words({ stage: "srs", state: "rejected" }).now, /^Requirements \(SRS\) rejected\.$/);
  assert.match(words({ stage: "srs", state: "revision" }).now, /sent back for revision; karant\.ai is working\.$/);
  assert.equal(words({ agent: "tor", state: "posted" }), null, "progress is not a new state");
  assert.equal(words(), null);
  const waiting = projectNamedLine({ starter: "U1", projectId: "example-project", workflow: "ISO", ...words({ agent: "tor", state: "decision", waitingFor: ["U2"] }) });
  assert.equal(shown(waiting), ":file_folder: *example-project* · ISO · started by <@U1>\n*Now:* TOR · waiting for approval. *Next to act:* <@U2>.");
  assert.equal(waiting.text, "Project example-project, started by <@U1>. Now: TOR · waiting for approval. Next to act: <@U2>.");
});

test("only the app's own project message is read as one, and the same state is not written again", () => {
  const root = projectRoot();
  assert.deepEqual(projectLineOf(root), { projectId: "example-project", workflow: "ISO", starter: "U1", state: NO_STATE });
  assert.equal(projectLineOf({ ...root, bot_id: undefined }), null, "a person's message that looks like one is not");
  assert.equal(projectLineOf({ ts: ROOT, bot_id: "B", text: "Workflow menu", blocks: [{ type: "section", text: { text: "*What would you like to do?*" } }] }), null);
  assert.equal(projectLineOf(null), null);
  const moved = movedProjectLine(root, { agent: "tor", state: "running" });
  assert.match(shown(moved), /\*Now:\* TOR · karant\.ai is working\./);
  assert.match(shown(moved), /^:file_folder: \*example-project\* · ISO · started by <@U1>/, "the project, its workflow and its starter stay");
  assert.equal(movedProjectLine({ ...root, blocks: moved.blocks }, { agent: "tor", state: "running" }), null);
  assert.equal(movedProjectLine(root, { agent: "tor", state: "posted" }), null);
  assert.equal(movedProjectLine({ ts: ROOT, user: "U1", text: "@app new project" }, { agent: "tor", state: "running" }), null);
});

test("the line in the channel is rewritten when the project's thread hangs under it, and never under a person's message", async () => {
  const project = slackWith(projectRoot());
  assert.equal(await followProjectLine(project.slack, { channelId: "C", threadTs: ROOT }, { agent: "tor", state: "decision", waitingFor: ["U2"] }), true);
  assert.equal(project.updates().length, 1);
  assert.match(shown({ blocks: project.updates()[0].body.blocks }), /\*Now:\* TOR · waiting for approval\. \*Next to act:\* <@U2>\./);
  assert.equal(await followProjectLine(project.slack, { channelId: "C", threadTs: ROOT }, { agent: "tor", state: "decision", waitingFor: ["U2"] }), false, "it already says so");
  assert.equal(project.updates().length, 1);
  // A project started by mentioning the app: the first message is the person's, and it is left alone.
  const person = slackWith({ ts: ROOT, user: "U1", text: "<@U0APP> new project, TOR attached" });
  assert.equal(await followProjectLine(person.slack, { channelId: "C", threadTs: ROOT }, { agent: "tor", state: "running" }), null);
  assert.equal(person.updates().length, 0);
  // Slack failing never stops the work that is being followed.
  assert.equal(await followProjectLine(async () => { throw new Error("slack is down"); }, { channelId: "C", threadTs: ROOT }, { agent: "tor", state: "running" }), false);
  assert.equal(await followProjectLine(project.slack, { channelId: "C", threadTs: null }, { agent: "tor", state: "running" }), false);
});

test("a run's status moves the project's line: started, working, then whose decision it is", async () => {
  const { slack, calls, updates } = slackWith(projectRoot());
  const status = await startRunStatus(slack, { channelId: "C", threadTs: ROOT }, startedNotice({ agent: "tor", projectId: "example-project" }));
  assert.equal(updates().length, 1, "the line follows from the run's first moment");
  assert.match(shown({ blocks: updates()[0].body.blocks }), /\*Now:\* TOR · karant\.ai is working\./);
  // Refreshes of a working run change nothing in the channel, and do not ask Slack again.
  const reads = () => calls.filter((call) => call.method === "conversations.replies").length;
  const before = reads();
  await status.update(unfinishedNotice({ agent: "tor", sessionId: "s", nextIndex: 4, startedAt: START, now: START + 60_000 }));
  await status.update(unfinishedNotice({ agent: "tor", sessionId: "s", nextIndex: 9, startedAt: START, now: START + 180_000 }));
  assert.equal(updates().length, 1);
  assert.equal(reads(), before);
  // It may have stopped: the channel says so, and where to press.
  await status.update(unfinishedNotice({ agent: "tor", sessionId: "s", nextIndex: 9, startedAt: START, now: START + STALL_MS, stalled: true }));
  assert.match(shown({ blocks: updates().at(-1).body.blocks }), /\*Now:\* TOR · the run may have stopped\. \*Next to act:\* anyone on the project: press Check now in the thread\./);
  // The run ends with a card: the people who may decide it are named.
  await status.update(finalNotice({ agent: "tor", state: "decision", waitingFor: ["U2", "U3"] }));
  assert.match(shown({ blocks: updates().at(-1).body.blocks }), /\*Now:\* TOR · waiting for approval\. \*Next to act:\* <@U2>, <@U3>\./);
  assert.equal(updates().length, 3);
  // A status without a thread, or under a person's message, follows nothing.
  const alone = slackWith(projectRoot());
  await statusHandle({ slack: alone.slack, channelId: "C", ts: "5.0" }).update(finalNotice({ agent: "tor", state: "done" }));
  assert.equal(alone.calls.some((call) => call.method === "conversations.replies"), false);
  const person = slackWith({ ts: ROOT, user: "U1", text: "hello" });
  const theirs = statusHandle({ slack: person.slack, channelId: "C", ts: "5.0", threadTs: ROOT });
  await theirs.update(finalNotice({ agent: "tor", state: "waiting", waitingFor: ["U1"] }));
  await theirs.update(finalNotice({ agent: "tor", state: "done" }));
  assert.equal(person.calls.filter((call) => call.method === "conversations.replies").length, 1, "asked once, then left alone");
  assert.equal(person.updates().length, 0);
});

test("each kind of status says what the channel line needs", () => {
  assert.deepEqual(startedNotice({ agent: "tor" }).line, { agent: "tor", state: "running" });
  assert.equal(startedNotice({}).line, null);
  assert.deepEqual(unfinishedNotice({ agent: "tor", sessionId: "s", nextIndex: 1 }).line, { agent: "tor", state: "running" });
  assert.deepEqual(unfinishedNotice({ agent: "tor", sessionId: "s", nextIndex: 1, stalled: true }).line, { agent: "tor", state: "stalled" });
  assert.deepEqual(finalNotice({ agent: "tor", state: "decision", waitingFor: ["U2"] }).line, { agent: "tor", state: "decision", waitingFor: ["U2"] });
  assert.deepEqual(finalNotice({ agent: "tor", state: "waiting", waitingFor: ["U1"] }).line, { agent: "tor", state: "waiting", waitingFor: ["U1"] });
  assert.equal(finalNotice({ agent: "tor", state: "failed" }).line.state, "failed");
  assert.equal(finalNotice({ agent: "tor", state: "done" }).line.state, "done");
  assert.equal(finalNotice({ agent: "tor", state: "posted" }).line, null);
  assert.equal(finalNotice({ agent: "tor", state: "undelivered" }).line, null);
});

test("a run that may have stopped has a Check now button, and no other status has one", () => {
  const stalled = unfinishedNotice({ agent: "implementation", sessionId: "s", nextIndex: 7, startedAt: START, lastActivity: START, now: START + STALL_MS, stalled: true });
  const button = stalled.blocks.find((block) => block.type === "actions")?.elements?.[0];
  assert.deepEqual({ id: button.action_id, label: button.text.text }, { id: RUN_CHECK, label: "Check now" });
  assert.equal(RUN_CHECK, "run_check");
  assert.match(stalled.blocks[0].text.text, /^\*🔴 Build · may have stopped\*\n_.*Press Check now, or reply "continue" in this thread, to check again\./);
  assert.match(stalled.blocks[0].text.text, /\*Waiting on   You: press Check now\*/);
  // What the watch reads from the text is unchanged: the button is only shown.
  assert.match(stalled.text, /Reply "continue" in this thread to check again\./);
  assert.equal(pendingResume([{ bot_id: "B", ts: "2.0", text: stalled.text }], "s").stalled, true);
  for (const other of [unfinishedNotice({ agent: "implementation", sessionId: "s", nextIndex: 7, startedAt: START, now: START + 60_000 }), finalNotice({ agent: "implementation", state: "done" }), startedNotice({ agent: "implementation" })]) {
    assert.equal(other.blocks.some((block) => block.type === "actions"), false);
  }
});

test("a run that moved again after it may have stopped says since when, until it ends", () => {
  const stalledText = unfinishedNotice({ agent: "implementation", sessionId: "s", nextIndex: 7, startedAt: START, lastActivity: START, now: START + STALL_MS, stalled: true }).text;
  const pending = pendingResume([{ bot_id: "B", ts: "2.0", text: stalledText }], "s");
  assert.deepEqual({ stalled: pending.stalled, resumedAt: pending.resumedAt }, { stalled: true, resumedAt: null });
  // Still nothing: it stays as it is. Something new: it is running again, from now.
  const now = START + STALL_MS + 120_000;
  assert.equal(refreshedRunStatus({ pending, turn: { nextIndex: 7 }, startedAt: START, now }).state, "stalled");
  const moved = refreshedRunStatus({ pending, turn: { nextIndex: 12 }, startedAt: START, now });
  assert.equal(moved.state, "advanced");
  assert.match(moved.notice.text, new RegExp(`\\(resumed ${Math.floor(now / 1000)}\\)`));
  assert.match(moved.notice.blocks[0].text.text, new RegExp(`Build · running again since <!date\\^${Math.floor(now / 1000)}\\^\\{time\\}\\|12:12 UTC>\\*`));
  assert.equal(moved.notice.blocks.some((block) => block.type === "actions"), false, "the button goes when the run moves");
  assert.doesNotMatch(visibleText(moved.notice.text), /resumed/, "the marker is never shown");
  // The time is kept through later refreshes of the same run.
  const later = pendingResume([{ bot_id: "B", ts: "2.0", text: moved.notice.text }], "s");
  assert.equal(later.resumedAt, Math.floor(now / 1000) * 1000);
  const again = refreshedRunStatus({ pending: later, turn: { nextIndex: 20 }, startedAt: START, now: now + 120_000 });
  assert.match(again.notice.blocks[0].text.text, new RegExp(`running again since <!date\\^${Math.floor(now / 1000)}\\^`));
  // A run that never stopped says nothing of the kind, and a run that stops again shows that instead.
  assert.doesNotMatch(unfinishedNotice({ agent: "implementation", sessionId: "s", nextIndex: 7, startedAt: START, now: START + 60_000 }).blocks[0].text.text, /running again/);
  const stoppedAgain = unfinishedNotice({ agent: "implementation", sessionId: "s", nextIndex: 20, startedAt: START, now: now + STALL_MS, stalled: true, resumedAt: now });
  assert.doesNotMatch(stoppedAgain.text, /resumed/);
  assert.match(stoppedAgain.blocks[0].text.text, /may have stopped/);
});

test("whoever presses Check now is told what the check found", () => {
  assert.equal(checkedWords({ status: "delivered", ended: true }), "Checked: the agent had output waiting. It is posted in this thread now.");
  assert.equal(checkedWords({ status: "stalled", minutes: 14 }), "Checked: still no progress for 14 minutes. If it stays like this, ask karant.ai in this thread to start this step again.");
  assert.match(checkedWords({ status: "advanced" }), /the run is moving/);
  assert.match(checkedWords({ status: "waiting" }), /the run is moving/);
  assert.match(checkedWords({ status: "finished" }), /the run has ended/);
  assert.match(checkedWords({ status: "failed" }), /stopped with an error/);
  assert.match(checkedWords({ status: "raced" }), /another check was already under way/);
  assert.equal(checkedWords({ status: "idle" }), "Checked: no run is waiting in this thread.");
  assert.equal(checkedWords(null), "Checked: no run is waiting in this thread.");
});

test("in Slack, Check now asks the permission first, and a decision moves the channel line", async () => {
  const slack = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(slack, /if \(action\.actionId === RUN_CHECK\) return handleRunCheck\(action, ctx\);/);
  const handler = slack.slice(slack.indexOf("async function handleRunCheck"), slack.indexOf("// A message that is only a mention of the app"));
  assert.ok(handler.indexOf('"thread.reply", projectId)') > 0);
  assert.ok(handler.indexOf('"thread.reply", projectId)') < handler.indexOf("await watchThread("), "nothing is checked for someone who may not reply in the thread");
  assert.match(handler, /rootUser: me,\s+allowedUserIds: \[me\],/);
  assert.match(handler, /await tell\(checkedWords\(result\)\);/);
  const gate = await readFile(new URL("../lib/slack-gate.ts", import.meta.url), "utf8");
  assert.equal((gate.match(/await followDecision\(ctx, result\.status, result\.decision as \{ stage\?: string \} \| undefined, outlook\);/g) ?? []).length, 2);
  assert.match(gate, /status === "approved" \? \(outlook\.next === null \? "complete" : "approved"\) : status === "rejected" \? "rejected" : "revision"/);
  // Every run status knows its thread, so every start, refresh and end can move the line.
  assert.match(await readFile(new URL("../lib/thread-work.mjs", import.meta.url), "utf8"), /statusHandle\(\{ slack, channelId, ts: posted\?\.ts \?\? null, ref, threadTs \}\)/);
  assert.match(await readFile(new URL("../lib/phase-watch.mjs", import.meta.url), "utf8"), /work: pending\.work, threadTs, resumedAt: pending\.resumedAt \?\? null, stalledFrom: pending\.stalled \? pending\.startIndex : null, team: pending\.team \?\? null, notes: pending\.notes \?\? null \}\)/);
});
