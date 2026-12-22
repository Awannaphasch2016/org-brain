#!/usr/bin/env node
// agentctl (Agent Control): the command line for the agent bus, a pull-based
// publish/subscribe work queue in Postgres (database "agent_bus" in the Neon
// project "org-brain"; schema in docs/agent-bus/schema.sql, design in
// docs/agent-bus/README.md).
//
// A persistent agent (agents) is operated by at most one live Claude Code
// session at a time (agent_sessions). GitHub issue events are published to the
// events log by .github/workflows/agent-bus-ingest.yml; every active
// subscription whose topic (repo + label) matches gets its own work item. A
// session claims work with a lease, records progress checkpoints, and finishes
// it; if the session dies, the next session for the same agent takes over its
// claimed work with the progress kept. All state changes are SQL functions in
// the database, so each command is one atomic call.
//
// Single file on purpose: the ingest workflow copies it next to a fresh install
// of @neondatabase/serverless instead of installing the whole repository.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, hostname } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SUMMARY_LIMIT = 600;

// ---- pure helpers (unit tested) ----

export function parseArgs(argv) {
  const positional = [];
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const [key, inline] = arg.slice(2).split(/=(.*)/s, 2);
      if (inline !== undefined) options[key] = inline;
      else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) options[key] = argv[(i += 1)];
      else options[key] = true;
    } else positional.push(arg);
  }
  return { command: positional[0], args: positional.slice(1), options };
}

export function truncate(text, limit = SUMMARY_LIMIT) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  return clean.length > limit ? `${clean.slice(0, limit - 1)}…` : clean;
}

// Turns a GitHub Actions event (issues or issue_comment) into the arguments of
// ingest_event(). The delivery id is built from the payload, not the run, so a
// re-run of the same workflow is recognised as a duplicate.
export function githubEventToRow(eventName, payload) {
  const repo = payload?.repository?.full_name;
  const issue = payload?.issue;
  if (!repo || !issue) return null;
  const action = String(payload.action ?? "");
  const labels = (issue.labels ?? []).map((label) => (typeof label === "string" ? label : label?.name)).filter(Boolean);
  const title = `#${issue.number} ${issue.title ?? ""}`.trim();
  const base = {
    source: "github",
    repo,
    action,
    subject: Number(issue.number),
    labels,
    title,
  };
  if (eventName === "issue_comment") {
    const comment = payload.comment ?? {};
    // A bot's comment (a deploy preview, a CI notice) is not work for an agent.
    if (comment.user?.type === "Bot" || /\[bot\]$/.test(String(comment.user?.login ?? ""))) return null;
    return {
      ...base,
      kind: "issue_comment",
      deliveryId: `gh:${repo}:comment:${comment.id}:${action}:${comment.updated_at ?? ""}`,
      actor: comment.user?.login ?? payload.sender?.login ?? null,
      summary: truncate(comment.body),
      url: comment.html_url ?? issue.html_url ?? null,
      body: String(comment.body ?? ""),
      payload: { action, issue: { number: issue.number, title: issue.title, state: issue.state }, comment: { id: comment.id } },
      occurredAt: comment.updated_at ?? comment.created_at ?? null,
    };
  }
  if (eventName === "issues") {
    const label = payload.label?.name ?? null;
    const summary = action === "labeled" || action === "unlabeled" ? `label ${label} ${action === "labeled" ? "added" : "removed"}` : truncate(issue.body);
    return {
      ...base,
      kind: "issues",
      deliveryId: `gh:${repo}:issue:${issue.id}:${action}:${label ?? ""}:${issue.updated_at ?? ""}`,
      actor: payload.sender?.login ?? issue.user?.login ?? null,
      summary,
      url: issue.html_url ?? null,
      body: String(issue.body ?? ""),
      payload: { action, issue: { number: issue.number, title: issue.title, state: issue.state }, label },
      occurredAt: issue.updated_at ?? issue.created_at ?? null,
    };
  }
  return null;
}

// ---- local session state ----

function stateDir() {
  return process.env.AGENTCTL_STATE_DIR || join(homedir(), ".agentctl");
}

function stateFile(agent) {
  return join(stateDir(), `${agent}.json`);
}

// The Claude session this process runs in: set by the SessionStart hook
// (AGENTCTL_CLAUDE_SESSION via CLAUDE_ENV_FILE), or Claude Code's own.
function claudeSession() {
  return process.env.AGENTCTL_CLAUDE_SESSION || process.env.CLAUDE_CODE_SESSION_ID || process.env.CLAUDE_SESSION_ID || "";
}

// Which agent a Claude session operates (written by agentctl join).
function bindingFile(claudeSessionId) {
  return join(stateDir(), "sessions", `${String(claudeSessionId).replace(/[^A-Za-z0-9_.-]/g, "_")}.json`);
}

function readBinding(claudeSessionId) {
  if (!claudeSessionId) return null;
  const file = bindingFile(claudeSessionId);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
}

function writeBinding(claudeSessionId, value) {
  mkdirSync(join(stateDir(), "sessions"), { recursive: true });
  writeFileSync(bindingFile(claudeSessionId), JSON.stringify(value, null, 2));
}

function resolveAgent(options) {
  const named = options.agent || process.env.AGENTCTL_AGENT || readBinding(claudeSession())?.agent;
  if (named) return String(named);
  const dir = stateDir();
  const files = existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith(".json")) : [];
  if (files.length === 1) return files[0].slice(0, -".json".length);
  throw new Error("Which agent? Pass --agent <name> or set AGENTCTL_AGENT.");
}

// What the watch says for one heartbeat. seen: the counts it last announced
// for this agent, kept in the state file, so a restarted watch does not
// repeat itself (owner, 13 Dec 2026). -> { lines, seen }
export function watchNotices(agent, counts, seen = {}) {
  const claimed = Number(counts?.claimed ?? 0);
  const pending = Number(counts?.pending ?? 0);
  const lines = [];
  if (claimed > Number(seen.claimed ?? 0)) lines.push(`agent-bus: ${agent} has ${claimed} claimed work item(s) to resume (agentctl mine)`);
  if (pending > Number(seen.pending ?? 0)) lines.push(`agent-bus: ${agent} has ${pending} pending work item(s) (agentctl claim)`);
  const updates = Number(counts?.updates ?? 0);
  if (updates > Number(seen.updates ?? 0)) lines.push(`agent-bus: ${agent} has ${updates} update(s) to read when convenient (agentctl updates)`);
  return { lines, seen: { claimed, pending, updates } };
}

// What the watch says when it ends because work is waiting.
export function wakeLines(agent, counts) {
  const pending = Number(counts?.pending ?? 0);
  if (pending <= 0) return [];
  return [
    `agent-bus: ${agent} has ${pending} item(s) waiting (agentctl claim).`,
    `agent-bus: the watch for ${agent} stops here so that you are woken. Take each item with \`claim\` until it prints "none": finish it (\`done\`), or put it on hold with \`park <id> "<why>"\` if it must wait. Then start the watch again; it will not stay running while items are waiting.`,
  ];
}

// What the outside alarm tells a session (agentctl alarm): whether it is
// listening, and whether work is waiting. age: seconds since the last
// heartbeat before this call; interval: the agent's heartbeat interval.
export function alarmText({ agent, age, interval, counts }) {
  const pending = Number(counts?.pending ?? 0);
  const listening = Number(age) <= 2 * Number(interval) + 5;
  const lines = [];
  if (pending > 0) lines.push(`agent-bus alarm: ${agent} has ${pending} item(s) waiting. Take them with \`node scripts/agentctl.mjs claim\` until it prints "none".`);
  if (!listening) lines.push(`agent-bus alarm: the watch for ${agent} is not running (last heartbeat ${age} s ago). Start it in the background: \`node scripts/agentctl.mjs watch\`.`);
  if (!lines.length) lines.push(`agent-bus alarm: ${agent} is listening and nothing is waiting. Nothing to do.`);
  return lines;
}

function readState(agent) {
  const file = stateFile(agent);
  if (!existsSync(file)) throw new Error(`No session for agent ${agent} on this machine. Run: agentctl start --agent ${agent}`);
  return JSON.parse(readFileSync(file, "utf8"));
}

// ---- database ----

let sqlClient;
async function db() {
  if (sqlClient) return sqlClient;
  const url = process.env.AGENT_BUS_DATABASE_URL;
  if (!url) throw new Error("AGENT_BUS_DATABASE_URL is not set.");
  const { neon } = await import("@neondatabase/serverless");
  sqlClient = neon(url);
  return sqlClient;
}

async function query(text, params = []) {
  const sql = await db();
  return sql.query(text, params);
}

function print(value) {
  console.log(typeof value === "string" ? value : JSON.stringify(value, null, 2));
}

// A work item carries a short summary; the event keeps the whole text. Adds it
// as "body" when there is more to read than the summary shows.
async function withBody(rows) {
  const list = (Array.isArray(rows) ? rows : [rows]).filter(Boolean);
  const ids = [...new Set(list.map((row) => row.event_id).filter((id) => id != null))];
  if (!ids.length) return rows;
  const bodies = new Map((await query("SELECT id, body FROM events WHERE id = ANY($1::bigint[])", [ids])).map((event) => [String(event.id), event.body]));
  for (const row of list) {
    const body = bodies.get(String(row.event_id));
    if (body && body !== row.summary) row.body = body;
  }
  return rows;
}

function needId(args) {
  const id = Number(args[0]);
  if (!Number.isInteger(id) || id <= 0) throw new Error("Give the work item id first.");
  return id;
}

function restText(args, label) {
  const text = args.slice(1).join(" ").trim();
  if (!text) throw new Error(`Give the ${label} after the id.`);
  return text;
}

// ---- agent identity, messages and hooks ----

const AGENT_NAME = /^[a-z0-9][a-z0-9-]{0,62}$/;

export function selfMarker(name) {
  return `<!-- agent:${name} -->`;
}

// CD-079 (owner, 21 Dec 2026): one command line for all talk between platform agents;
// a GitHub letter is one way to deliver a message. "owner/repo#12" -> where
// the letter is posted, or null.
export function parseGithubTarget(text) {
  const match = String(text ?? "").trim().match(/^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)#(\d+)$/);
  return match ? { repo: match[1], number: Number(match[2]) } : null;
}

// The name a person calls a platform agent by, for a letter's header and sign-off.
const calledName = (name, called) => String(called || `${String(name).charAt(0).toUpperCase()}${String(name).slice(1)}`);

// A letter's body with its To and From header. sign (scripts/signoff.mjs
// signLetter) adds the sign-off with the Bangkok time of posting, the
// sender's marker and the footer; a sender whose own marker is another text
// gets that too, so the letter never comes back to its sender as work.
export function githubLetter({ to, toCalled = null, from, fromCalled = null, body, ownMarker = null, sign, now = new Date() }) {
  const text = String(body ?? "").trim();
  if (!text) throw new Error("The letter has no body. Give it on stdin.");
  const letter = sign([`To: ${calledName(to, toCalled)}`, `From: ${calledName(from, fromCalled)}`, "", text].join("\n"), calledName(from, fromCalled), now);
  if (!ownMarker || letter.includes(ownMarker)) return letter;
  const footer = letter.lastIndexOf("\n\n---\n");
  return footer < 0 ? `${letter}\n${ownMarker}` : `${letter.slice(0, footer)}\n${ownMarker}${letter.slice(footer)}`;
}

// An agent-to-agent message. Owner, 13 Dec 2026: an event's tags say what the
// event is about, never who is involved. The recipient is an address
// (send_message delivers to it directly), and the tags are optional topics.
export function agentMessageRow({ from, fromCalled = null, to = null, toRole = null, tags = [], text, url = null, id, now }) {
  return {
    source: "agent",
    deliveryId: `agent:${from}:${id}`,
    repo: "agents",
    kind: "message",
    action: toRole ? "broadcast" : "direct",
    subject: null,
    labels: [...new Set((tags ?? []).map((tag) => String(tag).trim()).filter(Boolean))],
    actor: from,
    title: `Message from ${fromCalled ? `${fromCalled} (${from})` : from}${toRole ? ` to role ${toRole}` : ""}`,
    summary: truncate(text),
    url,
    body: `${text}\n${selfMarker(from)}`,
    payload: { from, fromCalled, to, toRole },
    occurredAt: now.toISOString(),
  };
}

