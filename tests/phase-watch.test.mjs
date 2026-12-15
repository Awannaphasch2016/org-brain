import assert from "node:assert/strict";
import test from "node:test";
import { phaseRecordFromThread, phaseSessionFromThread, renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { adoptedRun, inTimeOrder, recentThreads, runPhaseWatch, skippedRunDetail, STALL_MS, watchLine, watchThread } from "../lib/phase-watch.mjs";
import { carriedRecord, runNamedByStatus } from "../lib/thread-messages.mjs";
import { unfinishedNotice } from "../lib/thread-work.mjs";

const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "implementation", sessionId: "sess-build" });
const notice = unfinishedNotice({ agent: "implementation", sessionId: "sess-build", nextIndex: 5553 }).text;

function slackFake(messages, { after } = {}) {
  const calls = [];
  let reads = 0;
  const slack = async (method, body) => {
    calls.push({ method, body });
    if (method === "conversations.replies") {
      reads += 1;
      return { ok: true, messages: reads > 1 && after ? after : messages };
    }
    if (method === "conversations.history") return { ok: true, messages: [{ thread_ts: "1.0", ts: "1.0", reply_count: 9, latest_reply: String(Date.now() / 1000), user: "U0CFRUV378D" }] };
    return { ok: true };
  };
  return { slack, calls };
}

const waiting = [
  { ts: "1.0", user: "U0CFRUV378D", text: "New project" },
  { ts: "1.1", bot_id: "B1", text: binding },
  { ts: "1.2", bot_id: "B1", text: notice },
];

test("a waiting build is delivered from where the read stopped, with no continue", async () => {
  // Owner's request, 2026-11-29: long steps must not need "continue".
  const { slack } = slackFake(waiting);
  const delivered = [];
  const reads = [];
  const result = await watchThread({
    slack,
    channelId: "C1",
    threadTs: "1.0",
    rootUser: "U0CFRUV378D",
    allowedUserIds: ["U0CFRUV378D"],
    readReply: async (input) => {
      reads.push(input);
      return { reply: "Build PR opened.", question: null, cards: [{ text: "Gate implementation", blocks: [] }], ended: true, nextIndex: 6000 };
    },
    deliver: async (input) => delivered.push(input),
  });
  assert.equal(result.status, "delivered");
  assert.deepEqual(reads[0], { agent: "implementation", sessionId: "sess-build", startIndex: 5553, budgetMs: 0 });
  assert.equal(delivered[0].cards.length, 1);
  assert.equal(delivered[0].actor.userId, "U0CFRUV378D", "the build card's review runs as the owner");
});

test("still running with nothing new: the notice moves on quietly", async () => {
  const { slack, calls } = slackFake(waiting);
  const result = await watchThread({
    slack,
    channelId: "C1",
    threadTs: "1.0",
    readReply: async () => ({ reply: "", question: null, cards: [], ended: false, nextIndex: 5900 }),
    deliver: async () => assert.fail("nothing to post"),
  });
  assert.equal(result.status, "advanced");
  const update = calls.find((call) => call.method === "chat.update");
  assert.equal(update.body.ts, "1.2");
  assert.match(update.body.text, /\(resume implementation sess-build 5900\)$/);
  assert.equal(calls.some((call) => call.method === "chat.postMessage"), false);
});

test("finished with nothing to post marks the notice done; idle and raced threads are left alone", async () => {
  const finished = slackFake(waiting);
  const done = await watchThread({ slack: finished.slack, channelId: "C1", threadTs: "1.0", readReply: async () => ({ reply: "", cards: [], ended: true, nextIndex: 5560 }) });
  assert.equal(done.status, "finished");
  assert.match(finished.calls.find((call) => call.method === "chat.update").body.text, /^Build: replied/);

  // A status written before option A is passed by once other output follows it.
  const legacy = waiting.map((message) => ({ ...message, text: String(message.text).replace(" (v 2)", "") }));
  const idle = slackFake([...legacy, { ts: "1.3", bot_id: "B1", text: "The build PR is up." }]);
  assert.equal((await watchThread({ slack: idle.slack, channelId: "C1", threadTs: "1.0", readReply: async () => assert.fail("no read") })).status, "idle");

  const moved = unfinishedNotice({ agent: "implementation", sessionId: "sess-build", nextIndex: 7000 }).text;
  const raced = slackFake(waiting, { after: [...waiting, { ts: "1.4", bot_id: "B1", text: moved }] });
  const result = await watchThread({
    slack: raced.slack,
    channelId: "C1",
    threadTs: "1.0",
    readReply: async () => ({ reply: "Late.", cards: [], ended: true, nextIndex: 6000 }),
    deliver: async () => assert.fail("a reader that moved on first wins"),
  });
  assert.equal(result.status, "raced");
});

