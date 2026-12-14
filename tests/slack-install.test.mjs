// CD-042 (owner, 2026-12-05): one Slack app that any workspace installs. A
// workspace stays inactive until a platform owner approves it and names its
// organisation; its token is stored encrypted.
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import test from "node:test";
import { authorizer } from "../lib/authorize.mjs";
import { keyFrom, open, seal } from "../lib/secret-box.mjs";
import { runAdminCommand } from "../lib/slack-admin.mjs";
import {
  authorizeUrl,
  BOT_SCOPES,
  callbackResponse,
  installResponse,
  installSettings,
  newState,
  parseAdminCommand,
  pendingNotice,
  redirectUriFor,
  slackSignatureValid,
  stateProblem,
  STATE_COOKIE,
  workspaceToken,
} from "../lib/slack-install.mjs";
import { platformFixture } from "./platform-harness.mjs";

const KEY_TEXT = randomBytes(32).toString("base64");
const ENV = { SLACK_APP_CLIENT_ID: "111.222", SLACK_APP_CLIENT_SECRET: "client-secret", ORGBRAIN_ENCRYPTION_KEY: KEY_TEXT };
const SETTINGS = installSettings(ENV);
const INSTALL_URL = "https://platform.example/eve/specification/v1/slack/install";
const CALLBACK_URL = "https://platform.example/eve/specification/v1/slack/oauth";
const NEW_TEAM = "T0NEWTEAM";
const INSTALLER = "U0INSTALLER";
// Not a real token: a value the tests can look for in everything that is stored or shown.
const BOT_TOKEN = "xoxb-test-only-0000";

function json(body) {
  return { ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) };
}

// Slack, in memory: the code exchange and the Web API calls the approval makes.
function slack({ granted = {}, taken = [], failing = {} } = {}) {
  const calls = [];
  const channels = new Set(taken);
  const fetchImpl = async (url, init = {}) => {
    const method = String(url).replace("https://slack.com/api/", "");
    const type = String(new Headers(init.headers).get("content-type") ?? "");
    const body = type.includes("json") ? JSON.parse(init.body) : Object.fromEntries(new URLSearchParams(init.body));
    calls.push({ method, body, authorization: new Headers(init.headers).get("authorization") });
    if (failing[method]) return json({ ok: false, error: failing[method] });
    if (method === "oauth.v2.access") {
      return json({ ok: true, token_type: "bot", access_token: BOT_TOKEN, app_id: "A0APP", bot_user_id: "U0BOT", team: { id: NEW_TEAM, name: "New Team" }, authed_user: { id: INSTALLER }, ...granted });
    }
    if (method === "auth.test") return json({ ok: true, team_id: NEW_TEAM, team: "New Team", user: "app" });
    if (method === "conversations.create") {
      if (channels.has(body.name)) return json({ ok: false, error: "name_taken" });
      channels.add(body.name);
      return json({ ok: true, channel: { id: `C0${body.name.toUpperCase().replace(/[^A-Z0-9]/g, "")}`, name: body.name } });
    }
    if (method === "chat.postMessage") return json({ ok: true, ts: "1700000000.000100" });
    return json({ ok: true });
  };
  return { fetchImpl, calls };
}

// A browser that opened the install address and came back from Slack.
function comeBack({ now = Date.now, code = "the-code", cookie = true, tamper = (state) => state } = {}) {
  const started = installResponse(new Request(INSTALL_URL), { settings: SETTINGS, env: ENV, now });
  const state = new URL(started.headers.get("location")).searchParams.get("state");
  const nonce = started.headers.get("set-cookie").match(new RegExp(`${STATE_COOKIE}=([^;]+)`))[1];
  const url = `${CALLBACK_URL}?code=${code}&state=${encodeURIComponent(tamper(state))}`;
  return new Request(url, { headers: cookie ? { cookie: `other=1; ${STATE_COOKIE}=${nonce}` } : {} });
}

