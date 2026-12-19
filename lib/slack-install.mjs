// CD-042 (owner, 2026-12-05): one Slack app that any workspace can install.
//
//   1. Someone opens the install address and adds the app to their workspace.
//      Slack sends them back here with a code; the platform exchanges it for
//      that workspace's bot token and stores the token encrypted.
//   2. The workspace is then "pending": the platform does nothing in it and
//      answers nothing from it.
//   3. A platform owner approves the workspace and names its organisation.
//      The app then creates a channel there, connects it to the organisation,
//      makes the person who installed the app that organisation's admin, and
//      posts the setup guide.
//
// Everything that talks to Slack, the database, or the clock is passed in.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { isPlaceholderName } from "./slack-names.mjs";
import { keyFrom, open, seal } from "./secret-box.mjs";
import { slackRequestInit } from "./slack-web.mjs";
import { pinRecord, postRecord } from "./thread-messages.mjs";

// What the audit trail calls each event here.
const AUDIT = Object.freeze({ install: "slack.install", approve: "slack.approve" });

// What the app asks a workspace for: the manifest's bot permissions.
export const BOT_SCOPES = Object.freeze([
  "app_mentions:read",
  "chat:write",
  "chat:write.customize",
  "channels:history",
  "groups:history",
  "im:history",
  "mpim:history",
  "files:read",
  "files:write",
  "users:read",
  "pins:write",
  "channels:manage",
]);

export const INSTALL_PATH = "/eve/v1/slack/install";
export const CALLBACK_PATH = "/eve/v1/slack/oauth";
export const STATE_COOKIE = "orgbrain_slack_install";
const STATE_MAX_AGE_MS = 10 * 60_000;
const CHANNEL_NAME = "karant-ai";

// The self-install settings, or null when the app's credentials are not set:
// the install address then answers that it is not set up, and Slack events
// are verified and answered exactly as before.
export function installSettings(env = process.env) {
  const clientId = String(env.SLACK_APP_CLIENT_ID ?? "").trim();
  const clientSecret = String(env.SLACK_APP_CLIENT_SECRET ?? "").trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret, key: keyFrom(env.ORGBRAIN_ENCRYPTION_KEY) };
}

// --- the state that ties Slack's answer to the browser that asked ----------

function signature(secret, text) {
  return createHmac("sha256", secret).update(text).digest("base64url");
}

function equal(a, b) {
  const left = Buffer.from(String(a ?? ""));
  const right = Buffer.from(String(b ?? ""));
  return left.length === right.length && timingSafeEqual(left, right);
}

export function newState(secret, { now = Date.now, nonce = randomBytes(16).toString("base64url") } = {}) {
  const body = `${nonce}.${now()}`;
  return { state: `${body}.${signature(secret, body)}`, nonce };
}

// The state must be one this platform made in the last ten minutes, for the
// browser that holds its cookie.
export function stateProblem(secret, { state, cookieNonce, now = Date.now }) {
  const [nonce, at, signed] = String(state ?? "").split(".");
  if (!nonce || !at || !signed || !equal(signed, signature(secret, `${nonce}.${at}`))) return "the request did not start at this platform's install address";
  if (!(now() - Number(at) <= STATE_MAX_AGE_MS)) return "the install link was opened too long ago; start again";
  if (!cookieNonce || !equal(cookieNonce, nonce)) return "the install was started in another browser; start again";
  return null;
}