test("the watch scans recent threads in the allowlisted channels only", async () => {
  const { slack } = slackFake(waiting);
  const threads = await recentThreads(slack, "C1");
  assert.deepEqual(threads, [{ threadTs: "1.0", rootUser: "U0CFRUV378D", rootIsApp: false }]);
  const seen = [];
  await runPhaseWatch({ slack, channelIds: ["C1"], allowedUserIds: [], watch: async (input) => { seen.push(input.channelId); return { status: "idle" }; } });
  assert.deepEqual(seen, ["C1"]);
});

test("a thread under the app's own message continues in the name of whoever started its project", async () => {
  // Plan #347: a project started from the menu hangs under the app's message.
  const history = async (method) => (method === "conversations.history"
    ? { ok: true, messages: [
        { ts: "1.0", thread_ts: "1.0", reply_count: 2, latest_reply: String(Date.now() / 1000), user: "U0APP", bot_id: "B1" },
        { ts: "2.0", thread_ts: "2.0", reply_count: 1, latest_reply: String(Date.now() / 1000), user: "U0PERSON" },
      ] }
    : { ok: true });
  assert.deepEqual(await recentThreads(history, "C1"), [{ threadTs: "1.0", rootUser: "U0APP", rootIsApp: true }, { threadTs: "2.0", rootUser: "U0PERSON", rootIsApp: false }]);
  const seen = [];
  const asked = [];
  const watch = async (input) => { seen.push([input.threadTs, input.rootUser, "rootIsApp" in input]); return { status: "idle" }; };
  await runPhaseWatch({ slack: history, channelIds: ["C1"], allowedUserIds: [], watch, starterOf: async (where) => { asked.push(where); return "U0STARTER"; } });
  assert.deepEqual(seen, [["1.0", "U0STARTER", false], ["2.0", "U0PERSON", false]]);
  assert.deepEqual(asked, [{ channelId: "C1", threadTs: "1.0" }], "asked only for a thread under the app's message");
  // A starter that cannot be read leaves the thread to be watched as before.
  seen.length = 0;
  await runPhaseWatch({ slack: history, channelIds: ["C1"], allowedUserIds: [], watch, starterOf: async () => { throw new Error("database unreachable"); } });
  assert.deepEqual(seen[0], ["1.0", "U0APP", false]);
});

test("a failed Slack read is reported instead of looking like no threads", async () => {
  // Live 2026-11-30: the job ran every 2 minutes and delivered nothing, and
  // nothing in the logs said why.
  const logged = [];
  const results = await runPhaseWatch({
    slack: async () => ({ ok: false, error: "missing_scope" }),
    channelIds: ["C1"],
    log: (line) => logged.push(line),
  });
  assert.deepEqual(results, []);
  assert.match(logged.join("\n"), /conversations\.history failed for C1: missing_scope/);
});

