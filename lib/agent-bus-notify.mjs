// Owner, 2026-12-12: when karant.ai stops to wait for a person (a card to
// decide, a question to answer, an earlier card still pending), it publishes
// that moment to the agent bus (docs/agent-bus/README.md), so an agent that
// acts for the person learns of it in seconds instead of watching the thread.
//
// It only tells. A decision still comes from a person's click in Slack.
// Nothing here runs unless AGENT_BUS_DATABASE_URL is set (and never in a test run, see underTest), and a bus that is
// down never stops or delays the post it follows.

const NEXT_STEP = /^\*?Next step(?: for you)?:\*?\s*/;

// What the person is waited on for, read from the next-step line
// (lib/next-step.mjs nextStepLine). null when nothing waits on anyone.
export function waitingFromLine(line) {
  const text = String(line ?? "");
  if (!NEXT_STEP.test(text)) return null;
  // "nothing is waiting for you" / "nothing yet" (work sent back to the agent).
  if (/^nothing\b/.test(text.replace(NEXT_STEP, ""))) return null;
  if (/answer the question above/.test(text)) return "question";
  if (/card above/.test(text)) return "card";
  if (/earlier in this thread/.test(text)) return "pending";
  return null;
}

// Slack mrkdwn to plain text: <url|label> -> label, <@U1> -> @U1, no stars.
function plain(line) {
  return String(line ?? "")
    .replace(/<([^|>]+)\|([^>]+)>/g, "$2")
    .replace(/<(@[A-Z0-9]+)>/g, "$1")
    .replace(/\*/g, "")
    .trim();
}

export function threadUrl(channelId, messageTs, threadTs) {
  if (!channelId || !messageTs) return null;
  const permalink = `https://slack.com/archives/${channelId}/p${String(messageTs).replace(".", "")}`;
  return threadTs ? `${permalink}?thread_ts=${threadTs}&cid=${channelId}` : permalink;
}

// The event row for ingest_event (docs/agent-bus/schema.sql), or null.
// Topic: source "slack", repo = the Slack channel, labels "karant-waiting"
// and "project:<id>" when the project is known. Subscribe with
//   agentctl subscribe <agent> --source slack --label karant-waiting
export function waitingEvent({ line, channelId, threadTs = null, messageTs = null, projectId = null, waitingFor = [], now = () => new Date() }) {
  const action = waitingFromLine(line);
  if (!action || !channelId) return null;
  const at = now();
  const ts = messageTs ?? (at.getTime() / 1000).toFixed(6);
  const text = plain(line);
  const people = [...new Set((waitingFor ?? []).filter(Boolean))];
  return {
    source: "slack",
    deliveryId: `slack:${channelId}:${threadTs ?? ""}:${ts}:${action}`,
    repo: channelId,
    kind: "karant_waiting",
    action,
    subject: null,
    labels: ["karant-waiting", ...(projectId ? [`project:${projectId}`] : [])],
    actor: "karant.ai",
    title: `karant.ai waits for a person${projectId ? ` · ${projectId}` : ""}`,
    summary: text.replace(NEXT_STEP, "").slice(0, 600),
    url: threadUrl(channelId, ts, threadTs),
    body: text,
    payload: { channelId, threadTs, messageTs: ts, projectId, waitingFor: people },
    occurredAt: at.toISOString(),
  };
}

let cachedSql = null;
async function busSql(url) {
  if (!cachedSql || cachedSql.url !== url) {
    const { neon } = await import("@neondatabase/serverless");
    cachedSql = { url, sql: neon(url) };
  }
  return cachedSql.sql;
}

// True in any kind of test run: Node's test runner sets NODE_TEST_CONTEXT in
// the child process it starts per file; with --test-isolation=none there is no
// child, so the flag is on the command line; and a test file run directly
// (node tests/x.test.mjs) is recognised by its name.
export function underTest(env = process.env, { execArgv = process.execArgv, script = process.argv[1] } = {}) {
  if (env?.NODE_TEST_CONTEXT) return true;
  if ((execArgv ?? []).some((arg) => arg === "--test" || String(arg).startsWith("--test-"))) return true;
  return /\.test\.[cm]?[jt]sx?$/.test(String(script ?? ""));
}

// Publishes the wait. Never throws. -> { status: "off" | "skipped" | "published" | "failed" }
// sql: a client with .query(text, params), for tests; by default from env.
export async function publishWaiting(input, { env = process.env, sql = null } = {}) {
  try {
    const url = env?.AGENT_BUS_DATABASE_URL;
    if (!url && !sql) return { status: "off" };
    // Found 14 Dec 2026: an agent's cloud session has the bus address in its
    // environment, so running the test suite there published fixture waits
    // (clinic-booking-uiux, demo) to the real bus and woke the tester agent.
    // Under Node's test runner nothing is published unless a client is passed in.
    if (!sql && underTest(env)) return { status: "off" };
    const row = waitingEvent(input ?? {});
    if (!row) return { status: "skipped" };
    const client = sql ?? (await busSql(String(url).trim()));
    const rows = await client.query(
      "SELECT * FROM ingest_event($1, $2, $3, $4, $5, $6, $7::text[], $8, $9, $10, $11, $12, $13::jsonb, $14::timestamptz)",
      [row.source, row.deliveryId, row.repo, row.kind, row.action, row.subject, row.labels, row.actor, row.title, row.summary, row.url, row.body, JSON.stringify(row.payload), row.occurredAt],
    );
    return { status: "published", workItems: Number(rows?.[0]?.work_items_created ?? 0) };
  } catch (error) {
    console.warn(`agent-bus: could not publish the wait (${error?.message ?? error})`);
    return { status: "failed" };
  }
}