export function authorizeUrl({ clientId, redirectUri, state }) {
  const url = new URL("https://slack.com/oauth/v2/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("scope", BOT_SCOPES.join(","));
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  return url.toString();
}

// --- Slack's request signature, for an app with more than one secret --------

// Slack signs each request with the receiving app's signing secret. While the
// earlier app and the self-install app both send to this platform, a request
// is accepted when either secret made its signature.
export function slackSignatureValid({ secrets, timestamp, signature: given, body, now = Date.now }) {
  const at = Number(timestamp);
  if (!Number.isFinite(at) || Math.abs(now() / 1000 - at) > 300) return false;
  return secrets.filter(Boolean).some((secret) => equal(given, `v0=${createHmac("sha256", secret).update(`v0:${timestamp}:${body}`).digest("hex")}`));
}

// --- step 1: the install ---------------------------------------------------

// Exchanges Slack's code and stores the workspace as pending. The token is
// never returned or logged.
export async function completeInstall({ code, redirectUri, settings, store, fetchImpl = fetch }) {
  const form = new URLSearchParams({ code: String(code ?? ""), redirect_uri: redirectUri, client_id: settings.clientId, client_secret: settings.clientSecret });
  const response = await fetchImpl("https://slack.com/api/oauth.v2.access", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: form.toString() });
  const granted = await response.json();
  if (granted?.ok !== true) throw new Error(`Slack refused the install (${String(granted?.error ?? "unknown")})`);
  const token = granted.access_token;
  const workspaceId = granted.team?.id;
  if (granted.token_type !== "bot" || typeof token !== "string" || !token || typeof workspaceId !== "string" || !workspaceId) {
    throw new Error("Slack's answer had no workspace bot token");
  }
  if (granted.is_enterprise_install === true) throw new Error("an install for a whole Slack organisation is not supported; install into one workspace");
  const saved = await store.saveSlackInstallation({
    workspaceId,
    workspaceName: String(granted.team?.name ?? ""),
    appId: String(granted.app_id ?? ""),
    botUserId: String(granted.bot_user_id ?? ""),
    botTokenEncrypted: seal(token, settings.key),
    installedBy: String(granted.authed_user?.id ?? ""),
  });
  await store.audit({ action: AUDIT.install, target: workspaceId, detail: `${String(granted.team?.name ?? "")} by ${String(granted.authed_user?.id ?? "unknown")}: ${saved.status}` });
  return { workspaceId, workspaceName: String(granted.team?.name ?? ""), installedBy: String(granted.authed_user?.id ?? ""), status: saved.status };
}

// The bot token of a workspace that installed the app and was approved. A
// pending or revoked workspace has none, so nothing is ever sent there.
export async function workspaceToken(store, workspaceId, key) {
  if (!workspaceId) return null;
  const installation = await store.slackInstallation(workspaceId);
  if (!installation || installation.status !== "active" || !installation.bot_token_encrypted) return null;
  return open(installation.bot_token_encrypted, key);
}

// A Slack Web API caller for one token. Throws Slack's error code.
export function slackApi(token, fetchImpl = fetch) {
  return async (method, body = {}) => {
    const response = await fetchImpl(`https://slack.com/api/${method}`, slackRequestInit(method, body, token));
    const answer = await response.json();
    if (answer?.ok !== true) throw new Error(`Slack ${method} failed (${String(answer?.error ?? "unknown")})`);
    return answer;
  };
}

// What a platform owner is told when a workspace is waiting.
export function pendingNotice({ workspaceId, workspaceName, installedBy }, organizations) {
  const keys = organizations.map((org) => `\`${org.key}\` (${org.name})`).join(", ");
  return [
    `The Slack workspace *${workspaceName || workspaceId}* (\`${workspaceId}\`) installed the app${installedBy ? `, by its user \`${installedBy}\`` : ""}. It is waiting for your approval; until then the app does nothing there.`,
    `To approve it, mention the app with: \`approve workspace ${workspaceId} for <organisation>\`. Organisations: ${keys || "none yet"}.`,
    "Approving makes the person who installed the app an admin of that organisation and creates the app's channel in their workspace.",
  ].join("\n");
}

// --- step 3: approval ------------------------------------------------------