test("a run that stops moving is reported once, and a run that moves shows when", async () => {
  // F-029: a production deployment during a run stops it. Nothing was posted
  // and the thread waited without end.
  const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "implementation", sessionId: "sess-build" });
  const start = 1_796_050_000_000;
  const posted = (start / 1000).toFixed(6);
  const thread = (text, edited) => [{ ts: "1.0", text: "start" }, { ts: "1.1", bot_id: "B", text: binding }, { ts: posted, bot_id: "B", text, ...(edited ? { edited: { ts: edited } } : {}) }];
  const waiting = unfinishedNotice({ agent: "implementation", sessionId: "sess-build", nextIndex: 100 }).text;
  const run = async ({ text, edited, now, turn }) => {
    const updates = [];
    const slack = async (method, body) => {
      if (method === "conversations.replies") return { ok: true, messages: thread(text, edited) };
      if (method === "chat.update") updates.push(body.text);
      return { ok: true };
    };
    const result = await watchThread({ slack, channelId: "C1", threadTs: "1.0", now, readReply: async () => turn });
    return { result, updates };
  };
  const still = { reply: "", cards: [], ended: false, nextIndex: 100 };

  // Nine minutes without movement: still waiting, and the status is
  // refreshed all the same, so its elapsed time keeps moving (CD-035).
  const early = await run({ text: waiting, now: start + STALL_MS - 60_000, turn: still });
  assert.equal(early.result.status, "waiting");
  assert.equal(early.updates.length, 1);
  assert.match(early.updates[0], /^Build is still working\. 9 min so far\. Started <!date\^\d+\^\{time\}\|\d\d:\d\d UTC>\. Last activity: /);
  assert.match(early.updates[0], /\(active 1796050000\) \(v 2\) \(resume implementation sess-build 100\)$/, "the last activity is kept, not moved to now");

  // Ten minutes: say so, and keep the resume point.
  const late = await run({ text: waiting, now: start + STALL_MS, turn: still });
  assert.equal(late.result.status, "stalled");
  assert.match(late.updates[0], /^Build: No progress for some time: the agent may have stopped/);
  assert.match(late.updates[0], /\(resume implementation sess-build 100\)$/);

  // Already reported: do not rewrite the notice every two minutes.
  const again = await run({ text: late.updates[0], edited: ((start + STALL_MS) / 1000).toFixed(6), now: start + 3 * STALL_MS, turn: still });
  assert.equal(again.result.status, "stalled");
  assert.equal(again.updates.length, 0);

  // A run that moves on shows its last activity, and a stalled notice recovers.
  const moved = await run({ text: late.updates[0], now: start + 2 * STALL_MS, turn: { ...still, nextIndex: 180 } });
  assert.equal(moved.result.status, "advanced");
  assert.match(moved.updates[0], /^Build is still working\. 20 min so far\. Started <!date[^>]+>\. Last activity: \d\d:\d\d UTC\..* \(resume implementation sess-build 180\)$/);
});

test("a thread whose first message is older than six hours is still watched", async () => {
  // 2026-11-30: the project's thread began seven hours before the build, and
  // the watch, which asked Slack only for roots posted in the last six hours,
  // never saw it again.
  const now = Date.now();
  const asked = [];
  const slack = async (method, body) => {
    asked.push(body);
    return { ok: true, messages: [{ thread_ts: "1.0", ts: String((now - 9 * 3600_000) / 1000), reply_count: 80, latest_reply: String((now - 60_000) / 1000), user: "U0CFRUV378D" }, { thread_ts: "2.0", ts: "2.0", reply_count: 3, latest_reply: String((now - 8 * 3600_000) / 1000), user: "U0CFRUV378D" }] };
  };
  assert.deepEqual(await recentThreads(slack, "C1", now), [{ threadTs: "1.0", rootUser: "U0CFRUV378D", rootIsApp: false }]);
  assert.equal(asked[0].oldest, undefined);
});

test("issue #380: a project's own thread stays watched for three days, so a card waiting overnight is still redrawn", async () => {
  const now = Date.now();
  const hours = (n) => String((now - n * 3600_000) / 1000);
  const slack = async () => ({
    ok: true,
    messages: [
      { thread_ts: "1.0", ts: "1.0", reply_count: 9, latest_reply: hours(14), user: "U0APP", bot_id: "B1" },
      { thread_ts: "2.0", ts: "2.0", reply_count: 9, latest_reply: hours(14), user: "U0PERSON" },
      { thread_ts: "3.0", ts: "3.0", reply_count: 9, latest_reply: hours(80), user: "U0APP", bot_id: "B1" },
    ],
  });
  assert.deepEqual(await recentThreads(slack, "C1", now), [{ threadTs: "1.0", rootUser: "U0APP", rootIsApp: true }]);
});

// Live 2026-12-06: in a thread longer than one page, the watch took the
// thread's first gate card for its newest, so the newest card was never read.
test("a long thread's pages are put in time order, and its first message is kept once", async () => {
  const root = { ts: "1.0", user: "U0CFRUV378D", text: "New project" };
  const old = [root, { ts: "2.0", bot_id: "B1", text: "first card" }, { ts: "3.0", bot_id: "B1", text: "second card" }];
  const recent = [root, { ts: "8.0", bot_id: "B1", text: "newest card" }, { ts: "9.0", bot_id: "B1", text: "next step" }];
  assert.deepEqual(inTimeOrder([...recent, ...old]).map((message) => message.ts), ["1.0", "2.0", "3.0", "8.0", "9.0"]);
  assert.deepEqual(inTimeOrder([...old, ...recent]).map((message) => message.ts), ["1.0", "2.0", "3.0", "8.0", "9.0"]);
  assert.deepEqual(inTimeOrder(null), []);

  // Slack's pages, newest first, each led by the thread's first message.
  const cursors = [];
  const slack = async (method, body) => {
    if (method !== "conversations.replies") return { ok: true };
    cursors.push(body.cursor ?? null);
    return body.cursor ? { ok: true, messages: old } : { ok: true, messages: recent, response_metadata: { next_cursor: "older" } };
  };
  const seen = [];
  const lines = [];
  const original = console.log;
  console.log = (line) => lines.push(String(line));
  try {
    const result = await watchThread({ slack, channelId: "C1", threadTs: "1.0", readinessWatch: async ({ messages }) => (seen.push(messages.map((message) => message.ts)), null) });
    assert.equal(result.status, "idle");
  } finally {
    console.log = original;
  }
  assert.deepEqual(cursors, [null, "older"]);
  assert.deepEqual(seen, [["1.0", "2.0", "3.0", "8.0", "9.0"]], "the newest message is last");
  assert.ok(lines.some((line) => /^\[phase-watch\] thread=1\.0 pages=2 read=6 messages=5 reordered=true more=false$/.test(line)), lines.join(" | "));
});

