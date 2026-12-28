// The agentctl commands from start to finish: main() runs against the agent
// bus's own schema (docs/agent-bus/schema.sql) in PGlite. The Neon driver is
// the real one; only its HTTP call is answered here, so nothing leaves this
// process. Each Claude session is a value of AGENTCTL_CLAUDE_SESSION, and the
// local state lives in a temporary folder.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, describe, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { neonConfig } from "@neondatabase/serverless";
import { githubEventToRow, githubLetter, handoffText, listEnvUpdates, main, parseArgs } from "../scripts/agentctl.mjs";

const UNDERSTOOD = "The shop walkthrough stands at step 3; next I press Approve.";
let pg;
let stateDir;
const q = async (text, params = []) => (await pg.query(text, params)).rows;

// Answers one Neon HTTP query from PGlite, with every value as Postgres text.
async function answerFromPglite(_url, { body }) {
  const { query, params } = JSON.parse(body);
  try {
    const { resultFields } = await pg.describeQuery(query);
    const parsers = Object.fromEntries(resultFields.map((field) => [field.dataTypeID, (value) => value]));
    const result = await pg.query(query, params, { rowMode: "array", parsers });
    return Response.json({ command: "", rowCount: result.rows.length, fields: result.fields, rows: result.rows });
  } catch (error) {
    return Response.json({ message: error.message, code: error.code }, { status: 400 });
  }
}

// Runs one command as a Claude session -> { code, out }; a refusal rejects.
async function run(claudeSession, ...argv) {
  process.env.AGENTCTL_CLAUDE_SESSION = claudeSession;
  const lines = [];
  const log = console.log;
  console.log = (line) => lines.push(String(line));
  try {
    const code = await main(argv);
    return { code, out: lines.join("\n") };
  } finally {
    console.log = log;
    process.exitCode = undefined;
  }
}
const runJson = async (...args) => JSON.parse((await run(...args)).out);
const itemsOf = (name) => q("SELECT w.id::int, w.status, w.title FROM work_items w JOIN agents a ON a.id = w.agent_id WHERE a.name = $1 ORDER BY w.id", [name]);
const addWork = async (name, title) => Number((await runJson("admin", "work-add", name, "--title", title)).id);