async function installed(fixture, fake) {
  const response = await callbackResponse(comeBack(), { settings: SETTINGS, store: fixture.store, env: ENV, fetchImpl: fake.fetchImpl });
  assert.equal(response.status, 200);
  return response;
}

function owner(fixture) {
  return { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0CFRUV378D" };
}

test("a stored secret can be read only with the same key, and not after it was changed", () => {
  const key = keyFrom(KEY_TEXT);
  const sealed = seal(BOT_TOKEN, key);
  assert.ok(!sealed.includes(BOT_TOKEN));
  assert.notEqual(sealed, seal(BOT_TOKEN, key), "each sealing is different");
  assert.equal(open(sealed, key), BOT_TOKEN);
  assert.throws(() => open(sealed, keyFrom(randomBytes(32).toString("hex"))), /could not be read with this key/);
  const parts = sealed.split(".");
  parts[3] = Buffer.from("changed").toString("base64url");
  assert.throws(() => open(parts.join("."), key), /could not be read/);
  assert.throws(() => open("plain text", key), /not in a known format/);
  assert.throws(() => keyFrom(""), /is not set/);
  assert.throws(() => keyFrom("too-short"), /must be 32 bytes/);
});

test("without the app's credentials, self-install is off and says so", async () => {
  assert.equal(installSettings({}), null);
  assert.equal(installSettings({ SLACK_APP_CLIENT_ID: "1" }), null);
  assert.throws(() => installSettings({ SLACK_APP_CLIENT_ID: "1", SLACK_APP_CLIENT_SECRET: "2" }), /ORGBRAIN_ENCRYPTION_KEY is not set/);
  assert.equal(installResponse(new Request(INSTALL_URL), { settings: null }).status, 503);
  assert.equal((await callbackResponse(new Request(CALLBACK_URL), { settings: null })).status, 503);
});

test("the install address sends the browser to Slack with the app's permissions and a state only this platform can make", () => {
  const response = installResponse(new Request(INSTALL_URL), { settings: SETTINGS, env: ENV });
  assert.equal(response.status, 302);
  const location = new URL(response.headers.get("location"));
  assert.equal(`${location.origin}${location.pathname}`, "https://slack.com/oauth/v2/authorize");
  assert.equal(location.searchParams.get("client_id"), "111.222");
  assert.equal(location.searchParams.get("redirect_uri"), CALLBACK_URL);
  assert.deepEqual(location.searchParams.get("scope").split(","), [...BOT_SCOPES]);
  assert.ok(BOT_SCOPES.includes("channels:manage") && BOT_SCOPES.includes("pins:write"));
  assert.ok(BOT_SCOPES.includes("chat:write.customize"));
  assert.match(response.headers.get("set-cookie"), /HttpOnly; Secure; SameSite=Lax/);
  assert.ok(!response.headers.get("location").includes("client-secret"));
  // The redirect address follows the request, unless the deployment fixes it.
  assert.equal(redirectUriFor(CALLBACK_URL, {}), CALLBACK_URL);
  assert.equal(redirectUriFor(INSTALL_URL, { SLACK_APP_REDIRECT_URL: "https://fixed.example/back" }), "https://fixed.example/back");
  assert.match(authorizeUrl({ clientId: "1", redirectUri: "https://a.example/b", state: "s" }), /state=s$/);
});

test("Slack's answer is refused when it did not start here, is old, or comes from another browser", async () => {
  const fixture = await platformFixture();
  const fake = slack();
  const refuse = async (request, pattern, now) => {
    const response = await callbackResponse(request, { settings: SETTINGS, store: fixture.store, env: ENV, fetchImpl: fake.fetchImpl, now });
    assert.equal(response.status, 400);
    assert.match(await response.text(), pattern);
  };
  await refuse(comeBack({ tamper: (state) => `${state}x` }), /did not start at this platform/);
  await refuse(comeBack({ tamper: () => newState("another-secret").state }), /did not start at this platform/);
  await refuse(comeBack({ cookie: false }), /another browser/);
  await refuse(comeBack({ now: () => Date.now() - 11 * 60_000 }), /too long ago/);
  assert.equal(stateProblem("s", { state: newState("s").state, cookieNonce: "someone-else" }), "the install was started in another browser; start again");
  // Cancelling in Slack is not an error, and nothing is stored either way.
  const cancelled = await callbackResponse(new Request(`${CALLBACK_URL}?error=access_denied`), { settings: SETTINGS, store: fixture.store });
  assert.match(await cancelled.text(), /cancelled in Slack/);
  assert.equal(fake.calls.length, 0);
  assert.equal(await fixture.store.slackInstallation(NEW_TEAM), null);
});

test("an install stores the workspace as pending with its token encrypted, and tells the platform owners", async () => {
  const fixture = await platformFixture();
  const fake = slack();
  const told = [];
  const response = await callbackResponse(comeBack(), { settings: SETTINGS, store: fixture.store, env: ENV, fetchImpl: fake.fetchImpl, notify: async (installed) => told.push(installed) });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /Waiting for approval/);
  assert.ok(!html.includes(BOT_TOKEN));
  assert.deepEqual(fake.calls.map((call) => call.method), ["oauth.v2.access"]);
  assert.equal(fake.calls[0].body.redirect_uri, CALLBACK_URL);
  assert.equal(fake.calls[0].body.code, "the-code");

  const stored = await fixture.store.slackInstallation(NEW_TEAM);
  assert.equal(stored.status, "pending");
  assert.equal(stored.org_id, null);
  assert.equal(stored.installed_by, INSTALLER);
  assert.ok(!JSON.stringify(stored).includes(BOT_TOKEN), "the token is not stored readable");
  assert.equal(open(stored.bot_token_encrypted, SETTINGS.key), BOT_TOKEN);
  // A pending workspace has no usable token, so nothing can be sent there.
  assert.equal(await workspaceToken(fixture.store, NEW_TEAM, SETTINGS.key), null);
  assert.deepEqual(told, [{ workspaceId: NEW_TEAM, workspaceName: "New Team", installedBy: INSTALLER, status: "pending" }]);
  assert.ok(!JSON.stringify(told).includes(BOT_TOKEN));
  const notice = pendingNotice(told[0], await fixture.store.organizations());
  assert.match(notice, new RegExp(`approve workspace ${NEW_TEAM} for <organisation>`));
  assert.ok(notice.includes(`\`${fixture.keys.client}\``) && notice.includes(`\`${fixture.keys.internal}\``));
  const trail = await fixture.store.auditTrail(null);
  assert.ok(trail.some((event) => event.action === "slack.install" && event.target === NEW_TEAM));
  assert.ok(!JSON.stringify(trail).includes(BOT_TOKEN));

  // A failed notice does not undo the install; an install Slack refuses stores nothing.
  const other = await platformFixture();
  const logged = [];
  const kept = await callbackResponse(comeBack(), { settings: SETTINGS, store: other.store, env: ENV, fetchImpl: fake.fetchImpl, notify: async () => { throw new Error("no"); }, log: (line) => logged.push(line) });
  assert.equal(kept.status, 200);
  assert.equal((await other.store.slackInstallation(NEW_TEAM)).status, "pending");
  const third = await platformFixture();
  const refused = await callbackResponse(comeBack(), { settings: SETTINGS, store: third.store, env: ENV, fetchImpl: slack({ failing: { "oauth.v2.access": "invalid_code" } }).fetchImpl, log: () => undefined });
  assert.equal(refused.status, 502);
  assert.match(await refused.text(), /invalid_code/);
  assert.equal(await third.store.slackInstallation(NEW_TEAM), null);
  const org = await callbackResponse(comeBack(), { settings: SETTINGS, store: third.store, env: ENV, fetchImpl: slack({ granted: { is_enterprise_install: true } }).fetchImpl, log: () => undefined });
  assert.match(await org.text(), /whole Slack organisation is not supported/);
});

