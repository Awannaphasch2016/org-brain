// The Report page's read (lib/web-report.mjs) with odd input: a malformed goal
// reading, spend rows with gaps, and period bounds.
import assert from "node:assert/strict";
import test from "node:test";
import { getReport, goalsView, spendView } from "../lib/web-report.mjs";
import { platformFixture } from "./platform-harness.mjs";

const NOW = new Date("2026-12-15T10:00:00.000Z");

test("a malformed open item of a goal is left out and does not break the page", () => {
  const { active } = goalsView({ taken_at: NOW, goals: { goals: [{ name: "Web", open: [null, "text", { ref: "#1", title: "One", url: "https://x/1" }, {}] }] } });
  assert.deepEqual(active[0].open, [{ ref: "#1", title: "One", url: "https://x/1" }, { ref: "", title: "", url: null }]);
});

test("a goal with only a name gets safe defaults, sorts after the prioritised ones and lists five open items at most", () => {
  const open = Array.from({ length: 7 }, (_, index) => ({ ref: `#${index}` }));
  const { active, takenAt } = goalsView({ taken_at: NOW, goals: [{ name: "Bare" }, null, { name: "Second", priority: "P2", open }, { name: "Odd", priority: "P9", open: "none" }] });
  assert.equal(takenAt, NOW.toISOString());
  assert.deepEqual(active.map((goal) => [goal.name, goal.priority, goal.open.length]), [["Second", "P2", 5], ["Bare", null, 0], ["Odd", null, 0]]);
  assert.deepEqual(active[1], { id: "Bare", name: "Bare", priority: null, deadline: null, closed: 0, total: 0, status: { kind: "unknown", text: "" }, lastActivityAt: null, open: [] });
  assert.deepEqual(goalsView({ taken_at: NOW, goals: { goals: "broken" } }).active, []);
});

test("no spend is a share of 0, and a call with no name is shown as unknown", () => {
  const none = spendView();
  assert.deepEqual([none.totalUsd, none.calls, none.subagentShare, none.byPhaseAgent, none.drivers], [0, 0, 0, [], []]);
  const view = spendView([{ agent: null, calls: "2", cost_usd: "0.3" }, { agent: "sonnet-coder", calls: "1", cost_usd: "0.1" }]);
  assert.deepEqual(view.byPhaseAgent.map((group) => [group.agent, group.costUsd, group.calls, group.subagents.length]), [["unknown", 0.3, 2, 0], ["shared", 0.1, 1, 1]]);
  assert.equal(view.subagentShare, 0.25);
  assert.equal(view.totalUsd, 0.4);
});

test("the biggest drivers are the three most expensive rows", () => {
  const rows = [1, 4, 2, 3].map((cost) => ({ agent: `a${cost}`, calls: 1, cost_usd: cost }));
  assert.deepEqual(spendView(rows).drivers.map((row) => row.agent), ["a4", "a3", "a2"]);
});

test("a bad period is refused before any spend is read; a given one is read as given", async () => {
  const { store, anak } = await platformFixture();
  const owner = { identity: { provider: "orgbrain", tenant: "", externalId: anak.id } };
  const reads = [];
  const spy = Object.assign(Object.create(store), { modelSpendByAgent: async (period) => (reads.push(period), []) });
  const read = (query) => getReport(spy, owner, { ...query, now: NOW });
  const day = "2026-12-10T00:00:00.000Z";
  for (const query of [{ until: "soon" }, { since: "soon" }, { since: day, until: day }, { since: "2026-12-16T00:00:00Z" }]) {
    const answer = await read(query);
    assert.deepEqual([answer.status, answer.body.error.code], [400, "validation"], JSON.stringify(query));
  }
  assert.deepEqual(reads, []);
  const answer = await read({ since: "2026-12-10T07:00:00+07:00", until: "2026-12-11" });
  assert.equal(answer.status, 200);
  assert.deepEqual(reads, [{ since: day, until: "2026-12-11T00:00:00.000Z" }]);
  await read({ since: "", until: day });
  assert.deepEqual(reads[1], { since: "2026-12-07T00:00:00.000Z", until: day }, "three days before the end by default");
});
