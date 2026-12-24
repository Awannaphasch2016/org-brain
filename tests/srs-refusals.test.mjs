// The three refusals for the requirements step (lib/srs-refusals.mjs), each
// off unless its setting is on: the input check, the consistency pass, and
// the rule that a finding for a person quotes what it looked at.
import assert from "node:assert/strict";
import test from "node:test";
import { runUnit } from "../lib/intelligent-unit.mjs";
import { playgroundSettings, runPlayground } from "../lib/agent-playground.mjs";
import { PERSON_QUOTE_ASK, PERSON_QUOTE_DROPPED, SRS_REFUSALS, SRS_REFUSALS_OFF, consistencyFindings, inputRefusalText, missingCaseInputs, missingSrsInputs, quotesTheInputs, srsRefusals } from "../lib/srs-refusals.mjs";
import { SRS_PAIR } from "../generated/playground-srs-pair.mjs";

const SHA40 = "0123456789abcdef0123456789abcdef01234567";
const SHA64 = "a".repeat(64);
const CASE = [
  "# Test case: everything the step is given",
  `## 1. Baselines\n- Approved TOR: merge commit \`${SHA40}\`, sha256 \`${SHA64}\`.`,
  "## 2. The approved TOR (`docs/tor.md`)\nA person reviews the document before it is baselined.",
  "## 3. The approved project plan (`docs/project-plan.md`)\nOne phase.",
  "## 4. The TOR analysis (`docs/tor-analysis.md`)\nNo gap of class C.",
  "## 5. The elicitation log (`docs/elicitation-log.md`)\n- answer: Every accepted version is kept for as long as the document exists; none is deleted.",
  "## 6. The open-items register\nNo item is open.",
].join("\n\n");

test("every setting is off unless it is asked for, and the real step has all three off", () => {
  assert.deepEqual({ ...SRS_REFUSALS_OFF }, { inputCheck: false, consistencyPass: false, personQuote: false });
  assert.deepEqual({ ...SRS_REFUSALS }, { ...SRS_REFUSALS_OFF }, "the real step runs as it did");
  assert.deepEqual({ ...srsRefusals({ personQuote: true }) }, { inputCheck: false, consistencyPass: false, personQuote: true });
  assert.throws(() => srsRefusals({ inputCheck: "yes" }), /must be true or false/);
  assert.equal("refusals" in playgroundSettings({}).settings, false, "a run with none on records its settings as before");
  assert.deepEqual({ ...playgroundSettings({ refusals: { consistencyPass: true } }).settings.refusals }, { inputCheck: false, consistencyPass: true, personQuote: false });
  assert.equal(playgroundSettings({ refusals: { inputCheck: 1 } }).ok, false);
});

