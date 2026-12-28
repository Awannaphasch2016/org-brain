// Edges of two modules that judge work: the grade-refine loop
// (lib/grade-refine-loop.mjs) and the hypotheses commands
// (lib/commands/hypotheses.mjs). The whole loop is walked through in
// tests/uiux-workflow-steps.test.mjs, the commands in tests/ob-scenarios.mjs.
import assert from "node:assert/strict";
import test from "node:test";
import { PROTOCOL_VERSION } from "../lib/commands/experiments.mjs";
import { hypothesesLink, hypothesesList, hypothesesNew, hypothesesRescope, hypothesesShow } from "../lib/commands/hypotheses.mjs";
import { LOOP_POLICY, formatScore, gradeOnce, loopSettings, median, mergedFindings, metricsOf, roundResult, runGradeRefineLoop, selectBest } from "../lib/grade-refine-loop.mjs";

const METRICS = [{ number: 1, name: "Clarity" }, { number: 2, name: "Coverage" }, { number: 3, name: "Safety" }];

// One grader's verdict: scores in metric order, "N/A" for not applicable.
const grade = (scores, { verdict = "REVISE", revisions = [], nextLevel = [], limits = "" } = {}) => ({
  ok: true,
  data: { verdict, limits, scores: scores.map((score, index) => ({ metric: index + 1, score: score === "N/A" ? 0 : score, applicable: score !== "N/A", evidence: "e" })), revisions, nextLevel },
});
const finding = (metric, gap, ownerDecision = false) => ({ metric, gap, fix: `fix ${gap}`, ownerDecision });

// A grader session that answers with the given turns, in order.
function fakeSession(turns) {
  const sent = [];
  const queue = [...turns];
  return { sent, send: async (message, options) => { sent.push({ message, options }); return { result: async () => queue.shift() }; } };
}

// --- the grade-refine loop ---------------------------------------------------

test("loop settings: the policy fills what a binding leaves out, and nonsense is refused", () => {
  assert.deepEqual(loopSettings(undefined), { ...LOOP_POLICY });
  assert.deepEqual(loopSettings({ maxRounds: 5 }), { ...LOOP_POLICY, maxRounds: 5 });
  assert.equal(loopSettings({ threshold: 10 }).threshold, 10);
  for (const key of ["graders", "threshold", "maxRounds"]) {
    for (const value of [0, -1, 1.5, "3", null]) assert.throws(() => loopSettings({ [key]: value }), { message: `loop ${key} must be a whole number of at least 1` }, `${key} ${value}`);
  }
  assert.throws(() => loopSettings({ threshold: 11 }), { message: "loop threshold must be 1 to 10" });
});

test("a grader's metrics: only the METRICS section is read, and a gap in the numbers is refused", () => {
  const definition = ["1. Not a metric: it is before the section", "METRICS", "1. Clarity: easy to read", "   more on it", "2. Coverage of cases: complete", "SCORING RULES", "3. Not a metric: it is after the section"].join("\n");
  assert.deepEqual(metricsOf(definition), [{ number: 1, name: "Clarity" }, { number: 2, name: "Coverage of cases" }]);
  assert.throws(() => metricsOf(null), { message: "the grader has no METRICS section" });
  assert.throws(() => metricsOf("METRICS\nnothing numbered"), { message: "the grader's METRICS section lists no metric" });
  assert.throws(() => metricsOf("METRICS\n1. A: a\n3. B: b"), { message: "the grader's metrics are not numbered 1 to 2" });
});

test("the median sorts as numbers, averages the middle two, and ignores what is not a number", () => {
  assert.equal(median([10, 9, 2]), 9);
  assert.equal(median([10, 7, 8, 2]), 7.5);
  assert.equal(median([null, 6, Number.NaN, undefined]), 6);
  assert.equal(median([]), null);
  assert.deepEqual([formatScore(null), formatScore(8), formatScore(7.5)], ["N/A", "8", "7.5"]);
});

