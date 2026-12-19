// W2-1 (owner-approved foundations plan, 19 Dec 2026): one loop policy.
// Every loop stops through decideStop (lib/loop-policy.mjs) with a reason
// from the closed stopReason set. These tables check, loop by loop, that
// each loop decides exactly as it did before W2-1 (the "before" functions
// below are the old stop rules, copied from the code they replaced), and
// that it now says why it stopped. The human send-back loop is new: its cap
// and its obligation are checked against the platform database.
import assert from "node:assert/strict";
import test from "node:test";
import { runGradeRefineLoop } from "../lib/grade-refine-loop.mjs";
import { checkSendBack, recordGateDecision } from "../lib/gate-decision-audit.mjs";
import { cardRegistry } from "../lib/gate-cards.mjs";
import { runUnit } from "../lib/intelligent-unit.mjs";
import { AUTO_REVISION_LIMIT, HUMAN_SEND_BACK_LIMIT, LOOP_POLICIES, STEP_RUN_MAX_FIXES, UNIT_MAX_ROUNDS, decideStop, withMaxRounds } from "../lib/loop-policy.mjs";
import { autoRevisionDecision } from "../lib/readiness-watch.mjs";
import { AUTO_REVISION_LIMIT as READINESS_LIMIT } from "../lib/readiness.mjs";
import { SEND_BACK_LIMIT, SEND_BACK_REFUSAL_CODE, sendBackDecision, sendBackHistory, sendBackPrefix } from "../lib/send-back.mjs";
import { fixDecision, MAX_FIXES } from "../lib/step-runs.mjs";
import { gateFailureText, handleWebDecision } from "../lib/slack-gate.mjs";
import { decisionAnswer } from "../lib/web-api.mjs";
import { gateGithub, pullFixture } from "./gate-harness.mjs";
import { valuesOf } from "../lib/vocabulary.mjs";
import { platformFixture } from "./platform-harness.mjs";

const STOP_REASONS = valuesOf("stopReason");
const quiet = () => {};

// Every sequence of `length` items drawn from `kinds`.
function sequences(kinds, length) {
  if (length === 0) return [[]];
  return sequences(kinds, length - 1).flatMap((head) => kinds.map((kind) => [...head, kind]));
}

test("decideStop: one table of histories and the closed reason each gives", () => {
  const policy = { name: "test loop", maxRounds: 3, atCap: "budget_exhausted" };
  const rows = [
    [[], false, null],
    [[{ passed: false }], false, null],
    [[{ passed: false }, { passed: false }], false, null],
    [[{ passed: false }, { passed: false }, { passed: false }], true, "budget_exhausted"],
    [[{ passed: true }], true, "verified"],
    [[{ passed: false }, { passed: true }], true, "verified"],
    [[{ judged: false }], true, "cannot_judge"],
    [[{ judged: false, passed: true }], true, "cannot_judge"],
    [[{ failed: "writer failed" }], true, "incomplete"],
    [[{ passed: false }, { unchanged: true }], true, "stagnated"],
    [[{ interrupted: true, failed: true }], true, "interrupted"],
    [[{ passed: false }, { passed: false }, { passed: false, waitingOnPerson: true }], true, "needs_answer"],
    [[{ passed: false, waitingOnPerson: true }], false, null],
    // Rounds past the cap still stop (a cap lowered while a loop ran).
    [[{ passed: false }, { passed: false }, { passed: false }, { passed: false }], true, "budget_exhausted"],
  ];
  for (const [history, stop, reason] of rows) {
    const decided = decideStop(history, policy);
    assert.deepEqual({ stop: decided.stop, reason: decided.reason }, { stop, reason }, JSON.stringify(history));
    assert.equal(typeof decided.detail, "string");
    if (decided.stop) assert.ok(STOP_REASONS.includes(decided.reason), decided.reason);
  }
  // A loop whose cap means a person must decide says so at the cap.
  assert.equal(decideStop([{}, {}], { name: "x", maxRounds: 2, atCap: "needs_decision" }).reason, "needs_decision");
  assert.throws(() => decideStop([], { name: "x", maxRounds: 0 }), /maxRounds of at least 1/);
  assert.throws(() => decideStop([{}], { name: "x", maxRounds: 1, atCap: "done" }), /not a stop reason/);
  assert.equal(withMaxRounds(LOOP_POLICIES.gradeRefine, 5).maxRounds, 5);
  assert.equal(withMaxRounds(LOOP_POLICIES.gradeRefine, undefined), LOOP_POLICIES.gradeRefine);
});

