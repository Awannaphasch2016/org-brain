// Edges of who gets in: a Clerk session token at the limits of its time and
// form, Clerk's published keys, link invitations, and the Slack install's
// refusals (lib/web-identity.mjs, lib/slack-install.mjs).
import assert from "node:assert/strict";
import { createHmac, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import test from "node:test";
import { keyFrom, seal } from "../lib/secret-box.mjs";
import { approveInstallation, completeInstall, newState, slackSignatureValid, stateProblem, workspaceToken } from "../lib/slack-install.mjs";
import { acceptInvitation, cleanEmail, fetchJwks, inviteByLink, inviteMember, tokenHash, verifyClerkToken } from "../lib/web-identity.mjs";

const ISSUER = "https://clerk.example.test";
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KEYS = [{ ...publicKey.export({ format: "jwk" }), kid: "k1" }];
const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const SECONDS = NOW / 1000;
const VALID = { sub: "user_1", sid: "sess_1", iss: ISSUER, exp: SECONDS + 60 };
const enc = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
function token(claims, header = { alg: "RS256", kid: "k1" }) {
  const signedPart = `${enc(header)}.${enc(claims)}`;
  return `${signedPart}.${sign("RSA-SHA256", Buffer.from(signedPart), privateKey).toString("base64url")}`;
}
const check = (claims, options = {}, header) => verifyClerkToken(token(claims, header), { issuer: ISSUER, keys: KEYS, now: NOW, ...options });

test("a session token is accepted up to five seconds past its end or before its start, and not a second more", () => {
  assert.deepEqual(check({ ...VALID, exp: SECONDS - 5 }), { sub: "user_1", sid: "sess_1" });
  assert.throws(() => check({ ...VALID, exp: SECONDS - 6 }), /^Error: the session has expired$/);
  assert.deepEqual(check({ ...VALID, nbf: SECONDS + 5 }), { sub: "user_1", sid: "sess_1" });
  assert.throws(() => check({ ...VALID, nbf: SECONDS + 6 }), /^Error: the session is not valid yet$/);
  assert.throws(() => check({ ...VALID, exp: undefined }), /^Error: the session has expired$/, "a token without an end is refused");
  assert.throws(() => check({ ...VALID, exp: String(SECONDS + 60) }), /^Error: the session has expired$/, "an end that is text is refused");
});

test("a session token is refused with any algorithm but RS256, without a readable header, or without a user", () => {
  assert.throws(() => check(VALID, {}, { alg: "none", kid: "k1" }), /^Error: unexpected signing algorithm$/);
  assert.throws(() => check(VALID, {}, { alg: "HS256", kid: "k1" }), /^Error: unexpected signing algorithm$/);
  assert.throws(() => check(VALID, {}, null), /^Error: unexpected signing algorithm$/, "a header of null is refused with a reason a person can read");
  for (const bad of [undefined, null, "", "a.b", "a.b.c", "a.b.c.d"]) assert.throws(() => verifyClerkToken(bad, { issuer: ISSUER, keys: KEYS, now: NOW }), /^Error: not a session token$/);
  assert.throws(() => check({ ...VALID, sub: "" }), /^Error: names no user$/);
  assert.throws(() => check({ ...VALID, sub: 7 }), /^Error: names no user$/);
  assert.deepEqual(check({ ...VALID, sid: 7 }), { sub: "user_1", sid: null });
});

test("claims changed after signing are refused, and so is every token when no keys or issuer are set", () => {
  const [head, , signature] = token(VALID).split(".");
  assert.throws(() => verifyClerkToken(`${head}.${enc({ ...VALID, sub: "user_admin" })}.${signature}`, { issuer: ISSUER, keys: KEYS, now: NOW }), /^Error: the signature does not match$/);
  assert.throws(() => check(VALID, { keys: undefined }), /^Error: signed with an unknown key$/);
  assert.throws(() => check(VALID, { issuer: "" }), /^Error: issued by another Clerk instance$/);
  assert.equal(check(VALID, { issuer: `${ISSUER}/` }).sub, "user_1", "a slash at the end of the issuer setting changes nothing");
});

test("a site pattern that cannot be read allows no site, and does not hide the ones after it", () => {
  const claims = { ...VALID, azp: "https://ui.example.test" };
  assert.throws(() => check(claims, { authorizedParties: ["^https://(ui$"] }), /^Error: issued for another site$/);
  assert.equal(check(claims, { authorizedParties: ["^https://(ui$", "https://ui.example.test"] }).sub, "user_1");
});

test("Clerk's keys are read from the issuer's address; an error or another form is refused", async () => {
  const asked = [];
  const answer = (response) => async (url) => (asked.push(url), response);
  assert.deepEqual(await fetchJwks(`${ISSUER}//`, { fetchImpl: answer({ ok: true, json: async () => ({ keys: KEYS }) }) }), KEYS);
  assert.deepEqual(asked, [`${ISSUER}/.well-known/jwks.json`]);
  await assert.rejects(fetchJwks(ISSUER, { fetchImpl: answer({ ok: false, status: 503 }) }), /^Error: Clerk's keys could not be read \(HTTP 503\)$/);
  for (const body of [null, {}, { keys: {} }]) await assert.rejects(fetchJwks(ISSUER, { fetchImpl: answer({ ok: true, json: async () => body }) }), /^Error: Clerk's keys are not in the expected form$/);
});

test("both kinds of link store only the token's hash and end after the days given", async () => {
  const stored = [];
  const store = { createInvitation: async (row) => stored.push(row) };
  const options = { orgId: "org", invitedBy: "admin", now: new Date(NOW), random: (size) => Buffer.alloc(size, 1) };
  const expected = Buffer.alloc(32, 1).toString("base64url");
  const week = new Date(NOW + 7 * 86_400_000);
  assert.deepEqual(await inviteByLink(store, { ...options, jobRole: " PM " }), { token: expected, expiresAt: week });
  assert.deepEqual(await inviteMember(store, { ...options, userId: "u1", days: 1 }), { token: expected, expiresAt: new Date(NOW + 86_400_000) });
  assert.deepEqual(stored, [
    { orgId: "org", tokenHash: tokenHash(expected), jobRole: "pm", invitedBy: "admin", expiresAt: week },
    { orgId: "org", tokenHash: tokenHash(expected), invitedBy: "admin", expiresAt: new Date(NOW + 86_400_000), forUser: "u1" },
  ]);
});

test("a personal link that is used or expired connects no sign-in to its user", async () => {
  const linked = [];
  const store = (claimed) => ({
    invitationByHash: async () => ({ for_user: "u1" }),
    userByIdentity: async () => null,
    claimInvitation: async () => claimed,
    linkIdentity: async (row) => linked.push(row),
  });
  const input = { token: "t", issuer: ISSUER, sub: "user_1" };
  const refused = await acceptInvitation(store(null), input);
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /already used or has expired/);
  assert.deepEqual(linked, []);
  assert.deepEqual(await acceptInvitation(store({ org_id: "org" }), input), { ok: true, orgId: "org", userId: "u1" });
  assert.deepEqual(linked, [{ userId: "u1", provider: "clerk", tenant: ISSUER, externalId: "user_1" }]);
});

test("an email is trimmed and lowered; what is not one is null", () => {
  assert.equal(cleanEmail("  Ann@Example.TEST "), "ann@example.test");
  assert.equal(cleanEmail(`${"a".repeat(64)}@example.test`), `${"a".repeat(64)}@example.test`);
  for (const bad of [null, "", "ann", "ann@example", "a b@example.test", "a@b@example.test", `${"a".repeat(65)}@example.test`]) assert.equal(cleanEmail(bad), null, String(bad));
});

// --- the Slack install -----------------------------------------------------

const KEY = keyFrom(randomBytes(32).toString("base64"));
const SETTINGS = { clientId: "1.2", clientSecret: "client-secret", key: KEY };

test("the install state is good for ten minutes to the millisecond, and a state without its parts is refused", () => {
  const { state, nonce } = newState("s", { now: () => NOW });
  assert.equal(stateProblem("s", { state, cookieNonce: nonce, now: () => NOW + 600_000 }), null);
  assert.match(stateProblem("s", { state, cookieNonce: nonce, now: () => NOW + 600_001 }), /too long ago/);
  for (const bad of [undefined, "", "a.b", `${nonce}..x`]) assert.match(stateProblem("s", { state: bad, cookieNonce: nonce }), /did not start at this platform/);
});

test("a Slack request dated ahead of the clock is refused like an old one", () => {
  const accepted = (ahead) => {
    const timestamp = String(SECONDS + ahead);
    const signature = `v0=${createHmac("sha256", "s").update(`v0:${timestamp}:body`).digest("hex")}`;
    return slackSignatureValid({ secrets: ["s"], timestamp, signature, body: "body", now: () => NOW });
  };
  assert.equal(accepted(300), true);
  assert.equal(accepted(301), false);
});

test("an install answer without a workspace's bot token stores nothing", async () => {
  const good = { ok: true, token_type: "bot", access_token: "xoxb-test-only", team: { id: "T1" } };
  const store = { saveSlackInstallation: () => assert.fail("stored"), audit: () => assert.fail("audited") };
  for (const change of [{ token_type: "user" }, { access_token: "" }, { team: null }, { team: { id: "" } }]) {
    const fetchImpl = async () => ({ json: async () => ({ ...good, ...change }) });
    await assert.rejects(completeInstall({ code: "c", redirectUri: "https://a.test", settings: SETTINGS, store, fetchImpl }), /^Error: Slack's answer had no workspace bot token$/);
  }
});

test("only an active workspace with a stored token gives a bot token", async () => {
  const sealed = seal("xoxb-test-only", KEY);
  const tokenOf = (row, id = "T1") => workspaceToken({ slackInstallation: async () => row }, id, KEY);
  assert.equal(await tokenOf({ status: "active", bot_token_encrypted: sealed }), "xoxb-test-only");
  assert.equal(await tokenOf({ status: "revoked", bot_token_encrypted: sealed }), null);
  assert.equal(await tokenOf({ status: "active", bot_token_encrypted: null }), null);
  assert.equal(await tokenOf(null), null);
  assert.equal(await tokenOf({ status: "active", bot_token_encrypted: sealed }, ""), null);
});

test("an approval that Slack does not carry through leaves the workspace pending", async () => {
  const store = {
    slackInstallation: async () => ({ status: "pending", bot_token_encrypted: seal("xoxb-test-only", KEY) }),
    organizationByKey: async () => ({ id: "org", key: "acme", name: "Acme" }),
    approveSlackInstallation: () => assert.fail("approved"),
  };
  const approve = (answers) => {
    const calls = [];
    const api = () => async (method, body) => {
      calls.push(body?.name ?? method);
      return answers(method);
    };
    return { calls, done: approveInstallation({ store, key: KEY, workspaceId: "T1", organizationKey: "acme", api }) };
  };
  const other = approve(() => ({ team_id: "T2" }));
  await assert.rejects(other.done, /^Error: the stored token belongs to another workspace$/);
  assert.deepEqual(other.calls, ["auth.test"]);
  const failing = (code) => (method) => {
    if (method === "auth.test") return { team_id: "T1" };
    throw new Error(`Slack ${method} failed (${code})`);
  };
  const taken = approve(failing("name_taken"));
  await assert.rejects(taken.done, /already has channels named karant-ai to karant-ai-5/);
  assert.deepEqual(taken.calls, ["auth.test", "karant-ai", "karant-ai-2", "karant-ai-3", "karant-ai-4", "karant-ai-5"]);
  const refused = approve(failing("restricted_action"));
  await assert.rejects(refused.done, /restricted_action/);
  assert.deepEqual(refused.calls, ["auth.test", "karant-ai"], "another error is not retried under another name");
});
