import { test } from "node:test";
import assert from "node:assert/strict";
import { neonCosts, fetchNeonUsage, neonUsageReader, NEON_METRICS } from "../lib/neon-usage.mjs";
import { getSpend, spendView } from "../lib/web-spend.mjs";

// Owner, 17 Dec 2026: Neon on the Spend page, at Launch list prices.
const frame = (date, metrics) => ({ timeframe_start: `${date}T00:00:00Z`, timeframe_end: `${date.slice(0, 8)}${String(Number(date.slice(8)) + 1).padStart(2, "0")}T00:00:00Z`, metrics: Object.entries(metrics).map(([metric_name, value]) => ({ metric_name, value })) });
const answerOf = (...projects) => ({ projects: projects.map(([project_id, frames]) => ({ project_id, periods: [{ period_plan: "launch", consumption: frames }] })) });

test("Neon's metrics are priced by its own formulas, per project", () => {
  const { rows, usage, projects } = neonCosts(
    answerOf(
      ["frosty", [frame("2026-12-17", { compute_unit_seconds: 36_000, root_branch_bytes_month: 2e9, instant_restore_bytes_month: 1e9, public_network_transfer_bytes: 3e9 })]],
      ["cold", [frame("2026-12-17", { extra_branches_month: 9 * 24 + 744 })]],
    ),
    new Map([["frosty", "org-brain"]]),
  );
  const usd = (project, service) => rows.find((row) => row.project === project && row.service === service)?.usd;
  // 10 CU-hours × $0.106; 2 GB-months × $0.35 + 1 × $0.20; 3 GB inside the 500 GB allowance costs nothing.
  assert.equal(usd("org-brain", "Compute").toFixed(3), "1.060");
  assert.equal(usd("org-brain", "Storage").toFixed(2), "0.90");
  assert.equal(usd("org-brain", "Data transfer"), undefined);
  // One branch-month beyond the 9 free child branches: $1.50. A project with no name keeps its id.
  assert.equal(usd("cold", "Extra branches").toFixed(2), "1.50");
  assert.equal(rows[0].day, "2026-12-17T08:00:00.000Z", "a Neon day is shown on the billing day of the same date");
  assert.deepEqual({ ...usage, computeHours: Math.round(usage.computeHours) }, { computeHours: 10, storageGbMonth: 3, transferGb: 3 });
  assert.deepEqual(projects.map((project) => project.name), ["org-brain", "cold"]);
});

test("an hour before 08:00 UTC is on the billing day that began the day before", () => {
  const { rows } = neonCosts(answerOf(["p", [{ timeframe_start: "2026-12-17T05:00:00Z", timeframe_end: "2026-12-17T06:00:00Z", metrics: [{ metric_name: "compute_unit_seconds", value: 3600 }] }]]));
  assert.equal(rows[0].day, "2026-12-16T08:00:00.000Z");
});

test("data transfer is charged only past 500 GB in a project's month", () => {
  const { rows } = neonCosts(answerOf(["p", [frame("2026-12-17", { public_network_transfer_bytes: 499e9 }), frame("2026-12-18", { public_network_transfer_bytes: 11e9 })]]));
  const transfer = rows.filter((row) => row.service === "Data transfer");
  assert.equal(transfer.length, 1);
  assert.equal(transfer[0].day, "2026-12-18T08:00:00.000Z");
  assert.equal(transfer[0].usd.toFixed(2), "0.90", "10 GB past the allowance at $0.09");
});

