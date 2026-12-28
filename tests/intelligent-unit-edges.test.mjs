// The shared writer and verifier loop (lib/intelligent-unit.mjs) at its
// boundaries: what a unit may be, what an incomplete verdict means, and what
// is kept when a turn fails part way.
import assert from "node:assert/strict";
import test from "node:test";
import { assertUnit, assessVerdict, DEFAULT_MAX_ROUNDS, DEFAULT_THRESHOLD, runUnit, stoppedEarly } from "../lib/intelligent-unit.mjs";

const UNIT = Object.freeze({
  id: "demo",
  task: "Explain the product.",
  writer: "writer",
  verifier: "verifier",
  rubric: [{ id: "clarity", description: "A newcomer understands it." }],
  threshold: 8,
  maxRounds: 3,
});
const scored = (score, findings = []) => ({ status: "completed", data: { scores: [{ criterion: "clarity", score, evidence: "e" }], findings } });
const wrote = (work, decisions = []) => ({ status: "completed", data: { work, decisions } });

// Each side answers from its own list, in order; `sent` keeps the messages.
function sessions({ writer, verifier }) {
  const answers = { writer: [...writer], verifier: [...verifier] };
  const sent = { writer: [], verifier: [] };
  const openAgent = (name) => ({
    async send(message) {
      sent[name].push(message);
      return { result: async () => answers[name].shift() };
    },
  });
  return { openAgent, sent };
}

test("a unit's threshold and rounds must be whole numbers in range, with the policy's defaults when left out", () => {
  const { threshold, maxRounds, ...bare } = UNIT;
  const filled = assertUnit(bare);
  assert.deepEqual([filled.threshold, filled.maxRounds], [DEFAULT_THRESHOLD, DEFAULT_MAX_ROUNDS]);
  for (const edge of [1, 10]) assert.equal(assertUnit({ ...UNIT, threshold: edge }).threshold, edge);
  for (const bad of [0, 11, 7.5, "8"]) assert.throws(() => assertUnit({ ...UNIT, threshold: bad }), /threshold must be 1 to 10/, String(bad));
  for (const bad of [0, 1.5, "3"]) assert.throws(() => assertUnit({ ...UNIT, maxRounds: bad }), /maxRounds must be at least 1/, String(bad));
});

test("a rubric with a repeated or unnamed criterion is refused", () => {
  assert.throws(() => assertUnit({ ...UNIT, rubric: [{ id: "clarity" }, { id: "clarity" }] }), /uniquely named criteria/);
  assert.throws(() => assertUnit({ ...UNIT, rubric: [{ id: "clarity" }, {}] }), /uniquely named criteria/);
});

test("a score that is not a whole number from 1 to 10 counts as not scored, and a missing verdict accepts nothing", () => {
  for (const score of [0, 11, 9.5, "9", null]) {
    const assessed = assessVerdict(UNIT, { scores: [{ criterion: "clarity", score, evidence: "e" }] });
    assert.deepEqual(assessed.scores, [{ criterion: "clarity", score: null, evidence: "e", passed: false }], String(score));
    assert.equal(assessed.accepted, false);
  }
  assert.equal(assessVerdict(UNIT, undefined).accepted, false);
  assert.equal(assessVerdict(UNIT, { scores: [{ criterion: "clarity", score: 8 }] }).accepted, true, "the threshold itself is met");
});

test("a finding of an unknown kind goes to the writer", () => {
  const { findings } = assessVerdict(UNIT, { scores: [], findings: ["plain text", { text: "odd", kind: "robot" }, { text: "ask", kind: "person" }] });
  assert.deepEqual(findings, [{ text: "plain text", kind: "writer" }, { text: "odd", kind: "writer" }, { text: "ask", kind: "person" }]);
});

test("a writer that fails in a later round leaves the finished rounds, and the unit says where it stopped", async () => {
  const { openAgent, sent } = sessions({ writer: [wrote("draft 1"), { status: "failed", error: { message: "limit reached" } }], verifier: [scored(5)] });
  const result = await runUnit({ unit: UNIT, openAgent });
  assert.equal(result.status, "failed");
  assert.deepEqual(result.rounds.map(({ round, work, accepted }) => ({ round, work, accepted })), [{ round: 1, work: "draft 1", accepted: false }]);
  assert.equal(sent.verifier.length, 1, "the failed round is not judged");
  assert.equal(stoppedEarly(result).finished, 1);
  assert.equal(stoppedEarly(result).reason, "writer failed: limit reached");
});

test("the verifier reads the check's material in place of the work, while the unit returns the work", async () => {
  const { openAgent, sent } = sessions({ writer: [wrote("commit abc123")], verifier: [scored(9)] });
  const seen = [];
  const result = await runUnit({ unit: UNIT, openAgent, check: (work) => (seen.push(work), { ok: true, errors: [], material: "THE FULL DOCUMENT" }) });
  assert.deepEqual(seen, ["commit abc123"]);
  assert.match(sent.verifier[0], /Work:\nTHE FULL DOCUMENT$/);
  assert.equal(result.work, "commit abc123");
});

test("a round that returns no decision record keeps the one from the round before", async () => {
  const decisions = [{ question: "Audience?", answer: "New staff", decidedBy: "U1" }];
  const { openAgent, sent } = sessions({ writer: [wrote("draft 1", decisions), { status: "completed", reply: "draft 2" }], verifier: [scored(5), scored(9)] });
  const result = await runUnit({ unit: UNIT, openAgent });
  assert.equal(result.work, "draft 2", "a plain reply is the work");
  assert.deepEqual(result.decisions, decisions);
  assert.match(sent.verifier[1], /- Audience\? -> New staff \(decided by U1\)/);
});

test("a check that never passes ends in escalation with its errors, and no verifier turn is paid for", async () => {
  const { openAgent, sent } = sessions({ writer: [wrote("d1"), wrote("d2")], verifier: [] });
  const result = await runUnit({ unit: { ...UNIT, maxRounds: 2 }, openAgent, check: () => ({ ok: false, errors: ["missing section"] }) });
  assert.equal(result.status, "escalated");
  assert.equal(result.stopReason, "budget_exhausted");
  assert.equal(result.work, "d2");
  assert.deepEqual(result.outstanding, ["[writer] Deterministic check: missing section"]);
  assert.equal(sent.verifier.length, 0);
});

test("a recorder that fails never stops the unit, and one that works gets every step in order", async () => {
  const twoRounds = () => sessions({ writer: [wrote("d1"), wrote("d2")], verifier: [scored(5), scored(9)] }).openAgent;
  const broken = await runUnit({ unit: UNIT, openAgent: twoRounds(), record: async () => { throw new Error("database down"); } });
  assert.equal(broken.status, "accepted");
  const events = [];
  await runUnit({ unit: UNIT, openAgent: twoRounds(), record: (event) => events.push(event) });
  assert.deepEqual(events.map((event) => [event.name, event.round, event.outcome]), [
    ["unit.round.started", 1, undefined],
    ["unit.writer.settled", 1, "completed"],
    ["unit.check.settled", 1, "passed"],
    ["unit.verifier.settled", 1, "below-threshold"],
    ["unit.round.started", 2, undefined],
    ["unit.writer.settled", 2, "completed"],
    ["unit.check.settled", 2, "passed"],
    ["unit.verifier.settled", 2, "accepted"],
    ["unit.stopped", 2, "accepted"],
  ]);
});
