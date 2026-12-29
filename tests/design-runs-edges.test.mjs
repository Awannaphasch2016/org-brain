// Edges of a UI/UX design run (lib/design-runs.mjs) that decide whether a
// design is lost, drawn twice, or put in the wrong Figma file.
import assert from "node:assert/strict";
import test from "node:test";
import { LIVENESS, checkReport, figmaAtDelivery, livenessOf, newRunKey, receiveProgress, receiveReport, REPORT_LIMITS, runInputs, watchDesignRuns } from "../lib/design-runs.mjs";
import { platformFixture } from "./platform-harness.mjs";

const FILE = "KWpHnNk3aSqidbvzvc61M3";
const OTHER_FILE = "ZZpHnNk3aSqidbvzvc61M3";
const report = { fileKey: FILE, designDocument: "# Design", scripts: [{ code: "draw();" }] };
const never = async () => { throw new Error("no request was expected"); };
const figma = async (url) => ({ ok: true, status: 200, json: async () => (String(url).includes("/nodes?") ? { nodes: { "0:1": { document: { id: "0:1" } } } } : { name: "f", version: "7", lastModified: "2026-12-07T20:04:19Z", document: { children: [{ id: "0:1", name: "Screens" }] } }) });

// One database for the file; every run belongs to a project of its own.
const { store } = await platformFixture();
let projects = 0;
async function startedRun(extra = {}) {
  const { key, hash } = newRunKey();
  const run = await store.createDesignRun({ projectKey: `booking-page-${++projects}`, kind: "first", keyHash: hash, threadTs: "1.0", channelId: "C1", workspaceId: "T1", ...extra });
  return { key, run };
}

test("each limit of a run's signs of life is reached only once it has passed", () => {
  const start = Date.parse("2026-12-08T00:00:00Z");
  const state = (run, elapsed) => livenessOf({ started_at: new Date(start).toISOString(), ...run }, start + elapsed).state;
  const waiting = { status: "started" };
  const working = { status: "inputs-read" };
  assert.deepEqual([state(waiting, LIVENESS.notStartedMs), state(waiting, LIVENESS.notStartedMs + 1)], ["starting", "not-started"]);
  assert.deepEqual([state(working, LIVENESS.quietMs), state(working, LIVENESS.quietMs + 1)], ["active", "quiet"]);
  assert.deepEqual([state(working, LIVENESS.disconnectedMs), state(working, LIVENESS.disconnectedMs + 1)], ["quiet", "disconnected"]);
  const busy = (elapsed) => state({ ...working, last_signal_at: new Date(start + elapsed).toISOString() }, elapsed);
  assert.deepEqual([busy(LIVENESS.maxMs), busy(LIVENESS.maxMs + 1)], ["active", "over-time"]);
});

test("a check-in cannot name a bad Figma file or move the run to another one", async () => {
  const { key, run } = await startedRun({ figmaFileKey: FILE });
  assert.deepEqual(await receiveProgress({ store, runId: run.id, key, body: { fileKey: "short" } }), { status: 400, body: { error: "fileKey is not a Figma file key" } });
  assert.deepEqual(await receiveProgress({ store, runId: run.id, key, body: { fileKey: OTHER_FILE } }), { status: 400, body: { error: "this run draws in another Figma file" } });
  const after = await store.designRun(run.id);
  assert.deepEqual([after.figma_file_key, after.last_signal_at], [FILE, null], "a refused check-in is no sign of life");
});

test("a design from a run called too slow is still taken, from one that failed it is not", async () => {
  for (const [status, answer] of [["timed-out", 202], ["not-started", 202], ["failed", 409]]) {
    const { key, run } = await startedRun();
    await store.moveDesignRun(run.id, { from: ["started"], to: status });
    assert.equal((await receiveReport({ store, runId: run.id, key, body: report, figmaToken: "t", fetchImpl: figma })).status, answer, status);
    assert.deepEqual(await runInputs({ store, runId: run.id, key, readBrief: never }), { status: 409, body: { error: `this run is ${answer === 202 ? "reported" : status}` } });
  }
});

test("each part of a report is taken at its own limit, and sizes are counted in bytes", () => {
  const { documentBytes, scriptBytes, scripts } = REPORT_LIMITS;
  // One limit at a time, so that every report here stays within REPORT_LIMITS.bytes.
  assert.equal(checkReport({ ...report, designDocument: "x".repeat(documentBytes) }).ok, true);
  assert.equal(checkReport({ ...report, scripts: [{ code: "x".repeat(scriptBytes) }] }).ok, true);
  assert.equal(checkReport({ ...report, scripts: Array.from({ length: scripts }, () => ({ code: "x" })) }).ok, true);
  assert.deepEqual(checkReport({ ...report, designDocument: "ü".repeat(documentBytes / 2 + 1) }), { ok: false, error: "designDocument is too long" });
  assert.deepEqual(checkReport({ ...report, scripts: [{ code: "ok" }, { code: "x".repeat(scriptBytes + 1) }] }), { ok: false, error: "script 2 is too long" });
});

test("Slack refusing a message does not stop the watch from recording what happened", async () => {
  const { run } = await startedRun();
  const refuse = async () => { throw new Error("channel_not_found"); };
  const at = new Date(run.started_at).getTime();
  const onlyThisRun = { ...store, openDesignRuns: async () => [await store.designRun(run.id)] };
  const watch = (now) => watchDesignRuns({ store: onlyThisRun, post: refuse, edit: refuse, now, fetchImpl: never });
  assert.deepEqual(await watch(at + 1000), [{ run: run.id, state: "starting" }]);
  assert.deepEqual(await watch(at + LIVENESS.notStartedMs + 1), [{ run: run.id, state: "not-started" }]);
  assert.equal((await store.designRun(run.id)).status, "not-started");
});

test("Release says why the approved Figma pages are not known, and never asks Figma then", async () => {
  const path = "projects/p/docs/figma/provenance.json";
  const missing = { error: "docs/figma/provenance.json is missing or not JSON, so the approved Figma pages are not known" };
  const check = (files) => figmaAtDelivery({ projectId: "p", files, token: "t", fetchImpl: never });
  assert.deepEqual(await check({}), missing);
  assert.deepEqual(await check({ [path]: "{" }), missing);
  assert.deepEqual(await check({ [path]: '{"figma":{"fileKey":"../x"}}' }), { error: "docs/figma/provenance.json names no Figma file" });
});
