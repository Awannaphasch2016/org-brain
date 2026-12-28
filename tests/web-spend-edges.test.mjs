// The edges of the two bill readers: Vercel's charges (lib/vercel-usage.mjs)
// and the owner's Spend page made from them (lib/web-spend.mjs).
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { allocate, appsByOrganization, cachedCharges, clearChargesCache, fetchCharges, fitReadings, sharedProjects, sharesByDay, usageFromCharges } from "../lib/vercel-usage.mjs";
import { getSpend, percentile, spendView } from "../lib/web-spend.mjs";

const day = (date) => `${date}T08:00:00.000Z`;
const PERIOD = { start: day("2026-12-05"), end: day("2027-01-05") };
const NOW = "2026-12-14T20:00:00.000Z";
const allow = async () => ({ allowed: true });
const charge = (extra = {}) => ({ ChargeCategory: "Usage", ChargePeriodStart: "2026-12-13T08:00:00Z", ServiceName: "Builds", ListCost: 1, Tags: { ProjectName: "app" }, ...extra });
const answering = (text, status = 200) => {
  const calls = [];
  return { calls, fetchImpl: async (url, init) => (calls.push({ url: new URL(url), init }), { ok: status < 400, status, text: async () => text }) };
};

beforeEach(clearChargesCache);

// --- Vercel's charges -------------------------------------------------------

test("lines that are not JSON and rows without a project, service or cost do not spoil the totals", () => {
  const lines = ["", "not json", "null", JSON.stringify(charge()), JSON.stringify(charge({ Tags: undefined, ServiceName: undefined, ListCost: "0.5" })), JSON.stringify(charge({ ListCost: undefined }))];
  assert.deepEqual(usageFromCharges(lines.join("\n")), {
    charges: [{ day: day("2026-12-13"), project: "app", usd: 1 }, { day: day("2026-12-13"), project: "", usd: 0.5 }],
    services: [{ day: day("2026-12-13"), service: "Builds", usd: 1 }, { day: day("2026-12-13"), service: "Other", usd: 0.5 }],
    period: null,
  });
  assert.deepEqual(usageFromCharges(null), { charges: [], services: [], period: null });
});

test("the billing period is the newest one, whatever the order of the rows", () => {
  const older = charge({ BillingPeriodStart: "2026-11-05T08:00:00Z", BillingPeriodEnd: "2026-12-05T08:00:00Z" });
  const newer = charge({ BillingPeriodStart: "2026-12-05T08:00:00Z", BillingPeriodEnd: "2027-01-05T08:00:00Z" });
  for (const rows of [[older, newer], [newer, older]]) assert.deepEqual(usageFromCharges(rows.map((row) => JSON.stringify(row)).join("\n")).period, PERIOD);
});

test("a refused billing read throws with the status, and never repeats the answer or the token", async () => {
  const { fetchImpl } = answering("private answer", 403);
  await assert.rejects(fetchCharges({ token: "tok-1", from: "a", to: "b", fetchImpl }), (error) => {
    assert.equal(error.status, 403);
    assert.equal(error.message, "Vercel billing read failed: 403");
    return true;
  });
});

test("charges are read again only after five minutes, and separately for each team", async () => {
  const { calls, fetchImpl } = answering(JSON.stringify(charge()));
  const now = Date.parse(NOW);
  const first = await cachedCharges({ token: "t", teamId: "team_a", now, fetchImpl });
  assert.equal(await cachedCharges({ token: "t", teamId: "team_a", now: now + 5 * 60e3 - 1, fetchImpl }), first);
  assert.equal(calls.length, 1);
  await cachedCharges({ token: "t", teamId: "team_a", now: now + 5 * 60e3, fetchImpl });
  await cachedCharges({ token: "t", now, fetchImpl });
  assert.deepEqual(calls.map(({ url }) => url.searchParams.get("teamId")), ["team_a", "team_a", null]);
  assert.equal(calls[0].url.searchParams.get("from"), "2026-11-09T20:00:00.000Z");
  assert.equal(calls[0].url.searchParams.get("to"), "2026-12-15T20:00:00.000Z");
  assert.equal(calls[0].init.headers.authorization, "Bearer t");
});

test("a failed billing read is not kept: the next call reads again", async () => {
  await assert.rejects(cachedCharges({ token: "t", now: 0, fetchImpl: answering("", 500).fetchImpl }));
  const value = await cachedCharges({ token: "t", now: 1, fetchImpl: answering(JSON.stringify(charge())).fetchImpl });
  assert.equal(value.charges[0].usd, 1);
});

test("a day's work is split by cost when any call has one, and a day without work has no shares", () => {
  const shares = sharesByDay([
    { day: "d1", organization: "a", costUsd: 3, tokens: 1 },
    { day: "d1", organization: "b", costUsd: 1, tokens: 999 },
    { day: "d2", organization: "a", costUsd: 0, tokens: 0 },
  ]);
  assert.deepEqual(shares, { d1: { a: 0.75, b: 0.25 } });
});

test("an organisation with no work pays nothing of the shared platform, and other projects are left out", () => {
  const charges = [{ day: "d2", project: "platform", usd: 2 }, { day: "d1", project: "platform", usd: 0 }, { day: "d1", project: "somebody-else", usd: 9 }];
  assert.deepEqual(allocate({ charges, organization: "a", apps: new Set(), shares: { d2: { b: 1 } }, shared: ["platform"] }), {
    totalUsd: 0,
    ownApps: [],
    shared: [{ vercelProject: "platform", poolUsd: 2, sharePct: 0, usd: 0 }],
    days: [{ day: "d1", usd: 0 }, { day: "d2", usd: 0 }],
  });
});

