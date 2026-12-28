// GET /web/spend: what the company pays each vendor, for the owner's Spend
// page (org-brain-ui #142; design: Figma PZuCRyovy7udRI6p9GzjSb, node 40:15).
// Only a platform owner may read it (permission platform.view_spend).
//
// Days are Vercel billing days, 08:00 to 08:00 UTC, so the page agrees with
// the infrastructure tab of /costs. A date is the UTC date the day starts on.
// - Vercel: the whole team's usage at list price (lib/vercel-usage.mjs), per
//   FOCUS service. List price, because on the Pro plan the billed cost stays 0
//   until the included credit is used up.
// - OpenRouter: the model calls Org Brain records (model_calls.cost_usd), per
//   model. A day with a call whose cost OpenRouter did not report is estimated.
// - Neon (owner, 17 Dec 2026): the organization's usage from Neon's
//   consumption API at Launch list prices (lib/neon-usage.mjs). History
//   starts when the organization left the Free plan, 17 Dec 2026.
//
// Forecast for the period's end: low = the last 7 complete days' average
// holds for the days left; high = today's rate so far holds. "What changed"
// compares the last complete day with the 7 complete days before it.

import { billingDayOf } from "./vercel-usage.mjs";
import { NEON_TRANSFER_ALLOWANCE_GB } from "./neon-usage.mjs";

const HOUR = 3600e3;
const DAY = 24 * HOUR;
// The owner's monthly spending budget (design round 6). Org Brain has no
// setting for it yet.
export const MONTHLY_BUDGET_USD = 200;
// The usage credit included in Vercel's Pro plan each billing period.
export const VERCEL_INCLUDED_CREDIT_USD = 20;
// Savings the cost optimizer has proposed and the owner has not decided yet.
// Each is one Save pill next to the service it reduces. Nothing changes from
// the page: the owner decides on the proposal issue. Edit by pull request.
export const SAVINGS = Object.freeze([
  Object.freeze({ vendorId: "vercel", service: "Monitoring (Observability Plus)", title: "Trace 1 in 10 requests", monthly: 4.8, proposalUrl: "https://github.com/Awannaphasch2016/org-brain/issues/566" }),
]);

// Vercel's services grouped the way the Spend page names its cost drivers
// (design round 6). The first group whose pattern matches wins.
export const VERCEL_GROUPS = Object.freeze([
  ["Builds", /^Build|^Deployment/i],
  ["Monitoring (Observability Plus)", /Observability|Tracing|Log/i],
  ["Agent sandboxes", /^Sandbox/i],
  ["Saved snapshots", /Snapshot/i],
  ["Servers", /Fluid|Function|Workflow|Queue|Edge|CDN|Origin|Data Transfer|Middleware|ISR|Image/i],
]);
export function vercelGroupOf(service) {
  return VERCEL_GROUPS.find(([, pattern]) => pattern.test(String(service ?? "")))?.[0] ?? "Other";
}

// "What changed" lines a person wrote, with whether the cause is handled:
// status in_progress or done. Edit by pull request. Lines the read finds
// itself (a service that jumped, the day the Vercel credit ran out) are info.
export const NOTES = Object.freeze([
  Object.freeze({ date: "2026-12-12", vendorId: "vercel", text: "$9.31 in one day: open web-app tabs re-checked the server every 20 s.", status: "in_progress", url: "https://github.com/Awannaphasch2016/org-brain-ui/issues/134" }),
]);

// Owner, 17 Dec 2026: the daily chart's upper reference lines, the 75th and
// 90th percentiles of the daily total, both over the same window: the last
// 30 complete billing days, whatever billing period they fall in.
export const PERCENTILE_WINDOW_DAYS = 30;

// The p-th percentile (0-100) of values, interpolated between the nearest
// ranks (the spreadsheet PERCENTILE.INC rule).
export function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return null;
  const rank = (p / 100) * (sorted.length - 1);
  const low = Math.floor(rank);
  return sorted[low] + (sorted[Math.min(low + 1, sorted.length - 1)] - sorted[low]) * (rank - low);
}

