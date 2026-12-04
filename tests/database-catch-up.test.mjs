// CD-033: a project that chose Neon and runs UAT on Vercel, whose plan was
// approved before the platform had a Neon key, gets its database from the
// phase watch, once, without waiting for the next approval.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { catchUpRecord, caughtUp, codeCardProject, databaseCatcher } from "../lib/database-catch-up.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const HEAD = "a".repeat(40);

function architecture(rows) {
  const all = { "UAT hosting": "Vercel preview deployment", "Release hosting": "Vercel production deployment", Storage: "Neon Postgres", ...rows };
  return ["### Technology decisions", "", "| Decision | Choice | Decided by |", "| --- | --- | --- |", ...Object.entries(all).map(([decision, choice]) => `| ${decision} | ${choice} | U0CFRUV378D 2026-12-02 |`), ""].join("\n");
}

function thread(stage = "testing", extra = []) {
  const card = renderGateCard({ projectId: "demo", stage, repo: "o/r", pr: 302, headSha: HEAD });
  return [{ ts: "1.0", user: "U0CFRUV378D", text: "root" }, { ts: "5.0", bot_id: "B1", text: card.text, blocks: card.blocks }, ...extra];
}

function harness(text = architecture({}), line = "A Neon database for demo was created in aws-ap-southeast-1.", pending = null) {
  const posts = [];
  const catchUps = [];
  const reads = [];
  const catcher = databaseCatcher({
    createClient: async () => ({}),
    readText: async (client, path, ref) => (reads.push({ path, ref }), text),
    catchUp: async (input) => (catchUps.push(input), line),
    pendingDecision: async () => pending,
  });
  const slack = async (method, body) => (posts.push({ method, body }), { ok: true });
  return { catcher, slack, posts, catchUps, reads };
}

test("the watch creates a missing Neon database once for a project past its plan, and records it in the thread", async () => {
  const { catcher, slack, posts, catchUps, reads } = harness();
  assert.deepEqual(await catcher({ slack, channelId: "C1", threadTs: "1.0", messages: thread() }), { status: "database-catch-up" });
  assert.deepEqual(reads, [{ path: "projects/demo/docs/architecture.md", ref: "main" }]);
  assert.equal(catchUps[0].catchUp, true);
  assert.deepEqual(catchUps[0].decision, { stage: "testing", projectId: "demo" });
  assert.equal(posts[0].method, "chat.postMessage");
  assert.equal(posts[0].body.thread_ts, "1.0");
  assert.match(posts[0].body.text, /^A Neon database for demo was created/);

  // The record is in the thread now: the next run does nothing.
  const recorded = thread("testing", [{ ts: "6.0", bot_id: "B1", text: posts[0].body.text }]);
  assert.equal(caughtUp(recorded, "demo"), true);
  assert.equal(caughtUp([{ ts: "6.0", user: "U1", text: posts[0].body.text }], "demo"), false, "only the app's own record counts");
  assert.equal(await catcher({ slack, channelId: "C1", threadTs: "1.0", messages: recorded }), null);
  assert.equal(catchUps.length, 1);
});

