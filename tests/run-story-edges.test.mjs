// The limits of the run story's diagnosis (lib/run-story.mjs) and of the
// next-step line (lib/next-step.mjs): what is just under a limit, already
// settled, or stored badly must not be reported as a failure.
import assert from "node:assert/strict";
import test from "node:test";
import { agentsNote, nextStepMessageFor, pendingDecisionReader, refreshNextStep, nextStepLine } from "../lib/next-step.mjs";
import { diagnose, renderStory, runCost, storyOf } from "../lib/run-story.mjs";
import { renderGateCard } from "../lib/slack-gate.mjs";

const at = (minute) => `2026-12-17T17:${String(minute).padStart(2, "0")}:00.000Z`;
const labels = (rows) => diagnose(rows).map((finding) => finding.label);

test("a step run is silent from 20 minutes after its last signal, and only while it still runs", () => {
  const run = { id: "r1", stage: "srs", status: "started", started_at: at(0), last_signal_at: at(10) };
  assert.deepEqual(labels({ stepRuns: [run], now: new Date(at(29)) }), []);
  assert.deepEqual(labels({ stepRuns: [run], now: new Date(at(30)) }), ["step-runner-silent"]);
  assert.deepEqual(labels({ stepRuns: [{ ...run, status: "handed-over" }], now: new Date(at(59)) }), []);
  const never = diagnose({ stepRuns: [{ ...run, last_signal_at: null }], now: new Date(at(25)) });
  assert.equal(never[0].what, "the srs step run has said nothing for 25 minutes", "without a signal, counted from its start");
});

test("context growth is named from 150,000 input tokens, per session", () => {
  const call = (session_id, input_tokens) => ({ at: at(1), name: "model.call.settled", agent: "tor", session_id, input_tokens });
  assert.deepEqual(labels({ events: [call("a", 149_999), call("b", 149_999), call("a", null)] }), []);
  const found = diagnose({ events: [call("a", 10), call("b", 150_000)] });
  assert.deepEqual(found, [{ label: "context-growth", what: "tor's context reached 150000 input tokens", evidence: ["session b: 1 calls, first 150000, peak 150000"] }]);
});

test("a question a phase agent asked is waiting only until its own interaction settles", () => {
  const event = (name, interactionId) => ({ at: at(1), name, agent: "tor", attrs: JSON.stringify({ interactionId, call: "ask_question" }) });
  const opened = [event("interaction.opened", "i1"), event("interaction.opened", "i2")];
  const found = diagnose({ events: [...opened, event("interaction.settled", "i1")] });
  assert.deepEqual(found.map((finding) => [finding.label, finding.evidence.length]), [["waiting-on-person", 1]]);
  assert.deepEqual(labels({ events: [...opened, event("interaction.settled", "i1"), event("interaction.settled", "i2")] }), []);
});

test("a question is unanswered only when it is the newest entry by sequence, whatever the row order", () => {
  const question = { seq: "9", kind: "question", body: "Which?", created_at: at(1) };
  const answer = { seq: "10", kind: "message", body: "This.", created_at: at(2) };
  assert.deepEqual(labels({ messages: [answer, question] }), []);
  assert.deepEqual(labels({ messages: [question, { ...answer, seq: "8" }] }), ["waiting-on-person"]);
});

test("new findings count only from two on, in a later round, without those meant for a person", () => {
  const review = (round, findings, outcome = "below-threshold") => ({ at: at(round), name: "unit.verifier.settled", outcome, round, attrs: { findings } });
  const writer = (text) => ({ kind: "writer", text });
  const first = review(1, [writer("a")]);
  assert.deepEqual(labels({ events: [first, review(2, [writer("a"), writer("b")])] }), []);
  assert.deepEqual(labels({ events: [first, review(2, [writer("b"), { kind: "person", text: "c" }])] }), []);
  assert.deepEqual(labels({ events: [first, review(1, [writer("b"), writer("c")])] }), [], "the same round again is not a new round");
  const found = diagnose({ events: [first, review(2, [writer("a"), writer("b"), writer("c")])] });
  assert.deepEqual(found, [{ label: "new-blocking-items-each-round", what: "round 2 raised 2 findings round 1 did not", evidence: ["b", "c"] }]);
});

test("a failed writer, a failed verifier and used-up rounds are told apart", () => {
  const found = diagnose({ events: [
    { at: at(1), name: "unit.writer.settled", outcome: "completed", agent: "srs-writer", round: 1 },
    { at: at(2), name: "unit.writer.settled", outcome: "failed", agent: "srs-writer", round: 2, error_type: "TIMEOUT", error_message: "stopped" },
    { at: at(3), name: "unit.verifier.settled", outcome: "failed", round: 2, error_message: "no reply" },
    { at: at(4), name: "unit.stopped", outcome: "escalated", agent: "srs-unit", error_message: "all 3 rounds ended" },
    { at: at(5), name: "unit.stopped", outcome: "escalated", agent: "srs-unit", error_message: "a person must decide" },
  ] });
  assert.deepEqual(found, [
    { label: "writer-failed", what: "srs-writer failed in round 2", evidence: [`${at(2)} TIMEOUT stopped`, "no output was kept"] },
    { label: "verifier-failure", what: "the verifier failed in round 2", evidence: [`${at(3)} no reply`] },
    { label: "rounds-exhausted", what: "srs-unit used all its rounds", evidence: [`${at(4)} all 3 rounds ended`] },
  ]);
});

