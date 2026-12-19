// The run story and its first diagnosis (lib/run-story.mjs), on the shapes of
// the 17 Dec SRS run: round 2's writer failed the schema, context grew past
// 200k tokens, and each review raised new blocking items.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { SUBAGENT_PARENTS, diagnose, renderStory, runCost, storyOf } from "../lib/run-story.mjs";
import { platformFixture } from "./platform-harness.mjs";

const at = (minute) => `2026-12-17T17:${String(minute).padStart(2, "0")}:00.000Z`;
const SRS_EVENTS = [
  { at: at(1), name: "unit.round.started", outcome: "", stage: "srs", agent: "srs-unit", round: 1 },
  { at: at(5), name: "model.call.settled", outcome: "stop", stage: "srs", agent: "srs-writer", session_id: "wrun_w", input_tokens: 90_000 },
  { at: at(9), name: "model.call.settled", outcome: "stop", stage: "srs", agent: "srs-writer", session_id: "wrun_w", input_tokens: 245_000, cost_usd: 0.05 },
  { at: at(10), name: "unit.verifier.settled", outcome: "below-threshold", stage: "srs", agent: "srs-verifier", round: 1, attrs: { findings: [{ kind: "writer", text: "NFR-3 has no measure." }] } },
  { at: at(20), name: "unit.verifier.settled", outcome: "below-threshold", stage: "srs", agent: "srs-verifier", round: 2, attrs: { findings: [{ kind: "writer", text: "FR-9 conflicts with the TOR." }, { kind: "writer", text: "No retention rule." }] } },
  { at: at(30), name: "unit.writer.settled", outcome: "failed", stage: "srs", agent: "srs-writer", round: 3, error_type: "OUTPUT_SCHEMA_NOT_FULFILLED", error_message: "The agent could not produce a result matching the requested schema.", payload: "## 1. Introduction …" },
  { at: at(31), name: "unit.stopped", outcome: "failed", stage: "srs", agent: "srs-unit", round: 2, error_message: "writer failed" },
];