test("a round passes exactly at the threshold, and a round where nothing applies does not pass", () => {
  const at = roundResult(METRICS, [grade([8, 8, 8]), grade([8, 8, 8])], 8);
  assert.deepEqual([at.judged, at.passed, at.total, at.max], [true, true, 24, 30]);
  const justBelow = roundResult(METRICS, [grade([8, 8, 7]), grade([8, 8, 8])], 8);
  assert.deepEqual([justBelow.passed, justBelow.medians[2].median], [false, 7.5]);
  const nothing = roundResult(METRICS, [grade(["N/A", "N/A", "N/A"]), grade(["N/A", "N/A", "N/A"])], 8);
  assert.deepEqual([nothing.judged, nothing.passed, nothing.max], [true, false, 0]);
});

test("a round without two usable verdicts says why each grader is missing", () => {
  const result = roundResult(METRICS, [{ ok: false, reason: "sandbox gone" }, grade([], { verdict: "BLOCKED", limits: "no build" }), grade([9, 9, 9], { verdict: "PASS" })]);
  assert.deepEqual([result.judged, result.passed, result.reason], [false, false, "sandbox gone; BLOCKED: no build"]);
  assert.deepEqual(result.verdicts, { PASS: 1, REVISE: 0, BLOCKED: 1, missing: 1 });
  assert.equal(roundResult(METRICS, []).reason, "no grader returned a verdict");
});

test("the author's findings: below the threshold first, then what two graders share, each once", () => {
  const grades = [
    grade([5, 9, 9], { revisions: [finding(1, "Unclear"), finding(2, "Shared", true), finding(3, "Raised twice by one grader"), finding(3, "Second from the same grader")], nextLevel: [{ metric: 1, need: "say who" }] }),
    grade([6, 9, 9], { revisions: [finding(1, " unclear "), finding(2, "Also shared")], nextLevel: [{ metric: 1, need: "say who" }] }),
    // A blocked grader could not read the work, so its findings are not used.
    grade([0, 0, 0], { verdict: "BLOCKED", revisions: [finding(1, "From a blocked grader")] }),
  ];
  assert.equal(
    mergedFindings(METRICS, grades, roundResult(METRICS, grades)),
    [
      "1. Metrics below the threshold, with every grader's findings on them:",
      "- Clarity: median 5.5 (scores 5, 6)",
      "- Clarity: Unclear Fix: fix Unclear",
      "",
      "2. Findings two or more graders raised on the other metrics:",
      "- [decision for the owner] Coverage: Shared Fix: fix Shared",
      "- Coverage: Also shared Fix: fix Also shared",
      "",
      "3. What the lowest metrics need to reach the next score:",
      "- Clarity: say who",
    ].join("\n"),
  );
});

test("the version kept has the highest total, the earliest on a tie, and is never an unjudged one", () => {
  const round = (number, total, judged = true) => ({ round: number, result: { judged, total } });
  assert.equal(selectBest([round(1, 20), round(2, 24), round(3, 24)]).round, 2);
  assert.equal(selectBest([round(1, 99, false), round(2, 10)]).round, 2);
  assert.equal(selectBest([round(1, 0, false)]), null);
});

test("a verdict in the wrong form is asked for once more, and only once", async () => {
  const data = grade([9, 9, 9]).data;
  const signal = new AbortController().signal;
  const second = fakeSession([{ status: "completed", reply: "I think it is good" }, { status: "completed", data }]);
  assert.deepEqual(await gradeOnce(second, "grade it", signal), { ok: true, data });
  assert.equal(second.sent.length, 2);
  assert.equal(second.sent[0].message, "grade it");
  assert.equal(second.sent.every((entry) => entry.options.signal === signal && entry.options.outputSchema.required.includes("scores")), true);

  const never = fakeSession([{ status: "completed", reply: "no" }, { status: "completed", reply: "still no" }]);
  assert.deepEqual(await gradeOnce(never, "grade it"), { ok: false, reason: "grader completed: no structured verdict" });
  assert.equal(never.sent.length, 2);
});

test("a verdict written as JSON text is read without asking again; a failed turn is not asked again", async () => {
  const data = grade([9, 9, 9]).data;
  const asText = fakeSession([{ status: "completed", reply: JSON.stringify(data) }]);
  assert.deepEqual(await gradeOnce(asText, "grade it"), { ok: true, data });
  assert.equal(asText.sent.length, 1);
  const failed = fakeSession([{ status: "failed", error: { message: "out of time" } }]);
  assert.deepEqual(await gradeOnce(failed, "grade it"), { ok: false, reason: "grader failed: out of time" });
  assert.equal(failed.sent.length, 1);
});