const round = (value, places = 2) => Math.round(value * 10 ** places) / 10 ** places;
const dateOf = (iso) => String(iso).slice(0, 10);
const sum = (values) => values.reduce((total, value) => total + value, 0);
const mean = (values) => (values.length ? sum(values) / values.length : 0);
const money = (value) => `$${value < 10 ? value.toFixed(2) : Math.round(value)}`;

// The page's answer, from the period's rows. Pure: every input is given.
//   vercel: [{ day, service, usd }] (ISO billing-day starts); models: [{ day, model, usd, unpriced }]
//   period: { start, end } ISO; now: ISO time.
//   neon: { rows: [{ day, project, service, usd }], usage, projects } (lib/neon-usage.mjs), or null when Neon is not read.
export function spendView({ vercel = [], models = [], neon = null, period, now, budget = MONTHLY_BUDGET_USD, vercelConnected = true }) {
  const today = billingDayOf(now);
  const start = period?.start ?? today;
  const end = period?.end ?? new Date(Date.parse(today) + 31 * DAY).toISOString();
  const days = [];
  for (let t = Date.parse(start); t <= Date.parse(today) && t < Date.parse(end); t += DAY) days.push(new Date(t).toISOString());

  const vendorDaily = (rows, key) => {
    const byDay = new Map(days.map((day) => [day, { total: 0, byService: {}, unpriced: 0 }]));
    for (const row of rows) {
      const entry = byDay.get(row.day);
      if (!entry || !(row.usd > 0 || row.unpriced > 0)) continue;
      entry.total += row.usd;
      entry.unpriced += row.unpriced ?? 0;
      const name = row[key] || "Other";
      entry.byService[name] = (entry.byService[name] ?? 0) + row.usd;
    }
    return days.map((day) => {
      const entry = byDay.get(day);
      const byService = Object.fromEntries(Object.entries(entry.byService).filter(([, usd]) => usd >= 0.005).sort(([, a], [, b]) => b - a).map(([name, usd]) => [name, round(usd)]));
      return { date: dateOf(day), total: round(entry.total), byService, estimated: entry.unpriced > 0 };
    });
  };

  const vercelDaily = vendorDaily(vercel.map((row) => ({ ...row, service: vercelGroupOf(row.service) })), "service");
  const modelDaily = vendorDaily(models, "model");
  const neonDaily = vendorDaily(neon?.rows ?? [], "service");
  const spentOf = (daily) => round(sum(daily.map((day) => day.total)));
  const vercelSpent = spentOf(vercelDaily);
  const modelSpent = spentOf(modelDaily);
  const neonSpent = spentOf(neonDaily);
  const spent = round(vercelSpent + modelSpent + neonSpent);
  const share = (value) => (spent > 0 ? round(value / spent, 3) : 0);

  // The Vercel credit runs out on the first day its running total reaches it.
  let running = 0;
  let usedUpOn = null;
  for (const day of vercelDaily) {
    running += day.total;
    if (usedUpOn == null && running >= VERCEL_INCLUDED_CREDIT_USD) usedUpOn = day.date;
  }

  // The percentile window: complete billing days only, from every vendor's rows.
  const windowDays = [];
  for (let i = PERCENTILE_WINDOW_DAYS; i >= 1; i--) windowDays.push(new Date(Date.parse(today) - i * DAY).toISOString());
  const windowTotals = new Map(windowDays.map((day) => [day, 0]));
  for (const row of [...vercel, ...models, ...(neon?.rows ?? [])]) if (windowTotals.has(row.day) && row.usd > 0) windowTotals.set(row.day, windowTotals.get(row.day) + row.usd);
  const windowValues = [...windowTotals.values()];
  const percentiles = {
    days: PERCENTILE_WINDOW_DAYS,
    from: dateOf(windowDays[0]),
    to: dateOf(windowDays.at(-1)),
    p75: round(percentile(windowValues, 75)),
    p90: round(percentile(windowValues, 90)),
  };

  const daily = days.map((day, i) => ({ date: dateOf(day), total: round(vercelDaily[i].total + modelDaily[i].total + neonDaily[i].total), estimated: modelDaily[i].estimated }));
  // Today is still open, so it is not a complete day. When Vercel has no row
  // of the next period yet, the period shown is over and holds no open day.
  const periodOver = Date.parse(today) >= Date.parse(end);
  const complete = periodOver ? daily : daily.slice(0, -1);
  const yesterday = complete.at(-1) ?? null;
  const last10 = complete.slice(-10);
  const previous10 = complete.slice(-11, -1).map((day) => ({ date: day.date, amount: day.total }));

  // Forecast: the days left after today, at two rates.
  const elapsed = Math.max(Date.parse(now) - Date.parse(today), HOUR);
  const todaySoFar = daily.at(-1)?.total ?? 0;
  // Early in a billing day one build, scaled to 24 h, says little: until
  // 6 hours have passed, today's rate is yesterday's total.
  const todayRate = elapsed < 6 * HOUR ? (yesterday?.total ?? 0) : (todaySoFar / elapsed) * DAY;
  const weekRate = mean(complete.slice(-7).map((day) => day.total));
  const todayLeft = periodOver ? 0 : todayRate * Math.max(0, 1 - elapsed / DAY);
  const daysLeft = Math.max(0, Math.round((Date.parse(end) - Date.parse(today)) / DAY) - 1);
  const atRate = (rate) => spent + todayLeft + rate * daysLeft;
  const [low, high] = [
    { amount: Math.round(atRate(weekRate)), rule: "7-day average holds" },
    { amount: Math.round(atRate(todayRate)), rule: "today's rate holds" },
  ].sort((a, b) => a.amount - b.amount);

  // What changed: the last complete day against the 7 complete days before it.
  const changes = [];
  if (complete.length >= 2) {
    const last = complete.length - 1;
    const before = Math.max(0, last - 7);
    for (const [vendorId, vendorName, vendorRows] of [["vercel", "Vercel", vercelDaily], ["openrouter", "OpenRouter", modelDaily], ...(neon ? [["neon", "Neon", neonDaily]] : [])]) {
      const names = new Set(vendorRows.slice(before, last + 1).flatMap((day) => Object.keys(day.byService)));
      for (const name of names) {
        const then = mean(vendorRows.slice(before, last).map((day) => day.byService[name] ?? 0));
        const nowUsd = vendorRows[last].byService[name] ?? 0;
        const diff = nowUsd - then;
        if (Math.abs(diff) < 0.5) continue;
        if (then > 0 && nowUsd > 0 && nowUsd / then < 2 && then / nowUsd < 2) continue;
        const text = diff > 0 ? `${vendorName} ${name}: ${money(nowUsd)} on ${vendorRows[last].date}, against ${money(then)} a day before` : `${vendorName} ${name}: down to ${money(nowUsd)} on ${vendorRows[last].date}, from ${money(then)} a day`;
        changes.push({ date: vendorRows[last].date, vendorId, text, amount: round(diff), status: "info" });
      }
    }
    changes.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
  }
  const found = changes.slice(0, 3);
  if (usedUpOn) found.push({ date: usedUpOn, vendorId: "vercel", text: `Vercel's $${VERCEL_INCLUDED_CREDIT_USD} included credit ran out.`, amount: null, status: "info" });
  // amount is null on lines without a measured jump: the page shows none.
  // A written note wins over a line found for the same day and vendor.
  const inPeriod = (note) => note.date >= dateOf(start) && note.date <= dateOf(today);
  const notes = NOTES.filter(inPeriod).map((note) => ({ amount: null, ...note }));
  const covered = new Set(notes.map((note) => `${note.date} ${note.vendorId}`));
  const allChanges = [...notes, ...found.filter((line) => !covered.has(`${line.date} ${line.vendorId}`))].sort((a, b) => b.date.localeCompare(a.date));

  const modelsEstimated = modelDaily.some((day) => day.estimated);
  const strip = (daily) => daily.map(({ date, total, byService }) => ({ date, total, byService }));
  return {
    updatedAt: new Date(now).toISOString(),
    period: { start: dateOf(start), end: dateOf(end), today: dateOf(today) },
    budget,
    total: {
      spent,
      forecast: { low, high },
      average10d: round(mean(last10.map((day) => day.total))),
      yesterday: yesterday ? yesterday.total : null,
      previous10,
      percentiles,
    },
    daily,
    vendors: [
      { id: "vercel", name: "Vercel", connected: vercelConnected, spent: vercelSpent, share: share(vercelSpent), credit: { included: VERCEL_INCLUDED_CREDIT_USD, usedUpOn }, daily: strip(vercelDaily), estimated: false },
      { id: "openrouter", name: "OpenRouter", connected: true, spent: modelSpent, share: share(modelSpent), credit: null, daily: strip(modelDaily), estimated: modelsEstimated },
      neon
        ? {
            id: "neon",
            name: "Neon",
            connected: true,
            spent: neonSpent,
            share: share(neonSpent),
            credit: null,
            daily: strip(neonDaily),
            estimated: false,
            // What was used this period, and what Launch includes: the Free
            // plan's transfer limit is what stopped the platform on 17 Dec.
            usage: { computeHours: round(neon.usage?.computeHours ?? 0, 1), storageGbMonth: round(neon.usage?.storageGbMonth ?? 0, 3), transferGb: round(neon.usage?.transferGb ?? 0, 2), transferIncludedGbPerProject: NEON_TRANSFER_ALLOWANCE_GB },
            projects: (neon.projects ?? []).map((project) => ({ id: project.id, name: project.name, spent: round(project.usd), transferGb: round(project.transferGb, 2) })),
          }
        : { id: "neon", name: "Neon", connected: false },
    ],
    changes: allChanges,
    savings: SAVINGS.map((saving) => ({ ...saving })),
    sources: [
      { vendorId: "vercel", source: "Vercel billing charges API, at list price", estimated: false },
      { vendorId: "openrouter", source: "Model calls recorded by Org Brain, at the cost OpenRouter reported", estimated: modelsEstimated },
      ...(neon ? [{ vendorId: "neon", source: "Neon consumption API, at Launch list price; a Neon day (UTC) is shown on the billing day of the same date", estimated: false }] : []),
    ],
  };
}

