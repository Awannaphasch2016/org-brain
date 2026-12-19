// Owner, 2026-12-10 (org-brain-ui #38): a decision taken on Org Brain UI is
// recorded like a Slack click, signed by the Org Brain user, and the merge
// step accepts it only when that person may decide and the signature holds.
import assert from "node:assert/strict";
import test from "node:test";
import { buildDecision, parseDecisionComment, renderDecisionComment, verifyGateDecision } from "../lib/gate-decision.mjs";
import { approvalsOn, closedCard, handleWebDecision } from "../lib/slack-gate.mjs";
import { postDecision } from "../lib/web-api.mjs";
import { IDENTITY, gateGithub, pullFixture } from "./gate-harness.mjs";
import { platformFixture } from "./platform-harness.mjs";

const SECRET = "test-signing-secret";
const HEAD = "a".repeat(40);
const BASE = "c".repeat(40);
const ORG = "11111111-1111-4111-8111-111111111111";
const USER = "22222222-2222-4222-8222-222222222222";
const CARD = { id: "33333333-3333-4333-8333-333333333333", project_key: "demo", stage: "tor", pr: 12, head_sha: HEAD, repo: "o/r", channel_id: "C1", thread_ts: "1.0", message_ts: "2.0", state: "open" };

function harness() {
  return gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: BASE }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
  });
}
const web = (github, overrides = {}) => ({
  client: github.client,
  card: CARD,
  person: { orgId: ORG, userId: USER },
  action: "approve",
  idempotencyKey: "key-00000001",
  env: { SLACK_SIGNING_SECRET: SECRET },
  now: Date.parse("2026-12-10T12:00:00Z"),
  ciWait: { timeoutMs: 0 },
  ...overrides,
});

test("an approval on the web is signed by the Org Brain user and the merge step accepts it", async () => {
  const github = harness();
  const first = await handleWebDecision(web(github));
  assert.equal(first.status, "approved");
  const parsed = parseDecisionComment(github.state.comments[12].at(-1).body);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.decision.decidedBy, `web:${ORG}:${USER}`);
  assert.equal(parsed.decision.slack, undefined);
  assert.equal(parsed.decision.web.verification, "clerk");
  assert.equal(parsed.decision.web.ts, CARD.id);
  assert.equal(github.state.merges.length, 1, "merged: the merge step verified the web decision");
  const again = await handleWebDecision(web(github));
  assert.equal(again.replay, true, "the same key is recorded once");
  assert.equal(github.state.merges.length, 1);
});

test("a web decision is refused without the gate's signing secret, and Reject needs a reason", async () => {
  assert.match((await handleWebDecision(web(harness(), { env: {} }))).reason, /signing secret/);
  const github = harness();
  assert.equal((await handleWebDecision(web(github, { action: "reject" }))).status, "refused");
  const rejected = await handleWebDecision(web(github, { action: "reject", reason: "Wrong client." }));
  assert.equal(rejected.status, "rejected");
  assert.equal(github.state.closes.length, 1);
});

test("the merge step refuses a web decision by someone not allowed, or with a broken signature", () => {
  const decision = buildDecision({ projectId: "demo", stage: "tor", repo: "o/r", pr: 12, headSha: HEAD, baseSha: BASE, action: "approve", decidedBy: `web:${ORG}:${USER}`, decidedAt: "2026-12-10T12:00:00Z", web: { cardId: CARD.id, orgId: ORG, requestTimestamp: "1" }, idempotencyKey: "k", signingSecret: SECRET });
  const comment = (record) => ({ authorLogin: IDENTITY.botLogin, body: renderDecisionComment(record, IDENTITY.label) });
  const base = { expectedAuthorLogin: IDENTITY.botLogin, repo: "o/r", pullNumber: 12, liveHeadSha: HEAD, signingSecret: SECRET, requireCi: false };
  assert.equal(verifyGateDecision({ ...base, comment: comment(decision), allowedUserIds: [`web:${ORG}:${USER}`] }).ok, true);
  assert.match(verifyGateDecision({ ...base, comment: comment(decision), allowedUserIds: ["U0CFRUV378D"] }).reason, /allowlist/);
  assert.match(verifyGateDecision({ ...base, comment: comment({ ...decision, reason: "changed after signing" }), allowedUserIds: [`web:${ORG}:${USER}`] }).reason, /not bound/);
  assert.match(parseDecisionComment(renderDecisionComment({ ...decision, slack: { signatureVerified: true } })).reason, /web session/);
  assert.match(parseDecisionComment(renderDecisionComment({ ...decision, decidedBy: "slack:T1:U0CFRUV378D" })).reason, /slack signature/);
  assert.match(parseDecisionComment(renderDecisionComment({ ...decision, decidedBy: `web:${USER}:${USER}` })).reason, /actor is invalid/, "the organisation in the signer and the record agree");
});

