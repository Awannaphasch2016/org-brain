// Owner, 2026-12-04. Option A: a run's one status message holds the run's
// position, in every case. Its look (idea 4): a marker, the step's stage,
// the work count, a bar of stages, and a time estimate; pinned while active.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { deliverPhaseOutput, handleSpecificationInbound, renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { watchThread } from "../lib/phase-watch.mjs";
import { estimateWords, nextStage, progressBar, stageOf, workWords } from "../lib/run-progress.mjs";
import { shownText } from "../lib/b2-card.mjs";
import { adoptRunStatus, finalNotice, loadingEmoji, pendingResume, statusHandle, unfinishedNotice, visibleText } from "../lib/thread-messages.mjs";

const START = 1_796_396_794_000;
// What people see: the B2 card, which a status sends in its colour bar's attachment.
const shown = (payload) => shownText(payload.attachments?.length ? [...(payload.blocks ?? []), ...(payload.attachments[0].blocks ?? [])] : payload.blocks);

test("the bar counts the step's stages, and a run never goes back a stage", () => {
  assert.equal(stageOf("implementation", "load_build_workspace"), 1);
  assert.equal(stageOf("implementation", "commit_issue"), 2);
  assert.equal(stageOf("implementation", "open_reviewed_build"), 3);
  assert.equal(stageOf("tester", "open_verified_test_pull_request"), 4);
  assert.equal(stageOf("specification", "run_srs_unit"), 2);
  assert.equal(stageOf("tor", "create_tor_pull_request"), 4);
  assert.equal(stageOf("reviewer", "post_review"), null, "an agent without stages shows no bar");
  assert.equal(nextStage("implementation", 2, "read_file"), 2);
  assert.equal(nextStage("implementation", null, null), null);
  assert.equal(progressBar("implementation", 2), "🟩🟩⬜");
  assert.equal(progressBar("tester", 4, { done: false }), "🟩🟩🟩🟩");
  assert.equal(progressBar("reviewer", 1), "");
  assert.equal(workWords("implementation", { count: 7, total: 12 }), "7 of 12 feature issues");
  assert.equal(workWords("implementation", { count: 14, total: 12 }), "14 feature issues", "revisions can pass the total");
  assert.equal(workWords("tester", { count: 3 }), "");
  assert.deepEqual(estimateWords("implementation", 135_000), { words: "about 16 min left", late: false });
  assert.deepEqual(estimateWords("implementation", 19 * 60_000), { words: "longer than the usual 18 min", late: true });
});

