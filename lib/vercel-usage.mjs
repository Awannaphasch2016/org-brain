// An organisation's share of the Vercel bill (issue #484), for the
// infrastructure tab of its /costs page.
//
// Source: Vercel's billing API (GET /v1/billing/charges, FOCUS rows, one line
// of JSON each). Usage rows are read at list price (ListCost): on the Pro plan
// BilledCost stays 0 until the plan's monthly usage credit is used up, so it
// would hide what the work costs. Vercel totals usage per billing day, which
// runs 08:00 to 08:00 UTC, and the open day's total grows during the day.
//
// Allocation, per billing day:
// - an organisation's own app (the Vercel project of one of its projects,
//   vercelProjectName) is all its own;
// - each shared project is split by the organisation's share of that day's
//   workflow work: the cost of its model calls, or their tokens on a day
//   where no call has a cost;
// - a day with no model call in any organisation is not allocated;
// - every other Vercel project is left out, and its name never shown.
//
// The token is read server-side (FACTORY_VERCEL_TOKEN) and never printed.

import { vercelProjectName } from "./vercel-previews.mjs";

// The platform's own Vercel projects, which every organisation shares: the
// ones PLATFORM_VERCEL_PROJECTS names (comma-separated), else this app's own
// project (the first label of its production address, which Vercel sets) and
// the web app, org-brain-ui.
export function sharedProjects(env = process.env) {
  const named = String(env.PLATFORM_VERCEL_PROJECTS ?? "").split(",").map((name) => name.trim()).filter(Boolean);
  if (named.length) return named;
  const own = String(env.VERCEL_PROJECT_PRODUCTION_URL ?? "").split(".")[0].trim();
  return [...(own ? [own] : []), "org-brain-ui"];
}
export const ALLOCATION_RULE =
  "Your own apps count in full. The shared platform (Org Brain and its web app) is split each billing day by your share of that day's AI model spend; days with no AI work are not charged to anyone.";

const HOUR = 3600e3;

// The start of the Vercel billing day (08:00 UTC) a time falls in, as ISO.
export function billingDayOf(time) {
  const at = new Date(time).getTime() - 8 * HOUR;
  const day = new Date(at);
  return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 8)).toISOString();
}

// The usage rows of a charges answer: [{ day, project, usd }], one per day
// and Vercel project, plus the billing period they belong to, and the whole
// team's usage per day and Vercel service (FOCUS ServiceName, for example
// "Build CPU Minutes"): services, [{ day, service, usd }], for the owner's
// Spend page (org-brain-ui #142).
export function usageFromCharges(text) {
  const totals = new Map();
  const byService = new Map();
  let period = null;
  for (const line of String(text ?? "").split("\n")) {
    if (!line.trim()) continue;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      continue;
    }
    if (row?.ChargeCategory !== "Usage") continue;
    const day = new Date(row.ChargePeriodStart).toISOString();
    const project = String(row.Tags?.ProjectName ?? "");
    const key = `${day}\u0000${project}`;
    totals.set(key, (totals.get(key) ?? 0) + Number(row.ListCost ?? 0));
    const serviceKey = `${day}\u0000${String(row.ServiceName ?? row.ChargeDescription ?? "Other")}`;
    byService.set(serviceKey, (byService.get(serviceKey) ?? 0) + Number(row.ListCost ?? 0));
    if (row.BillingPeriodStart && (!period || row.BillingPeriodStart > period.start)) period = { start: new Date(row.BillingPeriodStart).toISOString(), end: new Date(row.BillingPeriodEnd).toISOString() };
  }
  const charges = [...totals].map(([key, usd]) => {
    const [day, project] = key.split("\u0000");
    return { day, project, usd };
  });
  const services = [...byService].map(([key, usd]) => {
    const [day, service] = key.split("\u0000");
    return { day, service, usd };
  });
  return { charges, services, period };
}

