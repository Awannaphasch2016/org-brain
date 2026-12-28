// The phase watch when something goes wrong: a failing step, thread, channel
// or project must not stop the rest, and nobody without access is acted for.
import assert from "node:assert/strict";
import test from "node:test";
import { renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { PROJECT_RECENT_MS, recentThreads, runPhaseWatch, runWebPhaseWatch, watchThread } from "../lib/phase-watch.mjs";
import { unfinishedNotice } from "../lib/thread-work.mjs";

const NOW = Date.UTC(2026, 11, 20, 12);
const HOUR = 60 * 60 * 1000;
const PERSON = "U0PERSON";
const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.0", agent: "implementation", sessionId: "sess-build" });
const notice = unfinishedNotice({ agent: "implementation", sessionId: "sess-build", nextIndex: 40 }).text;
const waiting = [
  { ts: "1.0", user: PERSON, text: "New project" },
  { ts: "1.1", bot_id: "B1", text: binding },
  { ts: "1.2", bot_id: "B1", text: notice },
];
const quiet = { reply: "", question: null, cards: [], ended: false, nextIndex: 40 };

function threadFake(messages = waiting) {
  const calls = [];
  const slack = async (method, body) => {
    calls.push({ method, body });
    return method === "conversations.replies" ? { ok: true, messages } : { ok: true };
  };
  return { slack, calls, updates: () => calls.filter((call) => call.method === "chat.update") };
}

const thread = (ts, { quietFor = 0, bot = false } = {}) => ({ ts, thread_ts: ts, reply_count: 1, latest_reply: String((NOW - quietFor) / 1000), user: PERSON, ...(bot ? { bot_id: "B1" } : {}) });

async function withErrorsKept(run) {
  const kept = [];
  const original = console.error;
  console.error = (line) => kept.push(String(line));
  try {
    return { result: await run(), errors: kept };
  } finally {
    console.error = original;
  }
}

test("a thread is watched up to and including its limit, and not one second longer", async () => {
  const messages = [
    thread("1.0", { quietFor: 6 * HOUR }),
    thread("2.0", { quietFor: 6 * HOUR + 1000 }),
    thread("3.0", { quietFor: PROJECT_RECENT_MS, bot: true }),
    thread("4.0", { quietFor: PROJECT_RECENT_MS + 1000, bot: true }),
    { ts: "5.0", user: PERSON, text: "a message without replies" },
  ];
  const found = await recentThreads(async () => ({ ok: true, messages }), "C1", NOW);
  assert.deepEqual(found.map((entry) => entry.threadTs), ["1.0", "3.0"]);
});

test("the channel is read three pages back at most, each page from the last one's cursor", async () => {
  const cursors = [];
  const slack = async (method, body) => {
    cursors.push(body.cursor ?? null);
    const page = cursors.length;
    return { ok: true, messages: [thread(`${page}.0`)], response_metadata: { next_cursor: `after-${page}` } };
  };
  const found = await recentThreads(slack, "C1", NOW);
  assert.deepEqual(cursors, [null, "after-1", "after-2"]);
  assert.deepEqual(found.map((entry) => entry.threadTs), ["1.0", "2.0", "3.0"]);
});

test("a channel that can't be read and a thread that throws do not stop the others", async () => {
  const slack = async (method, body) => (body.channel === "C1" ? { ok: false, error: "not_in_channel" } : { ok: true, messages: [thread("1.0"), thread("2.0")] });
  const logged = [];
  const noted = [];
  const watch = async ({ threadTs }) => {
    if (threadTs === "1.0") throw new Error("broken thread");
    return { status: "waiting" };
  };
  const results = await runPhaseWatch({ slack, channelIds: ["C1", "C2"], allowedUserIds: [], now: NOW, watch, log: (line) => logged.push(line), note: (line) => noted.push(line) });
  assert.deepEqual(results, [{ threadTs: "2.0", status: "waiting" }]);
  assert.deepEqual(logged, ["[phase-watch] conversations.history failed for C1: not_in_channel", "[phase-watch] 1.0 broken thread"]);
  assert.deepEqual(noted, ["[phase-watch] thread=2.0 waiting"]);
});

test("every side step may fail and the run's status is still refreshed", async () => {
  const { slack, updates } = threadFake();
  const fails = (name) => async () => { throw new Error(`${name} is down`); };
  const { result, errors } = await withErrorsKept(() => watchThread({
    slack, channelId: "C1", threadTs: "1.0", rootUser: PERSON, now: 60_000,
    catchUpDatabase: fails("database"), redeliver: fails("revision"), readinessWatch: fails("readiness"), cardRetry: fails("card"), workTotal: fails("total"),
    readReply: async () => quiet,
  }));
  assert.equal(result.status, "waiting");
  assert.equal(updates().length, 1);
  assert.equal(updates()[0].body.ts, "1.2");
  assert.deepEqual(errors, [
    "[phase-watch] database 1.0 database is down",
    "[phase-watch] revision 1.0 revision is down",
    "[phase-watch] readiness 1.0 readiness is down",
    "[phase-watch] card 1.0 card is down",
  ]);
});

test("a failed step's log line keeps the first 200 characters of its message", async () => {
  const { errors } = await withErrorsKept(() => watchThread({ slack: threadFake().slack, channelId: "C1", threadTs: "1.0", now: 60_000, catchUpDatabase: async () => { throw new Error("x".repeat(500)); }, readReply: async () => quiet }));
  assert.deepEqual(errors, [`[phase-watch] database 1.0 ${"x".repeat(200)}`]);
});

test("a revision sent, or a card sent back to be fixed, ends the check before the run is read", async () => {
  const readReply = async () => assert.fail("the run must not be read");
  const base = { channelId: "C1", threadTs: "1.0", rootUser: PERSON, readReply };
  const revised = await watchThread({ ...base, slack: threadFake().slack, redeliver: async () => ({ status: "sent" }), readinessWatch: async () => assert.fail("not reached") });
  assert.deepEqual(revised, { status: "revision-sent" });
  const sentBack = { status: "auto-revision", pr: 7 };
  assert.deepEqual(await watchThread({ ...base, slack: threadFake().slack, readinessWatch: async () => sentBack }), sentBack);
  // Any other readiness result lets the check go on.
  const goesOn = await watchThread({ ...base, slack: threadFake().slack, now: 60_000, readinessWatch: async () => ({ status: "updated" }), readReply: async () => quiet });
  assert.equal(goesOn.status, "waiting");
});

test("a missing card may be rebuilt only while no run is active", async () => {
  const seen = [];
  const cardRetry = async ({ idle, projectId }) => { seen.push({ idle, projectId }); return null; };
  await watchThread({ slack: threadFake().slack, channelId: "C1", threadTs: "1.0", now: 60_000, cardRetry, readReply: async () => quiet });
  await watchThread({ slack: threadFake(waiting.slice(0, 2)).slack, channelId: "C1", threadTs: "1.0", cardRetry, readReply: async () => assert.fail("no run is waiting") });
  assert.deepEqual(seen, [{ idle: false, projectId: "demo" }, { idle: true, projectId: "demo" }]);
});

test("output is still delivered when the starter may no longer work in the project, but in nobody's name", async () => {
  const delivered = [];
  const run = (allowedUserIds, turn) => watchThread({ slack: threadFake().slack, channelId: "C1", teamId: "T1", threadTs: "1.0", rootUser: PERSON, allowedUserIds, readReply: async () => turn, deliver: async (input) => delivered.push(input) });
  assert.deepEqual(await run(["U0OTHER"], { ...quiet, reply: "Done.", ended: true }), { status: "delivered", ended: true });
  assert.equal(delivered[0].actor, null);
  assert.deepEqual(await run([PERSON], { ...quiet, failed: "stopped" }), { status: "failed" });
  assert.deepEqual(delivered[1].actor, { userId: PERSON, teamId: "T1", channelId: "C1", threadTs: "1.0" });
  assert.equal(delivered[1].failed, "stopped");
  assert.equal(delivered[1].reply, null);
});

test("a web project that can't be read is logged, and the next one is still watched", async () => {
  const store = {
    activeWebProjects: async () => [{ project_key: "broken", org_id: "o1", created_by: "u1" }, { project_key: "fine", org_id: "o1", created_by: null }],
    projectsByKey: async (key) => { if (key === "broken") throw new Error("database unreachable"); return []; },
  };
  const watched = [];
  const logged = [];
  const api = async () => ({ ok: true, messages: [thread("1.0", { bot: true })] });
  const watch = async (input) => { watched.push([input.rootUser, input.allowedUserIds]); return { status: "idle" }; };
  const results = await runWebPhaseWatch({ store, api, now: NOW, watch, log: (line) => logged.push(line), note: () => {} });
  assert.deepEqual(logged, ["[phase-watch] web broken database unreachable"]);
  assert.deepEqual(results, [{ threadTs: "1.0", status: "idle" }]);
  assert.deepEqual(watched, [[PERSON, []]], "a project without a creator keeps the thread's own author, who may do nothing here");
});