export function setupGuide(organization) {
  return [
    `*This channel is connected to ${organization.name}.*`,
    "",
    "*Menu.* Mention the app with nothing else to see what you can do here. An organisation admin finds Organization settings there: members and roles, what each role is eligible for, the connections, and the approval rules.",
    "*Start a project.* A PM chooses Start a project in the menu, or mentions the app in this channel with the project's terms of reference, as a file or as text. The app sets the project up in a thread: the connections, the workflow, the team, and the project's name. Create project makes the project and starts its first step. Everything about that project stays in that thread.",
    "*Approvals.* Each phase ends with a card. The people named for that phase approve, reject, or send it back. A phase nobody is named for cannot be approved.",
    "*People.* An organisation admin adds someone with `add member @name` or `add admin @name`, gives each member their role with `set role @name pm` (or `sa`, `ae`, `dev`), and removes them with `remove member @name`. `roles` lists everyone's role and what each role is eligible to approve. A PM can start projects.",
    "*Projects.* Each project has its own members, and each step is approved only by the people allowed for it on that project, within what their role is eligible for. A PM on the project, or an admin, sets them by writing `access` in the project's thread.",
    "*Connections.* An organisation admin can ask `check connections` to see whether Slack, GitHub, and the knowledge folders answer.",
    "",
    "Messages outside this channel are not answered.",
  ].join("\n");
}

async function createChannel(api) {
  for (let n = 1; n <= 5; n += 1) {
    const name = n === 1 ? CHANNEL_NAME : `${CHANNEL_NAME}-${n}`;
    try {
      const made = await api("conversations.create", { name });
      return { id: made.channel.id, name };
    } catch (error) {
      if (!(error instanceof Error) || !/name_taken/.test(error.message)) throw error;
    }
  }
  throw new Error(`the workspace already has channels named ${CHANNEL_NAME} to ${CHANNEL_NAME}-5`);
}

// Approves a pending workspace for an organisation. Slack is asked first, so
// a workspace the app cannot work in is never marked active.
// Returns { workspaceId, organization, channel: { id, name }, admin }.
export async function approveInstallation({ store, key, workspaceId, organizationKey, actorUserId = null, api = slackApi, fetchImpl = fetch }) {
  const installation = await store.slackInstallation(workspaceId);
  if (!installation) throw new Error(`no workspace ${workspaceId} has installed the app`);
  if (installation.status === "revoked") throw new Error(`workspace ${workspaceId} was revoked; it must install the app again`);
  if (installation.status === "active") throw new Error(`workspace ${workspaceId} is already approved`);
  if (!installation.bot_token_encrypted) throw new Error(`workspace ${workspaceId} has no stored token; it must install the app again`);
  const organization = await store.organizationByKey(organizationKey);
  if (!organization) throw new Error(`there is no organisation "${organizationKey}"`);
  const slack = api(open(installation.bot_token_encrypted, key), fetchImpl);
  const who = await slack("auth.test");
  if (who.team_id !== workspaceId) throw new Error("the stored token belongs to another workspace");
  const channel = await createChannel(slack);

  await store.approveSlackInstallation({ workspaceId, orgId: organization.id });
  await store.connectPlace({ orgId: organization.id, kind: "slack", workspaceId, channelId: channel.id });
  let admin = null;
  if (installation.installed_by) {
    admin = await addMember(store, { organization, workspaceId, slackUserId: installation.installed_by, role: "org_admin" });
    // Plan #347: the first admin starts as PM, so the organisation has
    // someone who can start a project. An admin can change it.
    if (!(await store.jobRole(organization.id, admin.id))) await store.setJobRole({ orgId: organization.id, userId: admin.id, role: "pm" });
    // The installer is brought into the channel; a failure here changes nothing else.
    await slack("conversations.invite", { channel: channel.id, users: installation.installed_by }).catch(() => undefined);
  }
  await store.audit({ orgId: organization.id, actorUserId, action: AUDIT.approve, target: workspaceId, detail: `channel ${channel.id}` });
  const guide = await postRecord(slack, { channelId: channel.id }, { text: setupGuide(organization) });
  await pinRecord(slack, { channelId: channel.id }, guide.ts);
  return { workspaceId, organization, channel, admin: admin ? installation.installed_by : null };
}

