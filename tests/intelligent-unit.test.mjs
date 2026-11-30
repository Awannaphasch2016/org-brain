import assert from "node:assert/strict";
import test from "node:test";
import { assertUnit, assessVerdict, runUnit, unitSummary } from "../lib/intelligent-unit.mjs";

const UNIT = {
  id: "demo",
  task: "Explain the product in one paragraph.",
  writer: "writer",
  verifier: "verifier",
  rubric: [
    { id: "clarity", description: "A newcomer understands it." },
    { id: "accuracy", description: "Nothing is invented." },
  ],
  maxRounds: 3,
};

function agents({ verdicts, works = ["draft 1", "draft 2", "draft 3"], writerStatus = "completed" }) {
  const log = [];
  let written = 0;
  let judged = 0;
  const openAgent = (name) => ({
    async send(message, options = {}) {
      log.push({ name, message, hasSchema: Boolean(options.outputSchema) });
      return {
        async result() {
          if (name === "writer") {
            return writerStatus === "completed"
              ? { status: "completed", data: { work: works[written++], decisions: [{ question: "Which audience?", answer: "New PM", decidedBy: "U0CFRUV378D" }] } }
              : { status: writerStatus, error: { message: "boom" } };
          }
          return { status: "completed", data: verdicts[judged++] };
        },
      };
    },
  });
  return { openAgent, log };
}

const verdict = (clarity, accuracy, findings = []) => ({
  scores: [
    { criterion: "clarity", score: clarity, evidence: "e" },
    { criterion: "accuracy", score: accuracy, evidence: "e" },
  ],
  findings,
});

test("work is accepted only when every criterion reaches the threshold, not on the average", async () => {
  const unit = assertUnit(UNIT);
  assert.equal(assessVerdict(unit, verdict(8, 8)).accepted, true);
  assert.equal(assessVerdict(unit, verdict(10, 7)).accepted, false);
  assert.equal(assessVerdict(unit, { scores: [{ criterion: "clarity", score: 10, evidence: "" }], findings: [] }).accepted, false);
  assert.equal(assessVerdict(unit, verdict(11, 9)).accepted, false);
});

test("findings go back to the writer until the verifier accepts", async () => {
  const { openAgent, log } = agents({ verdicts: [verdict(9, 6, [{ text: "It invents a feature.", kind: "writer" }]), verdict(9, 9)] });
  const result = await runUnit({ unit: UNIT, input: "TOR text", openAgent });
  assert.equal(result.status, "accepted");
  assert.equal(result.rounds.length, 2);
  assert.equal(result.work, "draft 2");
  const second = log.filter((entry) => entry.name === "writer")[1].message;
  assert.match(second, /Round 2 of 3/);
  assert.match(second, /accuracy: 6\/10/);
  assert.match(second, /It invents a feature\./);
  assert.ok(log.every((entry) => entry.hasSchema));
  const judged = log.find((entry) => entry.name === "verifier").message;
  assert.match(judged, /Input given to the writer:\nTOR text/);
  assert.match(judged, /Which audience\? -> New PM \(decided by U0CFRUV378D\)/);
  assert.match(unitSummary(result), /accepted after 2 round\(s\)/);
});

test("when three rounds are spent the unit reports which criteria are not met", async () => {
  const { openAgent } = agents({ verdicts: [verdict(7, 9), verdict(7, 9), verdict(7, 9, [{ text: "Still unclear.", kind: "writer" }])] });
  const result = await runUnit({ unit: UNIT, openAgent });
  assert.equal(result.status, "escalated");
  assert.equal(result.rounds.length, 3);
  assert.deepEqual(result.outstanding, ["clarity: 7/10", "[writer] Still unclear."]);
  assert.match(unitSummary(result), /Not every criterion was met: 3 rounds ended before every criterion reached 8\/10/);
});

test("a failing deterministic check goes back to the writer without spending a verifier turn", async () => {
  const { openAgent, log } = agents({ verdicts: [verdict(9, 9)] });
  let calls = 0;
  const result = await runUnit({ unit: UNIT, openAgent, check: () => (calls++ === 0 ? { ok: false, errors: ["missing section"] } : { ok: true, errors: [] }) });
  assert.equal(result.status, "accepted");
  assert.equal(log.filter((entry) => entry.name === "verifier").length, 1);
  assert.match(log.filter((entry) => entry.name === "writer")[1].message, /Deterministic check: missing section/);
});

test("the writer and the verifier must be separate, and a failed agent turn fails the unit", async () => {
  assert.throws(() => assertUnit({ ...UNIT, verifier: "writer" }), /must be separate agents/);
  assert.throws(() => assertUnit({ ...UNIT, rubric: [] }), /needs a rubric/);
  const { openAgent } = agents({ verdicts: [], writerStatus: "failed" });
  const result = await runUnit({ unit: UNIT, openAgent });
  assert.equal(result.status, "failed");
  assert.match(result.reason, /writer failed: boom/);
});