test("the rate is the slope of the readings, and there is none without two different times", () => {
  const at = (hour, usd) => ({ at: `2026-12-14T${hour}:00:00.000Z`, usd });
  assert.deepEqual(fitReadings([at("08", 1), at("10", 2), at("12", 3)]), { usdPerHour: 0.5, since: "2026-12-14T08:00:00.000Z" });
  assert.equal(fitReadings([]), null);
  assert.equal(fitReadings([at("08", 1), at("08", 2)]), null);
});

test("without settings only the web app is shared, and each organisation gets its own apps", () => {
  assert.deepEqual(sharedProjects({ PLATFORM_VERCEL_PROJECTS: " , " }), ["org-brain-ui"]);
  const apps = appsByOrganization([{ project_key: "one", organization: "a" }, { project_key: "two", organization: "b" }, { project_key: "three", organization: "a" }]);
  assert.deepEqual([...apps].map(([organization, names]) => [organization, names.size]), [["a", 2], ["b", 1]]);
});

// --- the Spend page -----------------------------------------------------------

test("a refused reader causes no read of any bill", async () => {
  const forbidden = async () => assert.fail("nothing may be read");
  for (const decision of [{ allowed: false }, {}, { allowed: "yes" }]) {
    const answer = await getSpend({ modelSpendByBillingDay: forbidden }, { identity: "u" }, { now: NOW, readVercel: forbidden, readNeon: forbidden, authorize: async () => decision });
    assert.equal(answer.status, 403);
  }
});

test("when Vercel cannot be read the page is unavailable, and the cause is not shown", async () => {
  const answer = await getSpend({}, { identity: "u" }, { now: NOW, readVercel: async () => { throw new Error("token tok-1 refused"); }, authorize: allow });
  assert.deepEqual(answer, { status: 503, body: { error: { code: "unavailable", message: "Vercel's bill can't be read right now." } } });
});

test("model spend is read from the earlier of the period's start and the 30-day window, to the end of today", async () => {
  const asked = [];
  const store = { modelSpendByBillingDay: async (range) => (asked.push(range), []) };
  const read = (period) => getSpend(store, { identity: "u" }, { now: NOW, readVercel: async () => ({ services: [], period }), authorize: allow });
  await read(PERIOD);
  await read({ start: day("2026-11-10"), end: day("2026-12-20") });
  await read(null);
  assert.deepEqual(asked, [
    { since: day("2026-11-14"), until: day("2026-12-15") },
    { since: day("2026-11-10"), until: day("2026-12-15") },
    { since: day("2026-11-14"), until: day("2026-12-15") },
  ]);
});

test("a period with nothing in it is all zeros, not a division by zero", () => {
  const view = spendView({ period: { start: day("2026-12-14"), end: PERIOD.end }, now: NOW });
  assert.deepEqual(view.daily, [{ date: "2026-12-14", total: 0, estimated: false }]);
  assert.deepEqual(view.vendors.map((vendor) => vendor.share), [0, 0, undefined]);
  assert.equal(view.total.yesterday, null);
  assert.equal(view.total.average10d, 0);
  assert.deepEqual([view.total.forecast.low.amount, view.total.forecast.high.amount], [0, 0]);
});

test("rows outside the period are not counted as spent in it", () => {
  const vercel = ["2026-12-04", "2026-12-05", "2026-12-15"].map((date) => ({ day: day(date), service: "Builds", usd: 2 }));
  assert.equal(spendView({ vercel, period: PERIOD, now: NOW }).total.spent, 2);
});

test("a model call without a reported cost marks its day estimated, even when the day costs nothing", () => {
  const view = spendView({ models: [{ day: day("2026-12-10"), model: "m", usd: 0, unpriced: 2 }], period: PERIOD, now: NOW });
  assert.deepEqual(view.daily.filter((entry) => entry.estimated), [{ date: "2026-12-10", total: 0, estimated: true }]);
  assert.deepEqual(view.sources.map((source) => source.estimated), [false, true]);
});

test("a finished period, shown until Vercel has a row of the next one, has no open day and nothing left to forecast", () => {
  // The period ended on 5 Jan 08:00. Its last day, 4 Jan, cost $5; every other day $1.
  const vercel = [];
  for (let t = Date.parse(PERIOD.start); t < Date.parse(PERIOD.end); t += 86_400_000) vercel.push({ day: new Date(t).toISOString(), service: "Builds", usd: 1 });
  vercel.at(-1).usd = 5;
  const { total } = spendView({ vercel, period: PERIOD, now: "2027-01-05T09:00:00.000Z" });
  assert.equal(total.spent, 35);
  assert.deepEqual([total.forecast.low.amount, total.forecast.high.amount], [35, 35]);
  assert.equal(total.yesterday, 5);
  assert.equal(total.average10d, 1.4);
});

test("a percentile of one value is that value, and the input keeps its order", () => {
  assert.equal(percentile([7], 90), 7);
  const values = [3, 1, 2];
  assert.equal(percentile(values, 100), 3);
  assert.equal(percentile(values, 0), 1);
  assert.deepEqual(values, [3, 1, 2]);
});
