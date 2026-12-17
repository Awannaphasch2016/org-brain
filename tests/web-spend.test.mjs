import { test } from "node:test";
import assert from "node:assert/strict";
import { getSpend, spendView, MONTHLY_BUDGET_USD, NOTES } from "../lib/web-spend.mjs";
import { usageFromCharges } from "../lib/vercel-usage.mjs";

// Billing days start 08:00 UTC. "Now" is 14 Dec 2026, 20:00 UTC: 12 hours into the day that started 14 Dec 08:00.
const NOW = "2026-12-14T20:00:00.000Z";
const PERIOD = { start: "2026-12-05T08:00:00.000Z", end: "2027-01-05T08:00:00.000Z" };
const day = (date) => `${date}T08:00:00.000Z`;

function rows() {
  const vercel = [];
  for (let d = 5; d <= 13; d++) {
    const date = `2026-12-${String(d).padStart(2, "0")}`;
    vercel.push({ day: day(date), service: "Build CPU Minutes", usd: 1 });
    vercel.push({ day: day(date), service: "Observability Events", usd: d === 13 ? 4 : 0.5 });
  }
  vercel.push({ day: day("2026-12-14"), service: "Build CPU Minutes", usd: 0.75 });
  const models = [
    { day: day("2026-12-10"), model: "anthropic/claude", usd: 2, unpriced: 0 },
    { day: day("2026-12-12"), model: "anthropic/claude", usd: 1, unpriced: 1 },
  ];
  return { vercel, models };
}

test("the view follows the shape on org-brain-ui #142", () => {
  const view = spendView({ ...rows(), period: PERIOD, now: NOW });
  assert.deepEqual(view.period, { start: "2026-12-05", end: "2027-01-05", today: "2026-12-14" });
  assert.equal(view.budget, MONTHLY_BUDGET_USD);
  assert.equal(view.daily.length, 10);
  assert.deepEqual(view.daily[0], { date: "2026-12-05", total: 1.5, estimated: false });
  assert.equal(view.daily.find((d) => d.date === "2026-12-12").estimated, true);
  // Vercel: 9 days of $1 builds + 8 × $0.50 + $4 observability + $0.75 today = $17.75. Models: $3.
  const [vercel, openrouter, neon] = view.vendors;
  assert.equal(vercel.spent, 17.75);
  assert.equal(openrouter.spent, 3);
  assert.equal(view.total.spent, 20.75);
  assert.equal(vercel.share, 0.855);
  assert.equal(openrouter.estimated, true);
  assert.deepEqual(neon, { id: "neon", name: "Neon", connected: false });
  assert.deepEqual(vercel.daily.at(-2).byService, { "Monitoring (Observability Plus)": 4, Builds: 1 });
  // The $20 credit: running total reaches $20 only past the period so far? 17.75 < 20, so not used up.
  assert.equal(vercel.credit.usedUpOn, null);
  assert.equal(view.total.yesterday, 5);
  assert.equal(view.total.previous10.length, 8);
  assert.ok(view.savings.length >= 1);
});

test("the forecast is spent so far plus the days left at two rates, low first", () => {
  const view = spendView({ ...rows(), period: PERIOD, now: NOW });
  const { low, high } = view.total.forecast;
  assert.ok(low.amount <= high.amount);
  // Last 7 complete days (7–13 Dec): 1.5 × 6 + 5 = 14, plus $2 and $1 of models = $17 → $2.43 a day.
  // Today: $0.75 in 12 h → $1.50 a day. 21 days after today. Spent 20.75 + 0.75 left today.
  assert.equal(low.amount, Math.round(20.75 + 0.75 + 1.5 * 21));
  assert.equal(high.amount, Math.round(20.75 + 0.75 + (17 / 7) * 21));
  assert.equal(low.rule, "today's rate holds");
});

test("in the first 6 hours of a billing day, today's rate is yesterday's total", () => {
  const view = spendView({ ...rows(), period: PERIOD, now: "2026-12-14T09:00:00.000Z" });
  // One hour in: $0.75 would be $18 a day. Yesterday was $5, so the high rule uses $5 a day.
  const rule = [view.total.forecast.low, view.total.forecast.high].find((f) => f.rule === "today's rate holds");
  assert.equal(rule.amount, Math.round(20.75 + 5 * (23 / 24) + 5 * 21));
});

test("what changed names a service that jumped on the last complete day", () => {
  const view = spendView({ ...rows(), period: PERIOD, now: NOW });
  const found = view.changes.filter((change) => change.status === "info");
  assert.equal(found.length, 1);
  assert.equal(found[0].vendorId, "vercel");
  assert.match(found[0].text, /Monitoring \(Observability Plus\): \$4\.00 on 2026-12-13, against \$0\.50 a day before/);
});

test("the Vercel credit is used up on the first day the running total reaches it", () => {
  const vercel = [5, 6, 7].map((d) => ({ day: day(`2026-12-0${d}`), service: "Builds", usd: 8 }));
  const view = spendView({ vercel, models: [], period: PERIOD, now: NOW });
  assert.equal(view.vendors[0].credit.usedUpOn, "2026-12-07");
});

