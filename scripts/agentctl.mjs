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
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, hostname } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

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

function resolveAgent(options) {
  const named = options.agent || process.env.AGENTCTL_AGENT;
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
  return { lines, seen: { claimed, pending } };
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

// ---- commands ----

const commands = {
  async start({ options }) {
    const agent = options.agent || process.env.AGENTCTL_AGENT;
    if (!agent) throw new Error("Pass --agent <name>.");
    const claudeSessionId = String(options["claude-session"] || process.env.CLAUDE_CODE_SESSION_ID || process.env.CLAUDE_SESSION_ID || `local-${randomUUID()}`);
    const [session] = await query("SELECT * FROM start_session($1, $2, $3, interval '5 minutes', $4)", [agent, claudeSessionId, hostname(), Boolean(options.force)]);
    mkdirSync(stateDir(), { recursive: true });
    writeFileSync(stateFile(agent), JSON.stringify({ agent, session: session.id, claudeSessionId, startedAt: session.started_at }, null, 2));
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
    const { session } = readState(agent);
    const intervalMs = Math.max(5, Number(options.interval ?? 30)) * 1000;
    const endAt = Date.now() + Math.max(1, Number(options.minutes ?? 29)) * 60_000;
    const state = readState(agent);
    let seen = state.seen ?? {};
    let lastError = "";
    while (Date.now() < endAt) {
      try {
        const [counts] = await query("SELECT * FROM heartbeat($1)", [session]);
        const notice = watchNotices(agent, counts, seen);
        for (const line of notice.lines) print(line);
        if (notice.seen.claimed !== seen.claimed || notice.seen.pending !== seen.pending) {
          writeFileSync(stateFile(agent), JSON.stringify({ ...readState(agent), seen: notice.seen }, null, 2));
        }
        seen = notice.seen;
        lastError = "";
      } catch (error) {
        const message = String(error?.message ?? error);
        if (/is not live/.test(message)) {
          print(`agent-bus: session for ${agent} was replaced or ended; stopping the watch`);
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
    print(rows[0] ?? "none");
  },

  async mine({ options }) {
    const { session } = readState(resolveAgent(options));
    print(await query("SELECT id, title, summary, url, attempts, progress, lease_until FROM work_items WHERE claimed_session_id = $1 AND status = 'claimed' ORDER BY id", [session]));
  },

  async show({ args }) {
    const rows = await query("SELECT * FROM work_items WHERE id = $1", [needId(args)]);
    print(rows[0] ?? "none");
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
    const [purged] = await query("SELECT purge_old_events() AS purged");
    print({ delivery: row.deliveryId, event: result.event_id, workItemsCreated: result.work_items_created, purgedOldEvents: purged.purged });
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
    print(await query(
      `SELECT a.name, a.role, a.active,
              (SELECT claude_session_id FROM agent_sessions s WHERE s.agent_id = a.id AND s.ended_at IS NULL) AS live_session,
              (SELECT max(last_heartbeat_at) FROM agent_sessions s WHERE s.agent_id = a.id AND s.ended_at IS NULL) AS last_heartbeat,
              (SELECT count(*) FROM work_items w WHERE w.agent_id = a.id AND w.status = 'pending') AS pending,
              (SELECT count(*) FROM work_items w WHERE w.agent_id = a.id AND w.status = 'claimed') AS claimed
       FROM agents a ORDER BY a.name`,
    ));
  },

  async subscribe({ args, options }) {
    const name = args[0];
    if (!name || !options.label) throw new Error("Usage: agentctl subscribe <agent> --label <label> [--source github|slack] [--repo owner/name or Slack channel id] [--kinds issue_comment.created,karant_waiting.question]");
    const kinds = options.kinds ? String(options.kinds).split(",").map((kind) => kind.trim()).filter(Boolean) : null;
    const [row] = await query(
      `INSERT INTO subscriptions (agent_id, source, repo, label, event_kinds)
       SELECT id, $5, $2, $3, $4::text[] FROM agents WHERE name = $1
       RETURNING id, source, repo, label, event_kinds`,
      [name, options.repo ?? null, options.label, kinds, options.source ?? "github"],
    );
    if (!row) throw new Error(`Unknown agent ${name}.`);
    print(row);
  },

  async subscriptions({ args }) {
    print(await query(
      `SELECT a.name AS agent, s.source, s.repo, s.label, s.event_kinds, s.active FROM subscriptions s JOIN agents a ON a.id = s.agent_id
       WHERE $1::text IS NULL OR a.name = $1 ORDER BY a.name, s.label`,
      [args[0] ?? null],
    ));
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

Session (run inside the agent's Claude Code session):
  start --agent <name> [--claude-session <id>] [--force]   register this session (takes over a stale one)
  whoami | heartbeat | end
  watch [--interval 30] [--minutes 29]                     heartbeat; print a line only when work arrives
  claim                                                    take the next work item (leased 15 min)
  mine                                                     claimed items, with progress checkpoints
  show <id>
  progress <id> <note>                                     checkpoint before/after every external action
  done <id> <result> | fail <id> <reason> | release <id> <reason>

Ingest (GitHub Actions):
  ingest-github --event-name <name> --event-path <path>

Administration:
  agent-add <name> --role <role> [--self-marker <text>] [--setup-path <path>]
  agents | subscriptions [agent] | queue <agent>
  subscribe <agent> --label <label> [--source github|slack] [--repo R] [--kinds a.b,c.d]
  work-add <agent> --title <text> [--summary <text>] [--url <url>]

Environment: AGENT_BUS_DATABASE_URL (required), AGENTCTL_AGENT, AGENTCTL_STATE_DIR.`;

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