// --- people ----------------------------------------------------------------

// Makes a Slack user of one workspace a member of an organisation, with a
// role. A person the platform has not seen gets a user record first.
// nameOf(slackUserId) -> their Slack name or null (lib/slack-names.mjs):
// someone new is named with it, and someone still named "Slack U…" is renamed.
export async function addMember(store, { organization, workspaceId, slackUserId, role = "org_member", displayName = null, nameOf = null }) {
  if (!["org_member", "org_admin"].includes(role)) throw new Error(`"${role}" is not an organisation role`);
  const identity = { provider: "slack", tenant: workspaceId, externalId: slackUserId };
  let user = await store.userByIdentity(identity);
  const named = async () => displayName ?? (nameOf ? await Promise.resolve(nameOf(slackUserId)).catch(() => null) : null);
  if (!user) {
    user = await store.createUser({ displayName: (await named()) ?? `Slack ${slackUserId}` });
    await store.linkIdentity({ userId: user.id, ...identity });
  } else if (isPlaceholderName(user.display_name)) {
    const name = await named();
    if (name && !isPlaceholderName(name)) await store.setDisplayName({ userId: user.id, displayName: name });
  }
  await store.addMember({ orgId: organization.id, userId: user.id });
  await store.assignRole({ userId: user.id, role, orgId: organization.id });
  return user;
}

// Ends a person's membership. The last admin of an organisation stays.
export async function removeMember(store, { organization, workspaceId, slackUserId }) {
  const user = await store.userByIdentity({ provider: "slack", tenant: workspaceId, externalId: slackUserId });
  const membership = user ? await store.membership(organization.id, user.id) : null;
  if (!membership || membership.status !== "active") throw new Error("that person is not a member");
  const roles = (await store.rolesOf(user.id, { orgId: organization.id })).organization;
  if (roles.includes("org_admin") && (await store.adminCount(organization.id)) <= 1) throw new Error(`that person is the only admin of ${organization.name}`);
  for (const role of roles) await store.removeRole({ userId: user.id, role, orgId: organization.id });
  await store.revokeMember({ orgId: organization.id, userId: user.id });
  return user;
}

// --- the commands, as typed in a mention -----------------------------------

// Typing "@karant.ai" in Slack can leave the end of the name behind the
// mention: autocomplete turns "@karant" into the mention and the typed ".ai"
// stays as text, so the message reads "<@BOT> .ai add pm <@U…>" (live
// 2026-12-07: "add pm" was not recognised and started a project instead).
const NAME_LEFTOVER = /^\.?ai(?=\s|$)/i;

// The text after the leading mentions of the app, without a leftover of its name.
export function withoutMentions(text) {
  return String(text ?? "").replace(/^(\s*<@[A-Z0-9]+(?:\|[^>]*)?>)+/u, "").trim().replace(NAME_LEFTOVER, "").trim();
}

// "add pm" is the earlier way to add a project manager: the person is added
// as a member and given the PM role (plan #347).
const ADD_ROLES = { member: "org_member", admin: "org_admin", pm: "org_member", "project manager": "org_member" };