test("approvals given on the web and on Slack count for the same person", () => {
  const approval = (by) => ({ authorLogin: "bot", body: `<!-- factory-gate-approval v1 -->\n\`\`\`json\n${JSON.stringify({ kind: "factory-gate-approval", pr: 12, headSha: HEAD, approvedBy: by, approvedAt: "t" })}\n\`\`\`` });
  const members = [{ userId: USER, externalId: "U1" }, { userId: "44444444-4444-4444-8444-444444444444", externalId: "U2" }];
  const comments = [approval(`web:${ORG}:${USER}`), approval("slack:T1:U2")];
  assert.deepEqual(approvalsOn(comments, "bot", 12, HEAD, { members }).map((entry) => entry.userId), ["U1", "U2"]);
  assert.deepEqual(approvalsOn(comments, "bot", 12, HEAD, { members, as: "web" }).map((entry) => entry.userId), [USER, "44444444-4444-4444-8444-444444444444"]);
});

test("a Slack card decided on the web names the person who has no Slack account", () => {
  const closed = closedCard({ blocks: [] }, { status: "approved", name: "Pat <Lee>" });
  assert.match(JSON.stringify(closed.blocks), /Approved\*? by Pat Lee on Org Brain UI/);
});

test("POST decision: closed and replaced cards, permission, and what the gate answered", async () => {
  const { store, anak, internal } = await platformFixture();
  const ISSUER = "https://clerk.example.test";
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const person = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } };
  const stranger = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_nobody" } };
  const project = await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: anak.id });
  const old = await store.recordGateCard({ projectKey: "acme", stage: "srs", pr: 4, headSha: HEAD, channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  const fresh = await store.recordGateCard({ projectKey: "acme", stage: "srs", pr: 4, headSha: "b".repeat(40), channelId: "C1", threadTs: "1.0", messageTs: "3.0" });
  const seen = [];
  const decide = async (input) => { seen.push(input); return { result: { status: "approved" }, follow: Promise.resolve() }; };
  const call = (who, cardId, body = { action: "approve", idempotencyKey: "key-00000001" }, decider = decide) => postDecision(store, who, { orgId: internal.id, projectKey: "acme", cardId, body, decide: decider });

  const replaced = (await call(person, old.id)).answer;
  assert.equal(replaced.status, 409);
  assert.equal(replaced.body.error.reason, "card_replaced");
  assert.equal(replaced.body.error.newestCardId, fresh.id);
  assert.equal((await call(stranger, fresh.id)).answer.status, 403);
  const unnamed = (await call(person, fresh.id)).answer;
  assert.equal(unnamed.status, 403, "only the step's named approvers decide, as on Slack");
  await store.setPhaseApprovers({ orgId: internal.id, projectId: project.id, phase: "srs", userIds: [anak.id] });
  // The organisation's Slack workspace, where the card's thread is.
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C1" });
  assert.equal((await call(person, fresh.id, { action: "merge", idempotencyKey: "key-00000001" })).answer.status, 400);
  assert.equal((await call(person, fresh.id, { action: "approve" })).answer.status, 400, "an idempotency key is required");

  const done = await call(person, fresh.id);
  assert.equal(done.answer.status, 200);
  assert.equal(seen[0].person.userId, anak.id);
  assert.equal(seen[0].person.slackUserId, "U0CFRUV378D", "agent work runs for the person's own Slack account");
  assert.equal(seen[0].card.id, fresh.id);
  assert.ok(done.follow, "the follow-up runs on after the answer");

  const notReady = await call(person, fresh.id, undefined, async () => { throw new Error("Approve is not available yet for pull request #4: 1 of 3 mandatory checks have passed."); });
  assert.equal(notReady.answer.body.error.reason, "not_ready");

  await store.decideGateCard({ channelId: "C1", messageTs: "3.0", decision: "approved" });
  const closed = (await call(person, fresh.id)).answer;
  assert.equal(closed.body.error.reason, "card_closed");
});

