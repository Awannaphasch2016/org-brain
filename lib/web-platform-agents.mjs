// Owner, 2026-12-15: one page in Org Brain UI that shows which platform agents
// are alive, what each is working on, and whether anything waits for the owner.
// This is the read behind it: GET /web/platform-agents. The facts come from the
// agent bus (docs/agent-bus/README.md), a separate database from the platform's;
// nothing here writes to it.
//
// "Platform agent" is GLOSSARY.md's term for a named AI worker on the agent bus.
// The delegate agents of /web/agents are a different thing (lib/web-agents.mjs).
//
// Who may read: any signed-in person with an Org Brain user record (owner,
// 15 Dec: "Everyone"). No organization is named, because platform agents work
// on Org Brain itself, not on one organization's projects.
import { fail } from "./web-api.mjs";

// Agents the bus's own live tests create and remove (scripts/agent-bus.live-test.mjs).
export const TEST_AGENT = "lt-%";

export const AGENTS_SQL = `
SELECT st.agent AS name, st.role, st.status, st.started_at, st.last_heartbeat_at, st.pending, st.parked, st.last_session_ended_at,
  cur.id AS task_id, cur.title AS task_title, cur.url AS task_url, cur.since AS task_since, cur.note, cur.note_at,
  fin.title AS last_title, fin.updated_at AS last_at
FROM agent_status st
JOIN agents a ON a.name = st.agent
LEFT JOIN LATERAL (
  SELECT w.id, w.title, w.url, coalesce((w.progress -> 0 ->> 'at')::timestamptz, w.updated_at) AS since,
    w.progress -> -1 ->> 'note' AS note, (w.progress -> -1 ->> 'at')::timestamptz AS note_at
  FROM work_items w WHERE w.agent_id = a.id AND w.status = 'claimed' ORDER BY w.updated_at DESC LIMIT 1) cur ON true
LEFT JOIN LATERAL (
  SELECT w.title, w.updated_at FROM work_items w
  WHERE w.agent_id = a.id AND w.status = 'done' AND w.kind = 'task' ORDER BY w.updated_at DESC LIMIT 1) fin ON true
WHERE st.status <> 'inactive' AND st.agent NOT LIKE $1
ORDER BY st.agent`;

// On hold and marked as waiting for the owner (agentctl park --owner).
export const NEEDS_OWNER_SQL = `
SELECT w.id, w.title, w.url, a.name AS agent, w.updated_at AS since, w.progress -> -1 ->> 'note' AS reason
FROM work_items w JOIN agents a ON a.id = w.agent_id
WHERE w.status = 'parked' AND w.progress -> -1 ->> 'waits_for' = 'owner' AND a.active AND a.name NOT LIKE $1
ORDER BY w.updated_at`;

// Work that waits in a queue and that no session has taken.
export const UNCLAIMED_SQL = `
SELECT count(*)::integer AS count, min(w.created_at) AS oldest_at
FROM work_items w JOIN agents a ON a.id = w.agent_id
WHERE w.status = 'pending' AND w.kind <> 'update' AND a.active AND a.name NOT LIKE $1`;

const iso = (value) => (value == null ? null : new Date(value).toISOString());

// The bus's status, in the page's four states. An agent without a session has
// nothing claimed by definition; a silent one may, but its claim says nothing
// while it does not answer.
export function stateOf(row) {
  if (row.status === "no session" || row.status === "lost") return "no_session";
  if (row.status === "silent") return "silent";
  return row.task_id == null ? "idle" : "working";
}

const reasonOf = (note) => String(note ?? "").replace(/^parked:\s*/, "");

export function platformAgentsView({ agents = [], needsOwner = [], unclaimed = null }, now = new Date()) {
  return {
    updatedAt: iso(now),
    agents: agents.map((row) => {
      const state = stateOf(row);
      const working = state === "working";
      return {
        name: row.name,
        role: row.role ?? null,
        state,
        task: working ? { id: String(row.task_id), title: row.task_title, url: row.task_url ?? null, since: iso(row.task_since) } : null,
        note: working && row.note ? { text: row.note, at: iso(row.note_at) } : null,
        lastFinished: row.last_title ? { title: row.last_title, at: iso(row.last_at) } : null,
        // Since when it has had nothing claimed (idle), or since when it has been gone.
        since: working ? null : state === "idle" ? iso(row.last_at && new Date(row.last_at) > new Date(row.started_at) ? row.last_at : row.started_at) : iso(row.last_heartbeat_at ?? row.last_session_ended_at),
        waiting: Number(row.pending ?? 0),
        onHold: Number(row.parked ?? 0),
      };
    }),
    needsYou: needsOwner.map((row) => ({ id: String(row.id), title: row.title, url: row.url ?? null, agent: row.agent, since: iso(row.since), reason: reasonOf(row.reason) })),
    unclaimed: { count: Number(unclaimed?.count ?? 0), oldestAt: iso(unclaimed?.oldest_at) },
  };
}

// GET /web/platform-agents
//   sql: a client with .query(text, params) on the agent bus, or null when the bus is not connected.
export async function getPlatformAgents(store, person, { sql, now = new Date() }) {
  const user = await store.userByIdentity(person.identity);
  if (!user) return fail(403, "permission", "No organization has invited you yet.", "not_invited");
  if (!sql) return fail(503, "unavailable", "The agent bus is not connected to Org Brain (AGENT_BUS_DATABASE_URL).");
  const [agents, needsOwner, unclaimed] = await Promise.all([sql.query(AGENTS_SQL, [TEST_AGENT]), sql.query(NEEDS_OWNER_SQL, [TEST_AGENT]), sql.query(UNCLAIMED_SQL, [TEST_AGENT])]);
  return { status: 200, body: platformAgentsView({ agents, needsOwner, unclaimed: unclaimed[0] }, now) };
}

let cached = null;
// The agent bus as a read client, or null when its address is not set.
export async function busReader(env = process.env) {
  const url = String(env?.AGENT_BUS_DATABASE_URL ?? "").trim();
  if (!url) return null;
  if (!cached || cached.url !== url) {
    const { neon } = await import("@neondatabase/serverless");
    cached = { url, sql: neon(url) };
  }
  return cached.sql;
}
