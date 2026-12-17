// Paid resources left by workflow runs (lib/resources.mjs): a running eve
// sandbox nothing keeps alive is stopped, each stop is recorded, and nothing
// is ever deleted.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { inventory, orphanedSandboxes, reconcileSandboxes } from "../lib/resources.mjs";
import { platformFixture } from "./platform-harness.mjs";

const NOW = Date.parse("2026-12-18T00:00:00Z");
const min = (minutes) => NOW - minutes * 60_000;
const sandbox = (name, status, updatedMinutesAgo, session = `wrun_${name}`) => ({ name, status, createdAt: min(120), updatedAt: min(updatedMinutesAgo), tags: { sessionId: session } });

test("a running sandbox is an orphan when it went quiet or its session ended, and a working one is left alone", () => {
  const sandboxes = [sandbox("working", "running", 1), sandbox("quiet", "running", 40), sandbox("ended", "running", 2), sandbox("stopped", "stopped", 600), sandbox("just-ended", "running", 1)];
  const endedSessions = new Map([["wrun_ended", new Date(min(10))], ["wrun_just-ended", new Date(min(2))]]);
  const orphans = orphanedSandboxes(sandboxes, { now: NOW, endedSessions });
  assert.deepEqual(orphans.map((orphan) => orphan.name), ["quiet", "ended"]);
  assert.match(orphans[0].reason, /not updated for 40 minutes/);
  assert.match(orphans[1].reason, /session ended/);
});

test("each orphan is stopped and recorded, and a failed stop does not stop the rest", async () => {
  const stopped = [];
  const events = [];
  const results = await reconcileSandboxes({
    sandboxes: [sandbox("a", "running", 50), sandbox("b", "running", 60), sandbox("c", "running", 1)],
    stop: async (name) => {
      if (name === "a") throw new Error("403 forbidden");
      stopped.push(name);
    },
    record: (event) => events.push(event),
    now: NOW,
  });
  assert.deepEqual(stopped, ["b"]);
  assert.deepEqual(results.map((result) => `${result.name}:${result.outcome}`), ["a:stop-failed", "b:stopped"]);
  assert.deepEqual(events.map((event) => `${event.name}:${event.outcome}:${event.attrs.sandbox}`), ["sandbox.reconciled:stop-failed:a", "sandbox.reconciled:stopped:b"]);
  assert.equal(events[0].errorMessage, "403 forbidden");
  const dry = await reconcileSandboxes({ sandboxes: [sandbox("d", "running", 90)], stop: () => assert.fail("a dry run stops nothing"), now: NOW, dryRun: true });
  assert.equal(dry[0].outcome, "would-stop");
});

test("the inventory counts sandboxes, snapshot storage and its monthly cost, and open step runs", () => {
  const day = 86_400_000;
  const result = inventory({
    now: NOW,
    sandboxes: [sandbox("live", "running", 1), sandbox("old", "stopped", 900)],
    snapshots: [
      { status: "created", sizeBytes: 50e9, createdAt: NOW - 20 * day, lastUsedAt: NOW - 10 * day, expiresAt: NOW + 20 * day },
      { status: "created", sizeBytes: 50e9, createdAt: NOW - day, lastUsedAt: NOW - day, expiresAt: NOW + 29 * day },
      { status: "deleted", sizeBytes: 99e9, createdAt: NOW - 40 * day },
    ],
    stepRuns: [{ id: "r", project_key: "p", stage: "implementation", status: "started", started_at: new Date(min(30)) }, { id: "s", status: "handed-over" }],
  });
  assert.deepEqual(result.sandboxes.byStatus, { running: 1, stopped: 1 });
  assert.deepEqual(result.snapshots, { live: 2, gb: 100, usdPerMonth: 8, unusedOver7Days: 1, unusedGb: 50, withoutExpiry: 0 });
  assert.deepEqual(result.openStepRuns, [{ id: "r", project: "p", stage: "implementation", minutesSinceSignal: 30 }]);
  assert.deepEqual(result.orphans, []);
});

test("the store names the eve sessions that ended, from run_events", async () => {
  const { store } = await platformFixture();
  await store.recordRunEvent({ kind: "session", name: "session.ended", outcome: "completed", sessionId: "wrun_done" });
  await store.recordRunEvent({ kind: "session", name: "session.started", outcome: "started", sessionId: "wrun_live" });
  const ended = await store.endedSessions({ sinceHours: 1 });
  assert.deepEqual([...ended.keys()], ["wrun_done"]);
});

test("the phase watch reconciles sandboxes and never deletes one", async () => {
  const schedule = await readFile(new URL("../agents/specification/agent/schedules/phase-watch.ts", import.meta.url), "utf8");
  assert.match(schedule, /reconcileSandboxes\(/);
  const adapter = await readFile(new URL("../lib/resources-vercel.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(adapter, /\.delete\(|method: "DELETE"/);
});