test("the diagnosis names each failure with the record that shows it", () => {
  const findings = diagnose({ events: SRS_EVENTS });
  const labels = findings.map((finding) => finding.label);
  assert.deepEqual(labels, ["writer-schema-failure", "context-growth", "new-blocking-items-each-round"]);
  assert.match(findings[0].evidence.join("\n"), /last output: ## 1\. Introduction/);
  assert.match(findings[1].what, /245000/);
});

test("a gate card or a question waiting, a silent step run, and a refused key are named", () => {
  const findings = diagnose({
    events: [{ at: at(1), name: "model.call.settled", outcome: "failed", error_message: "402: insufficient credits for this key" }],
    gateCards: [{ stage: "architecture", pr: 8, state: "open", posted_at: at(2) }],
    messages: [{ seq: 1, kind: "question", body: "Which database?", created_at: at(3) }],
    stepRuns: [{ id: "r1", stage: "planning", status: "started", started_at: at(0), last_signal_at: at(5), last_signal_kind: "check-in" }],
    now: new Date(at(50)),
  });
  assert.deepEqual(findings.map((finding) => finding.label), ["provider-or-key-error", "waiting-on-person", "waiting-on-person", "step-runner-silent"]);
  assert.match(findings[3].what, /45 minutes/);
});

test("without run events, context growth is found from the model calls of each agent", () => {
  const call = (input) => ({ agent: "implementation", status: "ok", input_tokens: input, cost_usd: 0.001, at: at(1) });
  const findings = diagnose({ modelCalls: [call(120_000), call(240_000), call(30_000)] });
  assert.deepEqual(findings.map((finding) => finding.label), ["context-growth"]);
  assert.match(findings[0].evidence[0], /3 calls, 130000 input tokens on average/);
});

test("a sandbox the phase watch had to stop is named as an orphaned resource", () => {
  const findings = diagnose({ events: [{ at: at(1), name: "sandbox.reconciled", outcome: "stopped", attrs: { sandbox: "eve-sbx-1", reason: "not updated for 40 minutes" } }] });
  assert.equal(findings[0].label, "orphaned-resource");
  assert.match(findings[0].evidence[0], /eve-sbx-1 stopped: not updated for 40 minutes/);
});

test("the story is one timeline, oldest first, with repeated running statuses folded", () => {
  const status = (seq, current) => ({ seq, kind: "event", agent: "implementation", body: "running", created_at: at(seq), structured: { type: "run_status", state: "running", progress: { label: "building", current } } });
  const entries = storyOf({
    events: SRS_EVENTS.slice(0, 1),
    messages: [status(2, 1), status(4, 1), status(6, 2)],
    gateCards: [{ stage: "srs", pr: 7, state: "decided", decision: "approved", posted_at: at(3), updated_at: at(7) }],
    modelCalls: [{ agent: "srs-writer", status: "ok", input_tokens: 10, cost_usd: 0.01, at: at(0) }],
  });
  assert.deepEqual(entries.map((entry) => entry.source), ["spend", "event", "record", "gate", "record", "gate"]);
  const text = renderStory({ project: "nrct-ecert", entries, findings: diagnose({ events: SRS_EVENTS }) });
  assert.match(text, /^# Run story: nrct-ecert/);
  assert.match(text, /\*\*writer-schema-failure\*\*/);
});

test("the store gives the story every source of one project", async () => {
  const { store } = await platformFixture();
  const run = await store.createStepRun({ projectKey: "p1", stage: "srs", agent: "specification", kind: "first", keyHash: "k" });
  await store.recordStepSignal(run.id, { kind: "check-in" });
  const rows = await store.runStoryRows({ projectKey: "p1" });
  assert.equal(rows.stepRuns.length, 1);
  assert.equal(rows.events.length, 1);
  assert.match(renderStory({ project: "p1", entries: storyOf(rows), findings: diagnose(rows) }), /step\.signal check-in/);
});

test("runCost totals OpenRouter's reported cost per agent and says how each call was counted to the run", () => {
  const cost = runCost([
    { agent: "implementation", cost_usd: 0.25, input_tokens: 400_000, attributed_by: "session" },
    { agent: "build-reviewer", cost_usd: "0.5", input_tokens: 30_000, attributed_by: "parent" },
    { agent: "srs-writer", cost_usd: 0.125, input_tokens: 200_000, attributed_by: "window" },
    { agent: "implementation", cost_usd: null, input_tokens: 10 },
  ]);
  assert.equal(cost.calls, 4);
  assert.equal(cost.unpriced, 1);
  assert.equal(cost.usd, 0.875);
  assert.deepEqual(cost.byAgent.map((row) => [row.agent, row.calls, row.usd, row.maxInput]), [
    ["build-reviewer", 1, 0.5, 30_000],
    ["implementation", 2, 0.25, 400_000],
    ["srs-writer", 1, 0.125, 200_000],
  ]);
  assert.deepEqual(cost.byAttribution, { session: 0.25, parent: 0.5, window: 0.125 });
  const story = renderStory({ project: "p1", entries: [], findings: [], cost });
  assert.match(story, /## Cost\n\n\$0\.8750 over 4 model calls \(1 calls had no reported cost\)/);
  assert.match(story, /Counted to the project by: session \$0\.2500, parent \$0\.5000, window \$0\.1250\./);
});

// W0-4: a call stored without tokens is unknown, not a call of 0 tokens.
test("runCost counts calls with unknown tokens apart and never reads them as 0", () => {
  const cost = runCost([
    { agent: "srs-writer", cost_usd: 0.5, input_tokens: null },
    { agent: "srs-writer", cost_usd: null, input_tokens: 1_000 },
    { agent: "tor", cost_usd: 0.25, input_tokens: null },
  ]);
  assert.equal(cost.untokened, 2);
  assert.deepEqual(cost.byAgent.map((row) => [row.agent, row.calls, row.untokened, row.maxInput]), [["srs-writer", 2, 1, 1_000], ["tor", 1, 1, null]]);
  const story = renderStory({ project: "p1", entries: [], findings: [], cost });
  assert.match(story, /over 3 model calls \(1 calls had no reported cost\); 2 calls had unknown tokens\./);
  assert.match(story, /- tor: \$0\.2500, 1 calls, largest input unknown \(1 with unknown tokens\)/);
  const quiet = diagnose({ modelCalls: [{ agent: "tor", input_tokens: null }, { agent: "tor", input_tokens: 10 }] });
  assert.deepEqual(quiet.filter((finding) => finding.label === "context-growth"), []);
});

test("SUBAGENT_PARENTS names every fixed subagent with the parent its agent.ts gives routedModel", () => {
  const found = {};
  for (const agent of readdirSync("agents")) {
    let names = [];
    try {
      names = readdirSync(`agents/${agent}/agent/subagents`);
    } catch {
      continue;
    }
    for (const name of names) {
      let source = "";
      try {
        source = readFileSync(`agents/${agent}/agent/subagents/${name}/agent.ts`, "utf8");
      } catch {
        continue;
      }
      const owner = source.match(/routedModel\([^]*?\{\s*subagent:\s*"([^"]+)",\s*parent:\s*"([^"]+)"\s*\}/);
      if (owner) found[owner[1]] = owner[2];
    }
  }
  assert.deepEqual(found, { ...SUBAGENT_PARENTS });
});

test("a subagent's call with no project counts to the run made while its parent agent worked on it, and no other", async () => {
  const { store } = await platformFixture();
  const t = (minute) => new Date(Date.UTC(2026, 11, 17, 16, 0) + minute * 60_000).toISOString();
  await store.recordModelCall({ agent: "specification", costUsd: 0.01, at: t(0), projectKey: "p1" });
  await store.recordModelCall({ agent: "specification", costUsd: 0.01, at: t(50), projectKey: "p1" });
  // Matched by model_calls itself: its parent's calls of the hour before.
  await store.recordModelCall({ agent: "srs-writer", costUsd: 0.5, at: t(20), parentAgent: "specification" });
  // Stored without a project; inside the parent's window, so counted.
  await store.recordModelCall({ agent: "srs-writer", costUsd: 0.25, at: t(54) });
  // After the parent's last call plus 5 minutes: not counted.
  await store.recordModelCall({ agent: "srs-writer", costUsd: 3, at: t(56) });
  // Another subagent whose parent never worked on p1: not counted.
  await store.recordModelCall({ agent: "build-reviewer", costUsd: 9, at: t(30) });
  const rows = await store.runStoryRows({ projectKey: "p1", since: t(0), subagentParents: SUBAGENT_PARENTS });
  assert.deepEqual(rows.modelCalls.map((row) => [row.agent, row.attributed_by]), [
    ["specification", "session"],
    ["srs-writer", "parent"],
    ["specification", "session"],
    ["srs-writer", "window"],
  ]);
  const cost = runCost(rows.modelCalls);
  assert.equal(Math.round(cost.usd * 100) / 100, 0.77);
  assert.equal(cost.byAttribution.window, 0.25);
});
