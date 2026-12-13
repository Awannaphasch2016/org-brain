import assert from "node:assert/strict";
import { test } from "node:test";
import { agentMessageRow, ensureDriver, INSTALL_STEPS, githubEventToRow, handoffBrief, handoffText, main, noAgentContext, parseArgs, runText, selfMarker, sessionContext, stepLabel, stepLine, truncate, watchNotices } from "./agentctl.mjs";

const repository = { full_name: "Awannaphasch2016/org-brain" };
const issue = {
  id: 9001,
  number: 512,
  title: "Walkthrough 8",
  state: "open",
  body: "issue body",
  html_url: "https://github.com/Awannaphasch2016/org-brain/issues/512",
  labels: [{ name: "Slack-user" }, { name: "walkthrough" }],
  updated_at: "2026-12-12T15:00:00Z",
  user: { login: "owner" },
};

test("parseArgs reads the command, positionals and options", () => {
  assert.deepEqual(parseArgs(["progress", "7", "pressed", "Approve", "--agent", "slack-user", "--force"]), {
    command: "progress",
    args: ["7", "pressed", "Approve"],
    options: { agent: "slack-user", force: true },
  });
  assert.deepEqual(parseArgs(["subscribe", "x", "--label=Slack-user"]).options, { label: "Slack-user" });
});

test("truncate collapses whitespace and caps the length", () => {
  assert.equal(truncate("  a \n\n b  "), "a b");
  assert.equal(truncate("abcdef", 4), "abc…");
  assert.equal(truncate(null), "");
});

test("an issue comment becomes one event row with the issue's labels", () => {
  const row = githubEventToRow("issue_comment", {
    action: "created",
    repository,
    issue,
    comment: { id: 77, body: "Letter: press **Approve**.\n<!-- karant-engineer -->", html_url: "https://github.com/x#c77", user: { login: "eng" }, created_at: "2026-12-12T15:01:00Z", updated_at: "2026-12-12T15:01:00Z" },
    sender: { login: "eng" },
  });
  assert.equal(row.kind, "issue_comment");
  assert.equal(row.action, "created");
  assert.equal(row.repo, "Awannaphasch2016/org-brain");
  assert.equal(row.subject, 512);
  assert.deepEqual(row.labels, ["Slack-user", "walkthrough"]);
  assert.equal(row.actor, "eng");
  assert.equal(row.title, "#512 Walkthrough 8");
  assert.equal(row.url, "https://github.com/x#c77");
  assert.match(row.body, /karant-engineer/);
  assert.equal(row.deliveryId, "gh:Awannaphasch2016/org-brain:comment:77:created:2026-12-12T15:01:00Z");
});

test("the delivery id is stable for the same payload and differs after an edit", () => {
  const payload = { action: "edited", repository, issue, comment: { id: 77, body: "x", updated_at: "2026-12-12T15:02:00Z" } };
  const first = githubEventToRow("issue_comment", payload).deliveryId;
  assert.equal(githubEventToRow("issue_comment", payload).deliveryId, first);
  const edited = githubEventToRow("issue_comment", { ...payload, comment: { ...payload.comment, updated_at: "2026-12-12T15:03:00Z" } }).deliveryId;
  assert.notEqual(edited, first);
});

test("a label added to an issue is summarised as such", () => {
  const row = githubEventToRow("issues", { action: "labeled", repository, issue, label: { name: "Slack-user" }, sender: { login: "owner" } });
  assert.equal(row.kind, "issues");
  assert.equal(row.summary, "label Slack-user added");
  assert.equal(row.deliveryId, "gh:Awannaphasch2016/org-brain:issue:9001:labeled:Slack-user:2026-12-12T15:00:00Z");
});

test("events without an issue, or of other kinds, are ignored", () => {
  assert.equal(githubEventToRow("push", { repository }), null);
  assert.equal(githubEventToRow("issues", { action: "opened", repository }), null);
});

test("help needs no database", async () => {
  assert.equal(await main(["--help"]), 0);
  assert.equal(await main(["no-such-command"]), 1);
});

