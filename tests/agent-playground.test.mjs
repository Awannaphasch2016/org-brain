// The Agent Playground (Ivy, 18 Dec 2026): the SRS writer + verifier run alone
// on a chosen input and settings, within a $10 cap, recorded append-only and
// read back side by side.
import assert from "node:assert/strict";
import test from "node:test";
import { CAP_USD, PLAYGROUND_EXPERIMENT, PLAYGROUND_PROJECT, playgroundLedger, playgroundRuns, playgroundSettings, runPlayground, systemPrompts, jsonOf } from "../lib/agent-playground.mjs";
import { fakeCallModel, localStore } from "../lib/agent-playground-local.mjs";
import { getPlaygroundCatalog, getPlaygroundRuns, postPlaygroundRun } from "../lib/web-playground.mjs";
import { runEvent } from "../lib/obs.mjs";
import { SRS_PAIR } from "../generated/playground-srs-pair.mjs";
import { platformFixture } from "./platform-harness.mjs";

const INPUT = "# TOR\nStaff record when they water each plant; a list shows plants due today.\n# Plan\nOne release in four weeks.";
const ISSUER = "https://clerk.example.test";
const person = (externalId) => ({ identity: { provider: "clerk", tenant: ISSUER, externalId } });

function harness(store) {
  return { callModel: fakeCallModel({ ledger: playgroundLedger({ store }), rubric: SRS_PAIR.rubric }), record: (fields) => store.recordRunEvent(runEvent(fields)) };
}

test("settings are checked: a known model, threshold 1-10, at most three rounds, bounded extra instructions", () => {
  assert.equal(playgroundSettings({}).settings.model, "deepseek");
  assert.equal(playgroundSettings({}).settings.maxRounds, 2);
  assert.equal(playgroundSettings({ model: "opus" }).ok, false, "a model with no known price cannot keep the cap");
  assert.equal(playgroundSettings({ threshold: 11 }).ok, false);
  assert.equal(playgroundSettings({ maxRounds: 4 }).ok, false);
  assert.equal(playgroundSettings({ extraInstructions: "x".repeat(5000) }).ok, false);
  assert.equal(playgroundSettings({ pair: "architecture" }).ok, false);
});