test("one policy object per loop, in one place, with the caps the loops always had", () => {
  assert.deepEqual(Object.keys(LOOP_POLICIES), ["intelligentUnit", "gradeRefine", "stepRunFixes", "autoRevision", "humanSendBack"]);
  for (const policy of Object.values(LOOP_POLICIES)) {
    assert.ok(Number.isInteger(policy.maxRounds) && policy.maxRounds >= 1, policy.name);
    assert.ok(STOP_REASONS.includes(policy.atCap), policy.name);
  }
  assert.deepEqual({ unit: UNIT_MAX_ROUNDS, threshold: LOOP_POLICIES.intelligentUnit.threshold, graders: LOOP_POLICIES.gradeRefine.graders }, { unit: 3, threshold: 8, graders: 3 });
  assert.equal(MAX_FIXES, 2);
  assert.equal(STEP_RUN_MAX_FIXES, MAX_FIXES);
  assert.equal(AUTO_REVISION_LIMIT, 2);
  assert.equal(READINESS_LIMIT, AUTO_REVISION_LIMIT);
  assert.equal(HUMAN_SEND_BACK_LIMIT, 5);
  assert.equal(SEND_BACK_LIMIT, HUMAN_SEND_BACK_LIMIT);
});

// --- the intelligent unit ------------------------------------------------------

// One round of a unit, as the fake writer, check and verifier play it.
const UNIT_EVENTS = ["writer-failed", "same", "check-failed", "verifier-failed", "accepted", "below", "waiting"];
const UNIT = {
  id: "demo",
  task: "Explain it.",
  writer: "writer",
  verifier: "verifier",
  rubric: [{ id: "clarity", description: "Clear." }, { id: "accuracy", description: "True." }],
};
const scores = (clarity) => [{ criterion: "clarity", score: clarity, evidence: "e" }, { criterion: "accuracy", score: 9, evidence: "e" }];

// The unit's stop rule before W2-1 (lib/intelligent-unit.mjs runUnit), on
// the same events: { status, rounds, why }.
function unitBefore(events, maxRounds) {
  let pushed = 0;
  let last = null;
  for (let round = 1; round <= maxRounds; round += 1) {
    const event = events[round - 1];
    if (event === "writer-failed") return { status: "failed", rounds: pushed, why: "writer" };
    if (event === "same" && pushed > 0) return { status: "escalated", rounds: pushed, why: "same" };
    if (event === "check-failed") {
      pushed += 1;
      last = { scoresPassed: true, waiting: 0 };
      continue;
    }
    if (event === "verifier-failed") return { status: "failed", rounds: pushed, why: "verifier" };
    pushed += 1;
    if (event === "accepted") return { status: "accepted", rounds: pushed, why: "accepted" };
    last = event === "waiting" ? { scoresPassed: true, waiting: 1 } : { scoresPassed: false, waiting: 0 };
  }
  if (last.waiting > 0 && last.scoresPassed) return { status: "escalated", rounds: pushed, why: "waiting" };
  return { status: "escalated", rounds: pushed, why: "cap" };
}
const UNIT_REASONS = { writer: "incomplete", same: "stagnated", verifier: "cannot_judge", accepted: "verified", waiting: "needs_answer", cap: "budget_exhausted" };

function unitAgents(events) {
  let round = 0;
  let lastWork = "";
  const openAgent = (name) => ({
    async send() {
      return {
        async result() {
          const event = events[round - (name === "writer" ? 0 : 1)];
          if (name === "writer") {
            round += 1;
            if (event === "writer-failed") return { status: "failed", error: { message: "boom" } };
            if (event !== "same" || !lastWork) lastWork = `draft ${round}`;
            return { status: "completed", data: { work: lastWork, decisions: [] } };
          }
          if (event === "verifier-failed") return { status: "failed", reply: "no", error: { message: "boom" } };
          if (event === "accepted") return { status: "completed", data: { scores: scores(9), findings: [] } };
          if (event === "waiting") return { status: "completed", data: { scores: scores(9), findings: [{ text: "Who signs?", kind: "person" }] } };
          return { status: "completed", data: { scores: scores(7), findings: [{ text: "Unclear.", kind: "writer" }] } };
        },
      };
    },
  });
  const check = () => (events[round - 1] === "check-failed" ? { ok: false, errors: ["missing section"] } : { ok: true, errors: [] });
  return { openAgent, check };
}

