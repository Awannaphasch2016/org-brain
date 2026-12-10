// Owner, 2026-12-10 (org-brain #449, step 6): every Slack member gets a
// personal sign-in link for Org Brain UI, sent privately in Slack, that
// connects their web sign-in to the Org Brain user they already are.
import assert from "node:assert/strict";
import test from "node:test";
import { sendSignInLinks } from "../lib/sign-in-links.mjs";
import { acceptInvite, createInviteLink, sendOrgSignInLinks } from "../lib/web-api.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const TEAM = "T0CFZ4ZT20Z";
const tokenOf = (text) => text.match(/\/invite\/([A-Za-z0-9_-]+)\|/)[1];

async function setup() {
  const fixture = await platformFixture();
  const { store, internal } = fixture;
  await store.connectPlace({ orgId: internal.id, kind: "slack", workspaceId: TEAM, channelId: "C1" });
  const pat = await store.createUser({ displayName: "Pat" });
  await store.addMember({ orgId: internal.id, userId: pat.id });
  await store.setJobRole({ orgId: internal.id, userId: pat.id, role: "sa" });
  await store.linkIdentity({ userId: pat.id, provider: "slack", tenant: TEAM, externalId: "U0PAT" });
  return { ...fixture, pat };
}

test("each Slack member without a web sign-in gets one personal link, once", async () => {
  const { store, internal, pat } = await setup();
  const posts = [];
  const post = async (slackId, payload) => posts.push({ slackId, ...payload });
  const first = await sendSignInLinks({ store, orgId: internal.id, tenant: TEAM, baseUrl: "https://ui.example.test/", post });
  assert.ok(first.sent.includes("U0PAT") && first.sent.includes("U0CFRUV378D"));
  assert.match(posts.find((entry) => entry.slackId === "U0PAT").text, /^Your sign-in link for Org Brain UI, for Karant\.ai: <https:\/\/ui\.example\.test\/invite\/[A-Za-z0-9_-]+\|Sign in to Org Brain UI>/);
  const again = await sendSignInLinks({ store, orgId: internal.id, tenant: TEAM, baseUrl: "https://ui.example.test", post });
  assert.deepEqual(again.sent, [], "a link still open is not sent twice");
  await assert.rejects(sendSignInLinks({ store, orgId: internal.id, tenant: TEAM, baseUrl: "", post }), /ORG_BRAIN_UI_URL/);

  // Pat accepts while signed in with Clerk: the sign-in becomes Pat's, with Pat's role.
  const token = tokenOf(posts.find((entry) => entry.slackId === "U0PAT").text);
  const person = { issuer: ISSUER, sub: "user_pat", identity: { provider: "clerk", tenant: ISSUER, externalId: "user_pat" } };
  const accepted = await acceptInvite(store, person, { token });
  assert.equal(accepted.status, 200);
  assert.equal(accepted.body.userId, pat.id, "no new user: the existing one");
  assert.equal((await store.userByIdentity({ provider: "clerk", tenant: ISSUER, externalId: "user_pat" })).id, pat.id);
  assert.equal(await store.jobRole(internal.id, pat.id), "sa", "the role carries over");
  assert.equal((await acceptInvite(store, person, { token })).body.error.reason, "invitation_closed", "used once");
  const later = await sendSignInLinks({ store, orgId: internal.id, tenant: TEAM, baseUrl: "https://ui.example.test", post });
  assert.ok(!later.sent.includes("U0PAT"), "someone who signed in gets no more links");
});

test("a personal link can't be used by someone already signed in as another person", async () => {
  const { store, internal, anak } = await setup();
  const posts = [];
  await sendSignInLinks({ store, orgId: internal.id, tenant: TEAM, baseUrl: "https://ui.example.test", post: async (slackId, payload) => posts.push({ slackId, ...payload }) });
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const token = tokenOf(posts.find((entry) => entry.slackId === "U0PAT").text);
  const refused = await acceptInvite(store, { issuer: ISSUER, sub: "user_anak", identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } }, { token });
  assert.equal(refused.status, 409);
  assert.match(refused.body.error.message, /for someone else/);
});

test("only an organization admin creates links or sends them", async () => {
  const { store, internal, anak, pat } = await setup();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  await store.linkIdentity({ userId: pat.id, provider: "clerk", tenant: ISSUER, externalId: "user_pat" });
  const admin = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_anak" } };
  const member = { identity: { provider: "clerk", tenant: ISSUER, externalId: "user_pat" } };
  const link = await createInviteLink(store, admin, { orgId: internal.id, jobRole: "dev", baseUrl: "https://ui.example.test" });
  assert.equal(link.status, 201);
  assert.match(link.body.url, /^https:\/\/ui\.example\.test\/invite\//);
  assert.equal((await createInviteLink(store, member, { orgId: internal.id, baseUrl: "https://ui.example.test" })).status, 403);
  let sent = false;
  assert.equal((await sendOrgSignInLinks(store, member, { orgId: internal.id, send: async () => { sent = true; } })).status, 403);
  assert.equal(sent, false);
  assert.equal((await sendOrgSignInLinks(store, admin, { orgId: internal.id, send: async (input) => ({ sent: [input.tenant], skipped: [] }) })).body.sent[0], TEAM);
});