test("the writer and verifier run with their own instructions, the playground note and the run's extra instructions", () => {
  const prompts = systemPrompts(SRS_PAIR, playgroundSettings({ extraInstructions: "Write in Thai." }).settings);
  assert.match(prompts["srs-writer"], /You are the SRS Writer/);
  assert.match(prompts["srs-writer"], /You have no tools/);
  assert.match(prompts["srs-writer"], /Write in Thai\./);
  assert.match(prompts["srs-verifier"], /You are the SRS Verifier/);
  assert.doesNotMatch(prompts["srs-verifier"], /Write in Thai/);
  assert.deepEqual(jsonOf('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(jsonOf('Here: {"a":2} done'), { a: 2 });
});

test("the same input run twice with different settings reads back side by side, with scores, findings and cost", async () => {
  const store = localStore();
  const { callModel, record } = harness(store);
  const a = await runPlayground({ input: INPUT, settings: { label: "default" }, texts: SRS_PAIR, callModel, record });
  const b = await runPlayground({ input: INPUT, settings: { label: "glossary", model: "haiku", threshold: 7, maxRounds: 3, extraInstructions: "Always include a Glossary section." }, texts: SRS_PAIR, callModel, record });
  assert.equal(a.ok && b.ok, true);
  assert.equal(a.run.status, "escalated");
  assert.equal(b.run.status, "accepted");
  const runs = playgroundRuns(await store.runEventsOf({ projectKey: PLAYGROUND_PROJECT }), { ids: [a.run.id, b.run.id], withOutput: true });
  assert.equal(runs.length, 2);
  for (const [run, expected] of [[runs.find((r) => r.id === a.run.id), a.run], [runs.find((r) => r.id === b.run.id), b.run]]) {
    assert.deepEqual(run.settings, expected.settings);
    assert.equal(run.status, expected.status);
    assert.deepEqual(run.scores.map((s) => s.score), expected.scores.map((s) => s.score));
    assert.equal(run.scores.length, 10, "every rubric criterion is scored");
    assert.ok(run.costUsd > 0);
    assert.equal(run.output, expected.output);
    assert.equal(run.input, INPUT);
  }
  assert.ok(runs.find((r) => r.id === a.run.id).findings.length > 0, "findings are kept as evidence");
  const total = a.run.costUsd + b.run.costUsd;
  assert.ok(Math.abs((await store.modelTestBudget(PLAYGROUND_EXPERIMENT)).committed_usd - total) < 1e-5, "the run's cost is what the cap counted");
  // Append-only: the loop's steps are recorded too, tagged with the run.
  const names = store.state.runEvents.filter((row) => row.attrs.playgroundRunId === a.run.id).map((row) => row.name);
  assert.deepEqual([names[0], names.at(-1)], ["playground.run.started", "playground.run"]);
  assert.ok(names.includes("unit.verifier.settled"));
});

test("once the cap is reached no call is sent, and the run fails saying why", async () => {
  const store = localStore();
  await store.reserveModelTest({ experiment: PLAYGROUND_EXPERIMENT, capUsd: CAP_USD, amount: 0 });
  await store.settleModelTest({ experiment: PLAYGROUND_EXPERIMENT, reserved: 0, cost: CAP_USD - 0.00001 });
  let sent = 0;
  const { callModel: inner, record } = harness(store);
  const result = await runPlayground({ input: INPUT, settings: {}, texts: SRS_PAIR, callModel: async (call) => inner(call).then((r) => ((sent += 1), r)), record });
  assert.equal(sent, 0);
  assert.equal(result.run.status, "failed");
  assert.match(result.run.reason, /at most \$10\.00/);
  assert.equal(result.run.costUsd, 0);
});

test("the web API: the owner reads the catalog, starts a run, and reads runs back; anyone else is refused", async () => {
  const { store, anak } = await platformFixture();
  await store.linkIdentity({ userId: anak.id, provider: "clerk", tenant: ISSUER, externalId: "user_anak" });
  const catalog = await getPlaygroundCatalog(store, person("user_anak"));
  assert.equal(catalog.status, 200);
  assert.equal(catalog.body.agents.length, 13);
  assert.equal(catalog.body.playground.capUsd, CAP_USD);
  assert.equal((await getPlaygroundCatalog(store, person("user_nobody"))).status, 403);
  assert.equal((await postPlaygroundRun(store, person("user_nobody"), { body: { input: INPUT }, start: () => assert.fail("not started") })).status, 403);
  assert.equal((await postPlaygroundRun(store, person("user_anak"), { body: { input: "" }, start: () => assert.fail("not started") })).status, 400);

  const { callModel, record } = harness(store);
  const started = [];
  for (const settings of [{ label: "a" }, { label: "b", model: "haiku", extraInstructions: "Always include a Glossary section." }]) {
    const answer = await postPlaygroundRun(store, person("user_anak"), { body: { input: INPUT, ...settings }, start: (run) => started.push(runPlayground({ ...run, texts: SRS_PAIR, callModel, record })) });
    assert.equal(answer.status, 202);
  }
  const results = await Promise.all(started);
  const ids = results.map((result) => result.run.id).join(",");
  const read = await getPlaygroundRuns(store, person("user_anak"), { ids });
  assert.equal(read.status, 200);
  assert.equal(read.body.runs.length, 2);
  for (const run of read.body.runs) {
    assert.equal(typeof run.costUsd, "number");
    assert.ok(run.costUsd > 0);
    assert.equal(run.scores.length, 10);
    assert.ok(run.output.length > 0);
  }
  assert.ok(read.body.budget.spentUsd > 0);
});