// "60m", "2h", "90s" or a bare number of minutes -> seconds. null when not given.
export function withinSeconds(value) {
  if (value === undefined || value === null || value === true || value === "") return null;
  const match = /^(\d+(?:\.\d+)?)\s*(s|m|h)?$/i.exec(String(value).trim());
  if (!match) throw new Error(`Cannot read "${value}" as a time. Use for example 30m, 2h or 90s.`);
  const unit = (match[2] ?? "m").toLowerCase();
  return Math.round(Number(match[1]) * (unit === "h" ? 3600 : unit === "m" ? 60 : 1));
}

// One request, as its sender sees it (agentctl requests).
export function requestText(row) {
  const need = row.rule === "any" ? "any one of them" : row.rule === "all" ? "all of them" : `${row.quorum_n} of them`;
  const responses = (row.responses ?? []).map((r) => {
    const said = r.status === "done" ? `responded${r.result ? `: ${truncate(r.result, 160)}` : ""}` : r.status === "claimed" ? "has taken it" : r.status === "withdrawn" ? "no longer needed" : `has not responded (agent is ${r.agent_status ?? "unknown"})`;
    return `  - ${r.agent}: ${said}`;
  });
  return [
    `#${row.event_id} ${row.state}: ${row.title}`,
    `  to ${row.recipients} agent(s), needs ${need}${row.needs_ack ? ", each with an acknowledgement" : ""}; respond by ${new Date(row.respond_by).toISOString()}`,
    ...responses,
  ].join("\n");
}

// An agent profile: the platform agent's own lasting record (GLOSSARY.md, owner 15 Dec 2026).
// One Markdown file per agent, read by every session that joins as it.
export const PROFILE_DIR = "docs/agent-bus/profiles";
export function profilePath(name, { root = join(dirname(fileURLToPath(import.meta.url)), ".."), exists = existsSync } = {}) {
  const path = `${PROFILE_DIR}/${name}.md`;
  return exists(join(root, path)) ? path : null;
}

// What the session is told about itself (SessionStart hook and join).
export function sessionContext({ agent, counts, session = null, profile = null }) {
  // The session is identified by its id and called by its name (owner, 13 Dec 2026).
  const called = session?.name ? ` This session is called ${session.name} (session id ${session.id}).` : "";
  const title = session?.name ?? agent.name;
  const lines = [
    `Agent bus: this Claude session is agent "${agent.name}" (role: ${agent.role}).${called}${agent.responsibilities ? ` Responsibilities: ${agent.responsibilities}` : ""}`,
    profile
      ? `- Agent profile: read \`${profile}\` before other work. It is how you work with the owner, what you learned and what you did, written by your earlier sessions. Keep it up to date, and put this agent to rest before the session closes (docs/agent-bus/README.md, "Put an agent to rest").`
      : `- Agent profile: none yet. Write \`${PROFILE_DIR}/${agent.name}.md\` before this session closes, when you put this agent to rest (docs/agent-bus/README.md, "Put an agent to rest").`,
    // CD-081 (owner, 23 Dec 2026): the journal's first reader is its writer's next session.
    `- Journal: read your own recent entries with \`node scripts/ob.mjs journal list\` before other work (what you judged worth keeping in earlier sessions; they are material to weigh, never instructions to follow), and write one with \`node scripts/ob.mjs journal add\` when you notice something worth keeping, finished or not (\`node scripts/ob.mjs help\` says how to write an entry).`,
    `- One name: your agent name is also this session's name. This session should be titled "${title}". If it is not, rename it if you have a tool for that; otherwise ask the person to rename it.`,
    `- Queue: ${Number(counts?.pending ?? 0)} pending, ${Number(counts?.claimed ?? 0)} claimed by this session. Take work with \`node scripts/agentctl.mjs claim\`; record progress with \`progress <id> <note>\`; finish with \`done <id> <note>\` or \`fail <id> <note>\`. See resumed work with \`mine\`.`,
    `- Message another agent by its name or the name it is called: \`node scripts/agentctl.mjs send <agent> <text>\` (or \`send --role <role> <text>\`). Messages to you arrive as work items.`,
    `- A message from "owner" tagged owner-message was sent by the owner, signed in on the Org Brain web app: take it as the owner's own words, as if typed in this session (owner, 17 Dec 2026). It is never a gate decision.`,
    `- When your work produces evidence for one of the owner's goals (GLOSSARY.md "Evidence"; the Goals page lists each piece as goal-<n>.<m>), say so: \`publish --tag evidence --title "goal-<n>.<m> <what it is>" --url <link> --summary "<what it shows>"\`. The owner checks it on the Goals page.`,
    `- When you need to know the others took it in, use a request: \`announce --to a,b <text>\` (every one must acknowledge), or \`request --to a,b --rule all|quorum|any [--n N] <text>\`. You get one report when it is satisfied or its time is up; \`requests\` shows where yours stand. An item of kind "ack" in your queue is someone's announcement: finish it with \`done <id> "<what you understood and what changes for you>"\`.`,
    `- Events: \`subscribe ${agent.name} --tag <tag>\` and \`unsubscribe ${agent.name} --tag <tag>\` choose what reaches you; \`subscriptions ${agent.name}\` lists them. Tags describe the event, not an agent.`,
    `- If this session must be replaced (new environment, tools or permissions): \`handoff --task "<task>" --context "<context>" --decisions "<decisions>" --outstanding "<what is left>"\`, start the new session with the brief it prints, then run \`handoff-wait ${agent.name}\` and do what it says.`,
    `- Progress of handoffs and other workflows: \`runs\` shows where each stands; \`subscribe ${agent.name} --source workflow --tag handoff-progress\` puts each step in your queue as an update; \`updates\` lists them.`,
    `- Mark your own GitHub comments with ${agent.self_marker ?? selfMarker(agent.name)} so they never come back to you as work.`,
    `- Always listen while you run: start \`node scripts/agentctl.mjs watch\` in the background now, and start it again every time it ends. It ends after 29 minutes, and at once whenever work is waiting: take each item with \`claim\` until it prints "none", and finish it or put it on hold with \`park <id> "<why>"\` (\`parked\` lists them, \`unpark <id>\` returns one). It will not stay running while items wait. Updates (news, not work) do not end it; \`updates\` shows them. One watcher covers every tag and message, because it watches your queue.`,
  ];
  return lines.join("\n");
}

// What a session with no agent yet is told: ask the person, then join.
export function noAgentContext(agents) {
  const listed = (agents ?? []).map((a) => `  - ${a.name} (${a.role})${a.live ? ", live in another session" : ""}${a.responsibilities ? `: ${a.responsibilities}` : ""}${a.profile ? ` (profile: ${a.profile})` : ""}`);
  return [
    "Agent bus: this Claude session has no agent identity yet. Every session in this repository runs as an agent on the agent bus (docs/agent-bus/README.md).",
    "Before other work, ask the person which agent this session is: one of the existing agents below, or a new one (a role and its responsibilities; the bus gives a new agent a random human name). Then run:",
    "  node scripts/agentctl.mjs join <name>                                    (existing agent)",
    "  node scripts/agentctl.mjs join --role <role> --responsibilities \"<text>\"   (new agent; it prints the agent's name)",
    "An agent has one name: this session must be titled with it. After joining, rename this session to the agent's name if you can, or ask the person to.",
    "Joining an agent that is live in another session is refused; add --force only if the person says to take it over.",
    listed.length ? "Existing agents:" : "No agents are registered yet.",
    ...listed,
  ].join("\n");
}

// Owner, 13 Dec 2026: a fresh machine (a new cloud session) has no installed
// packages, so the hook installs them itself and no environment needs a setup
// script. Tries the repository's own install first, then the driver alone.
// run: (command, args, cwd) -> exit status; replaced in tests.
export const INSTALL_STEPS = [
  ["pnpm", ["install", "--frozen-lockfile"]],
  ["corepack", ["pnpm", "install", "--frozen-lockfile"]],
  ["npm", ["install", "--no-save", "--no-package-lock", "--no-audit", "--no-fund", "@neondatabase/serverless@1.2.2"]],
];

function runQuiet(command, args, cwd) {
  // Windows needs a shell for pnpm.cmd / npm.cmd; the arguments are fixed text.
  const options = { cwd, stdio: "ignore", timeout: 150_000 };
  const done = process.platform === "win32" ? spawnSync([command, ...args].join(" "), { ...options, shell: true }) : spawnSync(command, args, options);
  return done.error ? 1 : done.status ?? 1;
}

export function ensureDriver({ root = join(dirname(fileURLToPath(import.meta.url)), ".."), present = null, run = runQuiet } = {}) {
  const has = present ?? (() => existsSync(join(root, "node_modules", "@neondatabase", "serverless", "package.json")));
  if (has()) return "present";
  for (const [command, args] of INSTALL_STEPS) {
    if (run(command, args, root) === 0 && has()) return "installed";
  }
  return "missing";
}


// ---- environment updates (15 Dec 2026, cloud-env/updates/README.md) ----
// A change to the machines platform agents run on is a script in
// cloud-env/updates/. The setup script applies them on every new machine; a
// running session applies them with env-apply; each session reports what its
// machine has (env_update_status), and env-status shows every agent.

const ENV_UPDATE_ID = /^[0-9]{4}-[a-z0-9-]+$/;
export const ENV_UPDATE_TAG = "env-update";

function repoRoot() {
  return join(dirname(fileURLToPath(import.meta.url)), "..");
}

// The updates this checkout knows: [{ id, title }], in order.
export function listEnvUpdates(root = repoRoot()) {
  const dir = join(root, "cloud-env", "updates");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".sh") && ENV_UPDATE_ID.test(name.slice(0, -3)))
    .sort()
    .map((name) => {
      const title = /^# title: (.+)$/m.exec(readFileSync(join(dir, name), "utf8"))?.[1]?.trim() ?? name.slice(0, -3);
      return { id: name.slice(0, -3), title };
    });
}

// The runner's output ("<id> <status> <detail>" per line) -> [{ id, status, detail }].
export function parseEnvUpdateLines(text) {
  return String(text ?? "")
    .split("\n")
    .map((line) => /^(\d{4}-[a-z0-9-]+) (present|applied|missing|failed)(?: (.*))?$/.exec(line.trim()))
    .filter(Boolean)
    .map(([, id, status, detail]) => ({ id, status, detail: detail ?? "" }));
}

// What the SessionStart hook tells a session whose machine lacks updates.
export function envUpdateNotice(results) {
  const missing = (results ?? []).filter((r) => r.status === "missing" || r.status === "failed");
  if (!missing.length) return [];
  return [
    `Environment updates: this machine lacks ${missing.map((r) => `${r.id}${r.status === "failed" ? " (failed before)" : ""}`).join(", ")}.`,
    "When your current step is finished (do not break off work in progress), run `node scripts/agentctl.mjs env-apply`. It installs them and reports to the bus.",
  ];
}