test("a running status shows the marker, the stage, the work count, the bar, and the estimate", () => {
  const notice = unfinishedNotice({ agent: "implementation", sessionId: "s", nextIndex: 9, activity: { tool: "commit_issue", label: null }, lastActivity: START + 60_000, startedAt: START, now: START + 135_000, work: { count: 7, total: 12 } });
  // Owner, 2026-12-12: the B2 card, with the blue bar and the agent's green dot.
  assert.equal(notice.color, "#1d6fe0");
  assert.equal(shown(notice), [
    "*⏳ 🟢 Build · working*",
    "_2 min so far · about 16 min left · started <!date^1796396794^{time}|15:06 UTC>_",
    "Progress   🟩🟩⬜  stage 2 of 3",
    "Doing   building the feature issues",
    "Work   7 of 12 feature issues",
    "Last activity   <!date^1796396854^{time}|15:07 UTC>",
    "*Waiting on   Nobody: the agent is working*",
    'Reply "continue" in this thread to check now.',
  ].join("\n"));
  assert.match(notice.text, /\(stage 2\) \(work 7\/12\) \(v 2\) \(resume implementation s 9\)$/);
  const read = pendingResume([{ bot_id: "B", ts: "1796396794.000000", text: notice.text }], "s");
  assert.equal(read.stage, 2);
  assert.deepEqual(read.work, { count: 7, total: 12 });

  const late = unfinishedNotice({ agent: "implementation", sessionId: "s", nextIndex: 9, stage: 3, startedAt: START, now: START + 20 * 60_000 });
  // S3 (owner, 2026-12-13): an agent that runs longer than usual turns orange.
  assert.match(shown(late), /^\*⏳ 🟠 Build · working\*\n_20 min so far · longer than the usual 18 min · .*\nProgress   🟩🟩🟩  stage 3 of 3/);
  const waiting = unfinishedNotice({ agent: "tester", sessionId: "s", nextIndex: 9, activity: { tool: "open_verified_test_pull_request", label: null }, lastActivity: START, startedAt: START, now: START + 6 * 60_000 });
  assert.match(shown(waiting), /waiting for browser verification, minute 6 of up to 30/);
  const stalled = unfinishedNotice({ agent: "implementation", sessionId: "s", nextIndex: 9, stalled: true, stage: 2, startedAt: START, lastActivity: START, now: START + 11 * 60_000 });
  assert.match(shown(stalled), /^\*🔴 Build · may have stopped\*/);

  assert.equal(shown(finalNotice({ agent: "implementation", state: "decision", startedAt: START, now: START + 14 * 60_000 })), "*✅ Build · needs your decision*\nDone (14 min). Your decision is needed on the card below.\nProgress   🟩🟩🟩\n*Waiting on   The deciders, on the card below*");
  const failed = finalNotice({ agent: "implementation", state: "failed", failed: { outcome: "failed", message: "model call failed" } });
  assert.equal(failed.color, "#e01e5a");
  assert.match(shown(failed), /^\*🔴 Build · stopped\*\nStopped with an error: model call failed\.\n\*Waiting on   You: press Try again\*/);
  assert.equal(loadingEmoji({}), "⏳");
  assert.equal(loadingEmoji({ FACTORY_LOADING_EMOJI: ":loading:" }), ":loading:");
  assert.equal(loadingEmoji({ FACTORY_LOADING_EMOJI: "<!channel>" }), "⏳", "only an emoji name is accepted");
});

function slackWith(messages) {
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "conversations.replies") return { ok: true, messages };
    return { ok: true, ts: (Date.now() / 1000).toFixed(6) };
  };
  return { slack, calls };
}

test("a status is pinned once its run outlasts the first read, and unpinned when the run ends", async () => {
  const { slack, calls } = slackWith([]);
  const status = statusHandle({ slack, channelId: "C", ts: (Date.now() / 1000).toFixed(6), ref: "m:1" });
  await deliverPhaseOutput({ ended: false, nextIndex: 5, agent: "tester", sessionId: "s", post: async () => assert.fail("nothing to post"), status, review: null });
  assert.deepEqual(calls.map((call) => call.method), ["chat.update", "pins.add"]);
  assert.equal(calls[1].body.timestamp, status.ts);
  assert.equal(status.pinned, true);
  await status.update(finalNotice({ agent: "tester", state: "done" }));
  assert.equal(calls.at(-1).method, "pins.remove");
  assert.equal(status.pinned, false);

  // A run that ends within its first read is never pinned, so short answers
  // add no "pinned a message" line.
  const quick = slackWith([]);
  const short = statusHandle({ slack: quick.slack, channelId: "C", ts: "1796396794.000000", ref: "m:2" });
  await deliverPhaseOutput({ reply: "Done.", ended: true, agent: "tester", sessionId: "s", post: async () => undefined, status: short, review: null, pendingDecision: null });
  assert.equal(quick.calls.some((call) => call.method.startsWith("pins.")), false);

  // Without the Slack permission the status still works, unpinned.
  const denied = statusHandle({ slack: async (method) => (method === "pins.add" ? { ok: false, error: "missing_scope" } : { ok: true }), channelId: "C", ts: "1.0" });
  await denied.pin();
  assert.equal(denied.pinned, false);
});

const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "tester", sessionId: "sess-test" });