test("POST decision: a person with no Slack account decides as an Org Brain user", async () => {
  const { store, internal } = await platformFixture();
  const ISSUER = "https://clerk.example.test";
  const user = await store.createUser({ displayName: "Web Only" });
  await store.linkIdentity({ userId: user.id, provider: "clerk", tenant: ISSUER, externalId: "user_web" });
  await store.addMember({ orgId: internal.id, userId: user.id });
  await store.setJobRole({ orgId: internal.id, userId: user.id, role: "pm" });
  await store.assignRole({ userId: user.id, role: "org_admin", orgId: internal.id });
  const person = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_web" } };
  const project = await store.createProject({ orgId: internal.id, key: "acme", workflowDefinition: "iso", repository: "org/acme", createdBy: user.id });
  const card = await store.recordGateCard({ projectKey: "acme", stage: "srs", pr: 4, headSha: HEAD, channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  await store.setPhaseApprovers({ orgId: internal.id, projectId: project.id, phase: "srs", userIds: [user.id] });
  const seen = [];
  const decide = async (input) => { seen.push(input); return { result: { status: "approved" }, follow: Promise.resolve() }; };
  const approved = (await postDecision(store, person, { orgId: internal.id, projectKey: "acme", cardId: card.id, body: { action: "approve", idempotencyKey: "key-00000001" }, decide })).answer;
  assert.equal(approved.status, 200);
  assert.equal(seen[0].person.slackUserId, null, "no Slack account: the work runs for the Org Brain user");
  assert.equal(seen[0].person.userId, user.id);
});

// W0-1: a project key is unique within an organisation, not across them. A
// card of another organisation's project with the same key is not decided,
// or read, from this one.
test("POST decision: a card of another organisation's project with the same key is refused", async () => {
  const { db, store, anak, internal, client } = await platformFixture();
  const one = (rows) => rows[0];
  const { getCard } = await import("../lib/web-api.mjs");
  const ISSUER = "https://clerk.example.test";
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const person = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } };
  const ours = await store.createProject({ orgId: internal.id, key: "shared", workflowDefinition: "iso", repository: "org/shared", createdBy: anak.id });
  const theirs = await store.createProject({ orgId: client.id, key: "shared", workflowDefinition: "iso", repository: "client/shared", createdBy: anak.id });
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C1" });
  await store.connectPlace({ orgId: client.id, kind: "slack", workspaceId: "T0SECOND", channelId: "C9" });
  await store.setPhaseApprovers({ orgId: internal.id, projectId: ours.id, phase: "srs", userIds: [anak.id] });
  await store.setPhaseApprovers({ orgId: client.id, projectId: theirs.id, phase: "srs", userIds: [anak.id] });
  const ourCard = await store.recordGateCard({ projectKey: "shared", stage: "srs", pr: 4, headSha: HEAD, channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  const theirCard = await store.recordGateCard({ projectKey: "shared", stage: "srs", pr: 7, headSha: HEAD, channelId: "C9", threadTs: "1.0", messageTs: "2.0" });
  const seen = [];
  const decide = async (input) => { seen.push(input); return { result: { status: "approved" }, follow: Promise.resolve() }; };
  const call = (orgId, cardId) => postDecision(store, person, { orgId, projectKey: "shared", cardId, body: { action: "approve", idempotencyKey: "key-00000001" }, decide });

  const across = (await call(internal.id, theirCard.id)).answer;
  assert.equal(across.status, 404, "the other organisation's card is answered as missing");
  assert.equal((await call(client.id, ourCard.id)).answer.status, 404);
  assert.equal(seen.length, 0, "nothing was decided across organisations");
  const readFacts = async () => ({ repo: null, readiness: null, registerText: null });
  assert.equal((await getCard(store, person, { orgId: internal.id, projectKey: "shared", cardId: theirCard.id, readFacts })).status, 404);

  // Each organisation still decides its own card.
  assert.equal((await call(internal.id, ourCard.id)).answer.status, 200);
  assert.equal(seen.at(-1).card.id, ourCard.id);
  assert.equal((await call(client.id, theirCard.id)).answer.status, 200);
  assert.equal(seen.at(-1).card.id, theirCard.id);

  // A web thread's card names only the key: it cannot be told apart, so
  // recording it is refused (W1-2), and a card recorded before W1-2 with no
  // project of its own is refused when decided (W0-1).
  const { AmbiguousProjectKeyError } = await import("../lib/platform-store.mjs");
  await assert.rejects(store.recordGateCard({ projectKey: "shared", stage: "srs", pr: 8, headSha: HEAD, channelId: "web:shared", threadTs: "1.0", messageTs: "2.0" }), AmbiguousProjectKeyError);
  const webCard = one((await db.query("insert into gate_cards (project_key, stage, pr, head_sha, channel_id, thread_ts, message_ts) values ('shared', 'srs', 8, $1, 'web:shared', '1.0', '2.0') returning *", [HEAD])).rows);
  assert.equal((await call(internal.id, webCard.id)).answer.status, 409);
  assert.equal(seen.length, 2);
});
