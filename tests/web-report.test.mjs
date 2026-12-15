// Owner, 2026-12-15 (org-brain#584, goal 5): the read behind Org Brain UI's Report page.
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import test from "node:test";
import { AGENTS_SQL, NEEDS_OWNER_SQL, UNCLAIMED_SQL } from "../lib/web-platform-agents.mjs";
import { getMe } from "../lib/web-api.mjs";
import { getReport, goalsView, parentOf, spendView, SUBAGENT_PARENTS } from "../lib/web-report.mjs";
import { platformFixture } from "./platform-harness.mjs";
import { PERMISSIONS } from "../lib/permissions.mjs";

const NOW = new Date("2026-12-15T10:00:00.000Z");
const person = (externalId) => ({ identity: { provider: "clerk", tenant: "https://clerk.example.test", externalId } });
const fakeSql = () => ({
  query: async (text) =>
    text === AGENTS_SQL
      ? [{ name: "hugo", role: "engineer", status: "busy", started_at: NOW, last_heartbeat_at: NOW, pending: 0, parked: 0, task_id: 1, task_title: "ISO run", task_since: NOW }]
      : text === NEEDS_OWNER_SQL
        ? [{ id: 9, title: "Confirm ORG_BRAIN_UI_URL", url: "https://x/449", agent: "hugo", since: NOW, reason: "parked: only the owner can" }]
        : text === UNCLAIMED_SQL
          ? [{ count: 1, oldest_at: NOW }]
          : [],
});

test("every subagent in agents/ has a parent phase agent in the report's map", async () => {
  const found = new Map();
  for (const phase of await readdir(new URL("../agents/", import.meta.url))) {
    let names = [];
    try {
      names = await readdir(new URL(`../agents/${phase}/agent/subagents/`, import.meta.url));
    } catch {
      continue;
    }
    for (const name of names) found.set(name, [...(found.get(name) ?? []), phase].sort());
  }
  assert.deepEqual(Object.fromEntries([...found].sort()), Object.fromEntries(Object.entries(SUBAGENT_PARENTS).map(([name, parents]) => [name, [...parents].sort()]).sort()));
  assert.equal(parentOf("srs-writer"), "specification");
  assert.equal(parentOf("sonnet-coder"), "shared");
  assert.equal(parentOf("uiux"), null);
});

test("spend groups subagents under their phase agent and names the biggest drivers", () => {
  const view = spendView([
    { agent: "figma-design-grader", calls: 570, input_tokens: 67573370, cached_tokens: 66295808, output_tokens: 427315, cost_usd: 0.45, priced_calls: 570 },
    { agent: "srs-writer", calls: 382, input_tokens: 1, cached_tokens: 0, output_tokens: 1, cost_usd: 0.28, priced_calls: 382 },
    { agent: "uiux", calls: 162, input_tokens: 1, cached_tokens: 0, output_tokens: 1, cost_usd: 0.2, priced_calls: 162 },
    { agent: "release", calls: 73, input_tokens: 1, cached_tokens: 0, output_tokens: 1, cost_usd: 0.03, priced_calls: 73 },
  ]);
  assert.equal(view.totalUsd, 0.96);
  assert.equal(view.calls, 1187);
  assert.equal(view.subagentUsd, 0.73);
  assert.deepEqual(view.byPhaseAgent.map((group) => [group.agent, group.costUsd, group.ownUsd, group.subagentUsd]), [
    ["uiux", 0.65, 0.2, 0.45],
    ["specification", 0.28, 0, 0.28],
    ["release", 0.03, 0.03, 0],
  ]);
  assert.equal(view.drivers[0].agent, "figma-design-grader");
  assert.ok(view.notCounted.length > 0, "what is not counted is said, never shown as zero");
});