test("a 'continue' reads on from the run's own status, and a later watch run posts nothing twice", async () => {
  const s1 = unfinishedNotice({ agent: "tester", sessionId: "sess-test", nextIndex: 40, lastActivity: START, startedAt: START, now: START, stage: 2 });
  const posted = (START / 1000).toFixed(6);
  const thread = [
    { ts: "1.0", user: "U1", text: "root" },
    { ts: posted, bot_id: "B", text: `${s1.text}\n${binding}` },
    { ts: "1796396900.000000", bot_id: "B", text: "An early reply." },
    { ts: "1796397000.000000", user: "U1", text: "continue" },
    { ts: "1796397001.000000", bot_id: "B", text: "Working on it. This can take a few minutes. (ref m:1796397000.000000)" },
  ];
  // The reader starts from S1's marker, though a reply sits below it.
  const outcome = await handleSpecificationInbound({
    projectState: null,
    text: "continue",
    threadMessages: thread,
    actor: { userId: "U1" },
    continueAgent: async () => assert.fail("a continue sends nothing to the agent"),
    readReply: async ({ startIndex }) => ({ reply: "Final reply.", cards: [], question: null, ended: true, nextIndex: startIndex + 20 }),
  });
  assert.equal(outcome.resume.messageTs, posted);
  assert.equal(outcome.resume.startIndex, 40);

  // S1 takes over; the working notice becomes a short record.
  const { slack, calls } = slackWith(thread);
  const ack = statusHandle({ slack, channelId: "C", ts: "1796397001.000000", ref: "m:1796397000.000000" });
  const run = await adoptRunStatus({ slack, channelId: "C", threadTs: "1.0", sessionId: "sess-test", resume: outcome.resume, ack });
  assert.equal(run.ts, posted);
  assert.equal(run.carry, binding);
  assert.match(calls.find((call) => call.method === "chat.update").body.text, /^Checked the run: its status is in the run's status message above\. \(ref m:1796397000\.000000\)$/);
  const posts = [];
  await deliverPhaseOutput({ reply: outcome.reply, ended: true, agent: "tester", sessionId: "sess-test", post: async (payload) => posts.push(payload), status: run, review: null, pendingDecision: null });
  const final = calls.filter((call) => call.method === "chat.update" && call.body.ts === posted).at(-1);
  assert.match(visibleText(final.body.text), /^Testing: replied.*no approval card was posted\.$/);
  assert.equal(calls.at(-1).method, "pins.remove");

  // The thread as it is now: S1 is final, with no marker. The watch passes it by.
  const after = [...thread.slice(0, 1), { ts: posted, bot_id: "B", text: final.body.text }, ...thread.slice(2), { ts: "1796397100.000000", bot_id: "B", text: "Final reply." }];
  assert.equal(pendingResume(after, "sess-test"), null);
  const watch = slackWith(after);
  const result = await watchThread({ slack: watch.slack, channelId: "C", threadTs: "1.0", readReply: async () => assert.fail("nothing is read twice"), deliver: async () => assert.fail("nothing is posted twice") });
  assert.equal(result.status, "idle");

  // Another check moved the run on first: this one posts nothing.
  const movedOn = thread.map((message) => (message.ts === posted ? { ...message, text: message.text.replace("sess-test 40)", "sess-test 60)") } : message));
  const late = slackWith(movedOn);
  const lateAck = statusHandle({ slack: late.slack, channelId: "C", ts: "1796397001.000000", ref: "m:x" });
  assert.equal(await adoptRunStatus({ slack: late.slack, channelId: "C", threadTs: "1.0", sessionId: "sess-test", resume: outcome.resume, ack: lateAck }), null);
  assert.match(late.calls.find((call) => call.method === "chat.update").body.text, /^Checked the run: another check had already delivered its output\./);

  const channel = await readFile(new URL("../agents/specification/agent/channels/slack.ts", import.meta.url), "utf8");
  assert.match(channel, /runStatus = await adoptRunStatus\(\{[\s\S]*?ack: status,\s*\}\);\s*if \(!runStatus\) return;/);
  assert.match(channel, /status: runStatus,/);
});

test("a failed read keeps the place it started from, so the run is picked up again", async () => {
  // Live 2026-12-03: a failed read left no resume point, and the Testing card
  // for pull request #302 was never posted.
  const s1 = unfinishedNotice({ agent: "tester", sessionId: "sess-test", nextIndex: 40, lastActivity: START, startedAt: START, now: START });
  const posted = (START / 1000).toFixed(6);
  const thread = [{ ts: posted, bot_id: "B", text: `${s1.text}\n${binding}` }];
  const outcome = await handleSpecificationInbound({ projectState: null, text: "continue", threadMessages: thread, actor: { userId: "U1" }, readReply: async () => { throw new Error("stream reset"); } });
  assert.equal(outcome.ended, false);
  assert.equal(outcome.nextIndex, 40);
  const { slack, calls } = slackWith(thread);
  const run = statusHandle({ slack, channelId: "C", ts: posted, carry: binding, pinned: true });
  await deliverPhaseOutput({ ended: false, nextIndex: outcome.nextIndex, agent: "tester", sessionId: "sess-test", post: async () => assert.fail("nothing to post"), status: run, review: null });
  assert.equal(pendingResume([{ ts: posted, bot_id: "B", text: calls[0].body.text }], "sess-test").startIndex, 40);
});

test("the watch closes an older status that a later run of the session replaced", async () => {
  const old = unfinishedNotice({ agent: "tester", sessionId: "sess-test", nextIndex: 40, lastActivity: START, startedAt: START, now: START });
  const current = unfinishedNotice({ agent: "tester", sessionId: "sess-test", nextIndex: 90, lastActivity: START + 300_000, startedAt: START + 300_000, now: START + 300_000 });
  const thread = [
    { ts: "1.0", user: "U1", text: "root" },
    { ts: (START / 1000).toFixed(6), bot_id: "B", text: `${old.text}\n${binding}` },
    { ts: ((START + 300_000) / 1000).toFixed(6), bot_id: "B", text: current.text },
  ];
  const { slack, calls } = slackWith(thread);
  await watchThread({ slack, channelId: "C", threadTs: "1.0", now: START + 420_000, readReply: async () => ({ reply: "", cards: [], question: null, ended: false, nextIndex: 90 }) });
  const closed = calls.find((call) => call.method === "chat.update" && call.body.ts === (START / 1000).toFixed(6));
  assert.match(visibleText(closed.body.text), /^Testing: this run continues in the status message below\.$/);
  assert.equal(calls.some((call) => call.method === "pins.remove" && call.body.timestamp === (START / 1000).toFixed(6)), true);
  assert.equal(calls.some((call) => call.method === "chat.update" && call.body.ts === ((START + 300_000) / 1000).toFixed(6)), true, "the current status is refreshed");
});

test("the build's feature issues are counted across reads, with the total read once", async () => {
  const s1 = unfinishedNotice({ agent: "implementation", sessionId: "sess-build", nextIndex: 10, lastActivity: START, startedAt: START, now: START, work: { count: 3, total: null } });
  const bind = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "implementation", sessionId: "sess-build" });
  const posted = (START / 1000).toFixed(6);
  const { slack, calls } = slackWith([{ ts: "1.0", user: "U1", text: "root" }, { ts: posted, bot_id: "B", text: `${s1.text}\n${bind}` }]);
  const asked = [];
  await watchThread({
    slack,
    channelId: "C",
    threadTs: "1.0",
    now: START + 240_000,
    readReply: async () => ({ reply: "", cards: [], question: null, ended: false, nextIndex: 55, activity: { tool: "commit_issue", label: null }, work: 4 }),
    workTotal: async (input) => (asked.push(input), 12),
  });
  assert.deepEqual(asked, [{ agent: "implementation", projectId: "demo" }]);
  const update = calls.find((call) => call.method === "chat.update");
  assert.match(update.body.text, /\(work 7\/12\)/);
  assert.match(shown(update.body), /stage 2 of 3\nDoing   building the feature issues\nWork   7 of 12 feature issues/);
  assert.equal(update.body.attachments[0].color, "#1d6fe0", "the status is sent in its colour bar");
});

