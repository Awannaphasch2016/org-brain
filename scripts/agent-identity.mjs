#!/usr/bin/env node
// agent-identity: a platform agent's own online identity (proof of concept).
//
// The identity is the agent's row in the agent bus (agents), so it outlives
// every session. This adds to it: an AgentMail inbox (the agent's email), a
// genuine member account in the company Slack workspace, and that member's
// own Slack user token from the internal app "Karant Agent Identity"
// (docs/agent-identity/slack-app-manifest.yaml; PKCE, so no client secret).
//
//   node scripts/agent-identity.mjs create <agent> [--client-id <id>]
//   node scripts/agent-identity.mjs onboard <agent> [--headed]   sign in by emailed code, authorize the app
//   node scripts/agent-identity.mjs slack <agent> <method> [json] call the Slack API as the agent
//   node scripts/agent-identity.mjs suspend <agent>                revoke the token; no token is handed out
//   node scripts/agent-identity.mjs reactivate <agent>             sign in again, new token, same member
//   node scripts/agent-identity.mjs retire <agent> [--delete-inbox]
//   node scripts/agent-identity.mjs status [<agent>]
//
// Design and results: docs/agent-identity/README.md. Tokens never go to stdout.
// AgentMail's key is added by the session's network proxy (a network secret on
// api.agentmail.to); this script sends a placeholder.

