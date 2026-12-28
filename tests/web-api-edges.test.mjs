// The web API's edges: paging past private messages, unknown decisions, what
// each gate result is answered as, and requests refused before any change.
import assert from "node:assert/strict";
import test from "node:test";
import { DECISIONS_SINCE, decisionAnswer, getCosts, getDecisions, getDecisionSummary, getInfraCosts, getMessages, patchMember, personOf, postDecision, postRunAction, vercelUsageReader } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const personFor = (sub) => ({ issuer: ISSUER, sub, identity: { provider: "clerk", tenant: ISSUER, externalId: sub } });

// One database for the whole file: no test here changes what another reads.
let made = null;
const world = () => (made ??= makeWorld());
async function makeWorld() {
  const { store, anak, internal } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.createProject({ orgId: internal.id, key: "acme-portal", workflowDefinition: "iso", repository: "acme-portal", createdBy: anak.id });
  return { store, anak, internal, person: personFor("user_anak") };
}

// A store whose run record is the given entries; the rest is the real store.
const withEntries = (store, entries) => ({
  ...store,
  runMessages: async (_projectKey, { after, limit }) => entries.filter((row) => row.seq > (Number(after) || 0)).slice(0, limit),
});
const entry = (seq, privateFor = null) => ({
  seq, channel: "web", kind: "reply", agent: "specification", body: `message ${seq}`, created_at: "2026-12-10T12:00:00Z",
  metadata: privateFor ? { event_type: "private", for: privateFor } : {},
});

test("messages private to someone else never end the paging early", async () => {
  const { store, internal, anak, person } = await world();
  const other = `web:${internal.id}:someone-else`;
  const mine = `web:${internal.id}:${anak.id}`;
  const entries = [entry(1), entry(2, other), entry(3, other), entry(4, other), entry(5, mine), entry(6), entry(7, other)];
  const read = async (after, limit) => {
    const { body } = await getMessages(withEntries(store, entries), person, { orgId: internal.id, projectKey: "acme-portal", after, limit });
    return { seqs: body.messages.map((message) => message.seq), hasMore: body.hasMore };
  };
  assert.deepEqual(await read(0, 1), { seqs: [1], hasMore: true });
  assert.deepEqual(await read(0, 2), { seqs: [1, 5], hasMore: true });
  assert.deepEqual(await read(1, 1), { seqs: [5], hasMore: true });
  assert.deepEqual(await read(5, 1), { seqs: [6], hasMore: false });
  assert.deepEqual(await read(6, 1), { seqs: [], hasMore: false });
});

test("a page of messages holds 1 to 200, and 50 when no usable size is given", async () => {
  const { store, internal, person } = await world();
  const full = withEntries(store, Array.from({ length: 250 }, (_, index) => entry(index + 1)));
  const count = async (limit) => (await getMessages(full, person, { orgId: internal.id, projectKey: "acme-portal", limit })).body.messages.length;
  assert.deepEqual([await count(-3), await count(0), await count(Number.NaN), await count(200), await count(9999)], [1, 50, 50, 200, 200]);
});

test("a decision with an unknown action or a bad idempotency key is refused before the store is read", async () => {
  const store = new Proxy({}, { get: () => assert.fail("the store was read") });
  const decide = () => assert.fail("a decision was made");
  const ask = async (body) => (await postDecision(store, personFor("user_anak"), { orgId: "o", projectKey: "p", cardId: "c", body, decide })).answer;
  const idempotencyKey = "key-00000001";
  for (const body of [null, { idempotencyKey }, { action: "merge", idempotencyKey }, { action: "constructor", idempotencyKey }, { action: "toString", idempotencyKey }, { action: "approve" }, { action: "approve", idempotencyKey: "short12" }, { action: "approve", idempotencyKey: "has a space" }, { action: "approve", idempotencyKey: "k".repeat(101) }]) {
    const answer = await ask(body);
    assert.deepEqual([answer.status, answer.body.error.code], [400, "validation"], JSON.stringify(body));
  }
});

test("each gate result has its own answer, and only a recorded decision has work to follow", async () => {
  const work = Promise.resolve();
  const answered = async (result) => {
    const { answer, follow } = await decisionAnswer({ card: { id: "card-1" }, action: "approve", newest: async () => "card-2", decide: async () => ({ result, follow: work }) });
    const { code, reason, newestCardId } = answer.body.error ?? {};
    return [answer.status, code, reason, newestCardId, follow === work];
  };
  assert.deepEqual(await answered({ status: "approved" }), [200, undefined, undefined, undefined, true]);
  assert.deepEqual(await answered({ status: "approval-recorded" }), [202, undefined, undefined, undefined, true]);
  assert.deepEqual(await answered({ status: "replay" }), [200, undefined, undefined, undefined, false]);
  assert.deepEqual(await answered({ status: "needs-reason" }), [400, "validation", undefined, undefined, false]);
  assert.deepEqual(await answered({ status: "refused" }), [400, "validation", undefined, undefined, false]);
  assert.deepEqual(await answered({ status: "reask" }), [409, "conflict", "card_replaced", "card-2", false]);
  assert.deepEqual(await answered({ status: "merged-outside-gate" }), [409, "conflict", "card_closed", "card-2", false]);
  assert.deepEqual(await answered({ status: "ignored", reason: "a later decision exists" }), [409, "conflict", "card_closed", "card-2", false]);
  assert.deepEqual(await answered({ status: "ignored" }), [409, "conflict", undefined, undefined, false]);
});