test("the reader asks for every page and the project names, and never shows the key", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, auth: init.headers.Authorization });
    if (url.includes("/api/v2/projects?")) return { ok: true, json: async () => ({ projects: [{ id: "frosty", name: "org-brain" }] }) };
    const hourly = url.includes("granularity=hourly");
    const read = hourly ? { timeframe_start: "2026-12-17T05:00:00Z", timeframe_end: "2026-12-17T06:00:00Z", metrics: [{ metric_name: "compute_unit_seconds", value: 3600 }] } : frame("2026-12-17", { compute_unit_seconds: 7200 });
    return { ok: true, json: async () => ({ projects: [{ project_id: "frosty", periods: [{ consumption: [read] }] }], pagination: { cursor: "frosty" } }) };
  };
  const usage = await fetchNeonUsage({ apiKey: "key-1", orgId: "org-1", from: "2026-11-12T00:00:00Z", hourlyFrom: "2026-12-11T00:00:00Z", to: "2026-12-18T00:00:00Z", fetchImpl });
  assert.equal(usage.projects[0].name, "org-brain");
  assert.equal(usage.projects.length, 1, "one project read by the day and by the hour is one project");
  const [daily, hourly] = calls.slice(0, 2).map((call) => new URL(call.url));
  assert.equal(daily.pathname, "/api/v2/consumption_history/v2/projects");
  assert.deepEqual([daily.searchParams.get("granularity"), daily.searchParams.get("to")], ["daily", "2026-12-11T00:00:00Z"]);
  assert.deepEqual([hourly.searchParams.get("granularity"), hourly.searchParams.get("from")], ["hourly", "2026-12-11T00:00:00Z"]);
  assert.equal(daily.searchParams.get("metrics"), NEON_METRICS.join(","));
  // The daily frame of 17 Dec falls after hourlyFrom, so only what the hourly read gave counts.
  assert.equal(Math.round(usage.usage.computeHours), 1);
  assert.equal(calls.length, 3, "a page shorter than the limit is the last");
  assert.ok(calls.every((call) => call.auth === "Bearer key-1"));

  const failing = async () => ({ ok: false, status: 403 });
  await assert.rejects(fetchNeonUsage({ apiKey: "key-1", orgId: "org-1", from: "a", to: "b", fetchImpl: failing }), (error) => !String(error.message).includes("key-1"));
  assert.equal(neonUsageReader({}), null, "no key, no reader");
});

const NOW = "2026-12-18T20:00:00.000Z";
const PERIOD = { start: "2026-12-05T08:00:00.000Z", end: "2027-01-05T08:00:00.000Z" };

test("the Spend page counts Neon with the other vendors", () => {
  const neon = { rows: [{ day: "2026-12-17T08:00:00.000Z", project: "org-brain", service: "Compute", usd: 2 }], usage: { computeHours: 18.87, storageGbMonth: 0.05, transferGb: 0.4 }, projects: [{ id: "frosty", name: "org-brain", usd: 2, transferGb: 0.4 }] };
  const view = spendView({ vercel: [{ day: "2026-12-17T08:00:00.000Z", service: "Build CPU Minutes", usd: 6 }], models: [], neon, period: PERIOD, now: NOW });
  const vendor = view.vendors.find((entry) => entry.id === "neon");
  assert.equal(vendor.connected, true);
  assert.equal(vendor.spent, 2);
  assert.equal(vendor.share, 0.25);
  assert.equal(view.total.spent, 8);
  assert.equal(view.daily.find((day) => day.date === "2026-12-17").total, 8);
  assert.deepEqual(vendor.daily.find((day) => day.date === "2026-12-17").byService, { Compute: 2 });
  assert.equal(vendor.usage.transferIncludedGbPerProject, 500);
  assert.deepEqual(vendor.projects, [{ id: "frosty", name: "org-brain", spent: 2, transferGb: 0.4 }]);
  assert.ok(view.sources.some((source) => source.vendorId === "neon"));
});

test("a failed Neon read leaves Neon not connected, and the page stands", async () => {
  const store = { modelSpendByBillingDay: async () => [] };
  const answer = await getSpend(store, { identity: {} }, {
    now: NOW,
    authorize: async () => ({ allowed: true }),
    readVercel: async () => ({ services: [], period: PERIOD }),
    readNeon: async () => {
      throw new Error("Neon answered 500");
    },
  });
  assert.equal(answer.status, 200);
  assert.deepEqual(answer.body.vendors.find((entry) => entry.id === "neon"), { id: "neon", name: "Neon", connected: false });
});