test("the temporary spike trigger starts the unit-spike agent through the phase hop", async () => {
  const { startUnitSpike, unitSpikeTopic } = await import("../lib/unit-spike.mjs");
  const { phaseAgentSessionUrl } = await import("../lib/phase-hop.mjs");
  assert.equal(unitSpikeTopic("<@U0CG2QNQRLM> run unit spike: what a gate is"), "what a gate is");
  assert.equal(unitSpikeTopic("<@U0CG2QNQRLM> Run Unit Spike"), "what an open-items register is");
  assert.equal(unitSpikeTopic("New project: Demo"), null);
  assert.match(phaseAgentSessionUrl("unit-spike", { VERCEL_URL: "x.example" }), /\/eve\/unit-spike\/v1\/session$/);
  const calls = [];
  const spike = await startUnitSpike({
    text: "run unit spike",
    actor: { userId: "U0CFRUV378D" },
    threadTs: "1.2",
    startAgent: async (input) => {
      calls.push(input);
      return { agent: input.agent, sessionId: "wrun_1" };
    },
    readReply: async () => ({ reply: "", question: { interactionId: "q1", prompt: "Which audience?" }, cards: [], ended: false, nextIndex: 4 }),
  });
  assert.equal(calls[0].agent, "unit-spike");
  assert.match(calls[0].message, /Call run_unit once/);
  assert.equal(spike.question.interactionId, "q1");
  assert.match(spike.binding, /"agent": "unit-spike"/);
});

test("a question for a person keeps the unit going even when every criterion is met", async () => {
  // Live 2026-11-30: round 2 met every criterion and the unit stopped. The
  // verifier's one question for the person was never asked.
  const asked = agents({ verdicts: [verdict(9, 9, [{ text: "Nobody confirmed the audience.", kind: "person" }]), verdict(9, 9)] });
  const result = await runUnit({ unit: UNIT, openAgent: asked.openAgent });
  assert.equal(result.status, "accepted");
  assert.equal(result.rounds.length, 2);
  assert.equal(result.rounds[0].accepted, false);
  const second = asked.log.filter((entry) => entry.name === "writer")[1].message;
  assert.match(second, /- \[person\] Nobody confirmed the audience\./);
  assert.match(second, /needs the person's decision: ask them/);

  // A question that is all the verifier raised still goes to the writer.
  const low = agents({ verdicts: [verdict(9, 6, [{ text: "Nobody confirmed the audience.", kind: "person" }]), verdict(9, 9)] });
  assert.equal((await runUnit({ unit: UNIT, openAgent: low.openAgent })).rounds.length, 2);
});

test("a question still waiting after the last round is reported, never dropped", async () => {
  const waiting = () => verdict(9, 9, [{ text: "Who signs off?", kind: "person" }]);
  const { openAgent } = agents({ verdicts: [waiting(), waiting(), waiting()] });
  const result = await runUnit({ unit: UNIT, openAgent });
  assert.equal(result.status, "escalated");
  assert.equal(result.rounds.length, 3);
  assert.match(result.reason, /3 rounds ended with 1 question\(s\) still waiting for a person/);
  assert.deepEqual(result.outstanding, ["[person] Who signs off?"]);
});

test("something already on record for a person blocks acceptance too", async () => {
  const { openAgent, log } = agents({ verdicts: [verdict(9, 9), verdict(9, 9)] });
  let calls = 0;
  const result = await runUnit({ unit: UNIT, openAgent, check: () => ({ ok: true, errors: [], blocking: calls++ === 0 ? ["Open item OI-004 is due at this gate"] : [] }) });
  assert.equal(result.status, "accepted");
  assert.equal(result.rounds.length, 2);
  assert.match(log.filter((entry) => entry.name === "writer")[1].message, /\[person\] Open item OI-004 is due at this gate/);
});

test("the unit stops when the writer returns the same work", async () => {
  const same = agents({ works: ["draft", "draft"], verdicts: [verdict(9, 6, [{ text: "Tighten it.", kind: "writer" }])] });
  const unchanged = await runUnit({ unit: UNIT, openAgent: same.openAgent });
  assert.equal(unchanged.status, "escalated");
  assert.match(unchanged.reason, /returned the same work in round 2/);
  assert.equal(same.log.filter((entry) => entry.name === "verifier").length, 1);
});

test("three rounds are the best effort: the unit never runs a fourth", async () => {
  const low = () => verdict(7, 9, [{ text: "Still unclear.", kind: "writer" }]);
  const fake = agents({ works: ["d1", "d2", "d3", "d4"], verdicts: [low(), low(), low(), verdict(9, 9)] });
  const result = await runUnit({ unit: UNIT, openAgent: fake.openAgent });
  assert.equal(result.status, "escalated");
  assert.equal(result.rounds.length, 3);
  assert.equal(fake.log.filter((entry) => entry.name === "writer").length, 3);
  assert.match(result.reason, /3 rounds ended before every criterion reached 8\/10/);
});

test("a verifier turn without a structured verdict is asked again, and JSON text is read", async () => {
  const good = verdict(9, 9);
  let turn = 0;
  const openAgent = (name) => ({
    async send() {
      return {
        async result() {
          if (name === "writer") return { status: "completed", data: { work: "draft", decisions: [] } };
          turn += 1;
          return turn === 1 ? { status: "completed", reply: "Here is my verdict." } : { status: "completed", data: good };
        },
      };
    },
  });
  assert.equal((await runUnit({ unit: UNIT, openAgent })).status, "accepted");
  assert.equal(turn, 2);

  const asText = (name) => ({ async send() { return { async result() { return name === "writer" ? { status: "completed", data: { work: "draft", decisions: [] } } : { status: "failed", reply: JSON.stringify(good), error: { message: "schema" } }; } }; } });
  assert.equal((await runUnit({ unit: UNIT, openAgent: asText })).status, "accepted");

  const never = (name) => ({ async send() { return { async result() { return name === "writer" ? { status: "completed", data: { work: "draft", decisions: [] } } : { status: "failed", reply: "no", error: { message: "boom" } }; } }; } });
  const failed = await runUnit({ unit: UNIT, openAgent: never });
  assert.equal(failed.status, "failed");
  assert.match(failed.reason, /verifier failed: boom/);
});
