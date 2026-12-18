// What a workflow run records about itself (lib/obs.mjs, run_events): every
// event appended, never overwritten, with why a step failed and what the
// model said last. The database is PGlite.
import assert from "node:assert/strict";
import test from "node:test";
import { runUnit } from "../lib/intelligent-unit.mjs";
import { defaultEventSink, emit, errorFields, runEvent, setEventSink } from "../lib/obs.mjs";
import { platformFixture } from "./platform-harness.mjs";

test("an event keeps why it failed, with secrets removed and long text cut", () => {
  const record = runEvent({
    kind: "turn", name: "turn.settled", outcome: "failed", projectKey: "nrct-ecert", stage: "srs", round: "2",
    error: { code: "OUTPUT_SCHEMA_NOT_FULFILLED", message: "The agent could not produce a result matching the requested schema." },
    payload: `last words ghs_abcdefghijklmnop ${"x".repeat(70_000)}`, tool: "grep",
  });
  assert.equal(record.event, "karant.run-event");
  assert.equal(record.errorType, "OUTPUT_SCHEMA_NOT_FULFILLED");
  assert.match(record.errorMessage, /requested schema/);
  assert.equal(record.round, 2);
  assert.match(record.payload, /^last words \[redacted\] x/);
  assert.equal(record.payload.length, 64_000);
  assert.deepEqual(record.attrs, { tool: "grep" });
  assert.deepEqual(errorFields("plain"), { errorType: "", errorMessage: "plain" });
});

test("emit never throws, even when storing fails", async () => {
  setEventSink(() => {
    throw new Error("database down");
  });
  try {
    await assert.doesNotReject(emit({ name: "x" }));
  } finally {
    setEventSink(null);
  }
});

test("events are appended to run_events and take the project of their eve session", async () => {
  const { db, store } = await platformFixture();
  await db.query("insert into agent_sessions (project_key, agent, session_id) values ('nrct-ecert', 'specification', 'wrun_root')", []);
  const sink = defaultEventSink({ store });
  const lines = [];
  const log = console.log;
  console.log = (line) => lines.push(line);
  try {
    await sink(runEvent({ kind: "turn", name: "turn.settled", outcome: "failed", rootSessionId: "wrun_root", sessionId: "wrun_child", payload: "what the writer said" }));
    await sink(runEvent({ kind: "turn", name: "turn.settled", outcome: "failed", rootSessionId: "wrun_root", sessionId: "wrun_child" }));
  } finally {
    console.log = log;
  }
  const rows = (await store.runEventsOf({ projectKey: "nrct-ecert" }));
  assert.equal(rows.length, 2);
  assert.equal(rows[0].payload, "what the writer said");
  assert.equal(JSON.parse(lines[0]).payloadChars, 20);
  assert.equal(JSON.parse(lines[0]).payload, undefined);
});

test("every signal and every move of a step run is kept, not only the last", async () => {
  const { store } = await platformFixture();
  const run = await store.createStepRun({ projectKey: "p1", stage: "srs", agent: "specification", kind: "first", keyHash: "k" });
  await store.recordStepSignal(run.id, { kind: "inputs read", note: "reading" });
  await store.recordStepSignal(run.id, { kind: "check-in", note: "drafting" });
  await store.moveStepRun(run.id, { from: ["started"], to: "disconnected", error: "no sign of life" });
  await store.moveStepRun(run.id, { from: ["started"], to: "handed-over" });
  const rows = await store.runEventsOf({ projectKey: "p1" });
  assert.deepEqual(rows.map((row) => `${row.name} ${row.outcome}`), ["step.signal inputs read", "step.signal check-in", "step.moved disconnected", "step.moved handed-over"]);
  assert.equal(rows[2].error_message, "no sign of life");
  assert.equal(rows[3].attrs.moved, false);
  assert.equal(rows[0].step_run_id, run.id);
});

test("the unit loop records each round, a failed writer round included", async () => {
  const events = [];
  let written = 0;
  const openAgent = (name) => ({
    async send() {
      return {
        async result() {
          if (name === "writer") {
            return written++ === 0
              ? { status: "completed", data: { work: "draft 1", decisions: [] } }
              : { status: "failed", reply: "Here is the SRS…", error: { code: "OUTPUT_SCHEMA_NOT_FULFILLED", message: "The agent could not produce a result matching the requested schema." } };
          }
          return { status: "completed", data: { scores: [{ criterion: "clarity", score: 6, evidence: "e" }], findings: [{ text: "Vague.", kind: "writer" }] } };
        },
      };
    },
  });
  const unit = { id: "demo", task: "t", writer: "writer", verifier: "verifier", rubric: [{ id: "clarity", description: "c" }], maxRounds: 3 };
  const result = await runUnit({ unit, openAgent, record: (event) => events.push(event) });
  assert.equal(result.status, "failed");
  assert.deepEqual(events.map((event) => `${event.name}:${event.round}:${event.outcome ?? ""}`), [
    "unit.round.started:1:",
    "unit.writer.settled:1:completed",
    "unit.check.settled:1:passed",
    "unit.verifier.settled:1:below-threshold",
    "unit.round.started:2:",
    "unit.writer.settled:2:failed",
    "unit.stopped:1:failed",
  ]);
  const failed = events[5];
  assert.equal(failed.payload, "Here is the SRS…");
  assert.equal(runEvent(failed).errorType, "OUTPUT_SCHEMA_NOT_FULFILLED");
  assert.doesNotReject(runUnit({ unit, openAgent, record: () => { throw new Error("x"); } }));
});