test("intelligent unit: every sequence of rounds stops as before, now with its reason", async () => {
  let cases = 0;
  for (const maxRounds of [1, 2, 3]) {
    for (const events of sequences(UNIT_EVENTS, maxRounds)) {
      const before = unitBefore(events, maxRounds);
      const fake = unitAgents(events);
      const result = await runUnit({ unit: { ...UNIT, maxRounds }, openAgent: fake.openAgent, check: fake.check });
      const label = `${maxRounds} rounds: ${events.join(", ")}`;
      assert.deepEqual({ status: result.status, rounds: result.rounds.length }, { status: before.status, rounds: before.rounds }, label);
      assert.equal(result.stopReason, UNIT_REASONS[before.why], label);
      cases += 1;
    }
  }
  assert.equal(cases, 7 + 49 + 343);
});

// --- the grade-refine loop -------------------------------------------------------

const METRICS = [{ number: 1, name: "One" }, { number: 2, name: "Two" }];
const grade = (score) => ({ status: "completed", data: { verdict: "REVISE", limits: "", scores: METRICS.map((metric) => ({ metric: metric.number, score, applicable: true, evidence: "seen" })), revisions: [], nextLevel: [] } });
const GRADE_ROUNDS = { passed: () => grade(9), below: () => grade(6), "not-judged": () => new Error("sandbox gone") };

// The loop's stop rule before W2-1 (lib/grade-refine-loop.mjs).
function gradeBefore(rounds, maxRounds) {
  for (let round = 1; round <= maxRounds; round += 1) {
    const kind = rounds[round - 1];
    if (kind === "not-judged") return { run: round, stop: "judged" };
    if (kind === "passed") return { run: round, stop: "passed" };
    if (round === maxRounds) return { run: round, stop: "cap" };
  }
  return null;
}
const GRADE_REASONS = { judged: "cannot_judge", passed: "verified", cap: "budget_exhausted" };

test("grade-refine loop: every sequence of rounds stops as before, now with its reason", async () => {
  let cases = 0;
  for (const maxRounds of [1, 2, 3, 4]) {
    for (const kinds of sequences(Object.keys(GRADE_ROUNDS), maxRounds)) {
      const before = gradeBefore(kinds, maxRounds);
      let round = 0;
      let revised = 0;
      const outcome = await runGradeRefineLoop({
        grader: "test-grader",
        settings: { maxRounds },
        metrics: METRICS,
        openGrader: () => ({ send: async () => ({ result: async () => { const turn = GRADE_ROUNDS[kinds[round - 1]](); if (turn instanceof Error) throw turn; return turn; } }) }),
        gradeMessage: () => "grade",
        revise: async () => { revised += 1; return { summary: [], proposed: [] }; },
        snapshot: async (number) => { round = number; return `commit-${number}`; },
        restore: async () => {},
      });
      const label = `${maxRounds} rounds: ${kinds.join(", ")}`;
      assert.equal(outcome.rounds.length, before.run, label);
      assert.equal(revised, before.run - 1, `${label}: a revision between rounds only`);
      assert.equal(outcome.stopReason, GRADE_REASONS[before.stop], label);
      assert.ok(outcome.stop.startsWith({ judged: `Round ${before.run} could not be judged: `, passed: `All medians ≥ 8 at Round ${before.run}.`, cap: `Round cap (${maxRounds}) reached.` }[before.stop]), `${label}: ${outcome.stop}`);
      cases += 1;
    }
  }
  assert.equal(cases, 3 + 9 + 27 + 81);
});

// --- the step runner's fixes, the automatic send-back --------------------------

test("step runner fixes: a fix run while fewer than MAX_FIXES were made, then budget_exhausted", () => {
  for (let fixes = 0; fixes <= 4; fixes += 1) {
    const withProblems = fixDecision(fixes, ["tor.md: the scope is TBD"]);
    const before = fixes < MAX_FIXES;
    assert.equal(!withProblems.stop, before, `fixes ${fixes}`);
    assert.equal(withProblems.reason, before ? null : "budget_exhausted", `fixes ${fixes}`);
    // A clean report ends the loop: Karant's checks, not the step runner, found nothing.
    assert.deepEqual({ stop: fixDecision(fixes, []).stop, reason: fixDecision(fixes, []).reason }, { stop: true, reason: "verified" });
  }
});

test("automatic send-back: sent while fewer than AUTO_REVISION_LIMIT were sent, then a person decides", () => {
  for (let sent = 0; sent <= 4; sent += 1) {
    const decided = autoRevisionDecision(Array.from({ length: sent }, (_, i) => ({ attempt: i + 1 })));
    const before = sent >= AUTO_REVISION_LIMIT;
    assert.equal(decided.stop, before, `sent ${sent}`);
    assert.equal(decided.reason, before ? "needs_decision" : null, `sent ${sent}`);
  }
});