test("issue #404: a read that fails still refreshes the status, and says the run may have stopped once nothing moved for too long", async () => {
  // Live 2026-12-09: the v2 SRS status stayed "4 min so far · last activity
  // 16:30" for 1 h 42 min. A failure in the watch was only logged, so the
  // status was never refreshed and never said the run had stopped.
  const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "specification", sessionId: "sess-srs" });
  const start = 1_796_050_000_000;
  const posted = (start / 1000).toFixed(6);
  const waiting = unfinishedNotice({ agent: "specification", sessionId: "sess-srs", nextIndex: 40 }).text;
  const run = async ({ now, readReply, redeliver = null }) => {
    const updates = [];
    const logged = [];
    const slack = async (method, body) => {
      if (method === "conversations.replies") return { ok: true, messages: [{ ts: "1.0", text: "start" }, { ts: "1.1", bot_id: "B", text: binding }, { ts: posted, bot_id: "B", text: waiting }] };
      if (method === "chat.update") updates.push(body.text);
      return { ok: true };
    };
    const error = console.error;
    console.error = (line) => logged.push(String(line));
    try {
      const result = await watchThread({ slack, channelId: "C1", threadTs: "1.0", now, readReply, redeliver });
      return { result, updates, logged };
    } finally {
      console.error = error;
    }
  };
  const broken = async () => {
    throw new Error("phase hop stream for specification failed: 500");
  };

  // The read fails: the status still counts the time, keeps its resume
  // point, and the failure is logged with the session it was for.
  const early = await run({ now: start + 4 * 60_000, readReply: broken });
  assert.equal(early.result.status, "unread");
  assert.equal(early.updates.length, 1);
  assert.match(early.updates[0], /^Requirements \(SRS\) is still working\. 4 min so far\./);
  assert.match(early.updates[0], /\(resume specification sess-srs 40\)$/);
  assert.ok(early.logged.some((line) => line.includes("[phase-watch] read 1.0 specification sess-srs phase hop stream for specification failed: 500")));

  // Still failing past the stall time: the status says the run may have stopped.
  const late = await run({ now: start + STALL_MS, readReply: broken });
  assert.equal(late.result.status, "stalled");
  assert.match(late.updates[0], /may have stopped/);
  assert.match(late.updates[0], /\(resume specification sess-srs 40\)$/);

  // A revision step that throws is logged, and the run's status is still refreshed.
  const revision = await run({
    now: start + 4 * 60_000,
    readReply: async () => ({ reply: "", cards: [], ended: false, nextIndex: 40 }),
    redeliver: async () => {
      throw new Error("GitHub said 502");
    },
  });
  assert.equal(revision.result.status, "waiting");
  assert.equal(revision.updates.length, 1);
  assert.ok(revision.logged.some((line) => line.includes("[phase-watch] revision 1.0 GitHub said 502")));
});