test("watchNotices: announces only counts above what it last announced", () => {
  const first = watchNotices("a", { claimed: 1, pending: 1 }, {});
  assert.equal(first.lines.length, 2);
  assert.deepEqual(first.seen, { claimed: 1, pending: 1 });
  assert.deepEqual(watchNotices("a", { claimed: 1, pending: 1 }, first.seen).lines, []);
  assert.match(watchNotices("a", { claimed: 1, pending: 2 }, first.seen).lines[0], /2 pending/);
  const drained = watchNotices("a", { claimed: 0, pending: 0 }, first.seen);
  assert.deepEqual(drained.lines, []);
  assert.match(watchNotices("a", { claimed: 0, pending: 1 }, drained.seen).lines[0], /1 pending/);
});

test("an agent marks its own posts", () => {
  assert.equal(selfMarker("slack-user"), "<!-- agent:slack-user -->");
});

test("agentMessageRow: direct and role messages carry the sender's marker", () => {
  const now = new Date("2026-12-13T00:00:00Z");
  const direct = agentMessageRow({ from: "a", to: "b", text: "hello", id: "1", now });
  assert.equal(direct.source, "agent");
  assert.deepEqual(direct.labels, []);
  assert.deepEqual(agentMessageRow({ from: "a", to: "b", tags: ["srs-review", " srs-review", "walkthrough"], text: "x", id: "9", now }).labels, ["srs-review", "walkthrough"]);
  assert.equal(direct.action, "direct");
  assert.equal(direct.deliveryId, "agent:a:1");
  assert.match(direct.body, /<!-- agent:a -->$/);
  assert.equal(direct.occurredAt, "2026-12-13T00:00:00.000Z");
  const role = agentMessageRow({ from: "a", toRole: "tester", text: "all", id: "2", now });
  assert.deepEqual(role.labels, []);
  assert.equal(role.payload.toRole, "tester");
  assert.equal(role.action, "broadcast");
});

test("session context: who the session is, or how to become an agent", () => {
  const known = sessionContext({ agent: { name: "slack-user", role: "tester", responsibilities: "Walkthroughs.", self_marker: "<!-- slack-user -->" }, counts: { pending: 2, claimed: 1 } });
  assert.match(known, /agent "slack-user" \(role: tester\)\. Responsibilities: Walkthroughs\./);
  assert.match(known, /2 pending, 1 claimed/);
  assert.match(known, /<!-- slack-user -->/);
  const unknown = noAgentContext([{ name: "slack-user", role: "tester", live: true, responsibilities: null }]);
  assert.match(unknown, /ask the person which agent this session is/);
  assert.match(unknown, /slack-user \(tester\), live in another session/);
  assert.match(noAgentContext([]), /No agents are registered yet/);
});

test("hook commands never fail the session", async () => {
  const saved = process.env.AGENT_BUS_DATABASE_URL;
  delete process.env.AGENT_BUS_DATABASE_URL;
  const lines = [];
  const log = console.log;
  console.log = (line) => lines.push(String(line));
  try {
    assert.equal(await main(["hook", "prompt", "--input", "{}"]), 0);
    assert.equal(await main(["hook", "session-start", "--input", "{\"session_id\":\"t\"}"]), 0);
  } finally {
    console.log = log;
    if (saved !== undefined) process.env.AGENT_BUS_DATABASE_URL = saved;
  }
  assert.match(lines.join("\n"), /not configured here/);
});

test("ensureDriver: installs only when the driver is missing, and falls back", () => {
  const calls = [];
  assert.equal(ensureDriver({ present: () => true, run: () => { calls.push("x"); return 0; } }), "present");
  assert.equal(calls.length, 0);
  let installed = false;
  const run = (command) => { calls.push(command); if (command === "npm") installed = true; return command === "npm" ? 0 : 1; };
  assert.equal(ensureDriver({ present: () => installed, run }), "installed");
  assert.deepEqual(calls, INSTALL_STEPS.map(([command]) => command));
  assert.equal(ensureDriver({ present: () => false, run: () => 1 }), "missing");
});

test("session context says what the session is called", () => {
  const text = sessionContext({ agent: { name: "slack-user", role: "tester" }, counts: {}, session: { id: "b02c", name: "Pia" } });
  assert.match(text, /This session is called Pia \(session id b02c\)\./);
  assert.doesNotMatch(sessionContext({ agent: { name: "a", role: "r" }, counts: {} }), /This session is called/);
});