// { kind, ... } or null. Only whole messages are commands, so a sentence
// that happens to contain one of these phrases is not.
export function parseAdminCommand(text) {
  const line = withoutMentions(text).replace(/\s+/g, " ");
  let match = line.match(/^approve workspace (T[A-Z0-9]+) for ([a-z0-9][a-z0-9-]*)$/i);
  if (match) return { kind: "approve-workspace", workspaceId: match[1].toUpperCase(), organizationKey: match[2].toLowerCase() };
  if (/^pending workspaces$/i.test(line)) return { kind: "pending-workspaces" };
  match = line.match(/^add (member|admin|pm|project manager) <@([UW][A-Z0-9]+)(?:\|[^>]*)?>$/i);
  if (match) return { kind: "add-member", role: ADD_ROLES[match[1].toLowerCase()], slackUserId: match[2], ...(/^(pm|project manager)$/i.test(match[1]) ? { jobRole: "pm" } : {}) };
  // Plan #347: a member's one role in the organisation.
  match = line.match(/^set role <@([UW][A-Z0-9]+)(?:\|[^>]*)?> (?:to |as )?(pm|sa|ae|dev)$/i);
  if (match) return { kind: "set-role", slackUserId: match[1], jobRole: match[2].toLowerCase() };
  if (/^roles$/i.test(line)) return { kind: "roles" };
  match = line.match(/^remove member <@([UW][A-Z0-9]+)(?:\|[^>]*)?>$/i);
  if (match) return { kind: "remove-member", slackUserId: match[1] };
  if (/^check connections$/i.test(line)) return { kind: "check-connections" };
  return null;
}

// --- the connection check --------------------------------------------------

// One line per connection of an organisation: whether it answers now.
// checks: { slack(), github(connection), knowledge(source) }, each resolving
// to a short description or throwing.
export async function connectionCheck({ store, organization, checks }) {
  const lines = [];
  const say = async (label, work) => {
    try {
      lines.push({ label, ok: true, detail: await work() });
    } catch (error) {
      lines.push({ label, ok: false, detail: error instanceof Error ? error.message : "failed" });
    }
  };
  await say("Slack", () => checks.slack());
  const github = await store.integration(organization.id, "github");
  if (github) await say(`GitHub (${github.account})`, () => checks.github(github));
  else lines.push({ label: "GitHub", ok: false, detail: "no GitHub organisation is connected" });
  const sources = await store.knowledgeSources(organization.id);
  if (sources.length === 0) lines.push({ label: "Knowledge", ok: false, detail: "no knowledge source is registered" });
  for (const source of sources) await say(`Knowledge (${source.title || source.address})`, () => checks.knowledge(source));
  return lines;
}

// Plan #347: for a connection that does not answer, what usually causes it
// and who fixes it. These are the usual causes, not a diagnosis.
export function connectionAdvice(line) {
  if (!line || line.ok) return null;
  const label = String(line.label ?? "");
  const detail = String(line.detail ?? "");
  if (label.startsWith("Knowledge")) {
    if (/no knowledge source/.test(detail)) return "No knowledge folder is registered for this organization. The platform owner registers one.";
    if (/\(40[13]\)/.test(detail)) return "Google Drive refused the request. Usual causes: the Google Drive API is not switched on for the service account's Google Cloud project, or the folder is not shared with the service account. An organization admin fixes this in Google Cloud and Google Drive, then presses Check again.";
    if (/\(404\)/.test(detail)) return "Google Drive did not find the folder. Usual causes: the folder was deleted or moved, or it is not shared with the service account. An organization admin shares it again, then presses Check again.";
    return "The knowledge folder could not be read. An organization admin checks that the folder exists and is shared with the service account, then presses Check again.";
  }
  if (label.startsWith("GitHub")) {
    if (/no GitHub organisation/.test(detail)) return "No GitHub organization is connected. The platform owner connects one; without it a project's repository cannot be created.";
    return "The platform's GitHub App could not work in the GitHub organization. Usual causes: the App was uninstalled there, or its access to repositories was reduced. An owner of the GitHub organization installs the App again, then an organization admin presses Check again.";
  }
  if (label === "Slack") return "Slack did not accept the app's token for this workspace. Usual cause: the app was removed from the workspace. A workspace admin installs it again.";
  return null;
}

export function connectionReport(organization, lines) {
  return [`*Connections of ${organization.name}*`, ...lines.map((line) => `${line.ok ? ":white_check_mark:" : ":x:"} ${line.label}: ${line.detail}`)].join("\n");
}

