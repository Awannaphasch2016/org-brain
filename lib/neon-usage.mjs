// What Neon charges the company, for the Spend page (owner, 17 Dec 2026:
// "integrate it into the cost and spending page"). The Karant organization
// moved to Neon's Launch plan on 17 Dec 2026 after the Free plan's 5 GB
// data-transfer allowance ran out; Neon's usage history starts there.
//
// Read from Neon's consumption API (GET /consumption_history/v2/projects,
// daily), with the organization key the platform already holds
// (FACTORY_NEON_API_KEY, FACTORY_NEON_ORG_ID; lib/neon-projects.mjs). Priced
// at Launch list rates, by Neon's own formulas
// (neon.com/docs/introduction/usage-calculations, 3 Dec 2026). Reading it does
// not wake a suspended database. Errors never carry the key.
import { neonConfig } from "./neon-projects.mjs";
import { billingDayOf } from "./vercel-usage.mjs";

const API = "https://console.neon.tech/api/v2";
const HOUR = 3600e3;
const DAY = 24 * HOUR;
const GB = 1e9;

// Launch plan list rates (USD).
export const NEON_LAUNCH_RATES = Object.freeze({
  cuHour: 0.106,
  storageGbMonth: 0.35,
  instantRestoreGbMonth: 0.2,
  snapshotGbMonth: 0.09,
  transferGb: 0.09,
  extraBranchMonth: 1.5,
});
// Included on Launch: 500 GB of public transfer per project each month, and
// 10 branches per project (the root branch and 9 children).
export const NEON_TRANSFER_ALLOWANCE_GB = 500;
export const NEON_FREE_CHILD_BRANCHES = 9;
const BILLING_HOURS = 744;

export const NEON_METRICS = Object.freeze([
  "compute_unit_seconds",
  "root_branch_bytes_month",
  "child_branch_bytes_month",
  "instant_restore_bytes_month",
  "snapshot_storage_bytes_month",
  "public_network_transfer_bytes",
  "extra_branches_month",
]);

// The Spend page's days are Vercel billing days, 08:00 to 08:00 UTC. The last
// 7 days are read by the hour, so each hour lands on its own billing day; an
// older Neon day (00:00 to 00:00 UTC) is shown on the billing day that starts
// on the same date (two thirds of it fall there). Reading only by the day put
// the hours before 08:00 UTC on a billing day that had not begun (owner,
// 17 Dec 2026: Neon showed $0.00 the morning it was connected).
const billingDayOfFrame = (frame, hours) => (hours < 24 ? billingDayOf(frame.timeframe_start) : `${String(frame.timeframe_start).slice(0, 10)}T08:00:00.000Z`);

// The answer's priced rows. Pure.
//   answer: Neon's { projects: [{ project_id, periods: [{ consumption: [{ timeframe_start, metrics: [{ metric_name, value }] }] }] }] }
//   names: Map(project_id -> name)
// Returns { rows: [{ day, project, service, usd }], usage: { computeHours, storageGbMonth, transferGb }, projects: [{ id, name, usd, transferGb }] }
export function neonCosts(answer, names = new Map(), rates = NEON_LAUNCH_RATES) {
  const rows = [];
  const usage = { computeHours: 0, storageGbMonth: 0, transferGb: 0 };
  const projects = [];
  for (const project of answer?.projects ?? []) {
    const id = String(project.project_id ?? "");
    const name = names.get(id) ?? id;
    let projectUsd = 0;
    let projectTransfer = 0;
    // The transfer allowance is per project and per Neon billing month.
    const transferByMonth = new Map();
    const timeframes = (project.periods ?? []).flatMap((period) => period.consumption ?? []).sort((a, b) => String(a.timeframe_start).localeCompare(String(b.timeframe_start)));
    for (const frame of timeframes) {
      const value = (metric) => Number(frame.metrics?.find((entry) => entry.metric_name === metric)?.value ?? 0);
      const hours = Math.max(0, (Date.parse(frame.timeframe_end ?? "") - Date.parse(frame.timeframe_start)) / HOUR) || 24;
      const day = billingDayOfFrame(frame, hours);

      const computeHours = value("compute_unit_seconds") / 3600;
      const storageGbMonth = (value("root_branch_bytes_month") + value("child_branch_bytes_month")) / GB;
      const restoreGbMonth = value("instant_restore_bytes_month") / GB;
      const snapshotGbMonth = value("snapshot_storage_bytes_month") / GB;
      const transferGb = value("public_network_transfer_bytes") / GB;
      const month = String(frame.timeframe_start).slice(0, 7);
      const usedBefore = transferByMonth.get(month) ?? 0;
      transferByMonth.set(month, usedBefore + transferGb);
      const billableGb = Math.max(0, usedBefore + transferGb - NEON_TRANSFER_ALLOWANCE_GB) - Math.max(0, usedBefore - NEON_TRANSFER_ALLOWANCE_GB);
      const extraBranchHours = Math.max(0, value("extra_branches_month") - NEON_FREE_CHILD_BRANCHES * hours);

      const priced = [
        ["Compute", computeHours * rates.cuHour],
        ["Storage", storageGbMonth * rates.storageGbMonth + restoreGbMonth * rates.instantRestoreGbMonth + snapshotGbMonth * rates.snapshotGbMonth],
        ["Data transfer", billableGb * rates.transferGb],
        ["Extra branches", (extraBranchHours / BILLING_HOURS) * rates.extraBranchMonth],
      ];
      for (const [service, usd] of priced) {
        if (usd <= 0) continue;
        rows.push({ day, project: name, service, usd });
        projectUsd += usd;
      }
      usage.computeHours += computeHours;
      usage.storageGbMonth += storageGbMonth + restoreGbMonth + snapshotGbMonth;
      usage.transferGb += transferGb;
      projectTransfer += transferGb;
    }
    projects.push({ id, name, usd: projectUsd, transferGb: projectTransfer });
  }
  projects.sort((a, b) => b.usd - a.usd || b.transferGb - a.transferGb);
  return { rows, usage, projects };
}

