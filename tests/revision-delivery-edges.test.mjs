// A recorded revision that cannot be sent, or must not be sent again
// (lib/revision-delivery.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { buildDecision, buildPending, renderDecisionComment, renderPendingComment } from "../lib/gate-decision.mjs";
import { renderThreadProjectBinding } from "../lib/orchestrator.mjs";
import { deliverRecordedRevision, deliveredKeys, renderDelivered, REDELIVERY_GRACE_MS, revisionRedeliverer, undeliveredRevision } from "../lib/revision-delivery.mjs";

const HEAD = "a".repeat(40);
const KEY = `o/r:12:T0TEAM:C1:1.1:U0CFRUV378D:revise:${HEAD}`;
const BOT = "factory-bot[bot]";
const DECIDED_AT = "2026-12-02T18:55:00.000Z";
const LATER = Date.parse(DECIDED_AT) + REDELIVERY_GRACE_MS;
const AT = "2026-12-02T19:00:00.000Z";

const decision = (overrides = {}) => buildDecision({
  projectId: "demo", stage: "testing", repo: "o/r", pr: 12, headSha: HEAD, action: "revise",
  decidedBy: "slack:T0TEAM:U0CFRUV378D", decidedAt: DECIDED_AT,
  slack: { channel: "C1", ts: "1.1", verification: "hmac", requestTimestamp: "1" },
  reason: "Answer OI-018 again.", idempotencyKey: KEY, ...overrides,
});
const pending = (action = "revise") => renderPendingComment(buildPending({ projectId: "demo", stage: "testing", repo: "o/r", pr: 12, headSha: HEAD, action, requestedBy: "slack:T0TEAM:U0CFRUV378D", idempotencyKey: KEY, slack: { channel: "C1", threadTs: "1.1", messageTs: "1.1" } }), "bot");
const binding = renderThreadProjectBinding({ projectId: "demo", threadTs: "1.1", agent: "tester", sessionId: "sess-test" });