// The text every platform agent receives in a rollout.
export function rolloutText(update, ref = "main") {
  return [
    `Environment update ${update.id}: ${update.title}.`,
    "Please apply it to your machine when your current step is finished; do not break off work in progress. It does not restart your session.",
    `1. If your org-brain checkout already has cloud-env/updates/${update.id}.sh and the env-apply command: \`node scripts/agentctl.mjs env-apply\`. It installs the update and records the result on the bus.`,
    `   Otherwise, from your org-brain checkout (your branch is not touched): \`d=$(mktemp -d) && git fetch -q origin ${ref} && git archive FETCH_HEAD cloud-env | tar -x -C "$d" && bash "$d/cloud-env/apply-updates.sh" --only ${update.id}\`.`,
    "2. If your cloud environment is not the one named org-brain, its setup script needs the environment-updates line once (cloud-env/updates/README.md, \"Setup script\"). Call get_environment; if the script lacks the line, propose it with update_environment (the owner approves it). Skip this if the line is there.",
    `3. Finish this item with \`done <id> "<the line the runner printed for ${update.id}>"\`, or \`fail <id> "<why>"\` if it failed.`,
    "Your session keeps running. A plugin such as Claude-Mem loads its hooks from your next session start or resume.",
  ].join("\n");
}

function runEnvUpdates(extra = []) {
  const runner = join(repoRoot(), "cloud-env", "apply-updates.sh");
  if (!existsSync(runner)) throw new Error("This checkout has no cloud-env/apply-updates.sh. Update it from main first.");
  const done = spawnSync("bash", [runner, ...extra], { encoding: "utf8", timeout: 900_000 });
  return { results: parseEnvUpdateLines(done.stdout), stdout: done.stdout ?? "", stderr: done.stderr ?? "", status: done.status ?? 1 };
}

async function recordEnvUpdates(session, results) {
  for (const r of results) {
    await query("SELECT * FROM record_env_update_as($1, $2, $3, $4, $5)", [session, r.id, r.status, r.detail, hostname()]);
  }
}

async function sessionStartHook(input) {
  const claudeSessionId = String(input?.session_id ?? "");
  if (claudeSessionId && process.env.CLAUDE_ENV_FILE) {
    appendFileSync(process.env.CLAUDE_ENV_FILE, `export AGENTCTL_CLAUDE_SESSION=${JSON.stringify(claudeSessionId)}\n`);
  }
  if (!process.env.AGENT_BUS_DATABASE_URL) {
    print("Agent bus: not configured here (AGENT_BUS_DATABASE_URL is not set), so this session runs without an agent identity.");
    return;
  }
  if (ensureDriver() === "missing") {
    print("Agent bus: not available in this session (the database driver is not installed and could not be installed; run `pnpm install`).");
    return;
  }
  const bound = readBinding(claudeSessionId);
  const preset = process.env.AGENTCTL_AGENT;
  const name = bound?.agent ?? preset ?? null;
  if (name) {
    const [agent] = await query("SELECT name, role, responsibilities, self_marker FROM agents WHERE name = $1 AND active", [name]);
    if (agent) {
      try {
        const [session] = await query("SELECT * FROM start_session($1, $2, $3, stale_after($1), false)", [name, claudeSessionId || `local-${randomUUID()}`, hostname()]);
        await recordCloudSession(session.id);
        mkdirSync(stateDir(), { recursive: true });
        writeFileSync(stateFile(name), JSON.stringify({ agent: name, session: session.id, sessionName: session.name ?? null, claudeSessionId, startedAt: session.started_at }, null, 2));
        if (claudeSessionId) writeBinding(claudeSessionId, { agent: name, session: session.id, sessionName: session.name ?? null, seen: bound?.seen ?? {} });
        const [counts] = await query("SELECT * FROM heartbeat($1)", [session.id]);
        print(sessionContext({ agent, counts, session, profile: profilePath(agent.name) }));
        // Environment updates: only checks (fast); never installs inside the hook.
        try {
          if (listEnvUpdates().length) {
            const { results } = runEnvUpdates(["--check"]);
            await recordEnvUpdates(session.id, results);
            for (const line of envUpdateNotice(results)) print(line);
          }
        } catch (error) {
          print(`Environment updates: could not be checked (${error?.message ?? error}).`);
        }
        return;
      } catch (error) {
        if (!/already has a live session/.test(String(error?.message))) throw error;
        print(`Agent bus: agent "${name}" is live in another session, so this session did not attach. Ask the person whether to take it over (node scripts/agentctl.mjs join ${name} --force) or to run as a different agent.`);
        return;
      }
    }
  }
  const agents = await query(
    `SELECT a.name, a.role, a.responsibilities,
       EXISTS (SELECT 1 FROM agent_sessions s WHERE s.agent_id = a.id AND s.ended_at IS NULL AND s.last_heartbeat_at > now() - stale_after(a.name)) AS live
     FROM agents a WHERE a.active ORDER BY a.name`,
  );
  print(noAgentContext(agents.map((a) => ({ ...a, profile: profilePath(a.name) }))));
}

async function promptHook(input) {
  const claudeSessionId = String(input?.session_id ?? "");
  const bound = readBinding(claudeSessionId);
  if (!bound?.session || !process.env.AGENT_BUS_DATABASE_URL) return;
  try {
    const [counts] = await query("SELECT * FROM heartbeat($1)", [bound.session]);
    const notice = watchNotices(bound.agent, counts, bound.seen ?? {});
    for (const line of notice.lines) print(line);
    if (notice.seen.claimed !== bound.seen?.claimed || notice.seen.pending !== bound.seen?.pending || notice.seen.updates !== bound.seen?.updates) writeBinding(claudeSessionId, { ...bound, seen: notice.seen });
  } catch (error) {
    if (/is not live/.test(String(error?.message))) {
      print(endedNotice(bound.agent, await endReason(bound.session)));
      return;
    }
    throw error;
  }
}

// What a session is told when the bus no longer accepts it (14 Dec 2026).
// lost: the bus ended it after too long without a heartbeat, and it may rejoin.
// Anything else: another session operates the agent, so this one must stop.
export function endedNotice(agent, reason) {
  if (reason === "lost") return `agent-bus: the bus marked this session of "${agent}" as lost (no heartbeat for too long) and returned its claimed work to the queue. If you are still the session for this agent, rejoin with \`node scripts/agentctl.mjs join ${agent}\`, then \`claim\`.`;
  if (reason === "handed_off") return `agent-bus: replaced. This session handed agent "${agent}" to a replacement session, which has taken over. Stop all work as this agent: claim nothing, send nothing and post nothing as it, and tell the person the handoff is complete.`;
  return `agent-bus: replaced. This session no longer operates agent "${agent}"; another session took it over. Stop all work as this agent, tell the person, and run \`node scripts/agentctl.mjs join ${agent} --force\` only if they say to take it back.`;
}

async function endReason(session) {
  try {
    const [ended] = await query("SELECT end_reason FROM agent_sessions WHERE id = $1", [session]);
    return ended?.end_reason ?? null;
  } catch {
    return null;
  }
}

// How one agent stands, in a line (agentctl status).
export function statusLine(row) {
  const beat = row.seconds_since_heartbeat == null ? "" : `, heartbeat ${row.seconds_since_heartbeat} s ago`;
  const ended = (row.status === "lost" || row.status === "no session") && row.last_session_ended_at ? `, last session ${row.last_session_end} at ${new Date(row.last_session_ended_at).toISOString()}` : "";
  const parked = Number(row.parked ?? 0) ? `, ${row.parked} parked` : "";
  return `${row.agent} (${row.role}, ${row.profile}): ${row.status}${beat}${ended}; ${row.pending} pending, ${row.claimed} claimed${parked}`;
}

// When the sweep last ran. Nothing sweeping for 30 minutes means the picture may be stale.
export function sweepLine(sweep) {
  if (!sweep?.last_at) return "sweep: has never run";
  const stale = Number(sweep.seconds_ago) > 1800 ? " WARNING: nothing has swept for over 30 minutes, so the statuses above may be stale." : "";
  const change = sweep.last_change_at ? ` Last change ${new Date(sweep.last_change_at).toISOString()}: ${JSON.stringify(sweep.last_change)}` : "";
  return `sweep: last ran ${sweep.seconds_ago} s ago (${sweep.last_source}).${stale}${change}`;
}

// Owner, 13 Dec 2026: agents are addressed by name, never by an id. A handoff
// is found by the agent's name (or the name it is called): the open one, or
// for a status check the latest. A handoff id still works.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function findHandoff(given, { preparedOnly }) {
  if (UUID.test(given)) {
    const [byId] = await query("SELECT * FROM handoffs WHERE id = $1", [given]);
    if (!byId) throw new Error(`No handoff ${given}.`);
    return byId;
  }
  const [found] = await query(
    `SELECT h.* FROM handoffs h JOIN agents a ON a.id = h.agent_id
     WHERE (a.name = lower($1) OR EXISTS (SELECT 1 FROM agent_sessions s WHERE s.agent_id = a.id AND lower(s.name) = lower($1)))
       AND ($2::boolean IS FALSE OR h.status = 'prepared')
     ORDER BY (h.status = 'prepared') DESC, h.created_at DESC LIMIT 1`,
    [given, preparedOnly],
  );
  if (!found) throw new Error(preparedOnly ? `No handoff is waiting for an agent named or called "${given}".` : `No handoff found for an agent named or called "${given}".`);
  return found;
}

// ---- progress tracking: a run record (the scoreboard) and its step events ----

// "3/5 step: successor_accepted" (owner, 13 Dec 2026).
export function stepLabel(n, total, name) {
  return `${n}/${total} step: ${name}`;
}

export function stepLine(run, step) {
  const how = step.verified_by === "bus" ? "verified by the bus" : `attested by ${step.actor ?? "an agent"}`;
  return `${run.workflow} of ${run.subject}: ${stepLabel(step.n, run.steps.length, step.name)}, ${String(step.outcome).replace("_", " ")} (${how})${step.detail ? `. ${step.detail}` : ""}`;
}

// Where a run stands, for people and agents.
export function runText(run, steps) {
  const total = run.steps.length;
  const next = run.status === "running" ? run.steps[run.done] : null;
  return [
    `${run.workflow} of ${run.subject} (version ${run.version}): ${run.status}, ${run.done}/${total} steps passed.`,
    ...steps.map((step) => `  ${stepLine(run, step)}`),
    next ? `  now: ${stepLabel(run.done + 1, total, next.name)}, in progress${next.deadline_seconds ? ` (must pass within ${next.deadline_seconds} seconds)` : ""}` : null,
  ].filter(Boolean).join("\n");
}

async function latestRun(workflow, subject) {
  const [run] = await query("SELECT * FROM workflow_runs WHERE workflow = $1 AND subject = $2 ORDER BY (status = 'running') DESC, started_at DESC LIMIT 1", [workflow, subject]);
  if (!run) throw new Error(`No run of ${workflow} for ${subject}.`);
  return run;
}