test("the input check names what a real run has and this one lacks", () => {
  assert.deepEqual(missingCaseInputs(CASE), []);
  assert.deepEqual(missingCaseInputs(CASE.replace(/## 4\. The TOR analysis[^]*?(?=## 5)/, "")), ["the TOR analysis"]);
  assert.deepEqual(missingCaseInputs("# TOR\nKeep a reviewed requirements document."), [
    "the approved TOR", "the approved project plan", "the TOR analysis", "the elicitation log (the answers already given)", "the open-items register", "the TOR baseline's merge commit", "a baseline sha256",
  ]);
  const found = { tor: "t", plan: "p", analysis: "a", register: "r", torCommit: SHA40, torSha256: SHA64, planSha256: SHA64 };
  assert.deepEqual(missingSrsInputs(found), []);
  assert.deepEqual(missingSrsInputs({ ...found, analysis: "  ", planSha256: null }), ["the TOR analysis (docs/tor-analysis.md)", "the project plan's sha256"]);
  assert.match(inputRefusalText(["the TOR analysis"]), /^the step did not start: an input a real run has is missing: the TOR analysis$/);
});

test("a unit with the input check does not start, makes no model call, and is no attempt", async () => {
  const events = [];
  let opened = 0;
  const result = await runUnit({
    unit: { id: "demo", task: "t", writer: "w", verifier: "v", rubric: [{ id: "c", description: "d" }] },
    input: "# TOR only",
    openAgent: () => ((opened += 1), { send: async () => ({ result: async () => ({ status: "completed", data: {} }) }) }),
    inputCheck: missingCaseInputs,
    record: (event) => events.push(event),
  });
  assert.deepEqual([result.status, result.refused, result.rounds.length, opened], ["failed", true, 0, 0]);
  assert.match(result.reason, /did not start: inputs a real run has are missing: the approved TOR; /);
  assert.deepEqual(events.map((event) => event.name), ["unit.refused"], "no round is started, so the run is not counted as an attempt");
  assert.equal(events[0].attrs.missing.length, 7);
});

const DOC = (parts = {}) => [
  "# SRS",
  "## 9. Diagrams",
  "```mermaid\nflowchart LR\n  A --> B\n```",
  `Shows: ${parts.shows ?? "FR-001, NFR-001"}.`,
  "## 10. Functional requirements",
  parts.count ?? "This document has 2 functional requirements.",
  "### FR-001 Keep the document\n- Status: Approved\n- Verification: AC-001",
  `### FR-002 Record the review\n- Status: ${parts.fr2 ?? "Proposed"}\n- Verification: ${parts.verification ?? "AC-002"}`,
  parts.extra ?? "",
  "### NFR-001 Text files only\n- Status: Approved\n- Verification: AC-001",
  "## 12. Acceptance criteria",
  "### AC-001 The file opens\n- Verification: Person",
  "### AC-002 The record exists\n- Verification: Person",
  "## Appendix: docs/traceability.md",
  "# Traceability (the file as it would be written)",
  "| Requirement | Source |\n| --- | --- |\n| FR-001 | IS-001 |",
  parts.rows ?? "| FR-002 | IS-001 |\n| NFR-001 | TOR 5.1 |",
].join("\n\n");

test("the consistency pass finds what the document says in two places and does not match, and nothing in a document that agrees", () => {
  assert.deepEqual(consistencyFindings(DOC()), []);
  assert.deepEqual(consistencyFindings(DOC({ shows: "FR-001, FR-002, AC-001" })), ['a diagram\'s "Shows" line names requirements that are not Approved: FR-002'], "an acceptance criterion has no status and is not held against a diagram");
  assert.deepEqual(consistencyFindings(DOC({ fr2: "Withdrawn", shows: "FR-002" })), ['a diagram\'s "Shows" line names requirements that are not Approved: FR-002']);
  assert.deepEqual(consistencyFindings(DOC({ fr2: "Approved (owner, answer A4)", shows: "FR-002" })), [], "a status that begins with Approved is approved");
  assert.deepEqual(consistencyFindings(DOC({ shows: "FR-002" }).replace("- Status: Proposed", "- State of the requirement: under discussion")), [], "no status was read, so nothing is held against the diagram");
  assert.deepEqual(consistencyFindings(DOC({ verification: "AC-009" })), ["these identifiers are referred to and defined nowhere in the document: AC-009"]);
  assert.deepEqual(consistencyFindings(DOC({ extra: "### FR-001 Keep it again\n- Status: Approved" })), ["FR-001 is defined 2 times; an identifier names one requirement or criterion"]);
  assert.deepEqual(consistencyFindings(DOC({ rows: "| NFR-001 | TOR 5.1 |\n| FR-007 | IS-001 |\n| NFR-001 | TOR 5.1 |" })), [
    "these identifiers are referred to and defined nowhere in the document: FR-007",
    "the traceability table has no row for: FR-002",
    "the traceability table has rows for identifiers the document does not define: FR-007",
    "the traceability table has more than one row for: NFR-001",
  ]);
  assert.deepEqual(consistencyFindings(DOC({ count: "This document has 5 functional requirements and 1 non-functional requirements." })), ['the document says "5 functional requirements" and defines 2']);
  assert.deepEqual(consistencyFindings(DOC({ fr2: "Withdrawn", count: "It has 1 functional requirements." })), [], "a count may leave the withdrawn ones out");
  // The real step keeps the table in a file of its own.
  const body = DOC().slice(0, DOC().indexOf("## Appendix"));
  assert.deepEqual(consistencyFindings(body), [], "no table in the document and none given: nothing to compare");
  assert.deepEqual(consistencyFindings(body, { traceability: "| Requirement |\n| --- |\n| FR-001 |\n| NFR-001 |" }), ["the traceability table has no row for: FR-002"]);
});

test("a finding for a person counts as quoting only when its quotation stands in the inputs, word for word", () => {
  const says = (text) => quotesTheInputs({ kind: "person", text }, CASE);
  assert.equal(says('The log says "Every accepted version is kept for as long as the document exists" but not where they are held.'), true);
  assert.equal(says("The log says “every accepted version   is kept for as long as” and stops there."), true, "spaces and letter case apart");
  assert.equal(says("How long is a superseded version kept? The owner must decide."), false, "no quotation at all");
  assert.equal(says('The TOR says "versions are kept for seven years", which needs confirming.'), false, "a quotation that is not in the inputs");
  assert.equal(says('It says "none".'), false, "too short to show what was looked at");
});

// One writer and one verifier whose verdicts are scripted, for the unit's loop.
function scripted(verdicts) {
  const sent = [];
  let judged = 0;
  const openAgent = (name) => ({
    async send(message) {
      sent.push({ name, message: String(message) });
      return { result: async () => (name === "w" ? { status: "completed", data: { work: `draft ${sent.filter((m) => m.name === "w").length}`, decisions: [] } } : { status: "completed", data: verdicts[judged++] }) };
    },
  });
  return { openAgent, sent };
}
const UNIT = { id: "demo", task: "t", writer: "w", verifier: "v", rubric: [{ id: "c", description: "d" }], maxRounds: 1 };
const QUOTE = { quotes: quotesTheInputs, ask: PERSON_QUOTE_ASK, dropped: PERSON_QUOTE_DROPPED };
const verdict = (findings) => ({ scores: [{ criterion: "c", score: 9, evidence: "e" }], findings });
const UNQUOTED = { kind: "person", text: "How long is a superseded version kept?" };
const QUOTED = { kind: "person", text: 'The log says "none is deleted" and "Every accepted version is kept for as long as the document exists"; where they are held is not said.' };

const WRITER = { kind: "writer", text: "Section 7 cites the wrong requirement." };
const low = (findings) => ({ scores: [{ criterion: "c", score: 3, evidence: "second draw" }], findings });

test("a finding for a person without a quotation is returned to the verifier once; only what comes back unquoted is dropped, and the first scores stand", async () => {
  const events = [];
  // The first verdict: one unquoted and one quoted finding for a person, and one for the writer.
  // The answer to the re-ask: the unquoted one again, still unquoted, and other scores.
  const first = scripted([verdict([UNQUOTED, QUOTED, WRITER]), low([UNQUOTED])]);
  const kept = await runUnit({ unit: UNIT, input: CASE, openAgent: first.openAgent, personQuote: QUOTE, record: (event) => events.push(event) });
  const asks = first.sent.filter((m) => m.name === "v");
  assert.equal(asks.length, 2, "asked once more, and only once");
  assert.ok(asks[1].message.startsWith(PERSON_QUOTE_ASK) && asks[1].message.endsWith(`- ${UNQUOTED.text}`), "the second message lists only the finding without a quotation");
  assert.deepEqual(kept.rounds[0].findings.map((f) => f.text), [QUOTED.text, WRITER.text], "the first verdict's other findings stand");
  assert.deepEqual(kept.rounds[0].scores.map((s) => s.score), [9], "the first verdict's scores stand: the second draw is not read");
  assert.deepEqual(kept.rounds[0].droppedFindings, [{ text: UNQUOTED.text, kind: "person", reason: PERSON_QUOTE_DROPPED }]);
  assert.equal(kept.status, "escalated", "a quoted finding for a person still stops acceptance");
  const settled = events.find((event) => event.name === "unit.person-findings.settled");
  assert.deepEqual([settled.outcome, settled.attrs.returned, settled.attrs.cameBack, settled.attrs.withdrawnByVerifier, settled.attrs.dropped.length], ["dropped", 1, 1, 0, 1]);

  // The verifier answers by quoting: the quoted finding replaces the returned one, nothing is dropped.
  const second = scripted([verdict([UNQUOTED]), low([QUOTED])]);
  const quoted = await runUnit({ unit: UNIT, input: CASE, openAgent: second.openAgent, personQuote: QUOTE });
  assert.deepEqual([quoted.rounds[0].findings.map((f) => f.text), quoted.rounds[0].droppedFindings.length, quoted.status], [[QUOTED.text], 0, "escalated"]);

  // The verifier marks it as the writer's: it is kept as a finding for the writer, and nothing waits for a person.
  const third = scripted([verdict([UNQUOTED]), low([{ kind: "writer", text: UNQUOTED.text }])]);
  const remarked = await runUnit({ unit: UNIT, input: CASE, openAgent: third.openAgent, personQuote: QUOTE });
  assert.deepEqual([remarked.rounds[0].findings.map((f) => f.kind), remarked.rounds[0].droppedFindings.length, remarked.status], [["writer"], 0, "accepted"]);

  // The verifier leaves it out: withdrawn by the verifier, not dropped by the rule.
  const fourth = scripted([verdict([UNQUOTED]), low([])]);
  const events4 = [];
  const withdrawn = await runUnit({ unit: UNIT, input: CASE, openAgent: fourth.openAgent, personQuote: QUOTE, record: (event) => events4.push(event) });
  assert.deepEqual([withdrawn.rounds[0].findings.length, withdrawn.rounds[0].droppedFindings.length, withdrawn.status], [0, 0, "accepted"]);
  assert.equal(events4.find((event) => event.name === "unit.person-findings.settled").attrs.withdrawnByVerifier, 1);

  // Only the unquoted finding stood between the work and acceptance, and it comes back unquoted: with the rule on, the run is accepted.
  const fifth = scripted([verdict([UNQUOTED]), low([UNQUOTED])]);
  const accepted = await runUnit({ unit: UNIT, input: CASE, openAgent: fifth.openAgent, personQuote: QUOTE });
  assert.deepEqual([accepted.status, accepted.rounds[0].droppedFindings.length], ["accepted", 1], "this is how the rule changes which runs pass");
});

test("a re-ask that gets no usable answer removes nothing: a lost reply must not drop a question for a person", async () => {
  const events = [];
  // The verifier's turn fails on the re-ask and on the unit's own second try of it.
  const lost = { status: "failed", error: { message: "connection lost" } };
  let judged = 0;
  const openAgent = (name) => ({
    async send() {
      return { result: async () => (name === "w" ? { status: "completed", data: { work: "draft", decisions: [] } } : (judged++ === 0 ? { status: "completed", data: verdict([UNQUOTED]) } : lost)) };
    },
  });
  const result = await runUnit({ unit: UNIT, input: CASE, openAgent, personQuote: QUOTE, record: (event) => events.push(event) });
  assert.deepEqual([result.status, result.rounds[0].findings.map((f) => f.text), result.rounds[0].droppedFindings], ["escalated", [UNQUOTED.text], []]);
  const settled = events.find((event) => event.name === "unit.person-findings.settled");
  assert.deepEqual([settled.outcome, settled.attrs.answered, settled.attrs.dropped.length], ["unanswered", false, 0]);
});

test("with the rule off the loop is as it was: one verifier message, nothing dropped", async () => {
  const off = scripted([verdict([UNQUOTED])]);
  const asBefore = await runUnit({ unit: UNIT, input: CASE, openAgent: off.openAgent });
  assert.deepEqual([asBefore.status, off.sent.filter((m) => m.name === "v").length, "droppedFindings" in asBefore.rounds[0]], ["escalated", 1, false]);
});

test("in the playground the three are settings of a run: a refused start costs nothing, and a document that disagrees with itself goes back before the verifier reads it", async () => {
  const calls = [];
  const callModel = async (call) => {
    calls.push(call.agent);
    if (call.agent === "srs-writer") return { text: JSON.stringify({ work: calls.filter((a) => a === "srs-writer").length === 1 ? DOC({ shows: "FR-002" }) : DOC(), decisions: [] }), costUsd: 0.01 };
    return { text: JSON.stringify({ scores: SRS_PAIR.rubric.match(/^\| ([a-z-]+) \|/gm).map((row) => ({ criterion: row.replace(/[| ]/g, ""), score: 9, evidence: "e" })), findings: [] }), costUsd: 0.01 };
  };
  const refused = await runPlayground({ input: "# TOR only", settings: { refusals: { inputCheck: true } }, texts: SRS_PAIR, callModel, record: async () => {} });
  assert.deepEqual([refused.run.status, refused.run.refused, refused.run.costUsd, calls.length], ["failed", true, 0, 0]);
  assert.match(refused.run.reason, /did not start/);

  const run = (await runPlayground({ input: CASE, settings: { maxRounds: 3, refusals: { inputCheck: true, consistencyPass: true } }, texts: SRS_PAIR, callModel, record: async () => {} })).run;
  assert.deepEqual(calls, ["srs-writer", "srs-writer", "srs-verifier"], "round 1 went back to the writer without a verifier call");
  assert.deepEqual(run.rounds[0].checkErrors, ['the document disagrees with itself: a diagram\'s "Shows" line names requirements that are not Approved: FR-002']);
  assert.deepEqual([run.status, run.rounds.length], ["accepted", 2]);
});

// --- a steadier judgment: three fresh verifiers a round, medians -------------

function panel(verdictsByJudge) {
  // The loop opens one verifier session itself and, with judges, never uses it. Every later openAgent("v")
  // is a new judge of the panel: judge n of round r answers verdictsByJudge[n][r].
  const opened = { v: 0, w: 0 };
  const seen = [];
  const openAgent = (name) => {
    const index = opened[name]++;
    let turn = 0;
    return {
      async send(message) {
        if (name === "v") seen.push({ judge: index, turn, message: String(message) });
        const seat = index - 1;
        const mine = name === "w" ? { status: "completed", data: { work: `draft ${turn + 1}`, decisions: [] } } : verdictsByJudge[seat % verdictsByJudge.length]?.[Math.floor(seat / verdictsByJudge.length)];
        turn += 1;
        return { result: async () => (name === "w" ? mine : (mine ?? { status: "failed", error: { message: "no verdict" } })) };
      },
    };
  };
  return { openAgent, seen, opened };
}
const TWO = { id: "demo", task: "t", writer: "w", verifier: "v", rubric: [{ id: "a", description: "d" }, { id: "b", description: "d" }], maxRounds: 2 };
const judged = (a, b, findings = []) => ({ status: "completed", data: { scores: [{ criterion: "a", score: a, evidence: `a${a}` }, { criterion: "b", score: b, evidence: `b${b}` }], findings } });

test("with judges, each round is judged by fresh verifiers, the score of a criterion is the median, and the findings are the middle judge's", async () => {
  const events = [];
  // Round 1: totals 13, 16, 19: the middle judge is the second. Medians: a 8, b 8... the second judge has a question for a person.
  // Round 2: totals 18, 18, 20; medians 9 and 9; nobody has a finding.
  const run = panel([
    [judged(6, 7, [{ kind: "writer", text: "from the low judge" }]), judged(9, 9)],
    [judged(8, 8, [{ kind: "person", text: "from the middle judge" }]), judged(9, 9)],
    [judged(9, 10, [{ kind: "writer", text: "from the high judge" }]), judged(10, 10)],
  ]);
  const result = await runUnit({ unit: TWO, input: CASE, openAgent: run.openAgent, judges: 3, record: (event) => events.push(event) });
  assert.equal(run.opened.v, 7, "one session opened by the loop itself and never used, and three fresh ones for each of the two rounds");
  assert.deepEqual(run.seen.map((s) => s.turn), [0, 0, 0, 0, 0, 0], "no judge is asked twice: none sees an earlier round");
  assert.equal(new Set(run.seen.slice(0, 3).map((s) => s.message)).size, 1, "the three of a round are given the same message");
  assert.deepEqual(result.rounds[0].scores.map((s) => s.score), [8, 8], "medians of 6, 8, 9 and of 7, 8, 10");
  assert.deepEqual(result.rounds[0].findings.map((f) => f.text), ["from the middle judge"]);
  assert.equal(result.rounds[0].accepted, false, "the middle judge's question for a person still stops acceptance");
  assert.equal(result.rounds[0].judgments.length, 3, "every judge's verdict is kept on the round");
  assert.deepEqual([result.status, result.rounds[1].scores.map((s) => s.score)], ["accepted", [9, 9]]);
  assert.deepEqual(events.filter((event) => event.name === "unit.verifier.settled")[0].attrs.judgeScores, [[6, 7], [8, 8], [9, 10]]);
});

test("with judges, a round with fewer than two usable verdicts cannot be judged, and two are enough", async () => {
  const lost = { status: "failed", error: { message: "connection lost" } };
  const none = panel([[lost], [lost], [judged(9, 9)]]);
  const failed = await runUnit({ unit: TWO, input: CASE, openAgent: none.openAgent, judges: 3 });
  assert.deepEqual([failed.status, /cannot judge the round: 1 of 3/.test(failed.reason)], ["failed", true]);
  const two = panel([[lost], [judged(8, 9)], [judged(9, 9)]]);
  const ok = await runUnit({ unit: TWO, input: CASE, openAgent: two.openAgent, judges: 3 });
  assert.deepEqual([ok.status, ok.rounds[0].scores.map((s) => s.score), ok.rounds[0].judgments.map((j) => j.ok)], ["accepted", [8, 9], [false, true, true]], "the median of two is their mean, rounded down");
});

test("judges is a setting of a playground run, recorded only when asked for", () => {
  assert.equal("judges" in playgroundSettings({}).settings, false);
  assert.equal(playgroundSettings({ judges: 3 }).settings.judges, 3);
  assert.equal(playgroundSettings({ judges: "3" }).settings.judges, 3);
  assert.equal(playgroundSettings({ judges: 1 }).ok, false);
  assert.equal(playgroundSettings({ judges: 5 }).ok, false);
});
