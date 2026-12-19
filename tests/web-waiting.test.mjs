// GET /web/waiting (first release, Step 2 "Waiting on you"; owner, 17 Dec 2026).
import assert from "node:assert/strict";
import test from "node:test";
import { ASK_DUE_MS } from "../lib/obligations.mjs";
import { getWaiting, openQuestions } from "../lib/web-waiting.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const NOW = new Date("2026-12-17T03:00:00Z");
const personFor = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });
const q = (step, body = "Which one?") => ({ kind: "question", step, body });
const status = (step, state) => ({ kind: "event", step, body: state });
const reply = (step) => ({ kind: "reply", step, body: "This one.", author: { kind: "user" } });

test("a question is open until a reply answers it or the run moves past it", () => {
  const asked = q("uat");
  assert.deepEqual(openQuestions([asked, status("uat", "waiting")]), [asked], "asked, and the run waits on it");
  assert.deepEqual(openQuestions([asked, status("uat", "waiting"), reply("uat")]), [], "answered by a reply");
  assert.deepEqual(openQuestions([asked, status("uat", "waiting"), status("uat", "running")]), [], "the run moved past it");
  assert.deepEqual(openQuestions([asked, status("uat", "running")]), [asked], "a status before the run waits does not close it");
  const later = q("uat", "And this?");
  assert.deepEqual(openQuestions([asked, later, reply("uat")]), [later], "a reply answers the oldest question of its step");
  assert.deepEqual(openQuestions([asked, reply("srs")]), [asked], "a reply on another step does not");
});

async function setUp() {
  const fixture = await platformFixture();
  const { store, anak, internal, client } = fixture;
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.addMember({ orgId: client.id, userId: anak.id });
  await store.assignRole({ userId: anak.id, role: "org_admin", orgId: client.id });
  const plants = await store.createProject({ orgId: client.id, key: "office-plant-watering-tracker", workflowDefinition: "iso", repository: "plants", createdBy: anak.id });
  const portal = await store.createProject({ orgId: internal.id, key: "acme-portal", workflowDefinition: "iso", repository: "acme-portal", createdBy: anak.id });
  return { ...fixture, plants, portal };
}

test("the person sees open questions and their cards across every organization, oldest first", async () => {
  const { store, anak, client, internal, plants, portal } = await setUp();
  await store.addRunMessage({ projectKey: plants.key, kind: "question", agent: "acceptance", body: "Did the walk pass?", structured: { interactionId: "wrun_1-ask-1", options: [] } });
  await store.addRunMessage({ projectKey: plants.key, kind: "event", agent: "acceptance", body: "waiting", structured: { type: "run_status", state: "waiting" } });
  // An event that is not a run status (Hugo's review of #624) leaves the question waiting.
  await store.addRunMessage({ projectKey: plants.key, kind: "event", agent: "acceptance", body: "Gate could not finish the recording.", structured: { type: "recording_blocked" } });
  // An answered question is not waiting.
  await store.addRunMessage({ projectKey: portal.key, kind: "question", agent: "specification", body: "Old question" });
  await store.addRunMessage({ projectKey: portal.key, kind: "event", agent: "specification", body: "waiting" });
  await store.addRunMessage({ projectKey: portal.key, kind: "person", authorRef: "Anak", agent: "specification", body: "Answered." });
  await store.setPhaseApprovers({ orgId: internal.id, projectId: portal.id, phase: "srs", userIds: [anak.id] });
  await store.recordGateCard({ projectKey: portal.key, stage: "srs", pr: 12, headSha: "abc", channelId: "C1", threadTs: "1.0", messageTs: "2.0" });
  await store.recordGateCard({ projectKey: portal.key, stage: "architecture", pr: 13, headSha: "def", channelId: "C1", threadTs: "1.0", messageTs: "3.0" });

  const answer = await getWaiting(store, personFor("user_anak"), { now: NOW });
  assert.equal(answer.status, 200);
  const { items } = answer.body;
  const question = items.find((item) => item.kind === "question");
  assert.ok(question, "the acceptance question waits on the person");
  assert.equal(question.organization.id, client.id);
  assert.equal(question.project.id, plants.key);
  assert.equal(question.step, "uat");
  assert.deepEqual(question.question, { id: "wrun_1-ask-1", prompt: "Did the walk pass?", options: [], askedBy: "acceptance" });
  // W1-4: an ask has a due point and a state; past due it is shown as expired, still listed.
  assert.equal(question.dueAt, new Date(Date.parse(question.waitingSince) + ASK_DUE_MS).toISOString());
  assert.equal(question.state, NOW.getTime() > Date.parse(question.dueAt) ? "expired" : "open");
  const later = (await getWaiting(store, personFor("user_anak"), { now: new Date(Date.parse(question.dueAt) + 1), since: new Date(0).toISOString() })).body.items.find((item) => item.kind === "question");
  assert.equal(later.state, "expired");
  assert.equal(later.id, question.id, "an expired question is still waiting, never answered for anyone");
  assert.equal(items.filter((item) => item.kind === "question").length, 1, "the answered question is gone");
  const cards = items.filter((item) => item.kind === "approval");
  assert.deepEqual(cards.map((card) => card.step), ["srs"], "only the card on a step the person approves");
  assert.equal(cards[0].organization.id, internal.id);
  assert.deepEqual(items.map((item) => item.waitingSince), [...items.map((item) => item.waitingSince)].sort());
});

