// Owner, 2026-12-10 (org-brain-ui #16): Org Brain UI signs people in with
// Clerk; Org Brain checks the token itself and keeps the user and role.
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import test from "node:test";
import { acceptInvitation, inviteByLink, verifyClerkToken, webUser } from "../lib/web-identity.mjs";
import { platformFixture } from "./platform-harness.mjs";

const ISSUER = "https://clerk.example.test";
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KEYS = [{ ...publicKey.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" }];
const enc = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
function token(claims, { kid = "k1", key = privateKey } = {}) {
  const head = enc({ alg: "RS256", kid, typ: "JWT" });
  const body = enc(claims);
  return `${head}.${body}.${sign("RSA-SHA256", Buffer.from(`${head}.${body}`), key).toString("base64url")}`;
}
const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const valid = { sub: "user_1", sid: "sess_1", iss: ISSUER, exp: NOW / 1000 + 60, nbf: NOW / 1000 - 1, azp: "https://ui.example.test" };

test("a Clerk session token is checked against Clerk's keys, issuer, time and site", () => {
  assert.deepEqual(verifyClerkToken(token(valid), { issuer: ISSUER, keys: KEYS, authorizedParties: ["https://ui.example.test"], now: NOW }), { sub: "user_1", sid: "sess_1" });
  const other = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
  assert.throws(() => verifyClerkToken(token(valid, { key: other }), { issuer: ISSUER, keys: KEYS, now: NOW }), /signature does not match/);
  assert.throws(() => verifyClerkToken(token(valid, { kid: "nope" }), { issuer: ISSUER, keys: KEYS, now: NOW }), /unknown key/);
  assert.throws(() => verifyClerkToken(token({ ...valid, exp: NOW / 1000 - 60 }), { issuer: ISSUER, keys: KEYS, now: NOW }), /expired/);
  assert.throws(() => verifyClerkToken(token({ ...valid, iss: "https://other.example.test" }), { issuer: ISSUER, keys: KEYS, now: NOW }), /another Clerk instance/);
  assert.throws(() => verifyClerkToken(token(valid), { issuer: ISSUER, keys: KEYS, authorizedParties: ["https://elsewhere.test"], now: NOW }), /another site/);
  const previews = ["https://ui.example.test", "^https://org-brain-ui-git-[a-z0-9-]+-team\\.vercel\\.app$"];
  assert.equal(verifyClerkToken(token({ ...valid, azp: "https://org-brain-ui-git-feat-x-team.vercel.app" }), { issuer: ISSUER, keys: KEYS, authorizedParties: previews, now: NOW }).sub, "user_1");
  assert.throws(() => verifyClerkToken(token({ ...valid, azp: "https://org-brain-ui-git-x-team.vercel.app.evil.test" }), { issuer: ISSUER, keys: KEYS, authorizedParties: previews, now: NOW }), /another site/);
  assert.throws(() => verifyClerkToken("not.a-token", { issuer: ISSUER, keys: KEYS, now: NOW }), /not a session token/);
});

test("a link invitation makes a Clerk user a member with its role, once, and only before it expires", async () => {
  const { store, internal } = await platformFixture();
  assert.equal(await webUser(store, { issuer: ISSUER, sub: "user_new" }), null, "nobody invited: no access");
  const now = new Date(NOW);
  const link = await inviteByLink(store, { orgId: internal.id, jobRole: "sa", now });
  const accepted = await acceptInvitation(store, { token: link.token, issuer: ISSUER, sub: "user_new", displayName: "New Person", now });
  assert.equal(accepted.ok, true);
  const user = await webUser(store, { issuer: ISSUER, sub: "user_new" });
  assert.equal(user.id, accepted.userId);
  assert.equal(await store.jobRole(internal.id, user.id), "sa");
  assert.equal((await acceptInvitation(store, { token: link.token, issuer: ISSUER, sub: "user_other", now })).ok, false, "a link is used once");
  const late = await inviteByLink(store, { orgId: internal.id, now, days: 1 });
  assert.match((await acceptInvitation(store, { token: late.token, issuer: ISSUER, sub: "user_late", now: new Date(NOW + 2 * 86_400_000) })).reason, /already used or has expired/);
  assert.equal((await store.invitationsOf(internal.id)).length, 2);
});