test("agentMessageRow names the sender the way a person calls it", () => {
  const row = agentMessageRow({ from: "slack-user", fromCalled: "Pia", to: "dispatcher", text: "hi", id: "3", now: new Date("2026-12-13T00:00:00Z") });
  assert.equal(row.title, "Message from Pia (slack-user)");
  assert.equal(row.payload.fromCalled, "Pia");
  assert.equal(row.actor, "slack-user");
});

test("handoff text and brief carry the task, work, subscriptions and the takeover steps", () => {
  const handoff = {
    id: "h-1",
    status: "prepared",
    reason: "needs new MCP permissions",
    payload: {
      task: "Walkthrough 8",
      context: "SRS revision 3 is waiting",
      decisions: "OI-017 accepted",
      outstanding: "Approve after the engineer's letter",
      agent: { name: "slack-user", role: "tester", responsibilities: "Walkthroughs." },
      from: { called: "Pia", claude_session_id: "c-1", host: "pc" },
      work: [{ id: 9, status: "claimed", title: "SRS card", summary: "decide", url: "https://x", progress: [{ note: "reported on #512" }] }],
      subscriptions: [{ source: "github", repo: "o/r", tag: "Slack-user", kinds: null }],
    },
  };
  const text = handoffText(handoff);
  assert.match(text, /agent "slack-user" \(role: tester\), called Pia/);
  assert.match(text, /Reason: needs new MCP permissions/);
  assert.match(text, /Current task: Walkthrough 8/);
  assert.match(text, /#9 \[claimed\] SRS card \(https:\/\/x\)/);
  assert.match(text, /- reported on #512/);
  assert.match(text, /github: Slack-user in o\/r/);
  const brief = handoffBrief(handoff);
  assert.match(brief, /takeover slack-user --accept --understood/);
  assert.doesNotMatch(brief, /h-1/);
  assert.match(brief, /titled "Pia" like this one/);
  assert.match(brief, /do not run `agentctl join`/);
  assert.match(brief, /handoff-wait slack-user/);
  assert.match(brief, /4\/5 step: successor_listening/);
  assert.match(brief, /handoff-done slack-user/);
  assert.match(brief, /join slack-user --force/);
});

test("progress: step labels, step lines and the run's scoreboard", () => {
  assert.equal(stepLabel(3, 5, "work_transferred"), "3/5 step: work_transferred");
  const run = { workflow: "handoff", subject: "lifecycle-agent", version: 1, status: "running", done: 2, steps: [{ name: "handoff_prepared", check: "bus" }, { name: "successor_accepted", check: "bus" }, { name: "work_transferred", check: "bus", deadline_seconds: 60 }] };
  const steps = [
    { n: 1, name: "handoff_prepared", outcome: "passed", verified_by: "bus", actor: "lifecycle-agent", detail: "by session a" },
    { n: 2, name: "successor_accepted", outcome: "passed", verified_by: "agent", actor: "lifecycle-agent", detail: null },
  ];
  assert.equal(stepLine(run, steps[0]), "handoff of lifecycle-agent: 1/3 step: handoff_prepared, passed (verified by the bus). by session a");
  assert.equal(stepLine(run, steps[1]), "handoff of lifecycle-agent: 2/3 step: successor_accepted, passed (attested by lifecycle-agent)");
  assert.match(stepLine(run, { n: 3, name: "work_transferred", outcome: "timed_out", verified_by: "bus" }), /3\/3 step: work_transferred, timed out \(verified by the bus\)/);
  const text = runText(run, steps);
  assert.match(text, /^handoff of lifecycle-agent \(version 1\): running, 2\/3 steps passed\./);
  assert.match(text, /now: 3\/3 step: work_transferred, in progress \(must pass within 60 seconds\)/);
  assert.doesNotMatch(runText({ ...run, status: "completed", done: 3 }, steps), /now:/);
});

test("one name: the start-up text ties the session's title to the agent's name", () => {
  const text = sessionContext({ agent: { name: "pia", role: "tester" }, counts: {}, session: { id: "s", name: "Pia" } });
  assert.match(text, /This session should be titled "Pia"/);
  const unknown = noAgentContext([]);
  assert.match(unknown, /join --role <role> --responsibilities/);
  assert.match(unknown, /the bus gives a new agent a random human name/);
  assert.match(unknown, /must be titled with it/);
});