// --- the human send-back loop ----------------------------------------------------

test("human send-back: Request revision runs HUMAN_SEND_BACK_LIMIT times in a row; an approval or a rejection starts the count again", () => {
  const rows = (...decisions) => decisions.map((decision) => ({ action: "x", subject: { decision } }));
  const table = [
    [[], 0, false],
    [["revise"], 1, false],
    [["revise", "revise", "revise", "revise"], 4, false],
    [["revise", "revise", "revise", "revise", "revise"], 5, true],
    [["revise", "revise", "revise", "revise", "revise", "revise"], 6, true],
    [["revise", "revise", "revise", "approved", "revise"], 1, false],
    [["revise", "revise", "revise", "revise", "rejected", "revise", "revise"], 2, false],
    [["revise", "revise", "revise", "revise", "reject-draft"], 0, false],
    // One person's approval of a step that needs more does not end the loop.
    [["revise", "revise", "approval-recorded", "revise", "revise", "revise"], 5, true],
  ];
  for (const [decisions, count, stop] of table) {
    assert.equal(sendBackHistory(rows(...decisions)).length, count, decisions.join(","));
    const decided = sendBackDecision(rows(...decisions));
    assert.equal(decided.stop, stop, decisions.join(","));
    assert.equal(decided.reason, stop ? "needs_decision" : null, decisions.join(","));
  }
  assert.equal(sendBackHistory([{ decision: "revise" }, { decision: "revise" }]).length, 2, "plain entries are read too");
  const said = gateFailureText("send-back refused: the srs step has been sent back 5 times in a row, the most a step may be. Approve it or reject it; if neither is right, ask the project's owner to name another approver for the step");
  assert.match(said, /^Gate did not record the Request revision: the srs step has been sent back 5 times in a row.*Approve it or reject it.*name another approver.*Nothing was changed\.$/);
});

test("human send-back: at the cap the next Request revision is refused and recorded as refused; each send-back is an answer obligation discharged when revised work is back at the gate", async () => {
  const { store, db, internal, anak } = await platformFixture();
  const project = await store.createProject({ orgId: internal.id, key: "lunch-poll", workflowDefinition: "iso-29110", repository: "org/lunch-poll", createdBy: anak.id });
  const decider = { via: "web", orgId: internal.id, userId: anak.id };
  const card = (n) => ({ projectId: "lunch-poll", stage: "srs", pr: 4, headSha: `${String(n).repeat(12)}0123456789abcdef0123456789` });
  const registry = cardRegistry({ store, log: quiet });
  const post = (n) => registry.record({ target: card(n), channelId: "C1", threadTs: "1.0", messageTs: `2.${n}` });

  for (let n = 1; n <= HUMAN_SEND_BACK_LIMIT; n += 1) {
    await post(n);
    await checkSendBack({ card: card(n), decider }, { store, log: quiet });
    const written = await recordGateDecision({ status: "revise", card: card(n), decider }, { store, log: quiet, required: true });
    assert.ok(written.actedFor?.id, `send-back ${n} recorded`);
  }
  // Each send-back opened an answer obligation for the step's phase agent;
  // each but the last was discharged when the next card (revised work) came.
  const ofStep = await store.openObligationsWithPrefix({ orgId: internal.id, projectId: project.id, prefix: sendBackPrefix(project.id, "srs") });
  assert.equal(ofStep.length, 1, "only the last send-back still waits for revised work");
  assert.deepEqual({ kind: ofStep[0].kind, discharger: ofStep[0].discharger_kind, claimant: ofStep[0].claimant, blocks: ofStep[0].blocks_gate, step: ofStep[0].step }, { kind: "answer", discharger: "phase_agent", claimant: `user:${anak.id}`, blocks: false, step: "srs" });
  assert.equal(ofStep[0].subject.reason, "the decision comment on pull request #4", "the typed reason is not copied, only where it is");
  const all = await store.obligationsOf({ orgId: internal.id, projectId: project.id });
  const sendBacks = all.filter((row) => row.key.startsWith(sendBackPrefix(project.id, "srs")));
  assert.equal(sendBacks.length, HUMAN_SEND_BACK_LIMIT);
  const discharged = sendBacks.filter((row) => row.state === "discharged");
  assert.equal(discharged.length, HUMAN_SEND_BACK_LIMIT - 1);
  for (const row of discharged) {
    const events = await store.obligationEvents(row.id);
    assert.equal(events.at(-1).by_ref, "phase_agent:srs", "discharged by the step's phase agent, never by who sent it back");
  }

  // A card posted again for the commit that was sent back is not revised work.
  await post(HUMAN_SEND_BACK_LIMIT);
  assert.equal((await store.openObligationsWithPrefix({ orgId: internal.id, projectId: project.id, prefix: sendBackPrefix(project.id, "srs") })).length, 1);

  // The next Request revision is refused, with what to do instead, and the
  // refusal is an acted-for record of its own.
  const next = card(HUMAN_SEND_BACK_LIMIT + 1);
  await post(HUMAN_SEND_BACK_LIMIT + 1);
  await assert.rejects(checkSendBack({ card: next, decider }, { store, log: quiet }), /^Error: send-back refused: the srs step has been sent back 5 times in a row.*Approve it or reject it/);
  const refused = (await db.query("select action, outcome, refusal_code, actor_kind from acted_for_records where org_id = $1 and outcome = 'refused'", [internal.id])).rows;
  assert.deepEqual(refused, [{ action: "phase.request_revision", outcome: "refused", refusal_code: SEND_BACK_REFUSAL_CODE, actor_kind: "person" }]);
  // The revised work discharged the last send-back.
  assert.equal((await store.openObligationsWithPrefix({ orgId: internal.id, projectId: project.id, prefix: sendBackPrefix(project.id, "srs") })).length, 0);

  // Another step of the project has its own count.
  await checkSendBack({ card: { ...next, stage: "architecture" }, decider }, { store, log: quiet });
  // A rejection ends the loop: the count starts again.
  await recordGateDecision({ status: "rejected", card: next, decider }, { store, log: quiet, required: true });
  await checkSendBack({ card: card(7), decider }, { store, log: quiet });
  // Without a project the platform knows, nothing is refused.
  await checkSendBack({ card: { ...next, projectId: "no-such-project" }, decider }, { store, log: quiet });
  await checkSendBack({ card: next, decider }, { store: null, enabled: false });
});