describe("commands against the agent bus schema", () => {
  before(async () => {
    for (const name of ["AGENTCTL_AGENT", "CLAUDE_CODE_SESSION_ID", "CLAUDE_SESSION_ID", "CLAUDE_CODE_REMOTE_SESSION_ID", "CLAUDE_ENV_FILE"]) delete process.env[name];
    process.env.AGENT_BUS_DATABASE_URL = "postgresql://test:test@bus.invalid/agent_bus";
    neonConfig.fetchFunction = answerFromPglite;
    pg = new PGlite();
    await pg.exec("create role agent_bus_app nologin");
    await pg.exec(readFileSync(new URL("../docs/agent-bus/schema.sql", import.meta.url), "utf8"));
  });
  after(async () => {
    await pg.close();
  });
  beforeEach(async () => {
    stateDir = mkdtempSync(join(tmpdir(), "agentctl-"));
    process.env.AGENTCTL_STATE_DIR = stateDir;
    await pg.exec("TRUNCATE agents, events, workflow_runs CASCADE");
    // An earlier session gives each platform agent its human name; without one the schema file picks a random name.
    for (const [name, called, role] of [["pia", "Pia", "tester"], ["hugo", "Hugo", "engineer"]]) {
      await q("INSERT INTO agents (name, role) VALUES ($1, $2)", [name, role]);
      await q("INSERT INTO agent_sessions (agent_id, claude_session_id, name, started_at, ended_at) SELECT id, 'earlier-' || name, $2, now() - interval '1 day', now() - interval '1 day' FROM agents WHERE name = $1", [name, called]);
      await run(`s-${name}`, "join", name);
    }
  });
  afterEach(() => {
    rmSync(stateDir, { recursive: true, force: true });
  });

  test("join: a new name without a role, a malformed name and no name at all are refused, and nothing is registered", async () => {
    await assert.rejects(run("s-new", "join", "mei"), /Agent mei is new\. Pass --role/);
    await assert.rejects(run("s-new", "join", "../mei", "--role", "x"), /Usage: agentctl join/);
    await assert.rejects(run("s-new", "join"), /A new agent needs a role/);
    assert.deepEqual(await q("SELECT name FROM agents ORDER BY name"), [{ name: "hugo" }, { name: "pia" }]);
  });

  test("join: a live platform agent is not taken over without --force; with it the old session is locked out", async () => {
    const id = await addWork("pia", "card");
    await run("s-pia", "claim");
    await assert.rejects(run("s-other", "join", "pia"), /already has a live session/);
    assert.equal((await runJson("s-pia", "heartbeat")).claimed, 1, "the refused join changed nothing");

    const oldState = readFileSync(join(stateDir, "pia.json"), "utf8");
    await run("s-other", "join", "pia", "--force");
    assert.deepEqual((await runJson("s-other", "mine")).map((item) => Number(item.id)), [id], "claimed work moves with the platform agent");
    // The old session on its own machine still holds its old state file.
    writeFileSync(join(stateDir, "pia.json"), oldState);
    await assert.rejects(run("s-pia", "done", String(id), "finished"), /is not live/);
    assert.equal((await itemsOf("pia"))[0].status, "claimed");
  });

  test("join again with a new role keeps the responsibilities and the marker", async () => {
    await run("s-pia", "join", "pia", "--responsibilities", "Walkthroughs.");
    await run("s-pia", "join", "PIA", "--role", "reviewer");
    assert.deepEqual(await q("SELECT role, responsibilities, self_marker FROM agents WHERE name = 'pia'"), [{ role: "reviewer", responsibilities: "Walkthroughs.", self_marker: "<!-- agent:pia -->" }]);
  });

  test("which platform agent: --agent wins, then the session's binding; an unbound session with several to choose from is refused", async () => {
    assert.equal((await runJson("s-pia", "whoami")).agent, "pia");
    assert.equal((await runJson("s-pia", "whoami", "--agent", "hugo")).agent, "hugo");
    await assert.rejects(run("s-unbound", "whoami"), /Which agent\?/);
    await assert.rejects(run("s-unbound", "whoami", "--agent", "zane"), /No session for agent zane on this machine/);
  });

  test("work items: claimed in order, one session cannot finish another's, and a finished item cannot be finished again", async () => {
    const first = await addWork("pia", "first");
    const second = await addWork("pia", "second");
    assert.equal(Number((await runJson("s-pia", "claim")).id), first);
    await assert.rejects(run("s-hugo", "done", String(first), "mine now"), /is not claimed by session/);
    await assert.rejects(run("s-pia", "done", String(second), "not taken yet"), /is not claimed by session/);
    assert.deepEqual(await runJson("s-pia", "done", String(first), "all", "good"), { id: String(first), status: "done", result: "all good" });
    await assert.rejects(run("s-pia", "done", String(first), "again"), /is not claimed by session/);
    await run("s-pia", "claim");
    assert.equal((await runJson("s-pia", "release", String(second), "not now")).status, "pending");
    assert.equal(Number((await runJson("s-pia", "claim")).id), second, "a released item can be claimed again");
    assert.equal((await run("s-hugo", "claim")).out, "none");
  });

  test("work items: a bad id or a missing note is refused before anything is written", async () => {
    const id = await addWork("pia", "card");
    await run("s-pia", "claim");
    for (const bad of ["0", "-1", "1.5", "x"]) await assert.rejects(run("s-pia", "done", bad, "note"), /Give the work item id first/, bad);
    await assert.rejects(run("s-pia", "done"), /Give the work item id first/);
    await assert.rejects(run("s-pia", "done", String(id)), /Give the result after the id/);
    await assert.rejects(run("s-pia", "fail", String(id), " "), /Give the reason after the id/);
    await assert.rejects(run("s-pia", "progress", String(id)), /Give the note after the id/);
    assert.deepEqual(await itemsOf("pia"), [{ id, status: "claimed", title: "card" }]);
  });

  test("park: the item leaves the queue with its reason, and only its own platform agent can take it off hold", async () => {
    const id = await addWork("pia", "card");
    await run("s-pia", "park", String(id), "waits", "for", "the", "card", "--owner");
    assert.equal((await run("s-pia", "claim")).out, "none");
    const [parked] = await runJson("s-pia", "parked");
    assert.deepEqual([Number(parked.id), parked.why], [id, "parked: waits for the card"]);
    assert.deepEqual(await q("SELECT progress -> -1 ->> 'waits_for' AS waits_for FROM work_items WHERE id = $1", [id]), [{ waits_for: "owner" }]);
    await assert.rejects(run("s-hugo", "unpark", String(id)), /is not parked in your queue/);
    await run("s-pia", "unpark", String(id));
    assert.deepEqual(await runJson("s-pia", "parked"), []);
    assert.equal(Number((await runJson("s-pia", "claim")).id), id);
  });

  test("send: the recipient gets the whole text, and the summary only where it says it all", async () => {
    const long = `${"word ".repeat(200)}end`;
    const sent = await runJson("s-pia", "send", "Hugo", long, "--tag", "a, b");
    assert.equal(sent.sent, "hugo");
    assert.deepEqual(sent.tags, ["a", "b"]);
    assert.equal(sent.delivered, 1);
    const got = await runJson("s-hugo", "claim");
    assert.equal(got.body, long);
    assert.equal(got.summary.length, 600);
    await run("s-pia", "send", "hugo", "short");
    assert.equal("body" in (await runJson("s-hugo", "claim")), false);
  });

  test("send: an unknown recipient, no text or a malformed GitHub target sends nothing", async () => {
    await assert.rejects(run("s-pia", "send", "nobody", "hello"), /No agent is named or called "nobody"/);
    await assert.rejects(run("s-pia", "send", "hugo"), /Usage: agentctl send/);
    await assert.rejects(run("s-pia", "send", "hugo", "text", "--github", "shop#7"), /--github <owner\/repo>#/);
    await assert.rejects(run("s-pia", "send", "text", "--role", "engineer", "--github", "acme/shop#7"), /--github <owner\/repo>#/);
    assert.deepEqual(await q("SELECT id FROM events"), []);
  });

  test("send --github: a session that no longer runs the platform agent posts nothing", async () => {
    // The only gh on PATH is a fake that reads the letter, writes down the call and posts nothing.
    const calls = join(stateDir, "gh-calls");
    writeFileSync(join(stateDir, "gh"), `#!/bin/sh\nwhile read -r line; do :; done\necho "$2" >> '${calls}'\n`, { mode: 0o755 });
    const path = process.env.PATH;
    process.env.PATH = stateDir;
    try {
      const send = () => run("s-pia", "send", "hugo", "text", "--github", "acme/shop#7");
      await assert.rejects(send(), /was not posted to acme\/shop#7: gh gave no link/);
      assert.equal(readFileSync(calls, "utf8"), "repos/acme/shop/issues/7/comments\n", "a live session reaches the fake gh");
      rmSync(calls);
      await q("UPDATE agent_sessions SET ended_at = now(), end_reason = 'replaced'");
      await assert.rejects(send(), /no longer runs agent "pia": nothing was posted/);
      assert.equal(existsSync(calls), false, "gh was not called");
    } finally {
      process.env.PATH = path;
    }
  });

  test("send --role: everyone with the role gets it except the sender", async () => {
    await run("s-mei", "join", "mei", "--role", "tester");
    const sent = await runJson("s-pia", "send", "--role", "tester", "hello");
    assert.deepEqual([sent.sent, sent.delivered], ["role tester", 1]);
    assert.equal((await itemsOf("mei")).length, 1);
    assert.deepEqual(await itemsOf("pia"), []);
    assert.deepEqual(await itemsOf("hugo"), []);
  });

  test("request: a missing rule, text or recipient, an impossible quorum and an unreadable time are refused", async () => {
    await assert.rejects(run("s-pia", "request", "please", "--to", "hugo"), /Usage: agentctl request/);
    await assert.rejects(run("s-pia", "request", "please", "--to", "hugo", "--rule", "most"), /Usage: agentctl request/);
    await assert.rejects(run("s-pia", "request", "please", "--rule", "all"), /Usage: agentctl request/);
    await assert.rejects(run("s-pia", "request", "--to", "hugo", "--rule", "all"), /Usage: agentctl request/);
    await assert.rejects(run("s-pia", "request", "please", "--to", "hugo,nobody", "--rule", "all"), /"nobody"/);
    await assert.rejects(run("s-pia", "request", "please", "--to", "pia", "--rule", "all"), /at least one recipient other than yourself/);
    await assert.rejects(run("s-pia", "request", "please", "--to", "hugo", "--rule", "quorum", "--n", "2"), /between 1 and 1/);
    await assert.rejects(run("s-pia", "request", "please", "--to", "hugo", "--rule", "all", "--within", "soon"), /Cannot read "soon"/);
    assert.deepEqual(await q("SELECT id FROM events"), []);
  });

  test("request: the word after --ack stays part of the text", async () => {
    await run("s-pia", "request", "--to", "hugo", "--rule", "any", "--ack", "labels", "changed");
    assert.deepEqual(await q("SELECT title, body FROM events"), [{ title: "Announcement from Pia: labels changed", body: "labels changed" }]);
  });

  test("announce: a short acknowledgement is refused; a full one satisfies the request and the sender is told", async () => {
    await run("s-pia", "announce", "--to", "Hugo", "The label is now slack-redesign.");
    const item = await runJson("s-hugo", "claim");
    assert.equal(item.kind, "ack");
    assert.match(item.how_to_finish, new RegExp(`done ${item.id} `));
    await assert.rejects(run("s-hugo", "done", String(item.id), "ok"), /needs an acknowledgement/);
    assert.match((await run("s-pia", "requests", "--open")).out, /- hugo: has taken it/);
    const answer = "I will tag redesign work with slack-redesign from now on.";
    await run("s-hugo", "done", String(item.id), answer);
    assert.equal((await run("s-pia", "requests", "--open")).out, "No requests.");
    assert.ok((await run("s-pia", "requests")).out.includes(`- hugo: responded: ${answer}`));
    assert.equal((await itemsOf("pia")).length, 1, "one report to the sender");
  });

  test("subscribe and publish: only a matching tag delivers, and unsubscribing twice is refused", async () => {
    await assert.rejects(run("s-pia", "subscribe", "hugo", "--tag"), /Usage: agentctl subscribe/);
    await assert.rejects(run("s-pia", "subscribe", "nobody", "--tag", "x"), /Unknown agent nobody/);
    await run("s-hugo", "subscribe", "hugo", "--tag", "evidence", "--source", "agent");
    await assert.rejects(run("s-pia", "publish", "--tag", "evidence"), /Usage: agentctl publish/);
    await assert.rejects(run("s-pia", "publish", "--tag", " , ", "--title", "T"), /Usage: agentctl publish/);
    assert.equal((await runJson("s-pia", "publish", "--tag", "other", "--title", "T")).delivered, 0);
    assert.equal((await runJson("s-pia", "publish", "--tag", "evidence", "--title", "T")).delivered, 1);
    assert.equal((await runJson("s-hugo", "unsubscribe", "hugo", "--tag", "evidence")).unsubscribed.length, 1);
    await assert.rejects(run("s-hugo", "unsubscribe", "hugo", "--tag", "evidence"), /no active subscription to "evidence"/);
    assert.equal((await runJson("s-pia", "publish", "--tag", "evidence", "--title", "T")).delivered, 0);
  });

  test("ingest-github: a comment is delivered once, however often the workflow runs", async () => {
    await run("s-hugo", "subscribe", "hugo", "--tag", "shop", "--repo", "acme/shop");
    const file = join(stateDir, "event.payload");
    const comment = { id: 9, body: "please look", html_url: "https://github.com/acme/shop/issues/7#c9", user: { login: "someone" }, updated_at: "2026-12-20T10:00:00Z" };
    writeFileSync(file, JSON.stringify({ action: "created", repository: { full_name: "acme/shop" }, issue: { number: 7, title: "Shop", state: "open", labels: ["shop"] }, comment }));
    const ingest = () => runJson("ci", "ingest-github", "--event-name", "issue_comment", "--event-path", file);
    assert.equal((await ingest()).workItemsCreated, 1);
    assert.equal((await ingest()).workItemsCreated, 0);
    assert.equal((await itemsOf("hugo")).length, 1);
    assert.equal((await run("ci", "ingest-github", "--event-name", "push", "--event-path", file)).out, "ignored push");
  });

  test("handoff: the successor must restate the task, and the old session stays in charge while it is a candidate", async () => {
    await assert.rejects(run("s-pia", "handoff"), /Usage: agentctl handoff --task/);
    await assert.rejects(run("s-next", "takeover", "pia"), /No handoff is waiting for an agent named or called "pia"/);
    await run("s-pia", "handoff", "--task", "Shop walkthrough");
    assert.match((await run("s-next", "takeover", "Pia")).out, /Current task: Shop walkthrough/);
    await assert.rejects(run("s-next", "takeover", "pia", "--accept"), /Restate the handoff first/);
    await assert.rejects(run("s-next", "takeover", "pia", "--accept", "--understood", "x".repeat(39)), /Restate the handoff first/);
    await assert.rejects(run("s-hugo", "takeover", "pia", "--accept", "--understood", UNDERSTOOD), /already operates agent hugo/);

    const before = readFileSync(join(stateDir, "pia.json"), "utf8");
    await run("s-next", "takeover", "pia", "--accept", "--understood", UNDERSTOOD);
    const candidate = JSON.parse(readFileSync(join(stateDir, "pia.json"), "utf8"));
    assert.equal(candidate.claudeSessionId, "s-next");
    assert.equal("session" in candidate, false, "a candidate holds no bus session yet");
    writeFileSync(join(stateDir, "pia.json"), before);
    assert.equal((await runJson("s-pia", "heartbeat")).pending, 0, "the old session is still accepted");
    await assert.rejects(run("s-late", "takeover", "pia", "--accept", "--understood", UNDERSTOOD), /another session is already the candidate/);
  });

  test("watch: a candidate whose handoff was replaced by a new one stops with code 2 and forgets its state", async () => {
    await run("s-pia", "handoff", "--task", "Shop walkthrough");
    await run("s-next", "takeover", "pia", "--accept", "--understood", UNDERSTOOD);
    await q("UPDATE handoffs SET status = 'cancelled'");
    const { code, out } = await run("s-next", "watch", "--agent", "pia", "--minutes", "1");
    assert.equal(code, 2);
    assert.match(out, /did not go through .*does not operate the agent/);
    assert.equal(existsSync(join(stateDir, "pia.json")), false);
  });

  test("watch: waiting work ends it at once and the item stays in the queue", async () => {
    await addWork("pia", "card");
    const { code, out } = await run("s-pia", "watch", "--minutes", "1");
    assert.equal(code, 0);
    assert.match(out, /^agent-bus: pia has 1 item\(s\) waiting/);
    assert.equal((await itemsOf("pia"))[0].status, "pending");
  });

  test("watch and alarm: an ended session is told why, and the watch ends with code 2", async () => {
    await q("UPDATE agent_sessions SET ended_at = now(), end_reason = 'lost'");
    const { code, out } = await run("s-pia", "watch", "--minutes", "1");
    assert.equal(code, 2);
    assert.match(out, /marked this session of "pia" as lost/);
    assert.match((await run("s-pia", "alarm")).out, /marked this session of "pia" as lost/);
  });

  test("prompt hook: new work is announced once, and a replaced session is told to stop", async () => {
    const hook = () => run("s-pia", "hook", "prompt", "--input", '{"session_id":"s-pia"}');
    await addWork("pia", "card");
    assert.equal((await hook()).out, "agent-bus: pia has 1 pending work item(s) (agentctl claim)");
    assert.equal((await hook()).out, "");
    await run("s-other", "join", "pia", "--force");
    const { code, out } = await hook();
    assert.equal(code, 0);
    assert.match(out, /^agent-bus: replaced\./);
  });

  test("session-start hook: a session bound to a platform agent that is live elsewhere does not attach to it", async () => {
    await run("s-other", "join", "pia", "--force");
    const { code, out } = await run("s-pia", "hook", "session-start", "--input", '{"session_id":"s-pia"}');
    assert.equal(code, 0);
    assert.match(out, /agent "pia" is live in another session, so this session did not attach/);
    assert.equal((await runJson("s-other", "whoami", "--agent", "pia")).claudeSessionId, "s-other");
    assert.equal((await runJson("s-other", "heartbeat", "--agent", "pia")).pending, 0);
  });

  test("runs: steps pass in order only, a failed step ends the run, and waiting for it reports code 3", async () => {
    await assert.rejects(run("s-pia", "run-start", "ship", "--subject", "shop"), /Usage: agentctl run-start/);
    assert.match((await run("s-pia", "run-start", "ship", "--subject", "shop", "--steps", "build, deploy")).out, /0\/2 steps passed[\s\S]*now: 1\/2 step: build/);
    const step = (...args) => run("s-pia", "run-step", "ship", "--subject", "shop", "--step", ...args);
    await assert.rejects(step("deploy"), /the next step is 1\/2 step: build, not deploy/);
    assert.match((await step("build")).out, /1\/2 steps passed/);
    assert.equal((await run("s-hugo", "run-wait", "ship", "--subject", "shop", "--step", "build")).code, 0);
    await assert.rejects(run("s-hugo", "run-wait", "ship", "--subject", "shop", "--step", "test"), /has no step "test"/);
    await assert.rejects(run("s-hugo", "run-wait", "ship", "--subject", "shop", "--step", "3"), /has no step "3"/);
    await step("deploy", "--failed", "--detail", "timeout");
    const waited = await run("s-hugo", "run-wait", "ship", "--subject", "shop");
    assert.equal(waited.code, 3);
    assert.match(waited.out, /Not reached\. The run is failed\./);
  });

  test("end: the session is closed and its local state removed", async () => {
    await run("s-pia", "end");
    assert.equal(existsSync(join(stateDir, "pia.json")), false);
    assert.deepEqual(await q("SELECT count(*)::int AS live FROM agent_sessions s JOIN agents a ON a.id = s.agent_id WHERE a.name = 'pia' AND s.ended_at IS NULL"), [{ live: 0 }]);
    await assert.rejects(run("s-pia", "heartbeat"), /No session for agent pia on this machine/);
  });
});

test("parseArgs: an inline value keeps its equals signs and may be empty", () => {
  assert.deepEqual(parseArgs(["x", "--url=https://a.b/?c=d", "--note="]).options, { url: "https://a.b/?c=d", note: "" });
});

test("githubEventToRow: a removed label is summarised as removed, and missing fields become null", () => {
  const row = githubEventToRow("issues", { action: "unlabeled", repository: { full_name: "o/r" }, issue: { id: 1, number: 2 }, label: { name: "x" } });
  assert.equal(row.summary, "label x removed");
  assert.deepEqual([row.title, row.labels, row.actor, row.url, row.body, row.occurredAt], ["#2", [], null, null, "", null]);
});

test("githubLetter: without a footer the sender's own marker goes at the end", () => {
  assert.equal(githubLetter({ to: "a", from: "b", body: "Hi.", ownMarker: "<!-- m -->", sign: (text) => text }), "To: A\nFrom: B\n\nHi.\n<!-- m -->");
});

test("handoffText: an empty payload still reads as a handoff with nothing open", () => {
  assert.equal(
    handoffText({ id: "h", status: "prepared", payload: { agent: { name: "pia", role: "tester" } } }),
    'Handoff h (prepared) for agent "pia" (role: tester).\nFrom session unknown on unknown host.\nCurrent task: (not given)\nWork items: none open.\nEvent subscriptions: none.',
  );
});

test("listEnvUpdates: a checkout without the folder has no updates", () => {
  assert.deepEqual(listEnvUpdates(join(tmpdir(), "agentctl-no-such-checkout")), []);
});