test("runs replace step runs in the story, and a stop with no known time says so", () => {
  const stepRuns = [{ id: "s1", stage: "srs", kind: "first", round: 1, status: "started", started_at: at(1) }];
  assert.deepEqual(storyOf({ stepRuns }).map((entry) => entry.source), ["step"]);
  assert.deepEqual(storyOf({ stepRuns, runs: [] }), [], "an empty runs list still replaces them");
  const entries = storyOf({ stepRuns, runs: [
    { id: "r1", kind: "step", stage: "srs", status: "stopped", stop_reason: "failed", legacy_status: "failed", started_at: at(1), ended_at: null, error: "boom" },
    { id: "r2", kind: "step", stage: "srs", status: "running", started_as: "revision", started_at: at(3), parent_run_id: "r1", request_trace_id: "t1" },
  ] });
  assert.deepEqual(entries.map((entry) => [entry.at, entry.what, entry.detail]), [
    [at(1), "step run started", "id=r1"],
    [at(1), "step run stopped: failed", "id=r1 status=failed (stop time unknown) error: boom"],
    [at(3), "step run revision started", "id=r2 after run r1 request-trace=t1"],
  ]);
});

test("a decision and its effect are in the story with the ids that link them", () => {
  const entries = storyOf({ actedFor: [
    { id: "d1", kind: "decision", action: "phase.approve", outcome: "allowed", subject: '{"step":"srs"}', created_at: new Date(at(1)), request_trace_id: "t1" },
    { id: "e1", kind: "effect", action: "phase.approve", effect_state: "confirmed", execution: { effect: "merge" }, created_at: at(2), follows: "d1" },
  ] });
  assert.deepEqual(entries, [
    { at: at(1), source: "decision", stage: "srs", what: "phase.approve allowed", detail: "acted-for=d1 request-trace=t1" },
    { at: at(2), source: "effect", stage: "", what: "merge confirmed", detail: "acted-for=e1 follows d1" },
  ]);
});

test("a JSON column that is text, broken or null never stops the story", () => {
  for (const stored of ["{broken", "null", null, undefined]) {
    const entries = storyOf({
      events: [{ at: at(1), name: "step.signal", outcome: "ok", attrs: stored }],
      messages: [{ created_at: at(2), kind: "message", body: "hi", structured: stored }],
      actedFor: [{ id: "d1", kind: "effect", action: "merge", execution: stored, subject: stored, created_at: at(3) }],
    });
    assert.deepEqual(entries.map((entry) => entry.what), ["step.signal ok", "message", "merge unknown"], String(stored));
    assert.deepEqual(labels({ events: [{ at: at(1), name: "unit.verifier.settled", outcome: "ok", round: 1, attrs: stored }, { at: at(2), name: "unit.verifier.settled", outcome: "ok", round: 2, attrs: stored }] }), []);
  }
});

test("a project with no rows gives an empty story that says nothing was found", () => {
  assert.deepEqual(runCost(), { calls: 0, usd: 0, unpriced: 0, untokened: 0, byAgent: [], byAttribution: {} });
  assert.equal(
    renderStory({ project: "p", entries: storyOf(), findings: diagnose() }),
    "# Run story: p\n\n## Diagnosis\n\nNo known failure pattern found. Read the timeline from the end.\n\n## Timeline (oldest first)\n\n",
  );
});

const card = renderGateCard({ projectId: "demo", stage: "testing", repo: "o/r", pr: 7, headSha: "a".repeat(40) });
const posted = (line) => line.replace(/\*/g, "");

test("a next-step line is looked for only after its card and only in the app's own messages", () => {
  const line = (ts, extra) => ({ ts, text: "Next step for you: x", ...extra });
  const mine = line("3.0", { bot_id: "B" });
  assert.equal(nextStepMessageFor([line("2.0", { user: "U1" }), mine, line("4.0", { bot_id: "B" })], "1.0"), mine, "a person's copy of the words is not the line");
  assert.equal(nextStepMessageFor([mine], "3.0"), null, "the line must be later than the card");
  assert.equal(nextStepMessageFor(null, "1.0"), null);
});

test("a next-step line that already says the right thing, or is not there, is not edited", async () => {
  const slack = { request: async () => assert.fail("nothing to edit") };
  const text = posted(nextStepLine({ cards: [card] }));
  assert.equal(await refreshNextStep({ slack, channelId: "C", messages: [{ ts: "2.0", bot_id: "B", text }], cardTs: "1.0", card }), false);
  assert.equal(await refreshNextStep({ slack, channelId: "C", messages: [], cardTs: "1.0", card }), false);
});

test("delegate agents are listed once each, and an entry with no name or person is left out", () => {
  assert.equal(agentsNote(null), "");
  assert.equal(agentsNote([{ name: " ", forUser: "U1" }, { name: "Bot" }, null]), "");
  const bot = { name: "Bot", forUser: "U1" };
  assert.equal(agentsNote([bot, { ...bot }]), " An AI agent may decide it first: Bot, for <@U1>.");
});

test("three people are named as deciders with commas and one and, and an empty id is left out", () => {
  assert.match(nextStepLine({ cards: [card], deciders: ["U1", "", "U2", "U3"] }), /^\*Next step:\* <@U1>, <@U2> and <@U3> decide on /);
});

test("the waiting card is not looked up without both its channel and its thread", async () => {
  const read = pendingDecisionReader(async () => assert.fail("no client"), { registry: { open: async () => assert.fail("no lookup") } });
  assert.equal(await read([], { channelId: "C1" }), null);
  assert.equal(await read([], { threadTs: "1.0" }), null);
});
