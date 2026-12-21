import assert from "node:assert/strict";
import { test } from "node:test";
import { alarmText, requestText, wakeLines, withinSeconds } from "./agentctl.mjs";
import { agentMessageRow, archiveNotice, candidateText, cloudSessionId, endedNotice, ensureDriver, INSTALL_STEPS, githubEventToRow, handoffBrief, handoffText, main, noAgentContext, parseArgs, PROFILE_DIR, profilePath, runText, selfMarker, sessionContext, statusLine, stepLabel, stepLine, sweepLine, takeoverNotice, truncate, watchNotices } from "./agentctl.mjs";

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
  assert.deepEqual(first.seen, { claimed: 1, pending: 1, updates: 0 });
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

test("agent profile: a joining session is told to read it, or to write one", () => {
  const agent = { name: "mei", role: "video-editor", responsibilities: null, self_marker: null };
  assert.equal(profilePath("mei", { root: "/r", exists: (f) => f === "/r/docs/agent-bus/profiles/mei.md" }), "docs/agent-bus/profiles/mei.md");
  assert.equal(profilePath("zane", { root: "/r", exists: () => false }), null);
  const withProfile = sessionContext({ agent, counts: {}, profile: `${PROFILE_DIR}/mei.md` });
  assert.match(withProfile, /Agent profile: read `docs\/agent-bus\/profiles\/mei\.md` before other work/);
  assert.match(withProfile, /Put an agent to rest/);
  const without = sessionContext({ agent, counts: {} });
  assert.match(without, /Agent profile: none yet\. Write `docs\/agent-bus\/profiles\/mei\.md`/);
  assert.match(noAgentContext([{ name: "mei", role: "video-editor", profile: "docs/agent-bus/profiles/mei.md" }]), /mei \(video-editor\) \(profile: docs\/agent-bus\/profiles\/mei\.md\)/);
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
  assert.match(brief, /Become the candidate/);
  assert.match(brief, /You stay in charge, and keep working, until it reports step 3/);
  assert.match(brief, /4\/4 step: confirmed.*the handoff is complete/);
  assert.match(brief, /Tell the person this session can now be archived/);
  assert.match(brief, /before 3\/4 step: committed.*you still operate the agent/);
  assert.doesNotMatch(brief, /handoff-done|successor_listening|predecessor_stopped/);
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

test("liveness: an ended session is told whether to stop or to rejoin", () => {
  assert.match(endedNotice("emil", "handed_off"), /^agent-bus: replaced\./);
  assert.match(endedNotice("emil", "handed_off"), /Stop all work as this agent/);
  assert.match(endedNotice("emil", "replaced"), /another session took it over\. Stop all work/);
  assert.match(endedNotice("emil", null), /Stop all work/);
  const lost = endedNotice("emil", "lost");
  assert.match(lost, /marked this session of "emil" as lost/);
  assert.match(lost, /join emil`/);
  assert.doesNotMatch(lost, /--force/);
});

test("liveness: status lines say what the bus decided, and warn when nothing sweeps", () => {
  assert.equal(
    statusLine({ agent: "pia", role: "tester", profile: "prod", status: "busy", seconds_since_heartbeat: 8, pending: 2, claimed: 1, parked: 0 }),
    "pia (tester, prod): busy, heartbeat 8 s ago; 2 pending, 1 claimed",
  );
  assert.equal(
    statusLine({ agent: "emil", role: "lifecycle-test", profile: "dev", status: "lost", seconds_since_heartbeat: null, pending: 1, claimed: 0, parked: 1, last_session_end: "lost", last_session_ended_at: "2026-12-14T06:00:00.000Z" }),
    "emil (lifecycle-test, dev): lost, last session lost at 2026-12-14T06:00:00.000Z; 1 pending, 0 claimed, 1 parked",
  );
  assert.equal(sweepLine(null), "sweep: has never run");
  assert.equal(sweepLine({ last_at: "x", seconds_ago: 12, last_source: "heartbeat:pia" }), "sweep: last ran 12 s ago (heartbeat:pia).");
  assert.match(sweepLine({ last_at: "x", seconds_ago: 4000, last_source: "manual" }), /WARNING: nothing has swept for over 30 minutes/);
  assert.match(sweepLine({ last_at: "x", seconds_ago: 5, last_source: "manual", last_change_at: "2026-12-14T06:00:00.000Z", last_change: { lost: 1 } }), /Last change 2026-12-14T06:00:00.000Z: \{"lost":1\}/);
});

test("liveness: the commands that act as the agent present the bus session", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("./agentctl.mjs", import.meta.url), "utf8");
  assert.match(source, /FROM send_message_as\(\$1/);
  assert.match(source, /send_message_as\(\$1, \$2, \$3, \$4, \$5::text\[\], \$6, \$7, \$8, \$9::jsonb, \$10\)/, "the whole message text is sent, not only its summary");
  assert.match(source, /FROM publish_as\(\$1/);
  assert.match(source, /FROM advance_run_as\(\$1/);
  assert.doesNotMatch(source, /FROM send_message\(\$1/);
  assert.doesNotMatch(source, /interval '5 minutes'/);
});

test("two-stage handoff: the candidate is told it is not the agent yet, and the doorbell says when it is", async () => {
  const text = candidateText("emil");
  assert.match(text, /candidate to take over agent "emil"/);
  assert.match(text, /previous session is still in charge/);
  assert.match(text, /do not act as "emil"/);
  const [first, second] = takeoverNotice("emil", "passed", { claimed: 1, pending: 2 });
  assert.match(first, /this session now operates agent "emil"\. The previous session is locked out\. The bus confirmed the handoff: it is complete\./);
  assert.match(second, /1 claimed and 2 pending/);
  assert.match(takeoverNotice("emil", "failed", {})[0], /could NOT confirm/);
  assert.equal(takeoverNotice("emil", "passed", {}).length, 2);
  assert.equal(takeoverNotice("emil", "failed", {}, "session_01abcdefgh").length, 2);
  const withArchive = takeoverNotice("emil", "passed", {}, "session_01abcdefgh");
  assert.equal(withArchive.length, 3);
  assert.match(withArchive[2], /tell the person: the previous cloud session of "emil" \(session_01abcdefgh/);
  assert.match(withArchive[2], /Do not archive or delete it yourself/);
  assert.deepEqual(archiveNotice("emil", "session_01abcdefgh"), [withArchive[2]]);
  const { readFileSync: read } = await import("node:fs");
  assert.doesNotMatch(read(new URL("./agentctl.mjs", import.meta.url), "utf8"), /archive_session|predecessor-archived|report_predecessor_archived/);
  assert.doesNotMatch(read(new URL("../.claude/settings.json", import.meta.url), "utf8"), /archive_session/);
  assert.equal(cloudSessionId({ CLAUDE_CODE_REMOTE_SESSION_ID: "session_01AcBo5kH93KXUdE1U9JLeGG" }), "session_01AcBo5kH93KXUdE1U9JLeGG");
  assert.equal(cloudSessionId({}), null);
  assert.equal(cloudSessionId({ CLAUDE_CODE_REMOTE_SESSION_ID: "has spaces; rm" }), null);
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("./agentctl.mjs", import.meta.url), "utf8");
  assert.match(source, /register_candidate\(\$1/);
  assert.match(source, /commit_takeover\(\$1/);
  assert.doesNotMatch(source, /accept_handoff\(/);
  assert.doesNotMatch(source, /predecessor_stopped|successor_listening/);
});

test("requests: the time limit reads minutes, hours and seconds", () => {
  assert.equal(withinSeconds(undefined), null);
  assert.equal(withinSeconds("60m"), 3600);
  assert.equal(withinSeconds("2h"), 7200);
  assert.equal(withinSeconds("90s"), 90);
  assert.equal(withinSeconds("15"), 900);
  assert.throws(() => withinSeconds("soon"), /Cannot read "soon"/);
});

test("requests: the sender sees who responded, who has not, and how each agent stands", () => {
  const text = requestText({
    event_id: 7, state: "expired", title: "Announcement from Pia: labels changed", rule: "all", quorum_n: null, needs_ack: true, recipients: 3,
    respond_by: "2026-12-14T15:00:00.000Z",
    responses: [
      { agent: "sara", status: "done", result: "I will tag redesign work with slack-redesign.", agent_status: "available" },
      { agent: "zane", status: "pending", result: null, agent_status: "lost" },
      { agent: "ivan", status: "withdrawn", result: null, agent_status: "available" },
    ],
  });
  assert.match(text, /^#7 expired: Announcement from Pia: labels changed/);
  assert.match(text, /to 3 agent\(s\), needs all of them, each with an acknowledgement; respond by 2026-12-14T15:00:00.000Z/);
  assert.match(text, /- sara: responded: I will tag redesign work/);
  assert.match(text, /- zane: has not responded \(agent is lost\)/);
  assert.match(text, /- ivan: no longer needed/);
  assert.match(requestText({ event_id: 1, state: "open", title: "t", rule: "quorum", quorum_n: 2, recipients: 3, respond_by: "2026-12-14T15:00:00.000Z" }), /needs 2 of them;/);
  assert.match(requestText({ event_id: 1, state: "open", title: "t", rule: "any", recipients: 3, respond_by: "2026-12-14T15:00:00.000Z" }), /needs any one of them;/);
});

test("doorbell: work wakes the session, news does not, and the alarm says what to do", () => {
  assert.deepEqual(wakeLines("pia", { pending: 0, claimed: 2, updates: 5 }), []);
  const woke = wakeLines("pia", { pending: 3, claimed: 0, updates: 0 });
  assert.match(woke[0], /pia has 3 item\(s\) waiting/);
  assert.match(woke[1], /park <id> "<why>"/);
  assert.match(woke[1], /will not stay running while items are waiting/);
  const notice = watchNotices("pia", { pending: 0, claimed: 0, updates: 2 }, {});
  assert.match(notice.lines[0], /2 update\(s\) to read when convenient/);
  assert.deepEqual(notice.seen, { claimed: 0, pending: 0, updates: 2 });
  assert.deepEqual(watchNotices("pia", { pending: 0, claimed: 0, updates: 2 }, notice.seen).lines, []);
  assert.match(alarmText({ agent: "pia", age: 12, interval: 30, counts: { pending: 0 } })[0], /is listening and nothing is waiting\. Nothing to do\./);
  const both = alarmText({ agent: "pia", age: 900, interval: 30, counts: { pending: 2 } });
  assert.equal(both.length, 2);
  assert.match(both[0], /has 2 item\(s\) waiting/);
  assert.match(both[1], /watch for pia is not running \(last heartbeat 900 s ago\)/);
});

test("ingest: a bot's comment is not work", () => {
  const issue = { number: 5, title: "t", state: "open", labels: [{ name: "x" }], html_url: "u" };
  const base = { action: "created", repository: { full_name: "o/r" }, issue };
  assert.equal(githubEventToRow("issue_comment", { ...base, comment: { id: 1, body: "preview ready", user: { login: "vercel[bot]", type: "Bot" } } }), null);
  assert.equal(githubEventToRow("issue_comment", { ...base, comment: { id: 2, body: "preview ready", user: { login: "some-app[bot]" } } }), null);
  assert.ok(githubEventToRow("issue_comment", { ...base, comment: { id: 3, body: "a person wrote this", user: { login: "someone", type: "User" } } }));
});

import { envUpdateNotice, listEnvUpdates, parseEnvUpdateLines, rolloutText } from "./agentctl.mjs";

test("environment updates: the runner's lines are read, other output is ignored", () => {
  const out = "npm notice x\n0001-claude-mem present already in place\n0002-foo failed bun: not found\n0003-bar missing not applied on this machine\n";
  assert.deepEqual(parseEnvUpdateLines(out), [
    { id: "0001-claude-mem", status: "present", detail: "already in place" },
    { id: "0002-foo", status: "failed", detail: "bun: not found" },
    { id: "0003-bar", status: "missing", detail: "not applied on this machine" },
  ]);
});

test("environment updates: a session is told only about what its machine lacks", () => {
  assert.deepEqual(envUpdateNotice([{ id: "0001-claude-mem", status: "present" }]), []);
  const lines = envUpdateNotice([{ id: "0001-claude-mem", status: "missing" }, { id: "0002-foo", status: "failed" }]);
  assert.match(lines[0], /0001-claude-mem, 0002-foo \(failed before\)/);
  assert.match(lines[1], /env-apply/);
  assert.match(lines[1], /current step is finished/);
});

test("environment updates: the checkout lists Claude-Mem as the first update, and the rollout says how to apply it", () => {
  const [first] = listEnvUpdates();
  assert.equal(first.id, "0001-claude-mem");
  assert.match(first.title, /Claude-Mem/);
  const text = rolloutText(first);
  assert.match(text, /env-apply/);
  assert.match(text, /--only 0001-claude-mem/);
  assert.match(text, /do not break off work in progress/);
});

// CD-079 (owner, 21 Dec 2026): a GitHub letter goes through agentctl send --github.
test("send --github: the target is owner/repo#number, and nothing else", () => {
  assert.deepEqual(parseGithubTarget("Awannaphasch2016/org-brain-ui#211"), { repo: "Awannaphasch2016/org-brain-ui", number: 211 });
  for (const bad of ["org-brain#12", "a/b", "a/b#x", "a/b#12 extra", "https://github.com/a/b/issues/12", "", true]) assert.equal(parseGithubTarget(bad), null, String(bad));
});

test("send --github: the letter has its To and From header, the sign-off time from code, the sender's marker and the footer", () => {
  const now = new Date("2026-12-21T17:05:00Z");
  const letter = githubLetter({ to: "farah", toCalled: "Farah", from: "hugo", body: "The endpoint is live.\n\n---\n\nMore below.\n", sign: signLetter, now });
  assert.ok(letter.startsWith("To: Farah\nFrom: Hugo\n\nThe endpoint is live."));
  assert.match(letter, /\n— Hugo, 2026-12-22 00:05 \(Bangkok\)\n<!-- agent:hugo -->\n\n---\n_Generated by \[Claude Code\]/);
  // A sender whose own marker is another text gets it too, before the footer.
  const other = githubLetter({ to: "hugo", from: "pia", fromCalled: "Pia", body: "Seen.\n\n---\n\nA rule above.", ownMarker: "<!-- slack-user -->", sign: signLetter, now });
  assert.match(other, /<!-- agent:pia -->\n<!-- slack-user -->\n\n---\n_Generated by/);
  assert.equal(other.split("<!-- slack-user -->").length, 2);
  assert.equal(githubLetter({ to: "a", from: "hugo", body: "x", ownMarker: "<!-- agent:hugo -->", sign: signLetter, now }).split("<!-- agent:hugo -->").length, 2, "its usual marker is not added twice");
  assert.throws(() => githubLetter({ to: "a", from: "b", body: "  \n", sign: signLetter, now }), /no body/);
});

test("send --github posts first, then sends the message with the comment's link; signoff.mjs is loaded only there", () => {
  const source = readFileSync(new URL("./agentctl.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(source, /^import .*signoff\.mjs/m, "the ingest workflow runs agentctl.mjs alone");
  assert.match(source, /await import\(new URL\("\.\/signoff\.mjs", import\.meta\.url\)\.href\)/);
  assert.ok(source.indexOf('"gh", ["api", `repos/${github.repo}/issues/${github.number}/comments`') < source.indexOf("url: letterUrl ?? options.url"), "the letter is posted before the message is sent");
});
import { githubLetter, parseGithubTarget } from "./agentctl.mjs";
import { signLetter } from "./signoff.mjs";
import { readFileSync } from "node:fs";