test("nothing is done before the plan is approved, or for a project that did not choose Neon on Vercel", async () => {
  assert.equal(codeCardProject(thread("srs")), null);
  assert.equal(codeCardProject(thread("uat")).projectId, "demo");
  for (const rows of [{ Storage: "Supabase Postgres" }, { Storage: "none" }, { "UAT hosting": "Render web service" }]) {
    const { catcher, slack, posts, catchUps } = harness(architecture(rows));
    assert.equal(await catcher({ slack, channelId: "C1", threadTs: "1.0", messages: thread() }), null);
    assert.equal(posts.length + catchUps.length, 0);
  }
  // A database that already existed is recorded quietly as set up.
  assert.match(catchUpRecord("demo", null).text, /^The Neon database for `demo` is set up, and its connection settings are on the project's Vercel previews\. The next preview deployment uses it\. This is a background check, not an agent run: nothing is running now\.\n```json/);
});

test("the phase watch runs the catch-up only when the platform has a Vercel token and a Neon key", async () => {
  const schedule = await readFile(new URL("../agents/specification/agent/schedules/phase-watch.ts", import.meta.url), "utf8");
  assert.match(schedule, /const catchUpDatabase = vercelSettings && neonSettings\n\s+\? databaseCatcher\(/);
  assert.match(schedule, /catchUpDatabase,\n[\s\S]*?redeliver: revisionRedeliverer\(/);
  const watch = await readFile(new URL("../lib/phase-watch.mjs", import.meta.url), "utf8");
  assert.match(watch, /await catchUpDatabase\(\{ slack, channelId, threadTs, messages \}\);\n\s+\} catch \(error\) \{/);
});

test("a failed attempt is tried again at the next run, at most three times; one written before this fix counts as failed", async () => {
  const failure = "The Neon database for demo was not set up: Neon POST /projects/p/branches failed: 423. Nothing else is affected; the next approval tries again.";
  const { catcher, slack, posts, catchUps } = harness(architecture({}), failure);
  // The record posted on 2026-12-04, before failures were marked.
  const old = { ts: "6.0", bot_id: "B1", text: catchUpRecord("demo", failure).text };
  assert.equal(caughtUp(thread("testing", [old]), "demo"), false);
  assert.deepEqual(await catcher({ slack, channelId: "C1", threadTs: "1.0", messages: thread("testing", [old]) }), { status: "database-catch-up" });
  assert.match(posts[0].body.text, /was not set up: .*ISO Workflows tries again in a few minutes \(attempt 2 of 3\)\./);
  assert.match(posts[0].body.text, /"status": "failed"/);
  const third = await catcher({ slack, channelId: "C1", threadTs: "1.0", messages: thread("testing", [old, { ts: "7.0", bot_id: "B1", text: posts[0].body.text }]) });
  assert.deepEqual(third, { status: "database-catch-up" });
  assert.match(posts[1].body.text, /That was the last automatic attempt; the next approval in this project tries again\./);
  const after = thread("testing", [old, { ts: "7.0", bot_id: "B1", text: posts[0].body.text }, { ts: "8.0", bot_id: "B1", text: posts[1].body.text }]);
  assert.equal(caughtUp(after, "demo"), true);
  assert.equal(await catcher({ slack, channelId: "C1", threadTs: "1.0", messages: after }), null);
  assert.equal(catchUps.length, 2);
});

test("the notice says nothing is running, and ends with the person's next step", async () => {
  // Live 2026-12-04: "The Neon database for task-tracker-lite-1675 is set up."
  // left the owner asking whether something still ran and what to do next,
  // while the Testing card for #302 waited earlier in the thread.
  const { catcher, slack, posts } = harness(architecture({}), null, { pr: 302, step: "Testing", url: "https://github.com/o/r/pull/302" });
  await catcher({ slack, channelId: "C1", threadTs: "1.0", messages: thread() });
  const { text, blocks } = posts[0].body;
  assert.match(text, /^The Neon database for `demo` is set up, .* nothing is running now\.\nNext step for you: the Testing card for <https:\/\/github\.com\/o\/r\/pull\/302\|pull request #302>, earlier in this thread, is waiting for your decision: Approve, Reject, or Request revision\./);
  assert.equal(blocks.length, 2);
  assert.match(blocks[1].elements[0].text, /^\*Next step for you:\* the Testing card/);
  assert.equal(caughtUp([{ ts: "6.0", bot_id: "B1", text }], "demo"), true, "the record still reads back");

  // Nothing waiting: it says so.
  const idle = harness(architecture({}), null, null);
  await idle.catcher({ slack: idle.slack, channelId: "C1", threadTs: "1.0", messages: thread() });
  assert.match(idle.posts[0].body.text, /\nNext step for you: nothing is waiting for you\./);
});