// Reads the charges between two times from Vercel. Throws on failure.
export async function fetchCharges({ token, teamId = null, from, to, fetchImpl = fetch }) {
  const url = new URL("https://api.vercel.com/v1/billing/charges");
  url.searchParams.set("from", from);
  url.searchParams.set("to", to);
  if (teamId) url.searchParams.set("teamId", teamId);
  const response = await fetchImpl(url.toString(), { headers: { authorization: `Bearer ${token}` } });
  const text = await response.text();
  if (!response.ok) {
    const error = new Error(`Vercel billing read failed: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return usageFromCharges(text);
}

// The shares of the shared projects per billing day: { day: { org: share } }.
export function sharesByDay(work) {
  const byDay = new Map();
  for (const entry of work) {
    const list = byDay.get(entry.day) ?? [];
    list.push(entry);
    byDay.set(entry.day, list);
  }
  const shares = {};
  for (const [day, list] of byDay) {
    const cost = list.reduce((sum, entry) => sum + entry.costUsd, 0);
    const weigh = cost > 0 ? (entry) => entry.costUsd : (entry) => entry.tokens;
    const total = list.reduce((sum, entry) => sum + weigh(entry), 0);
    if (!(total > 0)) continue;
    shares[day] = Object.fromEntries(list.map((entry) => [entry.organization, weigh(entry) / total]));
  }
  return shares;
}

// One organisation's part of the charges. appsOf: the Vercel project names
// of its own apps; shared: the platform's projects. Returns the totals the endpoint shows.
export function allocate({ charges, organization, apps, shares, shared: platform }) {
  const own = new Map();
  const shared = new Map();
  const days = new Map();
  for (const { day, project, usd } of charges) {
    let part = 0;
    if (apps.has(project)) {
      part = usd;
      own.set(project, (own.get(project) ?? 0) + part);
    } else if (platform.includes(project)) {
      const share = shares[day]?.[organization] ?? 0;
      part = usd * share;
      const entry = shared.get(project) ?? { pool: 0, usd: 0 };
      entry.pool += usd;
      entry.usd += part;
      shared.set(project, entry);
    } else continue;
    days.set(day, (days.get(day) ?? 0) + part);
  }
  const cents = (value) => Math.round(value * 1e4) / 1e4;
  const ownApps = [...own].map(([vercelProject, usd]) => ({ vercelProject, usd: cents(usd) }));
  const sharedRows = [...shared].map(([vercelProject, { pool, usd }]) => ({ vercelProject, poolUsd: cents(pool), sharePct: pool > 0 ? Math.round((usd / pool) * 1000) / 10 : 0, usd: cents(usd) }));
  const total = [...days.values()].reduce((sum, usd) => sum + usd, 0);
  return {
    totalUsd: cents(total),
    ownApps,
    shared: sharedRows,
    days: [...days].sort(([a], [b]) => a.localeCompare(b)).map(([day, usd]) => ({ day, usd: cents(usd) })),
  };
}

// A straight line through the readings (least squares): dollars per hour.
export function fitReadings(readings) {
  if (readings.length < 2) return null;
  const points = readings.map((reading) => ({ t: Date.parse(reading.at) / HOUR, y: reading.usd }));
  const mt = points.reduce((sum, point) => sum + point.t, 0) / points.length;
  const my = points.reduce((sum, point) => sum + point.y, 0) / points.length;
  const spread = points.reduce((sum, point) => sum + (point.t - mt) ** 2, 0);
  if (!(spread > 0)) return null;
  const slope = points.reduce((sum, point) => sum + (point.t - mt) * (point.y - my), 0) / spread;
  return { usdPerHour: Math.round(slope * 1e4) / 1e4, since: readings[0].at };
}

const cache = new Map();

// The charges of the last 35 days, read at most once every five minutes.
export async function cachedCharges({ token, teamId = null, now = Date.now(), fetchImpl = fetch, maxAgeMs = 5 * 60e3 }) {
  const key = `${teamId ?? ""}`;
  const hit = cache.get(key);
  if (hit && now - hit.at < maxAgeMs) return hit.value;
  const value = await fetchCharges({ token, teamId, from: new Date(now - 35 * 24 * HOUR).toISOString(), to: new Date(now + 24 * HOUR).toISOString(), fetchImpl });
  cache.set(key, { at: now, value });
  return value;
}

export function clearChargesCache() {
  cache.clear();
}

// The Vercel app names of each organisation's projects.
export function appsByOrganization(projects) {
  const apps = new Map();
  for (const { project_key: key, organization } of projects) {
    const list = apps.get(organization) ?? new Set();
    list.add(vercelProjectName(key));
    apps.set(organization, list);
  }
  return apps;
}
