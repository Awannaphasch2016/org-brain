// Boundaries of the sandbox cleanup and the inventory (lib/resources.mjs).
import assert from "node:assert/strict";
import test from "node:test";
import { GRACE_MS, IDLE_MS, inventory, orphanedSandboxes, reconcileSandboxes } from "../lib/resources.mjs";

const NOW = Date.parse("2026-12-18T00:00:00Z");
const DAY = 86_400_000;
const running = (name, fields = {}) => ({ name, status: "running", createdAt: NOW - DAY, updatedAt: NOW, tags: { sessionId: `s-${name}` }, ...fields });

test("a sandbox is stopped from exactly the idle limit and the grace period on, not before", () => {
  const sandboxes = [running("quiet", { updatedAt: NOW - IDLE_MS }), running("almost-quiet", { updatedAt: NOW - IDLE_MS + 1 }), running("ended"), running("just-ended")];
  const endedSessions = new Map([["s-ended", new Date(NOW - GRACE_MS)], ["s-just-ended", new Date(NOW - GRACE_MS + 1)]]);
  assert.deepEqual(orphanedSandboxes(sandboxes, { now: NOW, endedSessions }), [
    { name: "quiet", session: "s-quiet", reason: "not updated for 35 minutes" },
    { name: "ended", session: "s-ended", reason: "its eve session ended at 2026-12-17T23:55:00.000Z" },
  ]);
});

test("a pending sandbox is judged like a running one; every other status is left alone", () => {
  const old = { updatedAt: NOW - 2 * IDLE_MS };
  const names = (sandboxes) => orphanedSandboxes(sandboxes, { now: NOW }).map((orphan) => orphan.name);
  assert.deepEqual(names(["pending", "stopping", "stopped", "failed", "aborted"].map((status) => running(status, { status, ...old }))), ["pending"]);
});

test("a sandbox with no update time is judged by its creation, and one with no times at all is left alone", () => {
  const orphans = orphanedSandboxes([running("never-updated", { updatedAt: null, createdAt: NOW - 60 * 60_000 }), { name: "unknown", status: "running" }], { now: NOW });
  assert.deepEqual(orphans, [{ name: "never-updated", session: "s-never-updated", reason: "not updated for 60 minutes" }]);
});

test("a dry run records nothing, and a stop that fails with a plain value keeps its text", async () => {
  const sandboxes = [running("a", { updatedAt: NOW - IDLE_MS })];
  const orphan = { name: "a", session: "s-a", reason: "not updated for 35 minutes" };
  assert.deepEqual(await reconcileSandboxes({ sandboxes, now: NOW, dryRun: true, stop: () => assert.fail("not stopped"), record: () => assert.fail("not recorded") }), [{ ...orphan, outcome: "would-stop" }]);
  const events = [];
  const results = await reconcileSandboxes({ sandboxes, now: NOW, stop: () => Promise.reject("gone"), record: async (event) => events.push(event) });
  assert.deepEqual(results, [{ ...orphan, outcome: "stop-failed", error: "gone" }]);
  assert.deepEqual(events, [{ kind: "resource", name: "sandbox.reconciled", outcome: "stop-failed", rootSessionId: "s-a", errorMessage: "gone", attrs: { sandbox: "a", reason: orphan.reason } }]);
});

test("the inventory of nothing is all zeros", () => {
  assert.deepEqual(inventory({ now: NOW }), {
    sandboxes: { total: 0, byStatus: {}, running: [] },
    orphans: [],
    snapshots: { live: 0, gb: 0, usdPerMonth: 0, unusedOver7Days: 0, unusedGb: 0, withoutExpiry: 0 },
    openStepRuns: [],
  });
});

test("the inventory counts a snapshot as unused only after 7 days, and names those without an expiry", () => {
  const snapshots = [
    { sizeBytes: 1.5e9, createdAt: NOW - 30 * DAY, lastUsedAt: NOW - 7 * DAY, expiresAt: NOW + DAY },
    { sizeBytes: 2.255e9, createdAt: NOW - 7 * DAY - 1 },
    { createdAt: NOW, expiresAt: NOW + DAY },
  ];
  assert.deepEqual(inventory({ now: NOW, snapshots }).snapshots, { live: 3, gb: 3.76, usdPerMonth: 0.3, unusedOver7Days: 1, unusedGb: 2.26, withoutExpiry: 1 });
});

test("the inventory gives a running sandbox's age, and an open step run's time since its last signal", () => {
  const result = inventory({
    now: NOW,
    sandboxes: [running("live", { createdAt: NOW - 90 * 60_000, updatedAt: NOW - 2 * 60_000 })],
    stepRuns: [{ id: 1, project_key: "demo", stage: "srs", status: "inputs-read", started_at: new Date(NOW - 60 * 60_000), last_signal_at: new Date(NOW - 4 * 60_000) }, { id: 2, status: "failed" }],
  });
  assert.deepEqual(result.sandboxes.running, [{ name: "live", session: "s-live", minutesOld: 90, minutesSinceUpdate: 2 }]);
  assert.deepEqual(result.openStepRuns, [{ id: 1, project: "demo", stage: "srs", minutesSinceSignal: 4 }]);
});
