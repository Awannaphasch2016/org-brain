import assert from "node:assert/strict";
import { test } from "node:test";
import { githubEventToRow, main, parseArgs, truncate, watchNotices } from "./agentctl.mjs";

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