test("the final status names who has to act next", () => {
  // Plan #347: the people who may decide the card, or the person the agent asked.
  const decision = finalNotice({ agent: "implementation", state: "decision", startedAt: START, now: START + 14 * 60_000, waitingFor: ["U0KRIT", "U0NAN", "U0KRIT", null, "not an id"] });
  assert.match(decision.text, /Waiting for <@U0KRIT>, <@U0NAN>\./, "the readers' text is as before");
  assert.match(shown(decision), /\n\*Waiting on   <@U0KRIT>, <@U0NAN>\*$/);
  assert.equal(shown(finalNotice({ agent: "tor", state: "waiting", startedAt: START, now: START + 3 * 60_000, waitingFor: ["U0ANAK"] })), "*TOR · waiting for your answer*\nThe question is below.\nSo far   3 min\n*Waiting on   <@U0ANAK>*");
  // Nobody to name: the deciders on the card. A finished or failed run names nobody.
  assert.match(shown(finalNotice({ agent: "implementation", state: "decision", startedAt: START, now: START + 14 * 60_000 })), /\*Waiting on   The deciders, on the card below\*$/);
  assert.match(shown(finalNotice({ agent: "implementation", state: "done", waitingFor: ["U0KRIT"] })), /\*Waiting on   Nobody\*$/);
  assert.doesNotMatch(shown(finalNotice({ agent: "implementation", state: "failed", waitingFor: ["U0KRIT"] })), /U0KRIT/);
});