async function neonGet(path, { apiKey, fetchImpl }) {
  const response = await fetchImpl(`${API}${path}`, { headers: { Accept: "application/json", Authorization: `Bearer ${apiKey}` } });
  if (!response.ok) throw new Error(`Neon answered ${response.status} for ${path.split("?")[0]}.`);
  return response.json();
}

// Every project's consumption from `from` to `to` at one granularity, all pages.
async function consumption({ apiKey, orgId, from, to, granularity, fetchImpl }) {
  const params = new URLSearchParams({ org_id: orgId, from, to, granularity, metrics: NEON_METRICS.join(","), limit: "100" });
  const projects = [];
  let cursor = null;
  for (let page = 0; page < 20; page++) {
    const answer = await neonGet(`/consumption_history/v2/projects?${params}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`, { apiKey, fetchImpl });
    const batch = answer?.projects ?? [];
    projects.push(...batch);
    cursor = answer?.pagination?.cursor ?? null;
    if (batch.length < 100 || !cursor) break;
  }
  return projects;
}

// From `from` to `to`: by the day until `hourlyFrom` (a UTC midnight within
// Neon's 168-hour hourly window), by the hour after it.
export async function fetchNeonUsage({ apiKey, orgId, from, to, hourlyFrom = from, fetchImpl = fetch }) {
  const daily = hourlyFrom > from ? await consumption({ apiKey, orgId, from, to: hourlyFrom, granularity: "daily", fetchImpl }) : [];
  const hourly = await consumption({ apiKey, orgId, from: hourlyFrom, to, granularity: "hourly", fetchImpl });
  const byId = new Map();
  for (const project of [...daily, ...hourly]) {
    const id = String(project.project_id ?? "");
    const entry = byId.get(id) ?? { project_id: id, periods: [] };
    // A daily frame ends where the hourly ones begin; keep only whole days before it.
    entry.periods.push(...(project.periods ?? []).map((period) => ({ ...period, consumption: (period.consumption ?? []).filter((frame) => granularityOf(frame) === "hourly" || Date.parse(frame.timeframe_end ?? frame.timeframe_start) <= Date.parse(hourlyFrom)) })));
    byId.set(id, entry);
  }
  const projects = [...byId.values()];
  const listed = await neonGet(`/projects?org_id=${encodeURIComponent(orgId)}&limit=400`, { apiKey, fetchImpl });
  const names = new Map((listed?.projects ?? []).map((project) => [String(project.id), String(project.name ?? project.id)]));
  return neonCosts({ projects }, names);
}

const granularityOf = (frame) => (Date.parse(frame.timeframe_end ?? "") - Date.parse(frame.timeframe_start) < 24 * HOUR ? "hourly" : "daily");

const cache = new Map();

// The last 35 days, read at most once every 15 minutes (Neon refreshes its
// figures about every 15 minutes).
export async function cachedNeonUsage({ apiKey, orgId, now = Date.now(), fetchImpl = fetch, maxAgeMs = 15 * 60e3 }) {
  const hit = cache.get(orgId);
  if (hit && now - hit.at < maxAgeMs) return hit.value;
  const day = (time) => `${new Date(time).toISOString().slice(0, 10)}T00:00:00Z`;
  const hour = (time) => `${new Date(time).toISOString().slice(0, 13)}:00:00Z`;
  // Hourly from the UTC midnight 6 days back: inside Neon's 168-hour limit.
  const value = await fetchNeonUsage({ apiKey, orgId, from: day(now - 35 * DAY), hourlyFrom: day(now - 6 * DAY), to: hour(now + HOUR), fetchImpl });
  cache.set(orgId, { at: now, value });
  return value;
}

export function clearNeonUsageCache() {
  cache.clear();
}

// The reader the Spend page uses, or null when no Neon key is set.
export function neonUsageReader(env = process.env, fetchImpl = fetch) {
  const config = neonConfig(env);
  if (!config) return null;
  return ({ now }) => cachedNeonUsage({ apiKey: config.apiKey, orgId: config.orgId, now: Date.parse(now), fetchImpl });
}
