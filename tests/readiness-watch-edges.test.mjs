// When the phase watch must not send work back by itself: a person already
// decided, or the record it would act on is not the platform's own.
import assert from "node:assert/strict";
import test from "node:test";
import { buildDecision, renderDecisionComment } from "../lib/gate-decision.mjs";
import { readiness, renderAutoRevision, withReadiness } from "../lib/readiness.mjs";
import { autoRevisionsFrom, newestReadinessCard, readinessWatcher } from "../lib/readiness-watch.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const HEAD = "a".repeat(40);
const OWNER = "U0CFRUV378D";
const BOT = "factory[bot]";
const FAILED = [{ name: "check", status: "completed", conclusion: "failure" }];

const card = (pr = 302) => renderGateCard({ projectId: "demo", stage: "srs", repo: "o/r", pr, headSha: HEAD });
const posted = (blocks, ts = "5.0") => ({ ts, bot_id: "B1", text: "card", blocks });
const autoRecord = (headSha, attempt = 1) => renderAutoRevision({ projectId: "demo", stage: "srs", pr: 302, headSha, attempt, failed: ["Platform checks"], at: "2026-12-02T22:00:00.000Z" });

function github({ comments = [], state = "open", checkRuns = FAILED } = {}) {
  const calls = [];
  return {
    calls,
    client: {
      owner: "o",
      repo: "r",
      identity: { label: "karant.ai", botLogin: BOT },
      async request(method, path) {
        calls.push(`${method} ${path}`);
        if (method === "POST") return { html_url: "c" };
        if (path === "/repos/o/r/pulls/302") return { number: 302, state, head: { sha: HEAD, ref: "spec/demo/srs/x" }, base: { sha: "b".repeat(40) } };
        if (path === "/repos/o/r/issues/302/comments") return comments;
        if (path.endsWith("/status")) return { state: "pending", statuses: [] };
        if (path.endsWith("/check-runs")) return { check_runs: checkRuns };
        return [];
      },
    },
  };
}

async function watchOnce(fake, messages = [posted(card().blocks)]) {
  const delivered = [];
  const edits = [];
  const watch = readinessWatcher({ createClient: async () => fake.client, deliver: async (input) => (delivered.push(input), { status: "sent" }), log: () => undefined });
  const result = await watch({ slack: async (method, body) => (edits.push({ method, body }), { ok: true }), channelId: "C1", teamId: "T1", threadTs: "1.0", rootUser: OWNER, allowedUserIds: [OWNER], messages });
  return { result, delivered, edits, posts: fake.calls.filter((call) => call.startsWith("POST")) };
}

function decisionBody(headSha) {
  return renderDecisionComment(buildDecision({
    projectId: "demo", stage: "srs", repo: "o/r", pr: 302, headSha, baseSha: "b".repeat(40), action: "revise",
    decidedBy: `slack:T1:${OWNER}`, decidedAt: "2026-12-02T21:00:00.000Z",
    slack: { channel: "C0CG6SG8PNW", ts: "1700000000.000100", permalink: null, verification: "hmac", requestTimestamp: "1700000000" },
    reason: "Shorter, please.", humanCommits: [], idempotencyKey: "k", signingSecret: "test-secret",
  }), "karant.ai");
}

test("a commit a person already decided on is not sent back; a decision on an earlier commit does not count", async () => {
  const decided = await watchOnce(github({ comments: [{ id: 1, body: decisionBody(HEAD), user: { login: BOT } }] }));
  assert.deepEqual(decided.result, { status: "readiness-failed" });
  assert.equal(decided.delivered.length, 0);
  assert.deepEqual(decided.posts, []);

  const earlier = await watchOnce(github({ comments: [{ id: 1, body: decisionBody("c".repeat(40)), user: { login: BOT } }] }));
  assert.deepEqual(earlier.result, { status: "auto-revision", attempt: 1, sent: "sent" });
  assert.equal(earlier.delivered.length, 1);
});

test("a send-back record or a decision written by another account changes nothing", async () => {
  const forged = [autoRecord(HEAD), autoRecord("d".repeat(40)), decisionBody(HEAD)].map((body, id) => ({ id, body, user: { login: "someone" } }));
  const { result, delivered } = await watchOnce(github({ comments: forged }));
  assert.deepEqual(result, { status: "auto-revision", attempt: 1, sent: "sent" });
  assert.equal(delivered[0].decision.idempotencyKey, `auto-revision:302:${HEAD.slice(0, 12)}`);
});

test("send-back records are read from the platform's own comments, in order", () => {
  const comments = [
    { authorLogin: BOT, body: autoRecord("d".repeat(40), 1) },
    { authorLogin: "someone", body: autoRecord("e".repeat(40), 2) },
    { authorLogin: BOT, body: "A plain comment." },
    { authorLogin: BOT, body: null },
    { authorLogin: BOT, body: autoRecord(HEAD, 2) },
  ];
  assert.deepEqual(autoRevisionsFrom(comments, BOT).map((record) => [record.headSha, record.attempt]), [["d".repeat(40), 1], [HEAD, 2]]);
  assert.deepEqual(autoRevisionsFrom(null, BOT), []);
});

test("a closed pull request's card is left as it is, and its checks are not read", async () => {
  const fake = github({ state: "closed" });
  const { result, delivered, edits, posts } = await watchOnce(fake);
  assert.equal(result, null);
  assert.deepEqual([delivered, edits, posts], [[], [], []]);
  assert.equal(fake.calls.some((call) => call.includes("/check-runs")), false);
});

test("the newest card is the one read, never an older one behind it", () => {
  const older = posted(card(301).blocks, "4.0");
  const newer = posted(card(302).blocks, "5.0");
  const text = { ts: "6.0", bot_id: "B1", text: "no blocks" };
  assert.equal(newestReadinessCard([older, newer, text]).target.pr, 302);
  // A person's copy of a card is not the app's card.
  assert.equal(newestReadinessCard([older, { ...newer, bot_id: undefined, user: OWNER }]).target.pr, 301);
  // A newest card without its controls does not hand the turn to the older one.
  const shown = withReadiness(card(302), readiness({ stage: "srs", projectId: "demo", checkRuns: FAILED })).blocks;
  const withoutLine = shown.filter((block) => !String(block.block_id ?? "").startsWith("gate:readiness"));
  assert.equal(newestReadinessCard([older, posted(withoutLine)]), null);
  assert.equal(newestReadinessCard(undefined), null);
});