// comments: [{ body, login }]
function fakeGithub(comments = []) {
  const posted = [];
  const requests = [];
  const client = {
    owner: "o", repo: "r", identity: { botLogin: BOT },
    async request(method, path, options = {}) {
      requests.push(`${method} ${path}`);
      if (method === "GET" && path === "/repos/o/r/issues/12/comments") return comments.map(({ body, login = BOT }) => ({ body, user: { login } }));
      if (method === "POST" && path === "/repos/o/r/issues/12/comments") return (posted.push(options.body.body), {});
      if (method === "GET" && path === "/repos/o/r/pulls/12") return { number: 12, state: "open", head: { sha: HEAD } };
      if (method === "GET" && /\/pulls\/12\/(reviews|comments)$/.test(path)) return [];
      if (method === "GET" && path.includes("/contents/")) return null;
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  return { client, posted, requests };
}

function fakeSlack() {
  const texts = [];
  let ts = 100;
  const slack = async (method, body) => {
    if (method === "conversations.replies") return { ok: true, messages: [] };
    texts.push(body.text ?? "");
    ts += 1;
    return { ok: true, ts: `${ts}.0` };
  };
  return { slack, texts };
}

const deliver = (input) => deliverRecordedRevision({
  channelId: "C1", threadTs: "1.1", threadMessages: [{ text: binding, bot_id: "B1" }], decision: decision(),
  continueAgent: () => assert.fail("no phase agent session is continued"),
  readReply: async () => ({ reply: null, question: null, cards: [], ended: false, nextIndex: 70 }),
  readTail: async () => 60,
  reviseStep: async () => ({ status: "not-step-runner" }),
  reviseDesign: () => assert.fail("the designer is not started"),
  stageSession: async () => null,
  now: () => AT,
  ...input,
});

test("only the platform's own comments count as a delivery or as a decision", async () => {
  const thread = [{ text: pending(), bot_id: "B1" }];
  const recorded = { body: renderDecisionComment(decision(), "bot") };
  const delivered = renderDelivered({ idempotencyKey: KEY, agent: "tester", sessionId: "s", at: AT });
  assert.deepEqual([...deliveredKeys([{ body: delivered, authorLogin: "someone" }], BOT)], []);
  assert.deepEqual([...deliveredKeys([{ body: delivered, authorLogin: BOT }, { body: "text" }, null], BOT)], [KEY]);

  const forgedDelivery = fakeGithub([recorded, { body: delivered, login: "someone" }]);
  assert.equal((await undeliveredRevision(forgedDelivery.client, thread, { now: LATER }))?.idempotencyKey, KEY, "another person's delivery record does not hold the revision back");
  const forgedDecision = fakeGithub([{ ...recorded, login: "someone" }]);
  assert.equal(await undeliveredRevision(forgedDecision.client, thread, { now: LATER }), null, "another person's decision record sends nothing");
});

test("the gate's own delivery has exactly the grace period", async () => {
  const { client } = fakeGithub([{ body: renderDecisionComment(decision(), "bot") }]);
  const thread = [{ text: pending(), bot_id: "B1" }];
  assert.equal(await undeliveredRevision(client, thread, { now: LATER - 1 }), null);
  assert.equal((await undeliveredRevision(client, thread, { now: LATER }))?.idempotencyKey, KEY);
});

test("a thread without a pending revision from the platform asks GitHub nothing", async () => {
  const { client, requests } = fakeGithub();
  for (const messages of [undefined, [], [{ text: "please revise", user: "U1" }], [{ text: pending(), user: "U1" }], [{ text: pending("reject"), bot_id: "B1" }]]) {
    assert.equal(await undeliveredRevision(client, messages, { now: LATER }), null);
  }
  assert.deepEqual(requests, []);
  const redeliver = revisionRedeliverer({ createClient: async () => client, deliver: () => assert.fail("nothing is sent") });
  assert.equal(await redeliver({ slack: async () => ({ ok: true }), channelId: "C1", threadTs: "1.1", messages: [], now: LATER }), null);
});

test("a run that took the revision is recorded as its delivery; one that did not start leaves it to the phase watch", async () => {
  const paths = [
    { stage: "testing", agent: "step-runner", with: (outcome) => ({ reviseStep: async () => outcome }) },
    { stage: "uiux", agent: "designer", with: (outcome) => ({ reviseDesign: async () => outcome, threadMessages: [] }) },
  ];
  for (const path of paths) {
    for (const status of ["sent", "running"]) {
      const { client, posted } = fakeGithub();
      const result = await deliver({ slack: fakeSlack().slack, createClient: async () => client, decision: decision({ stage: path.stage }), ...path.with({ status, run: { id: 7 } }) });
      assert.deepEqual(result, { status: "sent" }, `${path.agent} ${status}`);
      assert.deepEqual(posted, [renderDelivered({ idempotencyKey: KEY, agent: path.agent, sessionId: "7", at: AT })]);
    }
    const { client, posted } = fakeGithub();
    const result = await deliver({ slack: fakeSlack().slack, createClient: async () => client, decision: decision({ stage: path.stage }), ...path.with({ status: "failed" }) });
    assert.deepEqual(result, { status: "failed" }, path.agent);
    assert.deepEqual(posted, [], "no delivery record");
  }
});

test("a revision with no session to send it to says so in the thread and records no delivery", async () => {
  const { client, posted } = fakeGithub();
  const { slack, texts } = fakeSlack();
  const stageSession = async () => { throw new Error("database is down"); };
  assert.deepEqual(await deliver({ slack, createClient: async () => client, threadMessages: [], stageSession }), { status: "no-session" });
  assert.equal(texts.length, 1);
  assert.match(texts[0], /^No agent session is bound to this thread\. .*pull request #12/s);
  assert.deepEqual(posted, []);
});

test("a revision its session refuses is reported as failed and records no delivery, so it is sent again", async (t) => {
  t.mock.method(console, "error", () => {});
  const { client, posted } = fakeGithub();
  const { slack, texts } = fakeSlack();
  const result = await deliver({ slack, createClient: async () => client, continueAgent: async () => { throw new Error("session is gone"); } });
  assert.deepEqual(result, { status: "failed" });
  assert.deepEqual(posted, []);
  assert.ok(texts.includes("Gate recorded the revision, but could not reach the agent. karant.ai tries again in a few minutes."));
});