test("human send-back: the gate checks the cap before a Request revision is recorded, and a refusal changes nothing", async () => {
  const HEAD = "a".repeat(40);
  const github = gateGithub({
    pulls: { 12: pullFixture({ number: 12, headSha: HEAD, baseSha: "c".repeat(40) }) },
    commits: { 12: [{ sha: HEAD, author: { login: "factory[bot]" }, commit: { message: "draft" }, files: [] }] },
  });
  const card = { id: "33333333-3333-4333-8333-333333333333", project_key: "demo", stage: "tor", pr: 12, head_sha: HEAD, repo: "o/r", channel_id: "C1", thread_ts: "1.0", message_ts: "2.0", state: "open" };
  const web = (overrides) => ({ client: github.client, card, person: { orgId: "11111111-1111-4111-8111-111111111111", userId: "22222222-2222-4222-8222-222222222222" }, action: "revise", reason: "Tighten the scope.", idempotencyKey: "key-00000001", env: { SLACK_SIGNING_SECRET: "s" }, now: Date.parse("2026-12-19T12:00:00Z"), ciWait: { timeoutMs: 0 }, ...overrides });
  const comments = () => (github.state.comments[12] ?? []).length;
  const asked = [];
  const audited = [];
  const refusal = "send-back refused: the tor step has been sent back 5 times in a row, the most a step may be. Approve it or reject it; if neither is right, ask the project's owner to name another approver for the step";
  const before = comments();
  await assert.rejects(handleWebDecision(web({ sendBack: async (input) => { asked.push(input.card); throw new Error(refusal); }, audit: async (entry) => audited.push(entry) })), { message: refusal });
  assert.deepEqual(asked.map((entry) => entry.stage), ["tor"]);
  assert.deepEqual({ audited: audited.length, comments: comments() }, { audited: 0, comments: before }, "nothing recorded, nothing commented");
  // The web API answers 409 send_back_limit with the words.
  const answered = await decisionAnswer({ card: { id: card.id }, action: "revise", newest: async () => null, decide: async () => { throw new Error(refusal); } });
  assert.deepEqual({ status: answered.answer.status, reason: answered.answer.body.error.reason }, { status: 409, reason: "send_back_limit" });
  // Under the cap the decision goes ahead.
  const ok = await handleWebDecision(web({ sendBack: async (input) => asked.push(input.card), audit: async (entry) => audited.push(entry) }));
  assert.equal(ok.status, "revise");
  assert.equal(audited.at(-1).status, "revise");
});