// GET /web/spend. readVercel({ now }): { services, period } (cachedCharges);
// null when no Vercel token is set.
// readNeon({ now }): lib/neon-usage.mjs, or null when no Neon key is set. A
// failed Neon read shows Neon as not connected; the rest of the page stands.
export async function getSpend(store, person, { now = new Date().toISOString(), readVercel = null, readNeon = null, authorize }) {
  const decision = await authorize({ identity: person.identity, action: "platform.view_spend" });
  if (decision.allowed !== true) return { status: 403, body: { error: { code: "permission", message: "Only a platform owner can see what the company spends." } } };
  if (!readVercel) return { status: 503, body: { error: { code: "unavailable", message: "Vercel's bill can't be read: no Vercel token is set." } } };
  let usage;
  try {
    usage = await readVercel({ now });
  } catch {
    return { status: 503, body: { error: { code: "unavailable", message: "Vercel's bill can't be read right now." } } };
  }
  const period = usage.period ?? null;
  const start = period?.start ?? billingDayOf(now);
  const until = new Date(Date.parse(billingDayOf(now)) + DAY).toISOString();
  // From the period's start or the percentile window's, whichever is earlier.
  const windowStart = new Date(Date.parse(billingDayOf(now)) - PERCENTILE_WINDOW_DAYS * DAY).toISOString();
  const models = await store.modelSpendByBillingDay({ since: windowStart < start ? windowStart : start, until });
  const neon = readNeon ? await readNeon({ now }).catch(() => null) : null;
  return { status: 200, body: spendView({ vercel: usage.services ?? [], models, neon, period, now }) };
}