test("only a platform owner approves a workspace; approval connects it, creates the channel, posts the guide, and makes the installer an admin", async () => {
  const fixture = await platformFixture();
  const { store, internal, client } = fixture;
  const fake = slack({ taken: ["karant-ai"] });
  await installed(fixture, fake);
  const authorize = authorizer(store);
  const place = { kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C0CG6SG8PNW" };
  const run = (text, identity = owner(fixture), extra = {}) => runAdminCommand(parseAdminCommand(text), { store, authorize, place, identity, key: SETTINGS.key, checks: {}, fetchImpl: fake.fetchImpl, ...extra });

  // Someone who is not a platform owner, even an organisation admin, cannot.
  const admin = await store.createUser({ displayName: "Admin" });
  await store.linkIdentity({ userId: admin.id, provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0ADMIN" });
  await store.addMember({ orgId: client.id, userId: admin.id });
  await store.assignRole({ userId: admin.id, role: "org_admin", orgId: client.id });
  const stranger = { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0ADMIN" };
  assert.match(await run(`approve workspace ${NEW_TEAM} for ${internal.key}`, stranger), /Only a platform owner/);
  assert.match(await run("pending workspaces", stranger), /Only a platform owner/);
  assert.equal((await store.slackInstallation(NEW_TEAM)).status, "pending");

  assert.match(await run("pending workspaces"), new RegExp(`New Team.*${NEW_TEAM}.*${INSTALLER}`));
  assert.match(await run(`approve workspace T0NOBODY for ${internal.key}`), /no workspace T0NOBODY has installed the app/);
  assert.match(await run(`approve workspace ${NEW_TEAM} for nowhere`), /there is no organisation "nowhere"/);
  assert.match(await run(`approve workspace ${NEW_TEAM} for ${internal.key}`, owner(fixture), { key: null }), /encryption key is not set/);
  assert.equal((await store.slackInstallation(NEW_TEAM)).status, "pending");

  const before = fake.calls.length;
  const answer = await run(`<@U0BOT> approve workspace ${NEW_TEAM} for ${internal.key}`);
  assert.match(answer, new RegExp(`is approved for \\*${internal.name}\\*`));
  assert.match(answer, /created the channel #karant-ai-2/, "the first name was taken");
  assert.match(answer, new RegExp(`${INSTALLER}.*is now an admin`));
  const made = fake.calls.slice(before);
  assert.deepEqual(made.map((call) => call.method), ["auth.test", "conversations.create", "conversations.create", "conversations.invite", "chat.postMessage", "pins.add"]);
  assert.ok(made.every((call) => call.authorization === `Bearer ${BOT_TOKEN}`), "the workspace's own token is used there");
  const guide = made.find((call) => call.method === "chat.postMessage").body;
  assert.equal(guide.channel, "C0KARANTAI2");
  assert.match(guide.text, new RegExp(`connected to ${internal.name}`));

  // The workspace is active, the channel (and only it) belongs to the organisation, the installer is its admin.
  const stored = await store.slackInstallation(NEW_TEAM);
  assert.equal(stored.status, "active");
  assert.equal(stored.org_id, internal.id);
  assert.equal(await workspaceToken(store, NEW_TEAM, SETTINGS.key), BOT_TOKEN);
  assert.equal((await store.organizationForPlace({ kind: "slack", workspaceId: NEW_TEAM, channelId: "C0KARANTAI2" })).id, internal.id);
  assert.equal(await store.organizationForPlace({ kind: "slack", workspaceId: NEW_TEAM, channelId: "C0ELSEWHERE" }), null);
  const there = { kind: "slack", workspaceId: NEW_TEAM, channelId: "C0KARANTAI2" };
  const installer = { provider: "slack", tenant: NEW_TEAM, externalId: INSTALLER };
  assert.equal((await authorize({ place: there, identity: installer, action: "org.manage_members" })).allowed, true);
  // The installer is an admin of that organisation only, and no platform owner.
  assert.equal((await authorize({ place, identity: installer, action: "project.create" })).allowed, false);
  assert.equal((await authorize({ identity: installer, action: "platform.approve_installation" })).allowed, false);
  assert.match(await run(`approve workspace ${NEW_TEAM} for ${internal.key}`), /already approved/);
});

test("a workspace Slack no longer lets the app work in is not approved", async () => {
  const fixture = await platformFixture();
  const fake = slack();
  await installed(fixture, fake);
  const broken = slack({ failing: { "auth.test": "invalid_auth" } });
  const answer = await runAdminCommand(parseAdminCommand(`approve workspace ${NEW_TEAM} for ${fixture.keys.internal}`), { store: fixture.store, authorize: authorizer(fixture.store), place: null, identity: owner(fixture), key: SETTINGS.key, checks: {}, fetchImpl: broken.fetchImpl });
  assert.match(answer, /That did not work: Slack auth\.test failed \(invalid_auth\)/);
  assert.equal((await fixture.store.slackInstallation(NEW_TEAM)).status, "pending");
  assert.equal(await fixture.store.organizationsInWorkspace({ kind: "slack", workspaceId: NEW_TEAM }).then((rows) => rows.length), 0);
});

test("an organisation admin adds and removes people in their own workspace; the last admin stays", async () => {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const authorize = authorizer(store);
  const place = { kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C0CG6SG8PNW" };
  const run = (text, externalId = "U0CFRUV378D") => runAdminCommand(parseAdminCommand(text), { store, authorize, place, identity: { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId }, checks: {} });
  const can = async (externalId, action) => (await authorize({ place, identity: { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId }, action })).allowed;

  const member = async (externalId) => (await authorize.member({ place, identity: { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId } })).allowed;
  assert.equal(await member("U0NEW"), false);
  assert.match(await run("add member <@U0NEW>"), new RegExp(`<@U0NEW> is now a member of ${client.name}`));
  assert.equal(await member("U0NEW"), true);
  // Plan #347: a member without a role starts no project; a PM does.
  assert.match(await run("add member <@U0OTHER>"), /Give them a role with `set role <@U0OTHER> pm` \(or sa, ae, dev\)/);
  assert.equal(await can("U0NEW", "project.create"), false);
  assert.match(await run("add pm <@U0NEW>"), new RegExp(`<@U0NEW> is now a member of ${client.name}\\. Their role is PM\\.`));
  assert.equal(await can("U0NEW", "project.create"), true);
  assert.equal(await can("U0NEW", "org.manage_members"), false);
  // A member cannot add anyone; an admin can make another admin.
  assert.match(await run("add admin <@U0FRIEND>", "U0NEW"), /Only an organisation admin/);
  assert.equal(await can("U0FRIEND", "project.create"), false);
  assert.match(await run("add admin <@U0NEW|new>"), /is now an admin/);
  assert.equal(await can("U0NEW", "org.manage_members"), true);

  assert.match(await run("remove member <@U0NEW>"), /is no longer a member/);
  assert.equal(await can("U0NEW", "project.create"), false);
  assert.match(await run("remove member <@U0NEW>"), /is not a member/);
  assert.match(await run("remove member <@U0CFRUV378D>"), new RegExp(`the only admin of ${client.name}`));
  assert.equal(await can("U0CFRUV378D", "org.manage_members"), true);
  const trail = await store.auditTrail(client.id);
  assert.deepEqual(trail.filter((event) => event.action.startsWith("member.")).map((event) => `${event.action} ${event.target}`).sort(), ["member.add U0NEW", "member.add U0NEW", "member.add U0NEW", "member.add U0OTHER", "member.remove U0NEW", "member.role U0NEW"]);
});

test("the connection check reports each of the organisation's connections, working or not", async () => {
  const fixture = await platformFixture();
  const { store, client } = fixture;
  const place = { kind: "slack", workspaceId: "T0CFZ4ZT20Z", channelId: "C0CG6SG8PNW" };
  const checks = {
    slack: async () => "answers as app in Team",
    github: async (connection) => `installation ${connection.installation_ref} answers`,
    knowledge: async () => { throw new Error("the folder is not shared with the platform"); },
  };
  const report = await runAdminCommand(parseAdminCommand("check connections"), { store, authorize: authorizer(store), place, identity: owner(fixture), checks });
  const github = await store.integration(client.id, "github");
  assert.match(report, new RegExp(`Connections of ${client.name}`));
  assert.match(report, /:white_check_mark: Slack: answers as app in Team/);
  assert.ok(report.includes(`:white_check_mark: GitHub (${github.account}): installation ${github.installation_ref} answers`));
  assert.match(report, /:x: Knowledge \(.+\): the folder is not shared with the platform/);
  const outsider = await runAdminCommand(parseAdminCommand("check connections"), { store, authorize: authorizer(store), place, identity: { provider: "slack", tenant: "T0CFZ4ZT20Z", externalId: "U0NOBODY" }, checks });
  assert.match(outsider, /Only an organisation admin/);
});

test("only a whole message is a command", () => {
  assert.deepEqual(parseAdminCommand("<@U0BOT>  approve workspace t0abc for Some-Org "), { kind: "approve-workspace", workspaceId: "T0ABC", organizationKey: "some-org" });
  assert.deepEqual(parseAdminCommand("<@U0BOT> add admin <@U123|sam>"), { kind: "add-member", role: "org_admin", slackUserId: "U123" });
  assert.deepEqual(parseAdminCommand("add member <@W9>"), { kind: "add-member", role: "org_member", slackUserId: "W9" });
  assert.deepEqual(parseAdminCommand("<@U0BOT> add project manager <@U5>"), { kind: "add-member", role: "org_member", slackUserId: "U5", jobRole: "pm" });
  assert.deepEqual(parseAdminCommand("Check connections"), { kind: "check-connections" });
  assert.equal(parseAdminCommand("please approve workspace T0ABC for org"), null);
  assert.equal(parseAdminCommand("<@U0BOT> New project: we should add member <@U1> later"), null);
  assert.equal(parseAdminCommand("approve workspace T0ABC for org and more"), null);
  assert.equal(parseAdminCommand(""), null);
});

test("a Slack request is accepted when either app's signing secret signed it, and only when it is recent", () => {
  const now = () => 1_700_000_000_000;
  const timestamp = "1700000000";
  const body = "payload=%7B%7D";
  const sign = (secret) => `v0=${createHmac("sha256", secret).update(`v0:${timestamp}:${body}`).digest("hex")}`;
  const secrets = ["first-app-secret", "second-app-secret"];
  assert.equal(slackSignatureValid({ secrets, timestamp, signature: sign("first-app-secret"), body, now }), true);
  assert.equal(slackSignatureValid({ secrets, timestamp, signature: sign("second-app-secret"), body, now }), true);
  assert.equal(slackSignatureValid({ secrets, timestamp, signature: sign("someone-else"), body, now }), false);
  assert.equal(slackSignatureValid({ secrets, timestamp, signature: sign("first-app-secret"), body: `${body}x`, now }), false);
  assert.equal(slackSignatureValid({ secrets, timestamp: "1699999000", signature: sign("first-app-secret"), body, now }), false, "an old request is refused");
  assert.equal(slackSignatureValid({ secrets: [undefined, ""], timestamp, signature: sign(""), body, now }), false, "a missing secret signs nothing");
  assert.equal(slackSignatureValid({ secrets, timestamp: null, signature: null, body, now }), false);
});