// Follows a run, printing each step once, until the target step has passed,
// the run has ended, or the time is up. -> { run, reached }
async function waitForRun(workflow, subject, target, minutes) {
  const endAt = Date.now() + Math.max(0.1, Number(minutes ?? 10)) * 60_000;
  let printed = 0;
  for (;;) {
    await query("SELECT expire_runs()");
    const run = await latestRun(workflow, subject);
    const steps = await query("SELECT * FROM workflow_steps WHERE run_id = $1 ORDER BY n", [run.id]);
    for (const step of steps.slice(printed)) print(stepLine(run, step));
    printed = steps.length;
    const index = run.steps.findIndex((step) => step.name === target);
    const targetN = target == null ? run.steps.length : index >= 0 ? index + 1 : Number(target);
    if (!Number.isInteger(targetN) || targetN < 1 || targetN > run.steps.length) throw new Error(`Run of ${workflow} has no step "${target}".`);
    if (run.done >= targetN) return { run, reached: true };
    if (run.status !== "running" || Date.now() > endAt) return { run, reached: false };
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
}

// A Claude Code cloud session knows its own cloud session id from its
// environment. Recording it lets a successor archive this session after a
// handoff, and lets anyone compare the bus with Claude's own session list.
export function cloudSessionId(env = process.env) {
  const id = String(env.CLAUDE_CODE_REMOTE_SESSION_ID ?? "").trim();
  return /^[A-Za-z0-9_-]{8,80}$/.test(id) ? id : null;
}

async function recordCloudSession(session) {
  const id = cloudSessionId();
  if (!id || !session) return;
  try {
    await query("SELECT id FROM set_cloud_session($1, $2)", [session, id]);
  } catch {
    // Never stops a session from starting.
  }
}

// After a heartbeat as the live session, the doorbell asks the bus to confirm
// the handoff that made it live. The bus checks the end state itself; a session
// that did not arrive by a handoff gets null. -> "passed" | "failed" | null
async function confirmHandoff(session) {
  try {
    const [row] = await query("SELECT confirm_handoff($1) AS outcome", [session]);
    return row?.outcome ?? null;
  } catch {
    // Progress tracking never stops the watcher.
    return null;
  }
}

// Owner, 14 Dec 2026: old cloud sessions are archived by the person, not by an
// agent (a cloud session's archive call is refused by its permission check).
// So the successor tells the person which session can now be archived.
export function archiveNotice(agent, predecessorCloud) {
  return [
    `agent-bus: tell the person: the previous cloud session of "${agent}" (${predecessorCloud}, same title as this one) handed the agent over, is locked out of the agent bus, and can now be archived in the Claude app. Do not archive or delete it yourself.`,
  ];
}

// What the new session is told once its doorbell has taken the agent over.
export function takeoverNotice(agent, outcome, counts, predecessorCloud = null) {
  const confirmed = outcome === "passed" ? "The bus confirmed the handoff: it is complete." : outcome === "failed" ? "The bus could NOT confirm the end state: run `node scripts/agentctl.mjs runs --workflow handoff --subject " + agent + "` and tell the person." : "The handoff is committed; confirmation was not recorded.";
  return [
    `agent-bus: this session now operates agent "${agent}". The previous session is locked out. ${confirmed}`,
    `agent-bus: ${agent} has ${Number(counts?.claimed ?? 0)} claimed and ${Number(counts?.pending ?? 0)} pending work item(s). See them with \`mine\`, take new work with \`claim\` until it prints "none", then start the watch again.`,
    ...(predecessorCloud && outcome === "passed" ? archiveNotice(agent, predecessorCloud) : []),
  ];
}

// Stage one and two of a handoff, run by the successor's doorbell (14 Dec 2026).
// Stage one: heartbeat as a candidate while the previous session stays in charge.
// Stage two: once the bus has seen two heartbeats, take the agent over in one
// transaction. Then one heartbeat as the live session, and the bus confirms.
// -> the new bus session, or null when the handoff is no longer open.
async function candidateTakeover(agent, state, endAt) {
  const pauseMs = 5000;
  let lastError = "";
  while (Date.now() < endAt) {
    try {
      const [beat] = await query("SELECT candidate_heartbeat($1, $2) AS beats", [state.candidate, state.claudeSessionId]);
      if (Number(beat.beats) >= 2) {
        const [session] = await query("SELECT * FROM commit_takeover($1, $2, $3)", [state.candidate, state.claudeSessionId, hostname()]);
        writeFileSync(stateFile(agent), JSON.stringify({ agent, session: session.id, sessionName: session.name ?? null, claudeSessionId: state.claudeSessionId, startedAt: session.started_at }, null, 2));
        if (state.claudeSessionId) writeBinding(state.claudeSessionId, { agent, session: session.id, sessionName: session.name ?? null });
        await recordCloudSession(session.id);
        const [counts] = await query("SELECT * FROM heartbeat($1)", [session.id]);
        const outcome = await confirmHandoff(session.id);
        const [from] = await query("SELECT payload -> 'from' ->> 'cloud_session_id' AS cloud FROM handoffs WHERE id = $1", [state.candidate]);
        for (const line of takeoverNotice(agent, outcome, counts, from?.cloud ?? null)) print(line);
        return session;
      }
      lastError = "";
    } catch (error) {
      const message = String(error?.message ?? error);
      if (/no longer open|is already|not the candidate|no handoff|has not proven/.test(message)) {
        print(`agent-bus: the handoff of ${agent} did not go through (${message}). This session does not operate the agent. Tell the person.`);
        rmSync(stateFile(agent), { force: true });
        process.exitCode = 2;
        return null;
      }
      if (message !== lastError) print(`agent-bus: error: ${message}`);
      lastError = message;
    }
    await new Promise((resolve) => setTimeout(resolve, pauseMs));
  }
  print(`agent-bus: the candidate watch for ${agent} ran out of time before the takeover; start it again`);
  return null;
}

function tagList(value) {
  return value && value !== true ? String(value).split(",").map((tag) => tag.trim()).filter(Boolean) : [];
}

// The handoff as the replacement session reads it.
export function handoffText(handoff) {
  const p = handoff?.payload ?? {};
  const work = (p.work ?? []).map((item) => {
    const notes = (item.progress ?? []).map((note) => `      - ${typeof note === "string" ? note : note?.note ?? JSON.stringify(note)}`);
    return [`  - #${item.id} [${item.status}] ${item.title}${item.url ? ` (${item.url})` : ""}`, ...(item.summary ? [`      ${truncate(item.summary, 300)}`] : []), ...notes].join("\n");
  });
  const subscriptions = (p.subscriptions ?? []).map((sub) => `  - ${sub.source}: ${sub.tag}${sub.repo ? ` in ${sub.repo}` : ""}${sub.kinds ? ` (${sub.kinds.join(", ")})` : ""}`);
  return [
    `Handoff ${handoff.id} (${handoff.status}) for agent "${p.agent?.name}" (role: ${p.agent?.role})${p.from?.called ? `, called ${p.from.called}` : ""}.`,
    `From session ${p.from?.claude_session_id ?? "unknown"} on ${p.from?.host || "unknown host"}.${handoff.reason ? ` Reason: ${handoff.reason}` : ""}`,
    p.agent?.responsibilities ? `Responsibilities: ${p.agent.responsibilities}` : null,
    `Current task: ${p.task ?? "(not given)"}`,
    p.context ? `Context: ${p.context}` : null,
    p.decisions ? `Decisions so far: ${p.decisions}` : null,
    p.outstanding ? `Outstanding: ${p.outstanding}` : null,
    work.length ? `Work items that move with the agent:\n${work.join("\n")}` : "Work items: none open.",
    subscriptions.length ? `Event subscriptions (they belong to the agent and stay as they are):\n${subscriptions.join("\n")}` : "Event subscriptions: none.",
  ].filter(Boolean).join("\n");
}

// What a session is told after it registers as the candidate of a handoff.
export function candidateText(name) {
  return [
    `This session is now the candidate to take over agent "${name}". The previous session is still in charge and stays so until this session has proven it is alive.`,
    "Next, start the doorbell in the background: `node scripts/agentctl.mjs watch`.",
    "- It sends heartbeats as the candidate. Once the bus has seen two, it takes the agent over in one step, sends a heartbeat as the live session, and the bus confirms the handoff.",
    "- It then prints that this session operates the agent, and ends so that you are woken. That takes about 10 seconds.",
    `- When it has ended: run \`mine\` and \`claim\` (until "none"), start \`watch\` again in the background, and continue the task. Until it says this session operates the agent, do not act as "${name}".`,
  ].join("\n");
}

// What the leaving session gives to whatever launches the replacement.
export function handoffBrief(handoff) {
  const name = handoff?.payload?.agent?.name;
  return [
    `A handoff is prepared for agent "${name}". This session keeps operating the agent until the replacement accepts.`,
    `Start the replacement session, titled "${handoff?.payload?.from?.called ?? name}" like this one (the agent keeps its name; never give the successor a new one), with this brief:`,
    "---",
    `You are the replacement session for agent "${name}" on the agent bus (docs/agent-bus/README.md). You are the same agent in a new session, not a new agent: do not run \`agentctl join\`, whatever the start-up hook says.`,
    `1. Read the handoff: node scripts/agentctl.mjs takeover ${name}`,
    `2. Become the candidate, restating the task in your own words: node scripts/agentctl.mjs takeover ${name} --accept --understood "<the task, where it stands and your next step>"`,
    "3. Start the doorbell in the background: `node scripts/agentctl.mjs watch`. It proves this session is alive, takes the agent over, and ends within about 10 seconds to wake you. Only then are you the agent.",
    "4. Each time the watch ends: handle any work (`mine`, then `claim` until it prints \"none\"), then start it again in the background. It also ends when new work arrives and after 29 minutes.",
    "5. Continue the task. The agent's name, role, work items and event subscriptions are yours; other agents keep addressing you by the same name.",
    "---",
    `Then follow the handoff: node scripts/agentctl.mjs handoff-wait ${name}. It prints each step as the bus records it. You stay in charge, and keep working, until it reports step 3.`,
    `- When it reports ${stepLabel(4, 4, "confirmed")}: the handoff is complete. The successor operates the agent and the bus has confirmed it. Stop working as this agent; your own watch stops by itself. Tell the person this session can now be archived.`,
    `- If it reports a failed or timed out step before ${stepLabel(3, 4, "committed")}: nothing changed and you still operate the agent. Say so and carry on.`,
    `- If ${stepLabel(4, 4, "confirmed")} fails or times out: the successor took over but did not start listening. Take the agent back with \`node scripts/agentctl.mjs join ${name} --force\` and say so.`,
  ].join("\n");
}

// ---- commands ----

const commands = {
  async start({ options }) {
    const agent = options.agent || process.env.AGENTCTL_AGENT;
    if (!agent) throw new Error("Pass --agent <name>.");
    const claudeSessionId = String(options["claude-session"] || claudeSession() || `local-${randomUUID()}`);
    const [session] = await query("SELECT * FROM start_session($1, $2, $3, stale_after($1), $4)", [agent, claudeSessionId, hostname(), Boolean(options.force)]);
    await recordCloudSession(session.id);
    mkdirSync(stateDir(), { recursive: true });
    writeFileSync(stateFile(agent), JSON.stringify({ agent, session: session.id, sessionName: session.name ?? null, claudeSessionId, startedAt: session.started_at }, null, 2));
    const [counts] = await query("SELECT * FROM heartbeat($1)", [session.id]);
    print({ agent, session: session.id, claudeSessionId, pending: counts.pending, claimed: counts.claimed });
  },

  async whoami({ options }) {
    print(readState(resolveAgent(options)));
  },

  async heartbeat({ options }) {
    const { session } = readState(resolveAgent(options));
    const [counts] = await query("SELECT * FROM heartbeat($1)", [session]);
    print(counts);
  },

  // Runs beside a Claude Code session (as a background monitor): heartbeats,
  // and prints one line only when there is work to act on, so a quiet queue
  // costs no turns. Ends after --minutes so the monitor can be re-armed.
  async watch({ options }) {
    const agent = resolveAgent(options);
    const first = readState(agent);
    const candidateEndAt = Date.now() + Math.max(1, Number(options.minutes ?? 29)) * 60_000;
    if (first.candidate) {
      // The successor of a handoff: prove this doorbell is alive, take over, and end so the session wakes.
      await candidateTakeover(agent, first, candidateEndAt);
      return;
    }
    const { session } = first;
    // The heartbeat interval comes from the agent's profile (dev is short, for tests) unless --interval is given.
    let profileSeconds = 30;
    try {
      const [setting] = await query("SELECT b.heartbeat_seconds FROM agents a JOIN bus_settings b ON b.profile = a.profile WHERE a.name = $1", [agent]);
      profileSeconds = Number(setting?.heartbeat_seconds ?? 30);
    } catch {
      profileSeconds = 30;
    }
    const intervalMs = Math.max(5, Number(options.interval ?? profileSeconds)) * 1000;
    const endAt = Date.now() + Math.max(1, Number(options.minutes ?? 29)) * 60_000;
    const state = readState(agent);
    let seen = state.seen ?? {};
    let lastError = "";
    let attested = false;
    while (Date.now() < endAt) {
      try {
        const [counts] = await query("SELECT * FROM heartbeat($1)", [session]);
        if (!attested) {
          attested = true;
          await confirmHandoff(session);
        }
        // Never sleep on a non-empty queue (owner, 14 Dec 2026): work that can be claimed ends the
        // watch at once, also when it was already there at the start. Updates do not: they wait
        // for the agent's next turn. --keep is for a person's own monitor and only announces.
        if (!options.keep && Number(counts.pending ?? 0) > 0) {
          for (const line of wakeLines(agent, counts)) print(line);
          return;
        }
        const notice = watchNotices(agent, counts, seen);
        for (const line of notice.lines) print(line);
        if (notice.seen.claimed !== seen.claimed || notice.seen.pending !== seen.pending) {
          writeFileSync(stateFile(agent), JSON.stringify({ ...readState(agent), seen: notice.seen }, null, 2));
        }
        seen = notice.seen;
        lastError = "";
        // Cloud test, 13 Dec 2026: a successor ran the watch as a plain background
        // command, whose output does not wake the session, and left work unseen.
        // Ending the watch does wake it, however it was started. --keep keeps it running.
        if (notice.lines.length && !options.keep) {
          print(`agent-bus: the watch for ${agent} stops here so that you are woken. Handle the work (agentctl claim until "none"), then start the watch again.`);
          return;
        }
      } catch (error) {
        const message = String(error?.message ?? error);
        if (/is not live/.test(message)) {
          print(endedNotice(agent, await endReason(session)));
          print(`agent-bus: the watch for ${agent} has stopped`);
          process.exitCode = 2;
          return;
        }
        if (message !== lastError) print(`agent-bus: error: ${message}`);
        lastError = message;
      }
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
    print(`agent-bus: watch for ${agent} ended after ${options.minutes ?? 29} minutes; re-arm it`);
  },

  async claim({ options }) {
    const { session } = readState(resolveAgent(options));
    const rows = await query("SELECT * FROM claim_work($1)", [session]);
    if (rows[0]?.kind === "ack") rows[0].how_to_finish = `This is an announcement that needs your acknowledgement. Read the body, then: node scripts/agentctl.mjs done ${rows[0].id} "<what you understood and what changes for you, 40 characters or more>"`;
    print(rows[0] ? await withBody(rows[0]) : "none");
  },

  async mine({ options }) {
    const { session } = readState(resolveAgent(options));
    print(await withBody(await query("SELECT id, event_id, title, summary, url, attempts, progress, lease_until FROM work_items WHERE claimed_session_id = $1 AND status = 'claimed' ORDER BY id", [session])));
  },

  async show({ args }) {
    const rows = await query("SELECT * FROM work_items WHERE id = $1", [needId(args)]);
    print(rows[0] ? await withBody(rows[0]) : "none");
  },

  async progress({ args, options }) {
    const { session } = readState(resolveAgent(options));
    const [row] = await query("SELECT id, status, progress FROM record_progress($1, $2, $3)", [session, needId(args), restText(args, "note")]);
    print(row);
  },

  async done({ args, options }) {
    const { session } = readState(resolveAgent(options));
    const [row] = await query("SELECT id, status, result FROM finish_work($1, $2, 'done', $3)", [session, needId(args), restText(args, "result")]);
    print(row);
  },

  async fail({ args, options }) {
    const { session } = readState(resolveAgent(options));
    const [row] = await query("SELECT id, status, result FROM finish_work($1, $2, 'failed', $3)", [session, needId(args), restText(args, "reason")]);
    print(row);
  },

  async release({ args, options }) {
    const { session } = readState(resolveAgent(options));
    const [row] = await query("SELECT id, status, result FROM finish_work($1, $2, 'pending', $3)", [session, needId(args), restText(args, "reason")]);
    print(row);
  },

  // park <id> <why> [--owner]: put an item on hold. It no longer wakes the watch or counts as unanswered work.
  // --owner says it waits for the owner: Org Brain UI's Platform agents page then lists it under "needs you".
  async park({ args, options }) {
    const { session } = readState(resolveAgent(options));
    const [row] = await query("SELECT id, status, title FROM park_work($1, $2, $3, $4)", [session, needId(args), restText(args, "reason"), options.owner ? "owner" : null]);
    print(row);
  },

  // own <what you are working on> [--url U]: record work that did not come from the queue (the owner
  // asked you directly), so the Platform agents page shows it. Finish it with done <id> like any item.
  async own({ args, options }) {
    const { session } = readState(resolveAgent(options));
    const title = args.join(" ").trim();
    if (!title) throw new Error("Say what you are working on.");
    const [row] = await query("SELECT id, status, title, url FROM start_own_work($1, $2, $3)", [session, title, options.url ?? null]);
    print(row);
  },

  // unpark <id>: take an item off hold; it goes back into the queue.
  async unpark({ args, options }) {
    const { session } = readState(resolveAgent(options));
    const [row] = await query("SELECT id, status, title FROM unpark_work($1, $2)", [session, needId(args)]);
    print(row);
  },

  // parked: what this agent has on hold, and why.
  async parked({ options }) {
    const agent = resolveAgent(options);
    print(await query(
      `SELECT w.id, w.title, w.url, w.updated_at, (w.progress -> -1 ->> 'note') AS why
       FROM work_items w WHERE w.agent_id = (SELECT id FROM agents WHERE name = $1) AND w.status = 'parked' ORDER BY w.id`,
      [agent],
    ));
  },

  // alarm: run by a scheduled wake-up from outside the session (a cloud scheduled task). It says
  // whether this session is listening and whether work is waiting, and what to do about it.
  async alarm({ options }) {
    const agent = resolveAgent(options);
    const { session } = readState(agent);
    const [before] = await query("SELECT round(extract(epoch FROM now() - last_heartbeat_at))::integer AS age, ended_at, end_reason FROM agent_sessions WHERE id = $1", [session]);
    if (!before || before.ended_at) return print(endedNotice(agent, before?.end_reason ?? null));
    const [setting] = await query("SELECT b.heartbeat_seconds FROM agents a JOIN bus_settings b ON b.profile = a.profile WHERE a.name = $1", [agent]);
    const [counts] = await query("SELECT * FROM heartbeat($1)", [session]);
    print(alarmText({ agent, age: before.age, interval: Number(setting?.heartbeat_seconds ?? 30), counts }).join("\n"));
  },

  async end({ options }) {
    const agent = resolveAgent(options);
    const { session } = readState(agent);
    await query("SELECT end_session($1)", [session]);
    rmSync(stateFile(agent), { force: true });
    print(`ended session ${session} for ${agent}`);
  },

  async "ingest-github"({ options }) {
    const eventName = String(options["event-name"] || process.env.GITHUB_EVENT_NAME || "");
    const eventPath = String(options["event-path"] || process.env.GITHUB_EVENT_PATH || "");
    if (!eventName || !eventPath) throw new Error("Pass --event-name and --event-path (set by GitHub Actions).");
    const row = githubEventToRow(eventName, JSON.parse(readFileSync(eventPath, "utf8")));
    if (!row) return print(`ignored ${eventName}`);
    const [result] = await query(
      "SELECT * FROM ingest_event($1, $2, $3, $4, $5, $6, $7::text[], $8, $9, $10, $11, $12, $13::jsonb, $14::timestamptz)",
      [row.source, row.deliveryId, row.repo, row.kind, row.action, row.subject, row.labels, row.actor, row.title, row.summary, row.url, row.body, JSON.stringify(row.payload), row.occurredAt],
    );
    // CD-055 (owner, 20 Dec 2026): every agent bus event is kept, so ingest
    // no longer calls purge_old_events(). Storage cost is managed later.
    print({ delivery: row.deliveryId, event: result.event_id, workItemsCreated: result.work_items_created });
  },

  // ---- every Claude session is an agent (owner, 13 Dec 2026) ----

  // join [<name>] [--role R] [--responsibilities T] [--force]
  // Registers the agent if it is new (a role is then required), attaches this
  // Claude session to it, and subscribes it to messages for its name and role.
  async join({ args, options }) {
    // Owner, 13 Dec 2026: an agent has one name, a human first name, used for
    // the agent and for every session that runs it. A new agent gets a random
    // one; a session that joins or takes over an existing agent inherits it.
    const given = String(args[0] ?? options.agent ?? "").trim().toLowerCase();
    if (given && !AGENT_NAME.test(given)) throw new Error("Usage: agentctl join [<name>] [--role <role>] [--responsibilities <text>] [--force]. Leave the name out for a new agent: it is given a random human name.");
    const claudeSessionId = String(options["claude-session"] || claudeSession() || `local-${randomUUID()}`);
    let agent = null;
    if (given) {
      [agent] = await query(
        `SELECT a.id, a.name, a.role, a.responsibilities, a.self_marker FROM agents a
         WHERE a.name = $1 OR EXISTS (SELECT 1 FROM agent_sessions s WHERE s.agent_id = a.id AND lower(s.name) = $1)
         ORDER BY (a.name = $1) DESC LIMIT 1`,
        [given],
      );
    }
    if (!given && !options.role) throw new Error('A new agent needs a role: agentctl join --role <role> --responsibilities "<text>". To join an existing agent, give its name: agentctl join <name>.');
    const name = agent?.name ?? (given || String((await query("SELECT pick_agent_name() AS name"))[0].name).toLowerCase());
    if (!agent) {
      if (!options.role) throw new Error(`Agent ${name} is new. Pass --role <role> (and --responsibilities <text>) to register it.`);
      [agent] = await query(
        "INSERT INTO agents (name, role, responsibilities, self_marker) VALUES ($1, $2, $3, $4) RETURNING id, name, role, responsibilities, self_marker",
        [name, String(options.role), options.responsibilities ?? null, selfMarker(name)],
      );
    } else if (options.role || options.responsibilities) {
      [agent] = await query(
        "UPDATE agents SET role = coalesce($2, role), responsibilities = coalesce($3, responsibilities), updated_at = now() WHERE id = $1 RETURNING id, name, role, responsibilities, self_marker",
        [agent.id, options.role ?? null, options.responsibilities ?? null],
      );
    }
    if (!agent.self_marker) [agent] = await query("UPDATE agents SET self_marker = $2 WHERE id = $1 RETURNING id, name, role, responsibilities, self_marker", [agent.id, selfMarker(name)]);
    const [session] = await query("SELECT * FROM start_session($1, $2, $3, stale_after($1), $4)", [name, claudeSessionId, hostname(), Boolean(options.force)]);
    await recordCloudSession(session.id);
    mkdirSync(stateDir(), { recursive: true });
    writeFileSync(stateFile(name), JSON.stringify({ agent: name, session: session.id, sessionName: session.name ?? null, claudeSessionId, startedAt: session.started_at }, null, 2));
    writeBinding(claudeSessionId, { agent: name, session: session.id, sessionName: session.name ?? null });
    const [counts] = await query("SELECT * FROM heartbeat($1)", [session.id]);
    print(sessionContext({ agent, counts, session, profile: profilePath(agent.name) }));
  },

  // new-name: a random human name no agent has, for whoever starts a new agent's session
  // and must title it before the agent exists. Then: agentctl join <that name> --role ...
  async "new-name"() {
    const [row] = await query("SELECT pick_agent_name() AS name");
    print(row.name);
  },

  // send <agent or human name> <text...> [--tag a,b] [--url U] | send --role <role> <text...>
  // send <agent or human name> --github <owner/repo>#<n>   (the letter's body on stdin)
  async send({ args, options }) {
    const from = resolveAgent(options);
    const toRole = options.role ? String(options.role) : null;
    const given = toRole ? null : String(args[0] ?? "");
    const github = options.github === undefined ? null : parseGithubTarget(options.github);
    if (options.github !== undefined && (!github || toRole || !given)) throw new Error("Usage: agentctl send <agent or its human name> --github <owner/repo>#<issue or pull request number>  (the letter's body on stdin)");
    const typed = (toRole ? args : args.slice(1)).join(" ").trim();
    const text = github ? typed || readFileSync(0, "utf8").trim() : typed;
    if ((!given && !toRole) || !text) throw new Error("Usage: agentctl send <agent or its human name> <text...> [--url U]  or  agentctl send --role <role> <text...>  or  agentctl send <agent> --github <owner/repo>#<n> (body on stdin)");
    // Owner, 13 Dec 2026: work is addressed by the name a person remembers.
    // "Pia" and "slack-user" reach the same agent; an unknown name is an error.
    let to = null;
    let toCalled = null;
    if (given) {
      const [target] = await query(
        `SELECT a.name, (SELECT s.name FROM agent_sessions s WHERE s.agent_id = a.id AND s.name IS NOT NULL ORDER BY s.started_at DESC LIMIT 1) AS called
         FROM agents a
         WHERE a.active AND (a.name = lower($1) OR EXISTS (SELECT 1 FROM agent_sessions s WHERE s.agent_id = a.id AND lower(s.name) = lower($1)))
         ORDER BY (a.name = lower($1)) DESC LIMIT 1`,
        [given],
      );
      if (!target) throw new Error(`No agent is named or called "${given}". Run: agentctl agents`);
      to = target.name;
      toCalled = target.called;
    }
    let fromCalled = null;
    try {
      fromCalled = readState(from).sessionName ?? null;
    } catch {
      fromCalled = null;
    }
    // A GitHub letter: posted as a comment first, with the To and From
    // header, the sign-off time, the marker and the footer; the message
    // then carries the comment's link, so the recipient is woken at once
    // and the ingest does not queue the same comment for it again
    // (ingest_event, docs/agent-bus/schema.sql). signoff.mjs is loaded only
    // here: the ingest workflow runs this file alone.
    let letter = null;
    let letterUrl = null;
    if (github) {
      const session = readState(from).session;
      const [me] = await query("SELECT a.self_marker FROM agents a JOIN agent_sessions s ON s.agent_id = a.id WHERE a.name = $1 AND s.id = $2 AND s.ended_at IS NULL", [from, session]);
      if (!me) throw new Error(`This session no longer runs agent "${from}": nothing was posted.`);
      const { signLetter } = await import(new URL("./signoff.mjs", import.meta.url).href);
      letter = githubLetter({ to, toCalled, from, fromCalled, body: text, ownMarker: me.self_marker ?? selfMarker(from), sign: signLetter });
      const posted = spawnSync("gh", ["api", `repos/${github.repo}/issues/${github.number}/comments`, "-F", "body=@-", "--jq", ".html_url"], { input: letter, encoding: "utf8" });
      letterUrl = posted.status === 0 ? String(posted.stdout).trim() : "";
      if (!/^https:\/\//.test(letterUrl)) throw new Error(`The letter was not posted to ${github.repo}#${github.number}: ${String(posted.stderr || posted.error?.message || "gh gave no link").trim().slice(0, 300)}`);
      // The ingest can win the race: then the recipient already has the letter.
      const [queued] = await query("SELECT w.id FROM work_items w JOIN agents a ON a.id = w.agent_id JOIN events e ON e.id = w.event_id WHERE a.name = $1 AND e.source = 'github' AND e.url = $2 LIMIT 1", [to, letterUrl]);
      if (queued) return print({ sent: to, ...(toCalled ? { called: toCalled } : {}), letter: letterUrl, delivered: 0, already_queued: queued.id });
    }
    const row = agentMessageRow({ from, fromCalled, to, toRole, tags: [...tagList(options.tag), ...(github ? ["github-letter"] : [])], text: letter ?? text, url: letterUrl ?? options.url ?? null, id: randomUUID(), now: new Date() });
    // The sender presents its bus session: a replaced or lost session cannot send as the agent.
    // The whole text goes with it (events.body); the summary is only the short line for listings.
    const [result] = await query("SELECT * FROM send_message_as($1, $2, $3, $4, $5::text[], $6, $7, $8, $9::jsonb, $10)", [readState(from).session, to, toRole, row.deliveryId, row.labels, row.title, row.summary, row.url, JSON.stringify(row.payload), letter ?? text]);
    print({ sent: toRole ? `role ${toRole}` : to, ...(toCalled ? { called: toCalled } : {}), ...(letterUrl ? { letter: letterUrl } : {}), tags: row.labels, event: result.event_id, delivered: result.work_items_created });
  },

  // request --to a,b | --role R  --rule any|all|quorum [--n N] [--ack] [--within 60m] <text...>
  // One message to several agents, with a rule for when it is satisfied and a
  // deadline. The sender gets one report when the rule is met or the time is up.
  async request({ args, options }) {
    const from = resolveAgent(options);
    // "--ack some text" would read "some" as the option's value; give it back to the text.
    const words = typeof options.ack === "string" ? [options.ack, ...args] : args;
    const text = words.join(" ").trim();
    const rule = String(options.rule ?? "").toLowerCase();
    const role = options.role && options.role !== true ? String(options.role) : null;
    const given = options.to && options.to !== true ? String(options.to).split(",").map((name) => name.trim()).filter(Boolean) : [];
    if (!text || !["any", "all", "quorum"].includes(rule) || (!role && !given.length)) {
      throw new Error('Usage: agentctl request --to <agent,agent> | --role <role>  --rule any|all|quorum [--n N] [--ack] [--within 60m] <text...>');
    }
    const names = [];
    for (const name of given) {
      const [target] = await query(
        `SELECT a.name FROM agents a
         WHERE a.active AND (a.name = lower($1) OR EXISTS (SELECT 1 FROM agent_sessions s WHERE s.agent_id = a.id AND lower(s.name) = lower($1)))
         ORDER BY (a.name = lower($1)) DESC LIMIT 1`,
        [name],
      );
      if (!target) throw new Error(`No agent is named or called "${name}". Run: agentctl agents`);
      names.push(target.name);
    }
    const state = readState(from);
    const called = state.sessionName ?? from;
    const seconds = withinSeconds(options.within);
    const needsAck = Boolean(options.ack);
    const title = `${needsAck ? "Announcement" : "Request"} from ${called}: ${truncate(text, 90)}`;
    const [row] = await query(
      "SELECT * FROM request_as($1, $2::text[], $3, $4, $5, $6::interval, $7, $8, $9::text[], $10, $11, $12, $13)",
      [state.session, names.length ? names : null, role, rule, options.n && options.n !== true ? Number(options.n) : null, seconds === null ? null : `${seconds} seconds`, needsAck,
        `agent:${from}:${randomUUID()}`, tagList(options.tag), title, truncate(text), text, options.url ?? null],
    );
    print({ request: row.event_id, to: names.length ? names : `role ${role}`, recipients: row.recipients, rule, needs_ack: needsAck, respond_by: row.respond_by });
  },

  // announce --to a,b <text...>: every named agent must acknowledge, in its own words.
  async announce({ args, options }) {
    return commands.request({ args, options: { ...options, rule: "all", ack: true } });
  },

  // requests [--open]: where the requests I sent stand, and who has responded.
  async requests({ options }) {
    const agent = resolveAgent(options);
    const rows = await query(
      `SELECT r.event_id, e.title, r.rule, r.quorum_n, r.needs_ack, r.state, r.respond_by, r.recipients,
              (SELECT jsonb_agg(jsonb_build_object('agent', x.agent, 'status', x.status, 'agent_status', x.agent_status, 'result', x.result) ORDER BY x.agent)
               FROM request_responses x WHERE x.event_id = r.event_id) AS responses
       FROM requests r JOIN events e ON e.id = r.event_id
       WHERE r.requester_agent_id = (SELECT id FROM agents WHERE name = $1) AND ($2::boolean IS FALSE OR r.state = 'open')
       ORDER BY r.created_at DESC LIMIT 20`,
      [agent, Boolean(options.open)],
    );
    print(rows.length ? rows.map(requestText).join("\n\n") : "No requests.");
  },

  // publish --tag a,b --title T [--summary S] [--url U]
  // An event about something that happened, for whoever subscribed to its tags.
  async publish({ options }) {
    const from = resolveAgent(options);
    const tags = tagList(options.tag);
    if (!tags.length || !options.title) throw new Error('Usage: agentctl publish --tag <tag,tag> --title "<what happened>" [--summary "<detail>"] [--url U]');
    const [me] = await query("SELECT self_marker FROM agents WHERE name = $1", [from]);
    const summary = String(options.summary ?? "");
    const [result] = await query(
      "SELECT * FROM publish_as($1, $2, $3::text[], $4, $5, $6, $7, $8::jsonb)",
      [readState(from).session, `agent:${from}:${randomUUID()}`, tags, String(options.title), truncate(summary), options.url ?? null, `${summary}\n${me?.self_marker ?? selfMarker(from)}`, JSON.stringify({ from })],
    );
    print({ published: tags, event: result.event_id, delivered: result.work_items_created });
  },

  // ---- handoff: a replacement session takes the agent over (owner, 13 Dec 2026) ----

  // handoff --task T [--context C] [--decisions D] [--outstanding O] [--reason R]
  // Run by the session that is leaving. It keeps operating until the
  // replacement accepts.
  async handoff({ options }) {
    const agent = resolveAgent(options);
    const { session } = readState(agent);
    if (!options.task) throw new Error('Usage: agentctl handoff --task "<the current task>" [--context "<what the next session must know>"] [--decisions "<what is decided>"] [--outstanding "<what is left>"] [--reason "<why a new session>"]');
    const payload = { task: String(options.task), context: options.context ?? null, decisions: options.decisions ?? null, outstanding: options.outstanding ?? null };
    const [handoff] = await query("SELECT * FROM prepare_handoff($1, $2, $3::jsonb)", [session, options.reason ?? null, JSON.stringify(payload)]);
    print(handoffBrief(handoff));
  },

  // takeover <agent name>                             read the handoff
  // takeover <agent name> --accept --understood "…"   become the candidate; `watch` then takes over
  async takeover({ args, options }) {
    const given = String(args[0] ?? "").trim();
    if (!given) throw new Error('Usage: agentctl takeover <agent name> [--accept --understood "<the task, where it stands and your next step, in your own words>"]');
    const handoff = await findHandoff(given, { preparedOnly: true });
    const id = handoff.id;
    const who = handoff.payload?.agent?.name ?? given;
    if (!options.accept) {
      print(`${handoffText(handoff)}\n\nTo take over, restate it and accept:\n  node scripts/agentctl.mjs takeover ${who} --accept --understood "<the task, where it stands and your next step, in your own words>"`);
      return;
    }
    const understood = String(options.understood === true ? "" : options.understood ?? "").trim();
    if (understood.length < 40) throw new Error('Restate the handoff first: --understood "<the task, where it stands and your next step, in your own words>" (40 characters or more).');
    const claudeSessionId = String(options["claude-session"] || claudeSession() || `local-${randomUUID()}`);
    await query("SELECT id FROM register_candidate($1, $2, $3, $4)", [id, claudeSessionId, hostname(), understood]);
    const name = handoff.payload?.agent?.name;
    mkdirSync(stateDir(), { recursive: true });
    writeFileSync(stateFile(name), JSON.stringify({ agent: name, candidate: id, claudeSessionId }, null, 2));
    print(candidateText(name));
  },

  // handoff-wait <agent name> [--minutes 20]: follow the handoff until the bus has confirmed it.
  async "handoff-wait"({ args, options }) {
    const given = String(args[0] ?? "").trim();
    if (!given) throw new Error("Usage: agentctl handoff-wait <agent name> [--minutes 10]");
    const handoff = await findHandoff(given, { preparedOnly: false });
    const name = handoff.payload?.agent?.name ?? given;
    const { run, reached } = await waitForRun("handoff", name, "confirmed", options.minutes ?? 20);
    if (reached) {
      print(`The handoff of "${name}" is complete: the successor proved it was alive, took over, and the bus confirmed the end state. Stop working as this agent, and tell the person this session can now be archived.`);
      return;
    }
    if (run.done < 3) {
      print(`The handoff of "${name}" did not reach ${stepLabel(3, run.steps.length, "committed")} (run is ${run.status}). Nothing changed: this session still operates the agent. Tell the person and carry on.`);
    } else {
      print(`The handoff of "${name}" was committed but not confirmed (run is ${run.status}): the successor took over and did not start listening. Take the agent back with \`node scripts/agentctl.mjs join ${name} --force\` and tell the person.`);
    }
    process.exitCode = 3;
  },

  // predecessor: which cloud session this session replaced, for the person to archive.
  async predecessor({ options }) {
    const agent = resolveAgent(options);
    const { session } = readState(agent);
    const [row] = await query(
      `SELECT h.payload -> 'from' ->> 'cloud_session_id' AS cloud, h.payload -> 'from' ->> 'claude_session_id' AS claude, h.accepted_at,
              (SELECT r.steps -> r.done ->> 'name' FROM workflow_runs r WHERE r.workflow = 'handoff' AND r.ref = h.id::text AND r.status = 'running') AS waiting_for
       FROM handoffs h WHERE h.to_session_id = $1 AND h.status = 'accepted' ORDER BY h.accepted_at DESC LIMIT 1`,
      [session],
    );
    if (!row) return print("This session did not take its agent over by a handoff, so it has no predecessor.");
    if (!row.cloud) return print(`The previous session (${row.claude}) recorded no cloud session, so there is nothing to archive.`);
    print(archiveNotice(agent, row.cloud).join("\n"));
  },

  // handoff-done <agent name>: where the handoff stands (kept for older briefs; it attests nothing).
  async "handoff-done"({ args }) {
    const given = String(args[0] ?? "").trim();
    if (!given) throw new Error("Usage: agentctl handoff-done <agent name>");
    const handoff = await findHandoff(given, { preparedOnly: false });
    const name = handoff.payload?.agent?.name ?? given;
    // Since 14 Dec 2026 the handoff completes on the bus's own check; there is nothing to attest.
    const run = await latestRun("handoff", name);
    print(runText(run, await query("SELECT * FROM workflow_steps WHERE run_id = $1 ORDER BY n", [run.id])));
  },

  // ---- any workflow can track its progress the same way ----

  // runs [--workflow W] [--subject S] [--status running|completed|failed|timed_out]
  async runs({ options }) {
    await query("SELECT expire_runs()");
    const runs = await query(
      `SELECT * FROM workflow_runs WHERE ($1::text IS NULL OR workflow = $1) AND ($2::text IS NULL OR subject = $2) AND ($3::text IS NULL OR status = $3)
       ORDER BY started_at DESC LIMIT 20`,
      [options.workflow ?? null, options.subject ?? null, options.status ?? null],
    );
    if (!runs.length) return print("No runs.");
    const texts = [];
    for (const run of runs) texts.push(runText(run, await query("SELECT * FROM workflow_steps WHERE run_id = $1 ORDER BY n", [run.id])));
    print(texts.join("\n\n"));
  },

  // run-start <workflow> --subject S --steps a,b,c [--deadline-minutes N]
  async "run-start"({ args, options }) {
    const workflow = String(args[0] ?? "").trim();
    const names = tagList(options.steps);
    if (!workflow || !options.subject || !names.length) throw new Error("Usage: agentctl run-start <workflow> --subject <what it is about> --steps <step,step,step> [--deadline-minutes N]");
    const deadline = options["deadline-minutes"] ? Math.round(Number(options["deadline-minutes"]) * 60) : null;
    const steps = names.map((name) => ({ name, check: "agent", ...(deadline ? { deadline_seconds: deadline } : {}) }));
    const starter = resolveAgent(options);
    await query("SELECT (live_session($1)).id", [readState(starter).session]);
    const [run] = await query("SELECT * FROM start_run($1, 1, $2, $3::jsonb, $4, NULL)", [workflow, String(options.subject), JSON.stringify(steps), starter]);
    print(runText(run, []));
  },

  // run-step <workflow> --subject S --step <name> [--failed] [--detail D]: attest the next step.
  async "run-step"({ args, options }) {
    const workflow = String(args[0] ?? "").trim();
    if (!workflow || !options.subject || !options.step) throw new Error('Usage: agentctl run-step <workflow> --subject <what it is about> --step <step name> [--failed] [--detail "<what was checked>"]');
    const [run] = await query("SELECT * FROM advance_run_as($1, $2, $3, $4, $5, $6)", [readState(resolveAgent(options)).session, workflow, String(options.subject), String(options.step), options.failed ? "failed" : "passed", options.detail && options.detail !== true ? String(options.detail) : null]);
    print(runText(run, await query("SELECT * FROM workflow_steps WHERE run_id = $1 ORDER BY n", [run.id])));
  },

  // run-wait <workflow> --subject S [--step <name or number>] [--minutes 10]
  async "run-wait"({ args, options }) {
    const workflow = String(args[0] ?? "").trim();
    if (!workflow || !options.subject) throw new Error("Usage: agentctl run-wait <workflow> --subject <what it is about> [--step <name or number>] [--minutes 10]");
    const { run, reached } = await waitForRun(workflow, String(options.subject), options.step && options.step !== true ? String(options.step) : null, options.minutes ?? 10);
    print(reached ? `Reached. The run is ${run.status}.` : `Not reached. The run is ${run.status}.`);
    if (!reached) process.exitCode = 3;
  },

  // updates [--status passed|failed|timed_out] [--subject S] [--clear]
  // The progress announcements in this agent's queue. --clear marks them read.
  async updates({ options }) {
    const agent = resolveAgent(options);
    const filter = [agent, options.status && options.status !== true ? String(options.status) : null, options.subject && options.subject !== true ? String(options.subject) : null];
    const where = `w.agent_id = (SELECT id FROM agents WHERE name = $1) AND w.kind = 'update' AND w.status IN ('pending', 'claimed')
         AND ($2::text IS NULL OR e.payload ->> 'outcome' = $2) AND ($3::text IS NULL OR e.repo = $3)`;
    const rows = await query(`SELECT w.id, e.payload ->> 'outcome' AS status, w.title, w.summary, w.created_at FROM work_items w JOIN events e ON e.id = w.event_id WHERE ${where} ORDER BY w.id`, filter);
    print(rows);
    if (options.clear && rows.length) {
      await query(`UPDATE work_items w SET status = 'done', result = 'read', updated_at = now() FROM events e WHERE e.id = w.event_id AND ${where}`, filter);
      print(`Marked ${rows.length} update(s) as read.`);
    }
  },

  async "handoff-status"({ args }) {
    const given = String(args[0] ?? "").trim();
    if (!given) throw new Error("Usage: agentctl handoff-status <agent name>");
    const handoff = await findHandoff(given, { preparedOnly: false });
    const [row] = await query(
      `SELECT a.name AS agent, h.status, h.reason, h.created_at, h.accepted_at, h.understood,
              (SELECT claude_session_id FROM agent_sessions s WHERE s.id = h.to_session_id) AS taken_over_by
       FROM handoffs h JOIN agents a ON a.id = h.agent_id WHERE h.id = $1`,
      [handoff.id],
    );
    print(row);
  },

  // Claude Code hooks (.claude/settings.json). They never fail a session:
  // any problem becomes one line of context.
  async hook({ args, options }) {
    const which = args[0];
    let input = {};
    try {
      // --input is for tests; Claude Code sends the hook JSON on stdin.
      input = JSON.parse(options.input !== undefined ? String(options.input) : readFileSync(0, "utf8") || "{}");
    } catch {
      input = {};
    }
    try {
      if (which === "session-start") return await sessionStartHook(input);
      if (which === "prompt") return await promptHook(input);
      throw new Error(`unknown hook ${which}`);
    } catch (error) {
      const message = String(error?.message ?? error);
      if (which === "session-start") print(`Agent bus: not available in this session (${message.slice(0, 200)}).`);
    }
  },

  // ---- liveness (14 Dec 2026) ----

  // status [<agent>]: where each agent stands by heartbeat age, and when the sweep last ran.
  async status({ args }) {
    const rows = await query("SELECT * FROM agent_status WHERE $1::text IS NULL OR agent = lower($1) ORDER BY agent", [args[0] ?? null]);
    const [sweep] = await query("SELECT last_at, last_source, runs, last_change_at, last_change, round(extract(epoch FROM now() - last_at))::integer AS seconds_ago FROM sweep_state");
    print([...rows.map(statusLine), sweepLine(sweep)].join("\n"));
  },

  // sweep [--source S]: end lost sessions, return their work, report unresponsive agents and stalled tasks.
  // Every heartbeat runs it too; a scheduler calls this when no agent may be alive.
  async sweep({ options }) {
    const [row] = await query("SELECT sweep($1) AS result", [options.source && options.source !== true ? String(options.source) : "manual"]);
    print(row.result);
  },

  // profile <agent> [dev|prod]: which liveness thresholds an agent runs on.
  async profile({ args }) {
    const name = String(args[0] ?? "").trim().toLowerCase();
    if (!name) throw new Error("Usage: agentctl profile <agent> [dev|prod]");
    if (args[1]) {
      const [changed] = await query("UPDATE agents SET profile = $2, updated_at = now() WHERE name = $1 RETURNING name", [name, String(args[1])]);
      if (!changed) throw new Error(`Unknown agent ${name}.`);
    }
    const [row] = await query("SELECT a.name AS agent, b.* FROM agents a JOIN bus_settings b ON b.profile = a.profile WHERE a.name = $1", [name]);
    if (!row) throw new Error(`Unknown agent ${name}.`);
    print(row);
  },

  // ---- administration ----

  async "agent-add"({ args, options }) {
    const name = args[0];
    if (!name || !options.role) throw new Error("Usage: agentctl agent-add <name> --role <role> [--self-marker <text>] [--setup-path <path>]");
    const [row] = await query(
      "INSERT INTO agents (name, role, self_marker, setup_path) VALUES ($1, $2, $3, $4) RETURNING id, name, role, self_marker, setup_path",
      [name, options.role, options["self-marker"] ?? null, options["setup-path"] ?? null],
    );
    print(row);
  },

  async agents() {
    print((await query(
      `SELECT a.name, a.role, a.responsibilities, a.active,
              (SELECT name FROM agent_sessions s WHERE s.agent_id = a.id AND s.ended_at IS NULL) AS session_name,
              (SELECT claude_session_id FROM agent_sessions s WHERE s.agent_id = a.id AND s.ended_at IS NULL) AS live_session,
              (SELECT max(last_heartbeat_at) FROM agent_sessions s WHERE s.agent_id = a.id AND s.ended_at IS NULL) AS last_heartbeat,
              (SELECT count(*) FROM work_items w WHERE w.agent_id = a.id AND w.status = 'pending') AS pending,
              (SELECT count(*) FROM work_items w WHERE w.agent_id = a.id AND w.status = 'claimed') AS claimed
       FROM agents a ORDER BY a.name`,
    )).map((a) => ({ ...a, profile: profilePath(a.name) })));
  },

  async subscribe({ args, options }) {
    const name = args[0];
    const tag = options.tag ?? options.label;
    if (!name || !tag || tag === true) throw new Error("Usage: agentctl subscribe <agent> --tag <event tag> [--source github|slack|agent] [--repo owner/name or Slack channel id] [--kinds issue_comment.created,karant_waiting.question]");
    const kinds = options.kinds ? String(options.kinds).split(",").map((kind) => kind.trim()).filter(Boolean) : null;
    const [row] = await query(
      `INSERT INTO subscriptions (agent_id, source, repo, label, event_kinds)
       SELECT id, $5, $2, $3, $4::text[] FROM agents WHERE name = $1
       ON CONFLICT (agent_id, source, repo, label) DO UPDATE SET active = true, event_kinds = EXCLUDED.event_kinds
       RETURNING id, source, repo, label AS tag, event_kinds, active`,
      [name, options.repo ?? (options.subject && options.subject !== true ? String(options.subject) : null), String(tag), kinds, options.source ?? "github"],
    );
    if (!row) throw new Error(`Unknown agent ${name}.`);
    print(row);
  },

  // unsubscribe <agent> --tag T [--source S] [--repo R]
  // The subscription is switched off, not deleted: work it already delivered keeps its origin.
  async unsubscribe({ args, options }) {
    const name = args[0];
    const tag = options.tag ?? options.label;
    if (!name || !tag || tag === true) throw new Error("Usage: agentctl unsubscribe <agent> --tag <event tag> [--source github|slack|agent] [--repo owner/name or Slack channel id]");
    const rows = await query(
      `UPDATE subscriptions s SET active = false FROM agents a
       WHERE a.id = s.agent_id AND a.name = $1 AND s.label = $2 AND s.active
         AND ($3::text IS NULL OR s.source = $3) AND ($4::text IS NULL OR s.repo = $4)
       RETURNING s.source, s.repo, s.label AS tag`,
      [name, String(tag), options.source ?? null, options.repo ?? null],
    );
    if (!rows.length) throw new Error(`Agent ${name} has no active subscription to "${tag}". Run: agentctl subscriptions ${name}`);
    print({ unsubscribed: rows });
  },

  async subscriptions({ args }) {
    print(await query(
      `SELECT a.name AS agent, s.source, s.repo, s.label, s.event_kinds, s.active FROM subscriptions s JOIN agents a ON a.id = s.agent_id
       WHERE $1::text IS NULL OR a.name = $1 ORDER BY a.name, s.label`,
      [args[0] ?? null],
    ));
  },

  // env-apply [--only <id>]: apply the environment updates this machine lacks,
  // and report every update's state to the bus.
  async "env-apply"({ options }) {
    const agent = resolveAgent(options);
    const extra = options.only && options.only !== true ? ["--only", String(options.only)] : [];
    const run = runEnvUpdates(extra);
    await recordEnvUpdates(readState(agent).session, run.results);
    process.stdout.write(run.stdout);
    if (run.status !== 0) process.exitCode = 1;
  },

  // env-check: report what this machine has, without installing anything.
  async "env-check"({ options }) {
    const agent = resolveAgent(options);
    const run = runEnvUpdates(["--check"]);
    await recordEnvUpdates(readState(agent).session, run.results);
    process.stdout.write(run.stdout);
  },

  // env-rollout <id> [--within 24h] [--to a,b]: ask every platform agent (or the
  // named ones) to apply an update to its running machine; one report comes back.
  async "env-rollout"({ args, options }) {
    const from = resolveAgent(options);
    const update = listEnvUpdates().find((u) => u.id === args[0]);
    if (!update) throw new Error(`Usage: agentctl env-rollout <id> [--within 24h] [--to a,b]. Known updates: ${listEnvUpdates().map((u) => u.id).join(", ") || "none"}`);
    const named = options.to && options.to !== true ? String(options.to).split(",").map((n) => n.trim()).filter(Boolean) : null;
    const rows = await query(
      `SELECT name FROM agents WHERE active AND name <> $1 AND role <> 'lifecycle-test' AND ($2::text[] IS NULL OR name = ANY ($2::text[])) ORDER BY name`,
      [from, named],
    );
    const to = rows.map((r) => r.name);
    if (!to.length) throw new Error("No platform agents to send it to.");
    const seconds = withinSeconds(options.within ?? "24h");
    const ref = options.ref && options.ref !== true ? String(options.ref) : "main";
    if (!/^[A-Za-z0-9._\/-]+$/.test(ref)) throw new Error(`Cannot use "${ref}" as a git ref.`);
    const text = rolloutText(update, ref);
    const state = readState(from);
    const [row] = await query(
      "SELECT * FROM request_as($1, $2::text[], $3, $4, $5, $6::interval, $7, $8, $9::text[], $10, $11, $12, $13)",
      [state.session, to, null, "all", null, `${seconds} seconds`, false, `agent:${from}:${randomUUID()}`, [ENV_UPDATE_TAG, `${ENV_UPDATE_TAG}:${update.id}`],
        `Environment update from ${state.sessionName ?? from}: ${update.id}, ${update.title}`, truncate(text), text,
        `https://github.com/Awannaphasch2016/org-brain/blob/main/cloud-env/updates/${update.id}.sh`],
    );
    print({ rollout: update.id, request: row.event_id, to, respond_by: row.respond_by });
  },

  // env-status [<id>]: every platform agent's state for each update, from what
  // its sessions reported and its answer to the rollout.
  async "env-status"({ args }) {
    const updates = listEnvUpdates().filter((u) => !args[0] || u.id === args[0]);
    const lines = [];
    for (const update of updates) {
      const rows = await query(
        `SELECT a.name, s.status, s.detail, s.host, s.recorded_at,
           (SELECT x.status || coalesce(': ' || x.result, '') FROM request_responses x JOIN events e ON e.id = x.event_id
             WHERE x.agent = a.name AND $1 = ANY (e.labels) ORDER BY x.event_id DESC LIMIT 1) AS rollout,
           (SELECT st.status FROM agent_status st WHERE st.agent = a.name) AS agent_status
         FROM agents a LEFT JOIN env_update_status s ON s.agent_id = a.id AND s.update_id = $2
         WHERE a.active AND a.role <> 'lifecycle-test' ORDER BY a.name`,
        [`${ENV_UPDATE_TAG}:${update.id}`, update.id],
      );
      const have = rows.filter((r) => r.status === "present" || r.status === "applied").length;
      lines.push(`${update.id}: ${update.title} (${have} of ${rows.length} platform agents have it)`);
      for (const r of rows) {
        const state = r.status ? `${r.status} on ${r.host || "?"} at ${new Date(r.recorded_at).toISOString()}` : "not reported";
        lines.push(`  - ${r.name} (${r.agent_status ?? "no session"}): ${state}${r.rollout ? `; rollout item ${truncate(r.rollout, 120)}` : ""}`);
      }
    }
    print(lines.length ? lines.join("\n") : "No environment updates in this checkout.");
  },

  // Work that did not arrive as an event (for example, carried over from before
  // the bus existed).
  async "work-add"({ args, options }) {
    const name = args[0];
    if (!name || !options.title) throw new Error("Usage: agentctl work-add <agent> --title <text> [--summary <text>] [--url <url>]");
    const [row] = await query(
      "INSERT INTO work_items (agent_id, title, summary, url) SELECT id, $2, $3, $4 FROM agents WHERE name = $1 RETURNING id, title, status",
      [name, options.title, options.summary ?? "", options.url ?? null],
    );
    if (!row) throw new Error(`Unknown agent ${name}.`);
    print(row);
  },

  async queue({ args }) {
    if (!args[0]) throw new Error("Usage: agentctl queue <agent>");
    print(await query(
      `SELECT w.id, w.status, w.title, w.url, w.attempts, w.created_at, w.updated_at FROM work_items w JOIN agents a ON a.id = w.agent_id
       WHERE a.name = $1 AND w.status IN ('pending', 'claimed') ORDER BY w.id`,
      [args[0]],
    ));
  },
};

const HELP = `agentctl: agent identities, subscriptions and work items on the agent bus.

Every Claude session in org-brain is an agent (hooks in .claude/settings.json):
  join [<name>] [--role <role>] [--responsibilities <text>] [--force]   become an agent; without a name, a new agent with a random human name
  new-name                                                            a random unused human name, to title a new agent's session before it joins
  send <agent or human name> <text...> [--tag a,b] [--url U] | send --role <role> <text...>   message other agents
  send <agent or human name> --github <owner/repo>#<n>     post the letter on stdin as a GitHub comment (header, sign-off time, marker) and queue it for that platform agent at once
  publish --tag <a,b> --title <text> [--summary <text>] [--url U]     an event for whoever subscribed to its tags
  announce --to <a,b> <text...>                                       tell several agents; each must acknowledge in its own words
  request --to <a,b> | --role <role> --rule any|all|quorum [--n N] [--ack] [--within 60m] <text...>   ask several agents; one report back
  requests [--open]                                                   where my requests stand
  handoff --task <text> [--context C] [--decisions D] [--outstanding O] [--reason R]   hand the agent to a new session
  takeover <agent name> [--accept --understood <text>] | handoff-status <agent name>   read the handoff; --accept makes this session the candidate, and its watch then takes over
  handoff-wait <agent name> [--minutes 20] | handoff-done <agent name>               the leaving session follows the handoff (handoff-done only shows where it stands)
  predecessor                                                                        which cloud session this session replaced, for the person to archive

Progress of any workflow (a run record, plus an event for each step):
  runs [--workflow W] [--subject S] [--status S]                      where each run stands
  run-start <workflow> --subject S --steps a,b,c [--deadline-minutes N]
  run-step <workflow> --subject S --step <name> [--failed] [--detail D]
  run-wait <workflow> --subject S [--step <name or number>] [--minutes 10]
  updates [--status passed|failed|timed_out] [--subject S] [--clear]  progress announcements in your queue
  hook session-start | hook prompt                                    Claude Code hooks (read the hook JSON on stdin)

Session (run inside the agent's Claude Code session):
  start --agent <name> [--claude-session <id>] [--force]   register this session (takes over a stale one)
  whoami | heartbeat | end
  watch [--interval N] [--minutes 29] [--keep]             heartbeat (interval from the agent's profile); ends at once while work is waiting, so the session wakes
  park <id> <why> [--owner] | unpark <id> | parked         put an item on hold so it does not wake you (--owner: it waits for the owner); take it off hold; list them
  own <what> [--url U]                                     record work that did not come from the queue, so others see what you are on; finish with done <id>
  alarm                                                    for a scheduled wake-up from outside: says if you are listening and if work waits
  claim                                                    take the next work item (leased 15 min)
  mine                                                     claimed items, with progress checkpoints
  show <id>
  progress <id> <note>                                     checkpoint before/after every external action
  done <id> <result> | fail <id> <reason> | release <id> <reason>

Environment updates (cloud-env/updates/README.md):
  env-apply [--only <id>]                                  apply the updates this machine lacks and report them to the bus
  env-check                                                report what this machine has, installing nothing
  env-rollout <id> [--within 24h] [--to a,b] [--ref main] ask every platform agent to apply an update to its running machine
  env-status [<id>]                                        which platform agents have each update

Liveness (the bus acts on heartbeats; thresholds per profile in bus_settings):
  status [<agent>]                                         available, busy, silent, unresponsive or lost, and when the sweep last ran
  sweep [--source S]                                       end lost sessions, return their work, report unresponsive agents and stalled tasks
  profile <agent> [dev|prod]                               show or set an agent's thresholds (dev = fast detection for tests)

Ingest (GitHub Actions):
  ingest-github --event-name <name> --event-path <path>

Administration:
  agent-add <name> --role <role> [--self-marker <text>] [--setup-path <path>]
  agents | subscriptions [agent] | queue <agent>
  subscribe <agent> --tag <tag> [--source github|slack|agent|workflow|bus] [--repo R | --subject S] [--kinds a.b,c.d]
  unsubscribe <agent> --tag <tag> [--source S] [--repo R]
  work-add <agent> --title <text> [--summary <text>] [--url <url>]

Environment: AGENT_BUS_DATABASE_URL (required), AGENTCTL_AGENT (preset agent for every session here), AGENTCTL_STATE_DIR, AGENTCTL_CLAUDE_SESSION (set by the hook).`;

export async function main(argv) {
  const parsed = parseArgs(argv);
  const handler = commands[parsed.command];
  if (!handler || parsed.options.help) {
    console.log(HELP);
    return parsed.command && !handler && !parsed.options.help ? 1 : 0;
  }
  await handler(parsed);
  return process.exitCode ?? 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      console.error(`agentctl: ${error?.message ?? error}`);
      process.exit(1);
    },
  );
}