import { createHash, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

// The company workspace, e.g. https://<name>.slack.com (environment variable).
const WORKSPACE = process.env.SLACK_WORKSPACE_URL || "";
const REDIRECT = "http://localhost:8765/callback";
const USER_SCOPES = ["chat:write", "channels:read", "channels:history", "channels:write", "groups:read", "groups:history", "im:read", "im:write", "im:history", "reactions:write", "users:read", "users.profile:write"];
const AGENTMAIL = "https://api.agentmail.to/v0";
const SHOTS = process.env.AGENT_IDENTITY_SHOTS || "/tmp/agent-identity-shots";

// ---- database (agent bus) ----

let sqlClient;
async function q(text, params = []) {
  if (!sqlClient) {
    const url = process.env.AGENT_BUS_DATABASE_URL;
    if (!url) throw new Error("AGENT_BUS_DATABASE_URL is not set.");
    const { neon } = await import("@neondatabase/serverless");
    sqlClient = neon(url);
  }
  return sqlClient.query(text, params);
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS agent_identities (
  agent_id uuid PRIMARY KEY REFERENCES agents(id),
  status text NOT NULL CHECK (status IN ('pending', 'active', 'suspended', 'retired')),
  email text UNIQUE,
  inbox_id text,
  slack_client_id text,
  slack_team_id text,
  slack_user_id text,
  access_token text,
  refresh_token text,
  token_expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS agent_identity_events (
  id bigserial PRIMARY KEY,
  agent_id uuid NOT NULL REFERENCES agents(id),
  action text NOT NULL,
  detail jsonb,
  at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE agent_identities ADD COLUMN IF NOT EXISTS oauth_verifier text`;

async function ensureSchema() {
  for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) await q(stmt);
}

async function audit(agentId, action, detail = {}) {
  await q("INSERT INTO agent_identity_events (agent_id, action, detail) VALUES ($1, $2, $3)", [agentId, action, JSON.stringify(detail)]);
}

async function identity(name) {
  const [row] = await q(
    `SELECT i.*, a.id AS agent_id, a.name, a.active FROM agents a LEFT JOIN agent_identities i ON i.agent_id = a.id WHERE a.name = $1`,
    [name],
  );
  if (!row) throw new Error(`No agent named ${name} on the agent bus.`);
  return row;
}

async function update(agentId, fields) {
  const keys = Object.keys(fields);
  const sets = keys.map((k, i) => `${k} = $${i + 2}`).join(", ");
  await q(`UPDATE agent_identities SET ${sets}, updated_at = now() WHERE agent_id = $1`, [agentId, ...keys.map((k) => fields[k])]);
}

// ---- AgentMail ----

async function mail(path, init = {}) {
  const res = await fetch(`${AGENTMAIL}${path}`, {
    ...init,
    headers: { Authorization: "Bearer proxy-injected", "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`AgentMail ${init.method || "GET"} ${path}: ${res.status} ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : {};
}

async function waitForMail(inboxId, since, match, minutes = 4) {
  const until = Date.now() + minutes * 60_000;
  while (Date.now() < until) {
    // Sign-in mail can be graded as spam; include it.
    const params = new URLSearchParams({ limit: "20", after: since.toISOString(), include_spam: "true", include_unauthenticated: "true" });
    const list = await mail(`/inboxes/${encodeURIComponent(inboxId)}/messages?${params}`);
    for (const m of list.messages || []) {
      const full = await mail(`/inboxes/${encodeURIComponent(inboxId)}/messages/${encodeURIComponent(m.message_id)}`);
      const body = `${full.subject || ""}\n${full.text || full.extracted_text || ""}\n${full.html || ""}`;
      const hit = match(body, full);
      if (hit) return hit;
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error("No matching email arrived in time.");
}

// Slack's sign-in code: 6 characters shown as XXX-XXX in the subject.
const codeFrom = (body) => body.match(/\b([A-Z0-9]{3})-([A-Z0-9]{3})\b/)?.slice(1).join("") || null;

// ---- Slack ----

async function slackApi(method, token, params = {}) {
  const res = await fetch(`https://slack.com/api/${method}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(params),
  });
  return res.json();
}

async function oauthForm(params) {
  const res = await fetch("https://slack.com/api/oauth.v2.access", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  return res.json();
}

function saveTokens(au) {
  return {
    access_token: au.access_token,
    refresh_token: au.refresh_token || null,
    token_expires_at: au.expires_in ? new Date(Date.now() + au.expires_in * 1000).toISOString() : null,
  };
}

// A usable access token, refreshed when it is near its 12-hour expiry. Only an
// active identity gets one: a suspended or retired agent gets an error.
async function liveToken(row) {
  if (row.status !== "active") throw new Error(`${row.name} is ${row.status || "not provisioned"}; no token is handed out.`);
  const soon = row.token_expires_at && new Date(row.token_expires_at) - Date.now() < 30 * 60_000;
  if (!soon) return row.access_token;
  const r = await oauthForm({ grant_type: "refresh_token", refresh_token: row.refresh_token, client_id: row.slack_client_id });
  if (!r.ok) throw new Error(`Refresh failed: ${r.error}`);
  const au = r.authed_user?.access_token ? r.authed_user : r;
  const saved = saveTokens(au);
  await update(row.agent_id, saved);
  await audit(row.agent_id, "token.refresh", {});
  return saved.access_token;
}

// ---- browser sign-in and authorization ----

async function shot(page, label) {
  mkdirSync(SHOTS, { recursive: true });
  const file = join(SHOTS, `${Date.now()}-${label}.png`);
  await page.screenshot({ path: file, fullPage: true }).catch(() => {});
  return file;
}

// The authorize link for this member, with a fresh PKCE verifier (S256).
function authorizeUrl(row) {
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const url = new URL("https://slack.com/oauth/v2/authorize");
  url.search = new URLSearchParams({
    client_id: row.slack_client_id, scope: "", user_scope: USER_SCOPES.join(","), redirect_uri: REDIRECT,
    code_challenge: challenge, code_challenge_method: "S256", team: row.slack_team_id || "",
  }).toString();
  return { verifier, url };
}

// Trade the code from the redirect for the member's tokens and mark the identity active.
async function exchange(name, row, redirected, verifier) {
  const authCode = new URL(redirected).searchParams.get("code");
  if (!authCode) throw new Error("The redirect has no code; was Allow clicked?");
  const r = await oauthForm({ client_id: row.slack_client_id, code: authCode, code_verifier: verifier, redirect_uri: REDIRECT });
  if (!r.ok) throw new Error(`oauth.v2.access: ${r.error}`);
  const au = r.authed_user;
  await update(row.agent_id, { ...saveTokens(au), status: "active", slack_user_id: au.id, slack_team_id: r.team?.id || null, oauth_verifier: null });
  await audit(row.agent_id, "slack.authorize", { user: au.id, team: r.team?.id, scopes: au.scope, rotating: Boolean(au.refresh_token) });
  return { agent: name, slackUser: au.id, team: r.team?.id, scopes: au.scope, expiresIn: au.expires_in || null };
}

async function onboard(name, { headed = false } = {}) {
  const row = await identity(name);
  if (!row.email) throw new Error(`${name} has no identity yet; run create first.`);
  if (!row.slack_client_id) throw new Error("No Slack client id; pass --client-id to create.");
  // Playwright is not a repository dependency; cloud sessions have it installed globally.
  const { chromium } = await import("playwright").catch(async () => {
    const { createRequire } = await import("node:module");
    const { execSync } = await import("node:child_process");
    const root = execSync("npm root -g", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return createRequire(`${root}/`)("playwright");
  });
  const browser = await chromium.launch({ headless: !headed });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  try {
    // 1. Sign in with the emailed code (an invited address joins on the way).
    const since = new Date(Date.now() - 5000);
    await page.goto(`${WORKSPACE}/`, { waitUntil: "domcontentloaded" });
    await shot(page, "signin");
    const emailBox = page.locator('input[type="email"], input[name="email"], input[data-qa="signin_email_input"], input[data-qa="email_field"]').first();
    await emailBox.waitFor({ timeout: 20000 });
    await emailBox.fill(row.email);
    await page.locator('button[type="submit"], button[data-qa="submit_button"], button:has-text("Sign in with email"), button:has-text("Continue")').first().click();
    await page.waitForTimeout(3000);
    await shot(page, "code-requested");
    const code = await waitForMail(row.inbox_id, since, (body) => codeFrom(body));
    const boxes = page.locator('input[aria-label*="digit" i], input[data-qa*="confirmation_code" i], input[inputmode="numeric"], input[maxlength="1"]');
    if ((await boxes.count()) >= 6) for (let i = 0; i < 6; i++) await boxes.nth(i).fill(code[i]);
    else await page.keyboard.type(code);
    await page.waitForTimeout(6000);
    await shot(page, "after-code");
    await audit(row.agent_id, "slack.signin", { url: page.url().split("?")[0] });

    // 2. Authorize the internal app as this member (PKCE: no client secret).
    const { verifier, url: authorize } = authorizeUrl(row);
    let redirected;
    await page.route("http://localhost:8765/**", (route) => { redirected = route.request().url(); route.fulfill({ status: 200, body: "ok" }); });
    await page.goto(authorize.toString(), { waitUntil: "domcontentloaded" });
    await shot(page, "authorize");
    if (!redirected) {
      await page.locator('button:has-text("Allow"), button[data-qa="oauth_submit_button"]').first().click({ timeout: 20000 });
      for (let i = 0; i < 30 && !redirected; i++) await page.waitForTimeout(500);
    }
    if (!redirected) throw new Error(`No redirect after Allow; see ${await shot(page, "no-redirect")}`);
    return await exchange(name, row, redirected, verifier);
  } catch (err) {
    err.message += ` (last screenshot: ${await shot(page, "error")})`;
    throw err;
  } finally {
    await browser.close();
  }
}

// ---- commands ----

function parse(argv) {
  const args = [], options = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      options[key] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    } else args.push(argv[i]);
  }
  return { args, options };
}

const commands = {
  async create([name], o) {
    await ensureSchema();
    let row = await identity(name).catch(() => null);
    if (!row) {
      await q("INSERT INTO agents (name, role, responsibilities) VALUES ($1, $2, $3)", [name, o.role || "test", o.responsibilities || "Agent identity test member"]);
      row = await identity(name);
    }
    if (row.status && row.status !== "retired") {
      // A client id given later (the app is often made after the inbox) is stored on the existing identity.
      if (o["client-id"]) await q("UPDATE agent_identities SET slack_client_id = $2, updated_at = now() WHERE agent_id = $1", [row.agent_id, o["client-id"]]);
      return { agent: name, status: row.status, email: row.email, note: "already has an identity" };
    }
    const username = o.username || `karant-${name}`;
    // An inbox left from an earlier, interrupted create is reused.
    const inbox = await mail(`/inboxes/${encodeURIComponent(`${username}@agentmail.to`)}`).catch(() =>
      mail("/inboxes", { method: "POST", body: JSON.stringify({ username, display_name: `${name} agent` }) }));
    const email = inbox.email || inbox.inbox_id;
    await q(
      `INSERT INTO agent_identities (agent_id, status, email, inbox_id, slack_client_id) VALUES ($1, 'pending', $2, $3, $4)
       ON CONFLICT (agent_id) DO UPDATE SET status = 'pending', email = $2, inbox_id = $3, slack_client_id = coalesce($4, agent_identities.slack_client_id), updated_at = now()`,
      [row.agent_id, email, inbox.inbox_id, o["client-id"] || process.env.SLACK_AGENT_APP_CLIENT_ID || null],
    );
    await audit(row.agent_id, "identity.create", { email });
    return { agent: name, status: "pending", email, next: `Invite ${email} to ${WORKSPACE} (owner, Free plan), then: onboard ${name}` };
  },
  async onboard([name], o) { return onboard(name, { headed: Boolean(o.headed) }); },
  // Slack shows a CAPTCHA on sign-in to headless browsers. Then a person who is
  // signed in as the member opens this link and clicks Allow; the page it lands on
  // (localhost, which does not load) is passed to "authorize". The verifier stays here.
  async "authorize-url"([name]) {
    const row = await identity(name);
    if (!row.slack_client_id) throw new Error("No Slack client id; pass --client-id to create.");
    const { verifier, url } = authorizeUrl(row);
    await update(row.agent_id, { oauth_verifier: verifier });
    return { agent: name, open: url.toString(), then: `node scripts/agent-identity.mjs authorize ${name} '<the localhost address it lands on>'` };
  },
  async authorize([name, redirected]) {
    const row = await identity(name);
    if (!row.oauth_verifier) throw new Error(`Run authorize-url ${name} first.`);
    return exchange(name, row, redirected, row.oauth_verifier);
  },
  async slack([name, method, json]) {
    const row = await identity(name);
    return slackApi(method, await liveToken(row), json ? JSON.parse(json) : {});
  },
  // Suspend locks the member's tokens in the database: no token is handed out while
  // suspended. Reactivating then needs nobody. --revoke also cancels the tokens at
  // Slack, and reactivating after that needs a person to click Allow again (Slack
  // shows a CAPTCHA on sign-in), so it is for a leaked token, not routine use.
  async suspend([name], o) {
    const row = await identity(name);
    if (row.status === "retired") throw new Error(`${name} is retired.`);
    let revoke = null;
    if (o.revoke) {
      if (row.access_token) revoke = await slackApi("auth.revoke", row.access_token);
      await update(row.agent_id, { status: "suspended", access_token: null, refresh_token: null, token_expires_at: null });
    } else await update(row.agent_id, { status: "suspended" });
    await audit(row.agent_id, "identity.suspend", { revoked: Boolean(o.revoke), slack: revoke?.revoked ?? null });
    return { agent: name, status: "suspended", tokens: o.revoke ? "revoked at Slack" : "locked in the database" };
  },
  async reactivate([name], o) {
    const row = await identity(name);
    if (row.status === "retired") throw new Error(`${name} is retired.`);
    if (row.refresh_token || row.access_token) {
      await update(row.agent_id, { status: "active" });
      const check = await slackApi("auth.test", await liveToken({ ...row, status: "active" }));
      if (check.ok) {
        await audit(row.agent_id, "identity.reactivate", { tokens: "unlocked" });
        return { agent: name, status: "active", slackUser: check.user_id, user: check.user };
      }
      await update(row.agent_id, { status: "pending" });
      await audit(row.agent_id, "identity.reactivate", { tokens: "rejected", error: check.error });
    } else {
      await update(row.agent_id, { status: "pending" });
      await audit(row.agent_id, "identity.reactivate", { tokens: "none" });
    }
    if (o.browser) return onboard(name, { headed: Boolean(o.headed) });
    return commands["authorize-url"]([name]);
  },
  async retire([name], o) {
    const row = await identity(name);
    if (row.access_token) await slackApi("auth.revoke", row.access_token);
    if (o["delete-inbox"] && row.inbox_id) await mail(`/inboxes/${encodeURIComponent(row.inbox_id)}`, { method: "DELETE" });
    await update(row.agent_id, { status: "retired", access_token: null, refresh_token: null, token_expires_at: null });
    await audit(row.agent_id, "identity.retire", { inboxDeleted: Boolean(o["delete-inbox"]) });
    return { agent: name, status: "retired", owner: `On Slack Free, deactivate ${row.email} in ${WORKSPACE}/admin to free the seat.` };
  },
  async status([name]) {
    await ensureSchema();
    const rows = await q(
      `SELECT a.name, i.status, i.email, i.slack_user_id, i.token_expires_at, i.updated_at FROM agent_identities i JOIN agents a ON a.id = i.agent_id ${name ? "WHERE a.name = $1" : ""} ORDER BY a.name`,
      name ? [name] : [],
    );
    return rows;
  },
};

const { args, options } = parse(process.argv.slice(2));
const command = commands[args.shift()];
if (!command) {
  console.error("Usage: agent-identity.mjs create|onboard|authorize-url|authorize|slack|suspend|reactivate|retire|status <agent> ...");
  process.exit(2);
}
ensureSchema().then(() => command(args, options)).then(
  (out) => console.log(JSON.stringify(out, null, 2)),
  (err) => { console.error(err.message); process.exit(1); },
);
