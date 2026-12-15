// CD-035 (owner, 2026-12-04): every Slack message is a state record or a run
// status, and lib/thread-messages.mjs posts both. Live 2026-12-04: a run a
// gate approval started showed "Under a minute so far" for six minutes.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { chapterBaseUrl, deliverPhaseOutput, phaseSessionFromThread, renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { watchThread } from "../lib/phase-watch.mjs";
import {
  LONG_STALL_MS,
  STALL_MS,
  carriedRecord,
  pendingResume,
  postRecord,
  refreshedRunStatus,
  reviseRecord,
  stallAllowanceMs,
  startRunStatus,
  statusHandle,
  unfinishedNotice,
  visibleText,
  whisper,
  isStalledNotice,
  STALLED_NOTICE,
} from "../lib/thread-messages.mjs";

const root = new URL("../", import.meta.url);

async function sources(dir) {
  const out = [];
  for (const entry of await readdir(new URL(dir, root), { withFileTypes: true })) {
    if ([".eve", ".output", "node_modules", "dist", "sandbox"].includes(entry.name)) continue;
    const path = `${dir}${entry.name}`;
    if (entry.isDirectory()) out.push(...(await sources(`${path}/`)));
    else if (/\.(mjs|ts)$/.test(entry.name) && !entry.name.endsWith(".d.mts")) out.push(path);
  }
  return out;
}

test("no other file posts or edits a Slack message: every message goes through the two types", async () => {
  // lib/web-thread.mjs answers these calls for a web thread (org-brain #449);
  // it posts nothing to Slack.
  const allowed = new Set(["lib/thread-messages.mjs", "lib/slack-web.mjs", "lib/web-thread.mjs"]);
  const direct = /chat\.(postMessage|update|postEphemeral)|\.postEphemeral\(|pins\.(add|remove)/;
  const offenders = [];
  for (const path of [...(await sources("lib/")), ...(await sources("agents/")), ...(await sources("generated/"))]) {
    if (allowed.has(path)) continue;
    if (direct.test(await readFile(new URL(path, root), "utf8"))) offenders.push(path);
  }
  assert.deepEqual(offenders, [], "use postRecord, reviseRecord, whisper, or a run status from lib/thread-messages.mjs");
});

function fakeSlack(messages = []) {
  const calls = [];
  // A posted message gets a timestamp of now, as in Slack.
  const postedTs = (Date.now() / 1000).toFixed(6);
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "conversations.replies") return { ok: true, messages };
    return { ok: true, ts: postedTs };
  };
  return { slack, calls, postedTs };
}

test("a state record is posted once, revised only on an event, and can be shown to one person", async () => {
  const { slack, calls } = fakeSlack();
  await postRecord(slack, { channelId: "C", threadTs: "1.0" }, { text: "Request received.", blocks: [{ type: "context" }] });
  await postRecord({ request: slack }, { channelId: "C" }, { text: "Top level." });
  await reviseRecord(slack, { channelId: "C" }, "5.0", { text: "Answered: yes", blocks: [] });
  await whisper(slack, { channelId: "C", threadTs: "1.0" }, "U1", "Use the card's buttons.");
  assert.deepEqual(calls.map((call) => call.method), ["chat.postMessage", "chat.postMessage", "chat.update", "chat.postEphemeral"]);
  assert.deepEqual(calls[0].body, { channel: "C", text: "Request received.", unfurl_links: false, unfurl_media: false, thread_ts: "1.0", blocks: [{ type: "context" }] });
  assert.equal("thread_ts" in calls[1].body, false);
  assert.deepEqual(calls[2].body, { channel: "C", ts: "5.0", text: "Answered: yes", blocks: [] });
  assert.deepEqual(calls[3].body, { channel: "C", user: "U1", text: "Use the card's buttons.", thread_ts: "1.0" });
});

const START = 1_796_396_794_000;
const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "tester", sessionId: "sess-test" });