// --- the two addresses a browser visits ------------------------------------

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function page(title, text, status = 200, headers = {}) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title></head><body style="font-family: system-ui, sans-serif; max-width: 34rem; margin: 4rem auto; padding: 0 1rem; line-height: 1.5"><h1 style="font-size: 1.3rem">${escapeHtml(title)}</h1><p>${escapeHtml(text)}</p></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...headers } });
}

// Where Slack sends the browser back: the install address with its last
// part replaced, or SLACK_APP_REDIRECT_URL when the deployment sets one.
export function redirectUriFor(requestUrl, env = process.env) {
  const fixed = String(env.SLACK_APP_REDIRECT_URL ?? "").trim();
  if (fixed) return fixed;
  const url = new URL(requestUrl);
  const path = url.pathname.replace(/\/(install|oauth)\/?$/, "/oauth");
  return `${url.origin}${path}`;
}

function cookieValue(request, name) {
  for (const part of String(request.headers.get("cookie") ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

// GET <install address>: sends the browser to Slack's permission page.
export function installResponse(request, { settings, env = process.env, now = Date.now } = {}) {
  if (!settings) return page("Not set up", "Adding the app to a workspace is not set up on this platform yet.", 503);
  const { state, nonce } = newState(settings.clientSecret, { now });
  const location = authorizeUrl({ clientId: settings.clientId, redirectUri: redirectUriFor(request.url, env), state });
  return new Response(null, {
    status: 302,
    headers: { location, "cache-control": "no-store", "set-cookie": `${STATE_COOKIE}=${nonce}; Max-Age=600; Path=/; HttpOnly; Secure; SameSite=Lax` },
  });
}

// GET <callback address>: Slack's answer. notify(installed) tells the
// platform owners; its failure does not undo the install.
export async function callbackResponse(request, { settings, store, env = process.env, fetchImpl = fetch, notify = null, now = Date.now, log = console.error } = {}) {
  if (!settings) return page("Not set up", "Adding the app to a workspace is not set up on this platform yet.", 503);
  const url = new URL(request.url);
  const clear = { "set-cookie": `${STATE_COOKIE}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax` };
  if (url.searchParams.get("error")) return page("Not added", "The app was not added: the request was cancelled in Slack.", 200, clear);
  const problem = stateProblem(settings.clientSecret, { state: url.searchParams.get("state"), cookieNonce: cookieValue(request, STATE_COOKIE), now });
  if (problem) return page("Not added", `The app was not added: ${problem}.`, 400, clear);
  const code = url.searchParams.get("code");
  if (!code) return page("Not added", "The app was not added: Slack sent no code.", 400, clear);
  let installed;
  try {
    installed = await completeInstall({ code, redirectUri: redirectUriFor(request.url, env), settings, store, fetchImpl });
  } catch (error) {
    log(`[slack-install] ${error instanceof Error ? error.message : "failed"}`);
    return page("Not added", `The app was not added: ${error instanceof Error ? error.message : "it failed"}.`, 502, clear);
  }
  const name = installed.workspaceName || installed.workspaceId;
  if (installed.status === "active") return page("Access renewed", `The app's access to ${name} was renewed. Nothing else changed.`, 200, clear);
  if (installed.status === "revoked") return page("Not active", `The app was added to ${name}, but this workspace was removed from the platform earlier. Ask the platform owner.`, 200, clear);
  if (typeof notify === "function") {
    try {
      await notify(installed);
    } catch (error) {
      log(`[slack-install] the platform owners were not told about ${installed.workspaceId}: ${error instanceof Error ? error.message : "failed"}`);
    }
  }
  return page("Waiting for approval", `The app was added to ${name}. It does nothing there until the platform owner approves this workspace. You will find the app's channel and a setup guide in Slack once that is done.`, 200, clear);
}