test("a question the run moved past is not waiting, and a card names its step (org-brain-ui #177)", async () => {
  const { store, anak, internal, plants, portal } = await setUp();
  // TOR asked on 12 Dec; the run then went on to Testing, so it no longer waits.
  await store.addRunMessage({ projectKey: plants.key, kind: "question", agent: "tor", body: "TOR: question 2 of 5" });
  await store.addRunMessage({ projectKey: plants.key, kind: "event", agent: "tester", body: "running", structured: { type: "run_status", state: "running" } });
  await store.addRunMessage({ projectKey: plants.key, kind: "question", agent: "acceptance", body: "Which link do I walk?", structured: { interactionId: "wrun_2-ask-1", options: [] } });
  await store.addRunMessage({ projectKey: plants.key, kind: "event", agent: "acceptance", body: "waiting", structured: { type: "run_status", state: "waiting" } });
  await store.setPhaseApprovers({ orgId: internal.id, projectId: portal.id, phase: "srs", userIds: [anak.id] });
  await store.recordGateCard({ projectKey: portal.key, stage: "srs", pr: 12, headSha: "abc", channelId: "C1", threadTs: "1.0", messageTs: "2.0" });

  const { items } = (await getWaiting(store, personFor("user_anak"), { now: NOW })).body;
  assert.deepEqual(items.filter((item) => item.kind === "question").map((item) => item.summary), ["Which link do I walk?"]);
  assert.equal(items.find((item) => item.kind === "approval").summary, "Decide on the Requirements (SRS) card (pull request #12).");
});

test("platform agents' requests reach platform owners only", async () => {
  const { store, client } = await setUp();
  const busSql = { query: async () => [{ id: 603, title: "Platform agents page", reason: "open it signed in", url: null, agent: "pia", since: "2026-12-15T00:00:00Z" }] };
  const owner = await getWaiting(store, personFor("user_anak"), { busSql, now: NOW });
  assert.deepEqual(owner.body.items.filter((item) => item.kind === "platform_agent_request").map((item) => [item.platformAgent, item.summary]), [["pia", "Platform agents page: open it signed in"]]);

  const member = await store.createUser({ displayName: "Mali" });
  await store.linkIdentity({ userId: member.id, provider: "clerk", tenant: ISSUER, externalId: "user_mali" });
  await store.addMember({ orgId: client.id, userId: member.id });
  const other = await getWaiting(store, personFor("user_mali"), { busSql, now: NOW });
  assert.equal(other.status, 200);
  assert.deepEqual(other.body.items.filter((item) => item.kind === "platform_agent_request"), []);

  assert.equal((await getWaiting(store, personFor("user_stranger"), { now: NOW })).status, 403);
});