test("issue #404: the watch logs each thread as it is checked, and says why it left a thread alone", async () => {
  // Live 2026-12-10: after #414 the v2 status still read "4 min so far", the
  // live log stream dropped the run's summary line, and nothing said whether
  // the watch had found the run. A status that names its run while the
  // thread's only record names none is the case to look for.
  const created = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: null, sessionId: null });
  const status = unfinishedNotice({ agent: "specification", sessionId: "wrun_v2", nextIndex: 40 }).text;
  // A status that names its run in a thread with no project record: no
  // project to take the run over for, so the reason is only logged.
  const orphan = slackFake([{ ts: "1.0", bot_id: "B1", text: "demo" }, { ts: "1.2", bot_id: "B1", text: status }]);
  const left = await watchThread({ slack: orphan.slack, channelId: "C1", threadTs: "1.0", readReply: async () => assert.fail("no run to read") });
  assert.deepEqual(left, {
    status: "idle",
    why: "status-names-a-run-no-record-names",
    run: "specification/wrun_v2",
    detail: { record: "none", recordRun: "none", status: "1.2", statusEdited: "none", statusChars: status.length, statusFences: 0, statusRecord: "no-fence", newerRecords: 0 },
  });
  assert.equal(orphan.calls.some((call) => call.method === "chat.update"), false, "the reason is only logged; nothing in the thread changes");

  // A project record that names no run yet, and a thread with no project.
  const setupOnly = slackFake([{ ts: "1.0", bot_id: "B1", text: "demo" }, { ts: "1.1", bot_id: "B1", text: created }]);
  assert.deepEqual(await watchThread({ slack: setupOnly.slack, channelId: "C1", threadTs: "1.0" }), { status: "idle", why: "no-run-recorded" });
  // A status someone else posted names no run the app started.
  const typed = slackFake([{ ts: "1.0", bot_id: "B1", text: "demo" }, { ts: "1.1", bot_id: "B1", text: created }, { ts: "1.2", user: "U0PERSON", text: status }]);
  assert.deepEqual(await watchThread({ slack: typed.slack, channelId: "C1", threadTs: "1.0", readReply: async () => assert.fail("not the app's run") }), { status: "idle", why: "no-run-recorded" });
  const chat = slackFake([{ ts: "1.0", user: "U0CFRUV378D", text: "hello" }]);
  assert.deepEqual(await watchThread({ slack: chat.slack, channelId: "C1", threadTs: "1.0" }), { status: "idle", why: "no-project-record" });

  // A recorded run that is no longer waiting.
  const ended = slackFake([waiting[0], waiting[1], { ts: "1.2", bot_id: "B1", text: "Build: done." }]);
  assert.deepEqual(await watchThread({ slack: ended.slack, channelId: "C1", threadTs: "1.0" }), { status: "idle", why: "no-waiting-status", run: "implementation/sess-build" });

  // Each thread's line is written as soon as that thread is checked.
  const lines = [];
  const history = async (method) => (method === "conversations.history"
    ? { ok: true, messages: [
        { ts: "1.0", thread_ts: "1.0", reply_count: 2, latest_reply: String(Date.now() / 1000), bot_id: "B1" },
        { ts: "2.0", thread_ts: "2.0", reply_count: 1, latest_reply: String(Date.now() / 1000), user: "U0PERSON" },
      ] }
    : { ok: true });
  const watch = async ({ threadTs }) => {
    if (threadTs === "2.0") assert.equal(lines.length, 1, "the first thread's line is out before the second is checked");
    return threadTs === "1.0" ? { status: "idle", why: "status-names-a-run-no-record-names", run: "specification/wrun_v2" } : { status: "waiting" };
  };
  const results = await runPhaseWatch({ slack: history, channelIds: ["C1"], allowedUserIds: [], note: (line) => lines.push(line), watch });
  assert.equal(results.length, 2);
  assert.deepEqual(lines, [
    "[phase-watch] thread=1.0 idle why=status-names-a-run-no-record-names run=specification/wrun_v2",
    "[phase-watch] thread=2.0 waiting",
  ]);
});