test("a gate that refuses says which refusal it was; an unknown failure is passed on", async () => {
  const failing = (message) => decisionAnswer({ card: { id: "card-1" }, action: "approve", newest: async () => null, decide: async () => { throw new Error(message); } });
  const reasonOf = async (message) => { const { answer } = await failing(message); return [answer.status, answer.body.error.reason]; };
  assert.deepEqual(await reasonOf("approval refused: 2 open items"), [409, "not_ready"]);
  assert.deepEqual(await reasonOf("send-back refused: the step reached its cap"), [409, "send_back_limit"]);
  await assert.rejects(failing("socket hang up"), { message: "socket hang up" });
});

test("a reply that is empty or too long, or from someone not invited, starts nothing", async () => {
  const { store, internal, person } = await world();
  const act = () => assert.fail("the reply was acted on");
  const reply = async (who, text) => (await postRunAction(store, who, { orgId: internal.id, projectKey: "acme-portal", kind: "reply", body: { text }, act })).answer;
  assert.equal((await reply(person, "   ")).body.error.code, "validation");
  assert.equal((await reply(person, "x".repeat(10_001))).body.error.code, "validation");
  // The longest reply allowed gets past the check, to the missing thread.
  assert.equal((await reply(person, "x".repeat(10_000))).body.error.reason, "no_thread");
  assert.equal((await reply(personFor("user_stranger"), "hello")).body.error.reason, "not_invited");
});

test("a member change with one bad value changes nothing", async () => {
  const { store, anak, internal, person } = await world();
  const before = await store.memberList(internal.id);
  for (const body of [{}, { admin: "yes" }, { jobRole: "pm", admin: "false" }, { jobRole: "king", admin: true }, { jobRole: "pm", admin: null }]) {
    const answer = await patchMember(store, person, { orgId: internal.id, userId: anak.id, body });
    assert.deepEqual([answer.status, answer.body.error.code], [400, "validation"], JSON.stringify(body));
  }
  assert.deepEqual(await store.memberList(internal.id), before);
});

test("every dated report refuses a bad date and an empty or reversed period", async () => {
  const { store, internal, person } = await world();
  const day = "2026-12-10T00:00:00Z";
  for (const report of [getCosts, getDecisionSummary, getDecisions, getInfraCosts]) {
    for (const period of [{ since: "yesterday" }, { until: "soon" }, { since: day, until: day }, { since: "2026-12-11T00:00:00Z", until: day }]) {
      const answer = await report(store, person, { orgId: internal.id, ...period });
      assert.deepEqual([answer.status, answer.body.error?.code], [400, "validation"], `${report.name} ${JSON.stringify(period)}`);
    }
  }
});

test("the decision reports cover the 30 days before now, or before the given end", async () => {
  const { store, internal, person } = await world();
  const now = "2026-12-31T00:00:00.000Z";
  for (const report of [getDecisionSummary, getDecisions]) {
    const { body } = await report(store, person, { orgId: internal.id, since: "", now });
    assert.deepEqual([body.since, body.until, body.dataSince], ["2026-12-01T00:00:00.000Z", now, DECISIONS_SINCE]);
    const ended = await report(store, person, { orgId: internal.id, until: "2026-12-20T00:00:00Z", now });
    assert.deepEqual([ended.body.since, ended.body.until], ["2026-11-20T00:00:00.000Z", "2026-12-20T00:00:00.000Z"]);
  }
});

test("the infrastructure bill is unavailable, not empty, when it cannot be read", async () => {
  const { store, internal, person } = await world();
  assert.equal(vercelUsageReader({}), null);
  assert.equal(vercelUsageReader({ FACTORY_VERCEL_TOKEN: "  " }), null);
  for (const readVercel of [null, async () => { throw new Error("502 with private detail"); }]) {
    const answer = await getInfraCosts(store, person, { orgId: internal.id, readVercel });
    assert.deepEqual([answer.status, answer.body.error.code], [503, "unavailable"]);
    assert.ok(!answer.body.error.message.includes("private detail"));
  }
});

test("a header that is not a bearer token, and a token that cannot be read, are both unauthenticated", () => {
  const settings = { issuer: ISSUER, keys: [] };
  for (const authorization of ["Basic abc", "Bearer ", "Bearer not-a-token"]) {
    const { failure, identity } = personOf(new Request("https://brain.example.test/", { headers: { authorization } }), settings);
    assert.deepEqual([failure.status, failure.body.error.code, identity], [401, "unauthenticated", undefined], authorization);
  }
});