test("a run status shows the start time, the elapsed time, the activity and the last activity, and keeps its state in hidden markers", () => {
  const notice = unfinishedNotice({ agent: "tester", sessionId: "sess-test", nextIndex: 40, activity: { tool: "open_verified_test_pull_request", label: null }, lastActivity: START + 60_000, startedAt: START, now: START + 6 * 60_000, ref: "m:1" });
  assert.equal(visibleText(notice.text), `Testing is still working: opening the pull request. 6 min so far. Started <!date^1796396794^{time}|15:06 UTC>. Last activity: 15:07 UTC. The answer is posted here when it is ready; reply "continue" to check now.`);
  assert.match(notice.text, /\(active 1796396854\) \(doing open_verified_test_pull_request\) \(stage 4\) \(v 2\) \(ref m:1\) \(resume tester sess-test 40\)$/);
  assert.equal(JSON.stringify(notice.blocks).includes("(resume"), false, "people never see the markers");
  const read = pendingResume([{ bot_id: "B", ts: "1796396794.000000", text: `${notice.text}\n${binding}` }], "sess-test");
  assert.equal(read.lastActivity, START + 60_000);
  assert.deepEqual(read.activity, { tool: "open_verified_test_pull_request", label: null });
  assert.equal(read.carry, binding);
  assert.equal(visibleText(`${notice.text}\n${binding}`).includes("factory-thread-project"), false);
});

test("the watch refreshes an active run on every run, whether or not the agent did anything", async () => {
  // The 2026-12-04 case: the Tester waits for browser verification. Nothing
  // new in the session for six minutes; the status must still move on.
  const first = unfinishedNotice({ agent: "tester", sessionId: "sess-test", nextIndex: 40, activity: { tool: "open_verified_test_pull_request", label: null }, lastActivity: START, startedAt: START, now: START });
  const posted = (START / 1000).toFixed(6);
  const thread = [{ ts: "1.0", user: "U1", text: "root" }, { ts: posted, bot_id: "B", text: `${first.text}\n${binding}` }];
  const { slack, calls } = fakeSlack(thread);
  const quiet = { reply: "", cards: [], question: null, ended: false, nextIndex: 40, activity: null };
  const result = await watchThread({ slack, channelId: "C", threadTs: "1.0", now: START + 6 * 60_000, readReply: async () => quiet, deliver: async () => assert.fail("nothing to deliver") });
  assert.equal(result.status, "waiting");
  const update = calls.find((call) => call.method === "chat.update");
  assert.equal(update.body.ts, posted, "the same message is edited");
  assert.match(visibleText(update.body.text), /^Testing is still working: opening the pull request\. 6 min so far\. Started .* Last activity: 15:06 UTC\./);
  assert.equal(carriedRecord(update.body.text), binding, "the session binding stays in the message");
  assert.equal(phaseSessionFromThread([{ bot_id: "B", text: update.body.text }]).sessionId, "sess-test");
  assert.equal(calls.some((call) => call.method === "chat.postMessage"), false);

  // Twelve quiet minutes while waiting for verification is not a stopped run.
  const patient = fakeSlack(thread);
  const later = await watchThread({ slack: patient.slack, channelId: "C", threadTs: "1.0", now: START + 12 * 60_000, readReply: async () => quiet });
  assert.equal(later.status, "waiting");
  // Past the long allowance, it says so once.
  const stalled = fakeSlack(thread);
  const gone = await watchThread({ slack: stalled.slack, channelId: "C", threadTs: "1.0", now: START + LONG_STALL_MS, readReply: async () => quiet });
  assert.equal(gone.status, "stalled");
  assert.match(stalled.calls.find((call) => call.method === "chat.update").body.text, /^Testing: No progress for some time/);
});

