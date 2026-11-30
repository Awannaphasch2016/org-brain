import assert from "node:assert/strict";
import test from "node:test";
import { renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { recentThreads, runPhaseWatch, watchThread } from "../lib/phase-watch.mjs";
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
  assert.match(finished.calls.find((call) => call.method === "chat.update").body.text, /finished/);

  const idle = slackFake([...waiting, { ts: "1.3", bot_id: "B1", text: "The build PR is up." }]);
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
  assert.deepEqual(threads, [{ threadTs: "1.0", rootUser: "U0CFRUV378D" }]);
  const seen = [];
  await runPhaseWatch({ slack, channelIds: ["C1"], allowedUserIds: [], watch: async (input) => { seen.push(input.channelId); return { status: "idle" }; } });
  assert.deepEqual(seen, ["C1"]);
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