test("issue #404: a skipped thread's line says which record the watch took and what the status text holds", async () => {
  // Live 2026-12-10: the v2 status named its run and no record did. Either
  // the status message's own record was missing or unreadable, or a newer
  // message held a record without a run; Slack shows people neither.
  const created = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: null, sessionId: null });
  const carried = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "specification", sessionId: "wrun_v2" });
  const status = unfinishedNotice({ agent: "specification", sessionId: "wrun_v2", nextIndex: 40 }).text;
  // Since the v2b fix the watch takes such a run over (next test); what it
  // records about the thread is the same detail its idle line gives.
  const skip = async (messages) => {
    const named = runNamedByStatus(messages);
    return { status: "idle", why: "status-names-a-run-no-record-names", run: `${named.agent}/${named.sessionId}`, detail: skippedRunDetail(messages, named) };
  };

  // The status keeps a record, but it can't be read: JSON's own message says why.
  const broken = await skip([
    { ts: "1.0", bot_id: "B1", text: "demo" },
    { ts: "1.1", bot_id: "B1", text: created },
    { ts: "1.2", bot_id: "B1", text: `${status}\n\`\`\`json\n{ "kind": "factory-thread-project", projectId: "demo" }\n\`\`\`\n`, edited: { ts: "1.9" } },
  ]);
  assert.equal(broken.why, "status-names-a-run-no-record-names");
  assert.equal(broken.detail.record, "1.1");
  assert.equal(broken.detail.statusEdited, "1.9");
  assert.equal(broken.detail.statusFences, 2);
  assert.equal(broken.detail.statusRecord, "unreadable");
  assert.match(broken.detail.statusError, /JSON/);

  // The status's record names the run, and a newer message holds a record
  // without one: phaseSessionFromThread takes the newer one.
  const shadowed = await skip([
    { ts: "1.0", bot_id: "B1", text: "demo" },
    { ts: "1.1", bot_id: "B1", text: created },
    { ts: "1.2", bot_id: "B1", text: `${status}\n${carried}` },
    { ts: "1.3", bot_id: "B1", text: `Setup again.\n${created}` },
  ]);
  assert.deepEqual(shadowed.detail, { record: "1.3", recordRun: "none", status: "1.2", statusEdited: "none", statusChars: `${status}\n${carried}`.length, statusFences: 2, statusRecord: "specification/wrun_v2", newerRecords: 1 });

  // The record a thread is bound to, and the message it came from.
  const bound = [{ ts: "1.1", bot_id: "B1", text: created }, { ts: "1.2", bot_id: "B1", text: `${status}\n${carried}` }];
  assert.deepEqual(phaseRecordFromThread(bound), { record: phaseSessionFromThread(bound), ts: "1.2" });
  assert.equal(phaseSessionFromThread(bound).sessionId, "wrun_v2");
  assert.equal(phaseRecordFromThread([{ ts: "1.0", text: "hello" }]), null);

  // The line: one word per field, in a fixed order, no spaces inside a value.
  assert.equal(
    watchLine({ threadTs: "1.0", ...broken, detail: { ...broken.detail, statusChars: 10, statusError: "Expected property name in JSON at position 2" } }),
    "[phase-watch] thread=1.0 idle why=status-names-a-run-no-record-names run=specification/wrun_v2 record=1.1 record-run=none status=1.2 status-edited=1.9 status-chars=10 status-fences=2 status-record=unreadable status-error=Expected_property_name_in_JSON_at_position_2 newer-records=0",
  );
});

test("issue #404: the watch takes over a run only the app's status names, and the status gets its record back", async () => {
  // Live 2026-12-10, salon-booking-v2b: the thread's record named the
  // project and no run, and the app's status named the SRS run. The run
  // finished its grading loop at 11:34 UTC and stopped on a model-call
  // error, but the watch left the thread alone: no card, no error, and the
  // status said "running" for good.
  const created = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: null, sessionId: null });
  const status = unfinishedNotice({ agent: "specification", sessionId: "wrun_v2", nextIndex: 40 }).text;
  const thread = [{ ts: "1.0", bot_id: "B1", text: "demo" }, { ts: "1.1", bot_id: "B1", text: created }, { ts: "1.2", bot_id: "B1", text: status }];

  const adopted = adoptedRun(phaseSessionFromThread(thread), thread, "1.0");
  assert.deepEqual({ agent: adopted.bound.agent, sessionId: adopted.bound.sessionId, projectId: adopted.bound.projectId, statusTs: adopted.statusTs }, { agent: "specification", sessionId: "wrun_v2", projectId: "demo", statusTs: "1.2" });
  assert.equal(adoptedRun(phaseSessionFromThread(waiting), waiting, "1.0"), null, "a thread whose record names its run needs nothing taken over");

  // Still running: read on from the status's position; the edit restores the record.
  const running = slackFake(thread);
  const reads = [];
  const moved = await watchThread({
    slack: running.slack,
    channelId: "C1",
    threadTs: "1.0",
    readReply: async (input) => {
      reads.push(input);
      return { reply: "", question: null, cards: [], ended: false, nextIndex: 55 };
    },
    deliver: async () => assert.fail("nothing to post"),
  });
  assert.equal(moved.status, "advanced");
  assert.deepEqual(reads[0], { agent: "specification", sessionId: "wrun_v2", startIndex: 40, budgetMs: 0 });
  const update = running.calls.find((call) => call.method === "chat.update");
  assert.equal(update.body.ts, "1.2");
  const restored = phaseSessionFromThread([thread[0], thread[1], { ts: "1.2", bot_id: "B1", text: update.body.text }]);
  assert.deepEqual({ projectId: restored.projectId, agent: restored.agent, sessionId: restored.sessionId }, { projectId: "demo", agent: "specification", sessionId: "wrun_v2" });

  // Stopped after its tool returned the card: the card and the error are delivered.
  const stopped = slackFake(thread);
  const delivered = [];
  const card = { text: "Gate specification", blocks: [] };
  const ended = await watchThread({
    slack: stopped.slack,
    channelId: "C1",
    threadTs: "1.0",
    readReply: async () => ({ reply: "", question: null, cards: [card], ended: true, nextIndex: 90, failed: { outcome: "failed", message: "MODEL_CALL_FAILED: Key limit exceeded (total limit)." } }),
    deliver: async (input) => {
      delivered.push(input);
      await input.status.update({ text: "Requirements (SRS) stopped." });
    },
  });
  assert.equal(ended.status, "failed");
  assert.equal(delivered[0].cards.length, 1);
  assert.match(delivered[0].failed.message, /Key limit exceeded/);
  const last = stopped.calls.filter((call) => call.method === "chat.update").at(-1);
  assert.equal(phaseSessionFromThread([{ ts: "1.2", bot_id: "B1", text: last.body.text }]).sessionId, "wrun_v2", "the final status keeps the record too");
});