test("goals: active by priority, done apart, a malformed entry left out", () => {
  const view = goalsView({
    taken_at: NOW,
    goals: {
      goals: [
        { id: "cost", name: "Cost measured and reduced", priority: "P3", closed: 30, total: 34, status: { kind: "moving", text: "Moving" } },
        { id: "web", name: "Every user on the web", priority: "P1", closed: 11, total: 12, status: { kind: "waits_owner", text: "Waits on you" } },
        { id: "parity", name: "Web app matches Slack", closed: 49, total: 49, status: { kind: "done", text: "Done" } },
        { id: "bad" },
      ],
    },
  });
  assert.deepEqual(view.active.map((goal) => goal.id), ["web", "cost"]);
  assert.deepEqual(view.done.map((goal) => goal.id), ["parity"]);
  assert.deepEqual(goalsView(null), { takenAt: null, active: [], done: [] });
});

test("only a platform owner may read the report; it reads the bus and the store", async () => {
  const { store, db, anak } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: "https://clerk.example.test", externalId: "user_anak" });
  const stranger = await getReport(store, person("user_stranger"), { sql: fakeSql(), now: NOW });
  assert.equal(stranger.status, 403);
  await db.query("insert into report_goal_readings (taken_at, goals) values ($1, $2)", [NOW.toISOString(), JSON.stringify({ goals: [{ id: "web", name: "Every user on the web", priority: "P1", closed: 11, total: 12, status: { kind: "waits_owner", text: "Waits on you" } }] })]);
  await store.recordModelCall({ agent: "srs-writer", model: "m", inputTokens: 10, outputTokens: 2, cachedTokens: 5, costUsd: 0.5, at: "2026-12-14T09:00:00.000Z" });
  await store.recordModelCall({ agent: "srs-writer", model: "m", inputTokens: 10, outputTokens: 2, cachedTokens: 5, costUsd: 0.5, at: "2026-12-01T09:00:00.000Z" });
  const answer = await getReport(store, person("user_anak"), { sql: fakeSql(), now: NOW });
  assert.equal(answer.status, 200);
  assert.equal(answer.body.since, "2026-12-12T10:00:00.000Z", "the last three days by default");
  assert.equal(answer.body.spend.totalUsd, 0.5, "only calls inside the period");
  assert.equal(answer.body.spend.byPhaseAgent[0].agent, "specification");
  assert.equal(answer.body.goals.active[0].name, "Every user on the web");
  assert.equal(answer.body.needsYou[0].agent, "hugo");
  assert.deepEqual(answer.body.platformAgents.states, { working: 1, idle: 0, silent: 0, no_session: 0 });
  const noBus = await getReport(store, person("user_anak"), { sql: null, now: NOW });
  assert.equal(noBus.status, 200);
  assert.equal(noBus.body.needsYou, null, "a missing bus reads as unknown, not as nothing waiting");
  const me = await getMe(store, person("user_anak"));
  assert.ok(me.body.capabilities.includes("report.read"), "a platform owner's session says the Report page is theirs");
  const bad = await getReport(store, person("user_anak"), { sql: null, since: "yesterday", now: NOW });
  assert.equal(bad.status, 400);
});

test("a platform viewer (the test account) reads Report and Spend, and nothing else of the platform's", async () => {
  const { store, client } = await platformFixture();
  const viewer = await store.createUser({ displayName: "Test account" });
  await store.addMember({ orgId: client.id, userId: viewer.id });
  await store.linkIdentity({ userId: viewer.id, provider: "clerk", tenant: "https://clerk.example.test", externalId: "user_viewer" });
  await store.assignRole({ userId: viewer.id, role: "platform_viewer" });
  const answer = await getReport(store, person("user_viewer"), { sql: null, now: NOW });
  assert.equal(answer.status, 200);
  const me = await getMe(store, person("user_viewer"));
  assert.ok(me.body.capabilities.includes("report.read"));
  assert.ok(me.body.capabilities.includes("spend.view"));
  for (const [action, entry] of Object.entries(PERMISSIONS)) {
    if (entry.roles.includes("platform_viewer")) assert.ok(["platform.read_report", "platform.view_spend"].includes(action), `${action} must stay owner-only`);
  }
});
