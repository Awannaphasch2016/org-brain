// The paid resources a workflow run leaves behind, and their cleanup (owner,
// 18 Dec 2026: "no orphaned sandboxes, builds, or other resources ...
// reliable cleanup and resource reconciliation").
//
// What exists on 18 Dec (inventory at 02:40 ICT): 277 eve sandboxes, all
// stopped but the live session's; 671 sandbox snapshots, 108 GB, every one
// with an expiry (Vercel deletes a snapshot 30 days after its last use) and
// billed at $0.08 per GB-month until then.
//
// A running sandbox is an orphan when nothing keeps it alive: eve gives each
// one a 30-minute timeout and extends it while its session works, which moves
// its updatedAt. One not updated for IDLE_MS, or whose eve session ended
// (run_events, session.ended) more than GRACE_MS ago, is stopped by the phase
// watch. Stopping keeps the sandbox's snapshot, so nothing is lost. Snapshots
// are only reported, never deleted here: they expire on their own.
//
// Pure functions; the caller lists and stops (lib/resources-vercel.mjs).

export const IDLE_MS = 35 * 60_000;
export const GRACE_MS = 5 * 60_000;
export const SNAPSHOT_USD_PER_GB_MONTH = 0.08;
const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
// A snapshot not used for this long counts as unused in the inventory.
const UNUSED_SNAPSHOT_MS = 7 * DAY_MS;

const wholeMinutes = (ms) => Math.round(ms / MINUTE_MS);
const totalBytes = (snapshots) => snapshots.reduce((sum, snapshot) => sum + Number(snapshot.sizeBytes ?? 0), 0);
// Gigabytes (1e9 bytes) with two decimals.
const gigabytes = (bytes) => Math.round(bytes / 1e7) / 100;

const sessionOf = (sandbox) => String(sandbox.tags?.sessionId ?? "");

// endedSessions: Map of eve session id -> time its session.ended was recorded.
export function orphanedSandboxes(sandboxes, { now = Date.now(), endedSessions = new Map(), idleMs = IDLE_MS, graceMs = GRACE_MS } = {}) {
  const orphans = [];
  for (const sandbox of sandboxes) {
    if (sandbox.status !== "running" && sandbox.status !== "pending") continue;
    const session = sessionOf(sandbox);
    const ended = endedSessions.get(session);
    const idle = now - Number(sandbox.updatedAt ?? sandbox.createdAt ?? now);
    if (ended !== undefined && now - new Date(ended).getTime() >= graceMs) {
      orphans.push({ name: sandbox.name, session, reason: `its eve session ended at ${new Date(ended).toISOString()}` });
    } else if (idle >= idleMs) {
      orphans.push({ name: sandbox.name, session, reason: `not updated for ${wholeMinutes(idle)} minutes` });
    }
  }
  return orphans;
}

export function inventory({ sandboxes = [], snapshots = [], stepRuns = [], now = Date.now(), endedSessions = new Map() } = {}) {
  const live = snapshots.filter((snapshot) => snapshot.status !== "deleted");
  const bytes = totalBytes(live);
  const unused = live.filter((snapshot) => now - Number(snapshot.lastUsedAt ?? snapshot.createdAt) > UNUSED_SNAPSHOT_MS);
  const counts = {};
  for (const sandbox of sandboxes) counts[sandbox.status] = (counts[sandbox.status] ?? 0) + 1;
  return {
    sandboxes: { total: sandboxes.length, byStatus: counts, running: sandboxes.filter((sandbox) => sandbox.status === "running").map((sandbox) => ({ name: sandbox.name, session: sessionOf(sandbox), minutesOld: wholeMinutes(now - sandbox.createdAt), minutesSinceUpdate: wholeMinutes(now - sandbox.updatedAt) })) },
    orphans: orphanedSandboxes(sandboxes, { now, endedSessions }),
    snapshots: {
      live: live.length,
      gb: gigabytes(bytes),
      usdPerMonth: Math.round((bytes / 1e9) * SNAPSHOT_USD_PER_GB_MONTH * 100) / 100,
      unusedOver7Days: unused.length,
      unusedGb: gigabytes(totalBytes(unused)),
      withoutExpiry: live.filter((snapshot) => !snapshot.expiresAt).length,
    },
    openStepRuns: stepRuns.filter((run) => ["started", "inputs-read"].includes(run.status)).map((run) => ({ id: run.id, project: run.project_key, stage: run.stage, minutesSinceSignal: wholeMinutes(now - new Date(run.last_signal_at ?? run.started_at).getTime()) })),
  };
}

// Stops each orphan and records it. stop(name) stops one sandbox; record(event)
// is lib/obs.mjs emit. A failed stop is recorded and the rest go on.
export async function reconcileSandboxes({ sandboxes, stop, record = async () => {}, now = Date.now(), endedSessions = new Map(), dryRun = false }) {
  const orphans = orphanedSandboxes(sandboxes, { now, endedSessions });
  const results = [];
  for (const orphan of orphans) {
    if (dryRun) {
      results.push({ ...orphan, outcome: "would-stop" });
      continue;
    }
    try {
      await stop(orphan.name);
      results.push({ ...orphan, outcome: "stopped" });
    } catch (error) {
      results.push({ ...orphan, outcome: "stop-failed", error: error instanceof Error ? error.message : String(error) });
    }
    const last = results.at(-1);
    await record({ kind: "resource", name: "sandbox.reconciled", outcome: last.outcome, rootSessionId: orphan.session, errorMessage: last.error ?? "", attrs: { sandbox: orphan.name, reason: orphan.reason } });
  }
  return results;
}