test("when a revision lowers the scores, the earlier version is put back; the latest one never is", async () => {
  const run = async (scoresByRound) => {
    const calls = [];
    let round = 0;
    const outcome = await runGradeRefineLoop({
      grader: "g",
      settings: { graders: 2, maxRounds: scoresByRound.length },
      metrics: METRICS,
      openGrader: () => fakeSession([{ status: "completed", data: grade(scoresByRound[round - 1]).data }]),
      gradeMessage: (number, grader, id) => `${number}/${grader}/${id}`,
      snapshot: async (number) => { round = number; calls.push(`snapshot ${number}`); return `c${number}`; },
      revise: async ({ round: number }) => { calls.push(`revise ${number}`); return { summary: [], proposed: [`p${number}`] }; },
      restore: async (selected) => { calls.push(`restore ${selected.snapshot}`); },
      firstProposed: ["p0"],
    });
    return { calls, outcome };
  };
  const worse = await run([[7, 7, 7], [5, 5, 5]]);
  assert.deepEqual(worse.calls, ["snapshot 1", "revise 1", "snapshot 2", "restore c1"]);
  assert.deepEqual([worse.outcome.status, worse.outcome.stopReason, worse.outcome.stop], ["below-threshold", "budget_exhausted", "Round cap (2) reached."]);
  assert.deepEqual(worse.outcome.proposed, ["p0", "p1"]);
  const better = await run([[5, 5, 5], [7, 7, 7]]);
  assert.deepEqual(better.calls, ["snapshot 1", "revise 1", "snapshot 2"]);
});

// --- the hypotheses commands -------------------------------------------------

const newOptions = (extra = {}) => ({ options: { id: "h-1", statement: " It helps. ", subject: "a prompt", scope: '{"prompt":"v1"}', predicts: "up 10", "refuted-if": "up less", ...extra } });
const invalid = (pattern) => (error) => error.code === "invalid_input" && pattern.test(error.message);

// The experiments database: answers each query with the rows given for the
// table it reads, and keeps what was asked.
function fakeDatabase(rowsByTable = {}) {
  const queries = [];
  return {
    queries,
    query: async (text, params) => {
      queries.push({ text, params });
      const table = Object.keys(rowsByTable).find((name) => new RegExp(`(from|into) ${name}\\b`).test(text));
      return { rows: rowsByTable[table] ?? [] };
    },
  };
}

test("a new hypothesis: one experiment, all must pass, and the scope records the protocol version", () => {
  assert.deepEqual(hypothesesNew.parse(newOptions()), { id: "h-1", statement: "It helps.", subject: "a prompt", scope: { prompt: "v1", protocol: PROTOCOL_VERSION }, prediction: "up 10", refutedIf: "up less", notes: null, planned: 1, acceptance: "all" });
  assert.equal(hypothesesNew.parse(newOptions({ scope: '{"protocol":1}' })).scope.protocol, 1, "a version named in the scope is kept");
});

test("a new hypothesis is refused for a bad count, acceptance rule, id, scope or text", () => {
  for (const experiments of ["0", "21", "1.5", "many", ""]) assert.throws(() => hypothesesNew.parse(newOptions({ experiments })), invalid(/^--experiments is/), experiments);
  assert.equal(hypothesesNew.parse(newOptions({ experiments: "20" })).planned, 20);
  assert.throws(() => hypothesesNew.parse(newOptions({ acceptance: "most" })), invalid(/^--acceptance is one of/));
  assert.throws(() => hypothesesNew.parse(newOptions({ acceptance: "majority", experiments: "2", notes: "n" })), invalid(/at least 3 experiments/));
  assert.throws(() => hypothesesNew.parse(newOptions({ acceptance: "majority", experiments: "3" })), invalid(/needs --notes/));
  assert.equal(hypothesesNew.parse(newOptions({ acceptance: "majority", experiments: "3", notes: "n" })).acceptance, "majority");
  for (const id of [undefined, "", "Has-Capital", "-dash-first", "a b"]) assert.throws(() => hypothesesNew.parse(newOptions({ id })), invalid(/its id, lowercase letters/), String(id));
  for (const scope of ["[]", "{}", "null", "3"]) assert.throws(() => hypothesesNew.parse(newOptions({ scope })), invalid(/names at least one condition/), scope);
  assert.throws(() => hypothesesNew.parse(newOptions({ statement: "   " })), invalid(/^--statement is required/));
  assert.throws(() => hypothesesNew.parse(newOptions({ statement: "x".repeat(2001) })), invalid(/^--statement is longer than 2000/));
  assert.equal(hypothesesNew.parse(newOptions({ statement: "x".repeat(2000) })).statement.length, 2000);
});