test("a team shows a line per agent: the lead rotates through what it did, subagents show their state (T1, S3)", async () => {
  const { trackTeamFact, teamList, readTeamMarker, rotated } = await import("../lib/run-team.mjs");
  const state = {};
  trackTeamFact({ type: "task.started", data: { taskId: "t1", kind: "agent", name: "srs-writer" } }, state);
  trackTeamFact({ type: "task.started", data: { taskId: "t2", kind: "agent", name: "verifier" } }, state);
  trackTeamFact({ type: "task.started", data: { taskId: "t3", kind: "tool", name: "load_tor" } }, state);
  trackTeamFact({ type: "task.ended", data: { taskId: "t2", outcome: "completed" } }, state);
  const team = teamList(state.team);
  assert.deepEqual(team, [{ name: "srs-writer", state: "running" }, { name: "verifier", state: "done" }], "only subagents count, and an ended task is done");
  assert.equal(rotated(["a", "b", "c"], 0), "a");
  assert.equal(rotated(["a", "b", "c"], 60_000), "b", "one entry per refresh");

  const notice = unfinishedNotice({ agent: "specification", sessionId: "s", nextIndex: 9, startedAt: START, now: START, team, recent: ["reading the project documents", "drafting and reviewing the document"] });
  assert.match(notice.text, /\(team srs-writer=running,verifier=done\)/);
  assert.deepEqual(readTeamMarker(notice.text), team, "the status keeps its team for the next refresh");
  const card = shown(notice);
  assert.match(card, /^\*⏳ 🟢 Requirements \(SRS\) · 2 working\*/);
  assert.match(card, /\n🟢 \*Lead\*  (reading the project documents|drafting and reviewing the document)\n🟢 \*Srs writer\*  working\n⚪ \*Verifier\*  done\n/);
  assert.match(card, /\*Waiting on   Nobody: the team is working\*/);
  assert.doesNotMatch(card, /\(team /, "the marker is never shown");
  // One agent alone (rule A): no team lines, the stage it is in.
  assert.doesNotMatch(shown(unfinishedNotice({ agent: "specification", sessionId: "s", nextIndex: 9, startedAt: START, now: START })), /\*Lead\*/);
});

test("a team's lines say what each subagent was asked and what it found, and Latest keeps the last three (T1)", async () => {
  const { trackTeamFact, teamList, teamNotes, mergeNotes, readNotesMarker, saidLine } = await import("../lib/run-team.mjs");
  const state = {};
  // The lead's own stream: the call that starts a subagent carries the brief, and settles with its report.
  trackTeamFact({ type: "call.requested", data: { callId: "c1", capability: { kind: "agent", name: "estimator" }, input: { prompt: "3 cycles: **sign-in**, booking.\nPlease estimate each <!channel> <@U0ANAK>." } } }, state);
  trackTeamFact({ type: "task.started", data: { taskId: "t1", kind: "agent", name: "estimator", startedBy: { callId: "c1" } } }, state);
  trackTeamFact({ type: "call.requested", data: { callId: "c2", capability: { kind: "agent", name: "risk-analyst" }, input: "List what could stop a 31 January launch." } }, state);
  trackTeamFact({ type: "task.started", data: { taskId: "t2", kind: "agent", name: "risk-analyst", startedBy: { callId: "c2" } } }, state);
  trackTeamFact({ type: "call.requested", data: { callId: "c3", capability: { kind: "tool", name: "load_tor" }, input: { prompt: "not an agent" } } }, state);
  trackTeamFact({ type: "call.settled", data: { callId: "c3", outcome: "completed", output: "a tool's output is never a team line" } }, state);
  trackTeamFact({ type: "call.settled", data: { callId: "c1", outcome: "completed", output: { summary: "10 person-days: 3, 4 and 3." } } }, state);
  trackTeamFact({ type: "task.ended", data: { taskId: "t1", outcome: "completed" } }, state);
  const team = teamList(state.team);
  const notes = teamNotes(state);
  assert.deepEqual(notes.lines, {
    estimator: { asked: "3 cycles: sign-in, booking. Please estimate each.", found: "10 person-days: 3, 4 and 3." },
    "risk-analyst": { asked: "List what could stop a 31 January launch." },
  }, "one line of plain words: no markup, mention or broadcast survives");
  assert.deepEqual(notes.latest.map(({ to, from, text }) => [to ?? null, from ?? null, text]), [
    ["estimator", null, "3 cycles: sign-in, booking. Please estimate each."],
    ["risk-analyst", null, "List what could stop a 31 January launch."],
    [null, "estimator", "10 person-days: 3, 4 and 3."],
  ]);
  assert.equal(saidLine("x".repeat(300)).length, 110, "a long brief is cut");
  assert.equal(saidLine("<https://example.com|a link> `code` ok"), "code ok");

  const notice = unfinishedNotice({ agent: "specification", sessionId: "s", nextIndex: 9, startedAt: START, now: START, team, notes, recent: ["reading the project documents"] });
  assert.deepEqual(readNotesMarker(notice.text), notes, "the status keeps the notes for the next refresh");
  assert.deepEqual(pendingResume([{ bot_id: "B1", text: notice.text }], "s").notes, notes);
  const card = shown(notice);
  assert.match(card, /\n⚪ \*Estimator\*  _Found:_ 10 person-days: 3, 4 and 3\.\n🟢 \*Risk analyst\*  _Asked:_ List what could stop a 31 January launch\.\n/);
  assert.match(card, /\n\*Latest\*\n.*_Lead to Estimator:_ 3 cycles: sign-in, booking\. Please estimate each\.\n.*_Lead to Risk analyst:_ List what could stop a 31 January launch\.\n.*\*Estimator\* found: 10 person-days: 3, 4 and 3\.\n/);
  assert.doesNotMatch(card, /\(notes /, "the marker is never shown");
  assert.doesNotMatch(card, /channel|U0ANAK/);

  // A later read sees only the report: the line it completes is the one the status held.
  const later = {};
  later.agentCalls = { c2: "risk-analyst" };
  trackTeamFact({ type: "call.settled", data: { callId: "c2", outcome: "completed", output: "4 risks. Biggest: the LINE business account." } }, later);
  const merged = mergeNotes(notes, teamNotes(later));
  assert.deepEqual(merged.lines["risk-analyst"], { asked: "List what could stop a 31 January launch.", found: "4 risks. Biggest: the LINE business account." });
  assert.equal(merged.latest.length, 3, "Latest keeps three");
  assert.equal(merged.latest.at(-1).from, "risk-analyst");
  // Without a team there is nothing to show, and nothing is kept.
  const alone = unfinishedNotice({ agent: "specification", sessionId: "s", nextIndex: 9, startedAt: START, now: START, notes });
  assert.doesNotMatch(alone.text, /\(notes /);
  assert.doesNotMatch(shown(alone), /Latest/);
  assert.equal(readNotesMarker("(notes not-json)"), null);
});

test("subagent sessions a step's tool opens are team members too, until the tool's call settles", async () => {
  const { trackTeamFact, teamList } = await import("../lib/run-team.mjs");
  const state = {};
  // The grading loop: one tool call opens three grader sessions of one name.
  trackTeamFact({ type: "call.requested", data: { callId: "c9", capability: { kind: "tool", name: "write_web_design_spec" } } }, state);
  for (const sessionId of ["s1", "s2", "s3"]) trackTeamFact({ type: "child.opened", data: { sessionId, owner: { callId: "c9" }, name: "web-design-spec-grader", stream: "/eve/v1/session/x/stream" } }, state);
  assert.deepEqual(teamList(state.team), [{ name: "web-design-spec-grader", state: "running" }], "three sessions of one name are one member");
  const notice = unfinishedNotice({ agent: "specification", sessionId: "s", nextIndex: 9, startedAt: START, now: START, team: teamList(state.team) });
  assert.match(notice.text, /\(team web-design-spec-grader=running\)/);
  assert.match(shown(notice), /^\*⏳ 🟢 Requirements \(SRS\) · 2 working\*/);
  assert.match(shown(notice), /\n🟢 \*Web design spec grader\*  working\n/);
  // Another call settling changes nothing; the owner's does.
  trackTeamFact({ type: "call.settled", data: { callId: "other", outcome: "completed" } }, state);
  assert.equal(teamList(state.team)[0].state, "running");
  trackTeamFact({ type: "call.settled", data: { callId: "c9", outcome: "completed" } }, state);
  assert.deepEqual(teamList(state.team), [{ name: "web-design-spec-grader", state: "done" }]);
  // A subagent the lead started itself is counted once: its task is the member.
  const own = {};
  trackTeamFact({ type: "task.started", data: { taskId: "t1", kind: "agent", name: "verifier", startedBy: { callId: "c1" } } }, own);
  trackTeamFact({ type: "child.opened", data: { sessionId: "s9", owner: { taskId: "t1" }, name: "verifier", stream: "x" } }, own);
  assert.equal(Object.keys(own.team).length, 1);
  trackTeamFact({ type: "task.ended", data: { taskId: "t1", outcome: "completed" } }, own);
  assert.deepEqual(teamList(own.team), [{ name: "verifier", state: "done" }]);
  // A child without a usable name is not shown.
  const odd = {};
  trackTeamFact({ type: "child.opened", data: { sessionId: "s1", owner: { callId: "c" }, name: "not a name!" } }, odd);
  assert.deepEqual(teamList(odd.team), []);
});

test("a subagent the framework names only 'agent' is shown as Subagent", async () => {
  const { memberName } = await import("../lib/run-team.mjs");
  assert.equal(memberName("agent"), "Subagent");
  assert.equal(memberName("Agent"), "Subagent");
  assert.equal(memberName("subagent"), "Subagent");
  assert.equal(memberName("srs-writer"), "Srs writer");
});