test("issue #435: a newer status that names another run is followed, gets its record back, and an older running status is closed", async () => {
  // Live 2026-12-11, lunch-poll-runner-1: the thread's newest record named
  // the finished Architecture run, while the app's newest status, posted after
  // it, named Build's run. The watch followed the record and left the thread
  // alone ("no-waiting-status"): Build's status froze at its first minutes and
  // its card was never posted. A "continue" then started a second Build run,
  // and the first one's status kept saying "Build running".
  const architecture = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "architecture", sessionId: "wrun_arch", idempotencyKey: "k-srs", pr: 6, repo: "o/r" });
  const first = unfinishedNotice({ agent: "implementation", sessionId: "wrun_b1", nextIndex: 30 }).text;
  const second = unfinishedNotice({ agent: "implementation", sessionId: "wrun_b2", nextIndex: 70 }).text;
  const thread = [
    { ts: "1.0", bot_id: "B1", text: "demo" },
    { ts: "1.1", bot_id: "B1", text: `Architecture: done (10 min).\n${architecture}` },
    { ts: "1.3", bot_id: "B1", text: first },
    { ts: "1.4", user: "U0CFRUV378D", text: "continue" },
    { ts: "1.5", bot_id: "B1", text: second },
  ];

  const found = phaseRecordFromThread(thread);
  assert.equal(found.ts, "1.1");
  const adopted = adoptedRun(found.record, thread, "1.0", found.ts);
  assert.deepEqual(
    { agent: adopted.bound.agent, sessionId: adopted.bound.sessionId, projectId: adopted.bound.projectId, pr: adopted.bound.pr, statusTs: adopted.statusTs, replaced: adopted.replaced },
    { agent: "implementation", sessionId: "wrun_b2", projectId: "demo", pr: null, statusTs: "1.5", replaced: "architecture/wrun_arch" },
  );
  assert.equal(adoptedRun(found.record, thread, "1.0", "1.6"), null, "a status older than the record is not taken");
  assert.equal(adoptedRun(found.record, thread, "1.0"), null, "without the record's ts nothing is taken over a record that names a run");
  const own = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "implementation", sessionId: "wrun_b2" });
  const kept = [...thread.slice(0, 4), { ts: "1.5", bot_id: "B1", text: `${second}\n${own}` }];
  assert.equal(adoptedRun(phaseSessionFromThread(kept), kept, "1.0", "1.5"), null, "a status that keeps its record needs nothing taken over");
  const quoted = [...thread.slice(0, 4), { ts: "1.5", user: "U0CFRUV378D", text: second }];
  assert.equal(adoptedRun(found.record, quoted, "1.0", found.ts)?.bound.sessionId, "wrun_b1", "a status someone else posted is never taken");

  // Still running: read on from the newest status, restore its record, and
  // close the older status that still read as running.
  const running = slackFake(thread);
  const reads = [];
  const moved = await watchThread({
    slack: running.slack,
    channelId: "C1",
    threadTs: "1.0",
    readReply: async (input) => {
      reads.push(input);
      return { reply: "", question: null, cards: [], ended: false, nextIndex: 80 };
    },
    deliver: async () => assert.fail("nothing to post"),
  });
  assert.equal(moved.status, "advanced");
  assert.deepEqual(reads, [{ agent: "implementation", sessionId: "wrun_b2", startIndex: 70, budgetMs: 0 }]);
  const updates = running.calls.filter((call) => call.method === "chat.update");
  const current = updates.find((call) => call.body.ts === "1.5");
  assert.match(current.body.text, /\(resume implementation wrun_b2 80\)/);
  const restored = phaseSessionFromThread([...thread.slice(0, 4), { ts: "1.5", bot_id: "B1", text: current.body.text }]);
  assert.deepEqual({ agent: restored.agent, sessionId: restored.sessionId, projectId: restored.projectId }, { agent: "implementation", sessionId: "wrun_b2", projectId: "demo" });
  const closed = updates.find((call) => call.body.ts === "1.3");
  assert.ok(closed, "the older Build status is closed");
  assert.doesNotMatch(closed.body.text, /\(resume /, "a closed status can no longer be taken over");
  assert.doesNotMatch(closed.body.text, /```/, "a closed status keeps no record");
  assert.match(closed.body.text, /Build: a newer run replaced this one/);
  assert.ok(running.calls.some((call) => call.method === "pins.remove" && call.body.timestamp === "1.3"), "the closed status is unpinned");

  // Ended with its card: the card is delivered from the newest run.
  const ended = slackFake(thread);
  const delivered = [];
  const done = await watchThread({
    slack: ended.slack,
    channelId: "C1",
    threadTs: "1.0",
    readReply: async () => ({ reply: "Build PR opened.", question: null, cards: [{ text: "Gate implementation", blocks: [] }], ended: true, nextIndex: 95 }),
    deliver: async (input) => delivered.push(input),
  });
  assert.equal(done.status, "delivered");
  assert.equal(delivered[0].sessionId, "wrun_b2");
  assert.equal(delivered[0].cards.length, 1);
  assert.equal(phaseSessionFromThread([{ ts: "1.5", bot_id: "B1", text: `x\n${delivered[0].status.carry}` }]).sessionId, "wrun_b2", "the final status keeps the newest run's record");

  // Before the "continue": the first Build status is the newest, and it is
  // the run the watch follows (live at 04:54 UTC it was left alone).
  const beforeContinue = slackFake([...thread.slice(0, 3)]);
  const firstReads = [];
  const followed = await watchThread({
    slack: beforeContinue.slack,
    channelId: "C1",
    threadTs: "1.0",
    readReply: async (input) => {
      firstReads.push(input);
      return { reply: "", question: null, cards: [], ended: false, nextIndex: input.startIndex + 1 };
    },
    deliver: async () => assert.fail("nothing to post"),
  });
  assert.equal(followed.status, "advanced");
  assert.equal(firstReads[0].sessionId, "wrun_b1");
});

test("issue #435: a status's record is carried through an edit even when its fence has no line break before it", async () => {
  // Live 2026-12-11: both Build statuses lost their record at an edit, and the
  // watch then followed the Architecture run's record. The thread's readers
  // find a record wherever its fence starts (parseFencedRecord); the copy
  // forward needed a line break right before the fence.
  const record = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "implementation", sessionId: "wrun_b" });
  const marker = unfinishedNotice({ agent: "implementation", sessionId: "wrun_b", nextIndex: 30 }).text;
  assert.equal(carriedRecord(`${marker}\n${record}`), record);
  assert.equal(carriedRecord(`${marker}${record}`), record, "no line break before the fence");
  assert.equal(carriedRecord(`${marker} ${record}`), record, "a space before the fence");
  assert.equal(carriedRecord(marker), null);

  // The watch's edit keeps the record of a status whose text came back that way.
  const running = slackFake([
    { ts: "1.0", user: "U0CFRUV378D", text: "demo" },
    { ts: "1.3", bot_id: "B1", text: `${marker}${record}` },
  ]);
  const moved = await watchThread({
    slack: running.slack,
    channelId: "C1",
    threadTs: "1.0",
    readReply: async () => ({ reply: "", question: null, cards: [], ended: false, nextIndex: 40 }),
    deliver: async () => assert.fail("nothing to post"),
  });
  assert.equal(moved.status, "advanced");
  const update = running.calls.find((call) => call.method === "chat.update" && call.body.ts === "1.3");
  assert.ok(update, "the status is refreshed");
  assert.equal(phaseSessionFromThread([{ ts: "1.3", bot_id: "B1", text: update.body.text }])?.sessionId, "wrun_b", "the edit keeps the record");
});