test("Vercel's charges are totalled per day and service as well as per project", () => {
  const line = (service, project, cost) => JSON.stringify({ ChargeCategory: "Usage", ChargePeriodStart: "2026-12-13T08:00:00.000Z", ServiceName: service, ListCost: cost, Tags: { ProjectName: project } });
  const usage = usageFromCharges([line("Builds", "a", 1), line("Builds", "b", 2), line("Traces", "a", 0.5), JSON.stringify({ ChargeCategory: "Purchase", ServiceName: "Pro", ListCost: 20 })].join("\n"));
  assert.deepEqual(usage.services.sort((x, y) => x.service.localeCompare(y.service)), [
    { day: "2026-12-13T08:00:00.000Z", service: "Builds", usd: 3 },
    { day: "2026-12-13T08:00:00.000Z", service: "Traces", usd: 0.5 },
  ]);
  assert.equal(usage.charges.length, 2);
});

test("only a platform owner may read it; without a Vercel token it says so", async () => {
  const store = { modelSpendByBillingDay: async () => rows().models };
  const person = { identity: { provider: "clerk", tenant: "t", externalId: "u" } };
  const denied = await getSpend(store, person, { now: NOW, readVercel: async () => ({ services: [], period: PERIOD }), authorize: async () => ({ allowed: false }) });
  assert.equal(denied.status, 403);
  const allow = async ({ action }) => ({ allowed: action === "platform.view_spend" });
  assert.equal((await getSpend(store, person, { now: NOW, readVercel: null, authorize: allow })).status, 503);
  const answer = await getSpend(store, person, { now: NOW, readVercel: async () => ({ services: rows().vercel, period: PERIOD }), authorize: allow });
  assert.equal(answer.status, 200);
  assert.equal(answer.body.total.spent, 20.75);
});

test("Vercel services fall into the design's driver groups", async () => {
  const { vercelGroupOf } = await import("../lib/web-spend.mjs");
  assert.equal(vercelGroupOf("Build CPU Minutes"), "Builds");
  assert.equal(vercelGroupOf("Tracing Spans"), "Monitoring (Observability Plus)");
  assert.equal(vercelGroupOf("Sandbox Provisioned Memory"), "Agent sandboxes");
  assert.equal(vercelGroupOf("Snapshot Storage"), "Saved snapshots");
  assert.equal(vercelGroupOf("Fluid Active CPU"), "Servers");
  assert.equal(vercelGroupOf("Something New"), "Other");
});

test("what changed lists written notes and the day the credit ran out, newest first", () => {
  const vercel = [5, 6, 7].map((d) => ({ day: day(`2026-12-0${d}`), service: "Builds", usd: 8 }));
  const view = spendView({ vercel, models: [], period: PERIOD, now: NOW });
  const dates = view.changes.map((change) => change.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.ok(view.changes.some((change) => change.status === "in_progress" && change.date === "2026-12-12" && change.url));
  assert.ok(view.changes.some((change) => change.text === "Vercel's $20 included credit ran out." && change.date === "2026-12-07"));
});

test("a written note replaces a found line for the same day and vendor", () => {
  const note = NOTES[0];
  // A Vercel jump on the noted day, with that day as the last complete day.
  const vercel = [];
  for (let d = 5; d <= 12; d++) vercel.push({ day: day(`2026-12-${String(d).padStart(2, "0")}`), service: "Observability Events", usd: d === 12 ? 9 : 0.5 });
  const view = spendView({ vercel, models: [], period: PERIOD, now: "2026-12-13T20:00:00.000Z" });
  const sameDay = view.changes.filter((change) => change.date === note.date && change.vendorId === note.vendorId);
  assert.equal(sameDay.length, 1);
  assert.equal(sameDay[0].status, note.status);
  assert.equal(sameDay[0].amount, null);
});

// Owner, 17 Dec 2026: the 75th and 90th percentile lines, over the same window.
test("the 75th and 90th percentiles of the daily total cover the same 30 complete days", async () => {
  const { percentile, PERCENTILE_WINDOW_DAYS } = await import("../lib/web-spend.mjs");
  assert.equal(PERCENTILE_WINDOW_DAYS, 30);
  assert.equal(percentile([1, 2, 3, 4, 5], 75), 4);
  assert.equal(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 90), 9.1);
  assert.equal(percentile([], 90), null);

  // 30 complete days before 14 Dec 08:00: 14 Nov to 13 Dec. Day n of them costs $n, across vendors.
  const vercel = [];
  const models = [];
  for (let n = 1; n <= 30; n++) {
    const date = new Date(Date.parse("2026-11-13T08:00:00.000Z") + n * 86_400_000).toISOString();
    vercel.push({ day: date, service: "Build CPU Minutes", usd: n - 0.5 });
    models.push({ day: date, model: "anthropic/claude", usd: 0.5, unpriced: 0 });
  }
  // Today is open and does not count; nor does a day before the window.
  vercel.push({ day: "2026-12-14T08:00:00.000Z", service: "Build CPU Minutes", usd: 500 });
  vercel.push({ day: "2026-11-13T08:00:00.000Z", service: "Build CPU Minutes", usd: 500 });
  const view = spendView({ vercel, models, period: { start: "2026-12-05T08:00:00.000Z", end: "2027-01-05T08:00:00.000Z" }, now: "2026-12-14T20:00:00.000Z" });
  assert.deepEqual(view.total.percentiles, { days: 30, from: "2026-11-14", to: "2026-12-13", p75: 22.75, p90: 27.1 });
});