test("how long a run may be quiet depends on what it is doing", () => {
  assert.equal(stallAllowanceMs({ tool: "open_verified_test_pull_request" }), LONG_STALL_MS);
  assert.equal(stallAllowanceMs({ tool: "open_reviewed_build" }), LONG_STALL_MS);
  assert.equal(stallAllowanceMs({ tool: "run_srs_unit" }), LONG_STALL_MS);
  assert.equal(stallAllowanceMs({ tool: "run_tests" }), STALL_MS);
  assert.equal(stallAllowanceMs(null), STALL_MS);
  const pending = { agent: "implementation", sessionId: "s", startIndex: 10, lastActivity: START, activity: { tool: "run_tests", label: null }, ref: null };
  assert.equal(refreshedRunStatus({ pending, turn: { nextIndex: 10 }, startedAt: START, now: START + STALL_MS }).state, "stalled");
  const moved = refreshedRunStatus({ pending, turn: { nextIndex: 25, activity: { tool: "write_file", label: null } }, startedAt: START, now: START + STALL_MS });
  assert.equal(moved.state, "advanced");
  assert.match(moved.notice.text, /\(doing write_file\).*\(resume implementation s 25\)$/);
});

test("a run a gate approval starts has one status message from its first moment, which also binds the thread", async () => {
  const started = fakeSlack();
  const { slack, calls } = started;
  const posts = [];
  await deliverPhaseOutput({
    binding,
    ended: false,
    nextIndex: 12,
    agent: "tester",
    sessionId: "sess-test",
    activity: { tool: "load_test_workspace", label: null },
    threadTs: "1.0",
    post: async (payload) => posts.push(payload),
    startStatus: (payload, extra) => startRunStatus(slack, { channelId: "C", threadTs: "1.0" }, payload, extra),
    review: null,
  });
  // C3 (owner, 2026-12-13): the phase opens its chapter, then one status message follows.
  assert.equal(posts.length, 1, "only the chapter heading: no separate 'started' line and no second status message");
  assert.deepEqual(posts[0].blocks.map((block) => block.type), ["divider", "context", "header", "rich_text"], "a text heading: no image");
  assert.match(posts[0].text, /^Chapter seven of ten: Testing\. Tests the build/);
  // The thread's first message is read once, to see whether it is a project's line in the channel.
  assert.deepEqual(calls.map((call) => call.method), ["chat.postMessage", "conversations.replies", "chat.update", "pins.add"], "one message, updated, then pinned while the run is active");
  assert.equal(visibleText(calls[0].body.text), "Testing started for `demo`.");
  assert.equal(calls[2].body.ts, started.postedTs, "the same message is edited");
  assert.match(visibleText(calls[2].body.text), /^Testing is still working: reading the project documents\. Under a minute so far\. Started /);
  // The one message carries the binding and the resume point through its edits.
  const thread = [{ bot_id: "B", ts: started.postedTs, text: calls[2].body.text }];
  assert.equal(phaseSessionFromThread(thread).sessionId, "sess-test");
  assert.equal(pendingResume(thread, "sess-test").startIndex, 12);

  // A run started by a thread message: its working notice becomes that one message.
  const typed = fakeSlack();
  const status = statusHandle({ slack: typed.slack, channelId: "C", ts: "200.000000", ref: "m:9" });
  const more = [];
  await deliverPhaseOutput({ binding, reply: "Done.", ended: true, agent: "tester", sessionId: "sess-test", threadTs: "1.0", post: async (payload) => more.push(payload), status, review: null, pendingDecision: null });
  assert.deepEqual(more.map((payload) => payload.text.split("\n")[0]), ["Done.", "Next step for you: nothing is waiting for you. karant.ai posts here when something needs you. To give the agent an instruction, reply in this thread."]);
  const edits = typed.calls.filter((call) => call.method === "chat.update");
  assert.equal(edits.every((call) => call.body.ts === "200.000000" && carriedRecord(call.body.text) === binding), true);
  assert.match(visibleText(edits.at(-1).body.text), /^Testing: replied.*no approval card was posted\.$/);
  assert.equal(pendingResume([{ bot_id: "B", ts: "200.000000", text: edits.at(-1).body.text }], "sess-test"), null, "an ended run is never refreshed again");

  const gate = await readFile(new URL("lib/slack-gate.ts", root), "utf8");
  assert.match(gate, /startStatus: \(payload: GatePost, extra: \{ carry\?: string \| null \}\) => startRunStatus\(slackOf\(ctx\), /);
});

test("a stalled notice written before the app was renamed is still recognised", () => {
  assert.match(STALLED_NOTICE.text, /ask karant\.ai to start this step again/);
  assert.equal(isStalledNotice(STALLED_NOTICE.text), true);
  assert.equal(isStalledNotice(STALLED_NOTICE.text.replace("karant.ai", ["ISO", "Workflows"].join(" "))), true);
  assert.equal(isStalledNotice("The agent finished this step."), false);
});

// Issue #356: a non-member who mentions the app is never left with silence.
test("tellOnePerson whispers, and posts under the message when Slack refuses the whisper", async () => {
  const { tellOnePerson } = await import("../lib/thread-messages.mjs");
  const calls = [];
  const ok = async (method, body) => (calls.push({ method, body }), { ok: true });
  assert.equal(await tellOnePerson(ok, { channelId: "C", replyTs: "9.0" }, "U2", "Hi."), "whispered");
  assert.deepEqual(calls.map((call) => call.method), ["chat.postEphemeral"]);

  calls.length = 0;
  const refusing = async (method, body) => (calls.push({ method, body }), method === "chat.postEphemeral" ? { ok: false, error: "user_not_in_channel" } : { ok: true });
  assert.equal(await tellOnePerson(refusing, { channelId: "C", replyTs: "9.0" }, "U2", "Hi."), "posted");
  assert.deepEqual(calls[1], { method: "chat.postMessage", body: { channel: "C", text: "<@U2> Hi.", unfurl_links: false, unfurl_media: false, thread_ts: "9.0" } });

  const throwing = async () => { throw new Error("slack down"); };
  assert.equal(await tellOnePerson(throwing, { channelId: "C" }, "U2", "Hi."), "failed");
});

test("notMemberNotice says how to get added", async () => {
  const { notMemberNotice } = await import("../lib/thread-messages.mjs");
  const text = notMemberNotice({ organization: "Acme", reason: "this person is not a member of Acme" });
  assert.match(text, /not a member of Acme/);
  assert.match(text, /Organization settings, then Members and roles, then Add a person/);
  assert.equal(notMemberNotice({ reason: "this place is not connected to an organisation" }), "I can't act on that: this place is not connected to an organisation.");
});

test("a coloured card keeps its title as the message's own block, so Slack never shows the readers' text", async () => {
  const { b2Card, sentBlocks, shownText, slackLayout } = await import("../lib/b2-card.mjs");
  const card = b2Card({ kind: "done", title: "Build · done", intro: "The reply is below.", rows: [["So far", "3 min"]], waitingOn: "Nobody", footer: "A footer." });
  const sent = slackLayout(card, { edit: true });
  assert.deepEqual(sent.blocks, [{ type: "section", text: { type: "mrkdwn", text: "*Build · done*" } }], "one block of its own: a message with none shows its text");
  assert.equal(sent.attachments.length, 1);
  assert.equal(sent.attachments[0].color, "#2eb67d");
  assert.equal(sent.attachments[0].blocks[0].text.text, "The reply is below.\nSo far   3 min\n*Waiting on   Nobody*");
  assert.equal(shownText(sentBlocks(sent)), shownText(card.blocks), "people read the same lines, top to bottom");
  // A one-line card has nothing for the bar: the title alone, and no empty attachment.
  assert.deepEqual(slackLayout(b2Card({ title: "Only a title" }), { edit: true }), { blocks: [{ type: "section", text: { type: "mrkdwn", text: "*Only a title*" } }], attachments: [] });
  // Without a colour nothing changes.
  assert.deepEqual(slackLayout({ blocks: card.blocks }), { blocks: card.blocks });
});