test("two people recording the same hypothesis at once: the second is told it exists, other errors are not hidden", () => {
  assert.equal(hypothesesNew.refusedBy(new Error('duplicate key value violates unique constraint "hypotheses_pkey"')).code, "exists");
  assert.equal(hypothesesNew.refusedBy(new Error("connection reset")), null);
  assert.equal(hypothesesNew.refusedBy(undefined), null);
});

test("a link needs a whole finding number and a known stance, and is checked in order before it is added", async () => {
  const link = (options) => hypothesesLink.parse({ positional: ["h-1"], options });
  assert.deepEqual(link({ finding: "42", stance: "refutes" }), { id: "h-1", finding: 42, stance: "refutes", note: null });
  for (const finding of [undefined, "0", "-1", "1.5", "x"]) assert.throws(() => link({ finding, stance: "supports" }), invalid(/^--finding is/), String(finding));
  assert.throws(() => link({ finding: "1", stance: "Supports" }), invalid(/^--stance is one of/));

  const args = link({ finding: "42", stance: "supports" });
  const found = [{}];
  const check = async (rows) => (await hypothesesLink.check({ external: fakeDatabase(rows) }, args))?.message ?? null;
  assert.match(await check({}), /^hypothesis h-1 is not recorded/);
  assert.match(await check({ hypotheses: found }), /^finding 42 is not recorded/);
  assert.match(await check({ hypotheses: found, experiment_findings: found, hypothesis_evidence: found }), /already linked to h-1/);
  assert.equal(await check({ hypotheses: found, experiment_findings: found }), null);
});

test("a status filter is one of the known statuses, and none lists every hypothesis", async () => {
  assert.throws(() => hypothesesList.parse({ options: { status: "proven" } }), invalid(/^--status is one of/));
  const external = fakeDatabase();
  assert.deepEqual(await hypothesesList.read(null, hypothesesList.parse({ options: {} }), { external }), { hypotheses: [] });
  assert.deepEqual(external.queries[0].params, [null]);
});

test("a listed hypothesis has numbers for counts, ISO times, and null where nothing happened yet", async () => {
  const row = { hypothesis_id: "h-1", status: "supported", statement: "s", subject: "p", scope: { a: 1 }, prediction: "up", refuted_if: "down", supports: "2", contradicts: "0", qualifies: "1", refutes: "0", acceptance: "all", experiments_planned: "1", experiments_tested: "1", experiments_passed: "1", last_evidence_at: "2026-12-21T07:00:00+07:00", scope_changed_at: null };
  assert.deepEqual((await hypothesesList.read(null, { status: null }, { external: fakeDatabase({ hypothesis_status: [row] }) })).hypotheses, [
    { id: "h-1", status: "supported", statement: "s", subject: "p", scope: { a: 1 }, predicts: "up", refutedIf: "down", evidence: { supports: 2, contradicts: 0, qualifies: 1, refutes: 0 }, acceptance: { rule: "all", planned: 1, tested: 1, passed: 1 }, lastEvidenceAt: "2026-12-21T00:00:00.000Z", scopeChangedAt: null },
  ]);
});

test("showing or rescoping a hypothesis that is not recorded is refused", async () => {
  await assert.rejects(hypothesesShow.read(null, { id: "h-9" }, { external: fakeDatabase() }), { code: "not_found", message: /^hypothesis h-9 is not recorded/ });
  assert.equal((await hypothesesRescope.check({ external: fakeDatabase() }, { id: "h-9" })).code, "not_found");
  assert.throws(() => hypothesesRescope.parse({ positional: ["h-1"], options: { scope: '{"prompt":"v2"}' } }), invalid(/^--reason is required/));
});
