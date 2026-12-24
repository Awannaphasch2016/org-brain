// How a graded step's team runs, whichever mechanism runs it
// (docs/agent-architecture/subagent-execution.md; owner, 2026-12-09): the
// step builds one run request, the mechanism its harness names runs the
// team, and every run leaves one run record with the same fields, so runs
// by different mechanisms can be compared.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runGradeRefineLoop } from "../lib/grade-refine-loop.mjs";
import { EXECUTION_DEFAULTS } from "../lib/harness.mjs";
import { endRecord, FAILURE_CODES, loopFailures, mechanismUnavailable, runStep, stepRunRecord, stepRunRequest } from "../lib/step-execution.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

const VARIANT = Object.freeze({
  core: "web-core",
  instructions: ["slack-writing"],
  skills: ["web-team"],
  subagents: ["haiku-coder", "code-grader"],
  model: { id: "anthropic/claude-opus-5.5", reasoning: "high" },
  subagentModels: { "code-grader": { id: "anthropic/claude-opus-5.5", reasoning: "high" } },
  loop: { graders: 3, threshold: 8, maxRounds: 3, grader: "code-grader" },
  execution: { mechanism: "eve-agent", claudeHarness: null },
  layers: ["platform: all", "platform: steps.uiux"],
  fingerprint: "sha256:0123456789abcdef",
});
const ARTIFACT = { files: ["docs/uiux-design.md"], folders: ["ui"], document: "docs/uiux-design.md" };
const BRANCH = { base: "main", run: "uiux/shop-1/20261209T100000Z" };

function request(overrides = {}) {
  return stepRunRequest({ projectId: "shop-1", workflow: "uiux", organization: null, step: "uiux", variant: VARIANT, artifact: ARTIFACT, inputs: ["docs/brief.md", "docs/srs.md"], ref: "abc123", branch: BRANCH, ...overrides });
}

function verdict(scores, word = "REVISE") {
  return { status: "completed", data: { verdict: word, limits: "", scores: scores.map((score, index) => ({ metric: index + 1, score, applicable: true, evidence: "seen" })), revisions: [], nextLevel: [] } };
}

// An eve-agent executor over fake graders: for each round, each grader's turn.
function loopWith(rounds) {
  let round = 0;
  let grader = 0;
  return () =>
    runGradeRefineLoop({
      grader: "code-grader",
      settings: { graders: 3, threshold: 8, maxRounds: 3 },
      metrics: [
        { number: 1, name: "One" },
        { number: 2, name: "Two" },
      ],
      openGrader: () => ({
        send: async () => {
          const turn = rounds[round - 1][grader % rounds[round - 1].length];
          grader += 1;
          return { result: async () => (turn instanceof Error ? Promise.reject(turn) : turn) };
        },
      }),
      gradeMessage: (number, which, snapshot) => `round ${number} grader ${which} at ${snapshot}`,
      revise: async () => ({ summary: ["changed"], proposed: [] }),
      snapshot: async (number) => {
        round = number;
        grader = 0;
        return `commit-${number}`;
      },
      restore: async () => {},
    });
}

test("the run request carries what any mechanism needs: the team, the loop's rule, what to write, the approved inputs at their commit, and the branch", () => {
  const value = request();
  assert.equal(value.kind, "first");
  assert.equal(value.revisionReason, null);
  assert.deepEqual(value.execution, { mechanism: "eve-agent", claudeHarness: null });
  assert.deepEqual(value.team, {
    core: "web-core",
    instructions: ["slack-writing"],
    skills: ["web-team"],
    subagents: ["haiku-coder", "code-grader"],
    grader: "code-grader",
    model: { id: "anthropic/claude-opus-5.5", reasoning: "high" },
    subagentModels: { "code-grader": { id: "anthropic/claude-opus-5.5", reasoning: "high" } },
  });
  assert.deepEqual(value.loop, { graders: 3, threshold: 8, maxRounds: 3 });
  assert.deepEqual(value.artifact, ARTIFACT);
  assert.deepEqual(value.inputs, [
    { path: "projects/shop-1/docs/brief.md", ref: "abc123" },
    { path: "projects/shop-1/docs/srs.md", ref: "abc123" },
  ]);
  assert.deepEqual(value.branch, BRANCH);
  assert.equal(value.harnessFingerprint, "sha256:0123456789abcdef");
  assert.deepEqual(JSON.parse(JSON.stringify(value)), value, "plain data: a workflow step can record it, and a routine can be sent it");
  value.team.skills.push("extra");
  assert.deepEqual(VARIANT.skills, ["web-team"], "the request copies the harness, never shares it");
  const revision = request({ revisionReason: "Make the header sticky." });
  assert.equal(revision.kind, "revision");
  assert.equal(revision.revisionReason, "Make the header sticky.");
  assert.deepEqual(request({ variant: { ...VARIANT, execution: undefined } }).execution, EXECUTION_DEFAULTS, "a harness without the setting runs as Eve agents");
  assert.throws(() => request({ projectId: "../etc" }), /not a project id/);
  assert.throws(() => request({ variant: { ...VARIANT, loop: null } }), /names no grade-refine loop/);
});

test("runStep runs the team with the mechanism the step's harness names, and returns the loop's outcome", async () => {
  const given = [];
  const ran = await runStep({
    request: request(),
    executors: {
      "eve-agent": async (value) => {
        given.push(value.step);
        return loopWith([[verdict([9, 8], "PASS"), verdict([8, 8], "PASS"), verdict([8, 9], "PASS")]])();
      },
    },
  });
  assert.deepEqual(given, ["uiux"], "the executor is given the request");
  assert.equal(ran.mechanism, "eve-agent");
  assert.equal(ran.outcome.status, "passed");
  assert.deepEqual(ran.failures, []);
});

test("a mechanism the step's run is not built for never starts: the run stops with mechanism-unavailable", async () => {
  let started = false;
  const claude = request({ variant: { ...VARIANT, execution: { mechanism: "claude-harness", claudeHarness: { routine: "designer" } } } });
  const ran = await runStep({ request: claude, executors: { "eve-agent": async () => (started = true) } });
  assert.equal(started, false);
  assert.equal(ran.mechanism, "claude-harness");
  assert.equal(ran.outcome, null);
  assert.deepEqual(ran.failures.map((failure) => failure.code), ["mechanism-unavailable"]);
  assert.match(ran.failures[0].detail, /runs its team with "claude-harness", which this step's run is not built for \(built: eve-agent\)/);
  // The step checks the same before it starts its run.
  assert.equal(mechanismUnavailable(VARIANT, { step: "uiux", built: ["eve-agent"] }), null);
  assert.equal(mechanismUnavailable({}, { step: "uiux", built: ["eve-agent"] }), null, "no setting: eve-agent");
  assert.match(mechanismUnavailable({ execution: { mechanism: "claude-harness" } }, { step: "uiux", built: ["eve-agent"] }), /not built for/);
  assert.match(mechanismUnavailable({ execution: { mechanism: "codex" } }, { step: "uiux", built: ["eve-agent", "codex"] }), /not built for/, "only a known mechanism can run");
});

test("a grader that returns no verdict, and a round too few graders judged, are recorded with the same codes for every mechanism", async () => {
  const failed = new Error("sandbox gone");
  const ran = await runStep({ request: request(), executors: { "eve-agent": loopWith([[verdict([7, 7]), verdict([7, 7]), verdict([7, 7])], [failed, failed, verdict([9, 9])]]) } });
  assert.deepEqual(
    ran.failures.map((failure) => [failure.code, failure.round]),
    [
      ["grader-failed", 2],
      ["grader-failed", 2],
      ["round-unjudged", 2],
    ],
  );
  assert.match(ran.failures[0].detail, /sandbox gone/);
  for (const failure of ran.failures) assert.ok(FAILURE_CODES.includes(failure.code), failure.code);
  assert.deepEqual(loopFailures(null), []);
});

test("each run leaves one record with the same fields whichever mechanism ran it", async () => {
  const ran = await runStep({
    request: request(),
    executors: {
      "eve-agent": loopWith([
        [verdict([6, 7]), verdict([6, 7]), verdict([5, 7])],
        [verdict([8, 8], "PASS"), verdict([8, 9], "PASS"), verdict([9, 8], "PASS")],
      ]),
    },
  });
  const record = stepRunRecord({ request: request(), ran, startedAt: "2026-12-09T10:00:00.000Z" });
  assert.deepEqual(record, {
    event: "karant.step-run",
    project: "shop-1",
    workflow: "uiux",
    organization: null,
    step: "uiux",
    kind: "first",
    mechanism: "eve-agent",
    harnessFingerprint: "sha256:0123456789abcdef",
    branch: BRANCH.run,
    // What the run was given is kept: the branch it was made from and each input with its commit.
    base: BRANCH.base,
    inputs: [
      { path: "projects/shop-1/docs/brief.md", ref: "abc123" },
      { path: "projects/shop-1/docs/srs.md", ref: "abc123" },
    ],
    status: "passed",
    rounds: [
      { round: 1, snapshot: "commit-1", judged: true, total: 13, passed: false },
      { round: 2, snapshot: "commit-2", judged: true, total: 16, passed: true },
    ],
    keptRound: 2,
    stop: "All medians ≥ 8 at Round 2.",
    failures: [],
    startedAt: "2026-12-09T10:00:00.000Z",
    endedAt: null,
    durationMs: null,
    usage: null,
  });
  const ended = endRecord(record, "2026-12-09T10:42:30.500Z");
  assert.equal(ended.endedAt, "2026-12-09T10:42:30.500Z");
  assert.equal(ended.durationMs, 2_550_500);
  assert.equal(record.endedAt, null, "endRecord returns a new record");
  assert.equal(endRecord({ ...record, startedAt: null }, "2026-12-09T10:42:30.500Z").durationMs, null);
  assert.deepEqual(JSON.parse(JSON.stringify(ended)), ended, "one JSON line in the log");
  const refused = stepRunRecord({ request: request(), ran: { mechanism: "claude-harness", outcome: null, failures: [{ code: "mechanism-unavailable", round: null, detail: "not built" }] } });
  assert.equal(refused.status, "failed");
  assert.equal(refused.stop, "not built");
  assert.deepEqual(refused.rounds, []);
  assert.equal(refused.keptRound, null);
});

test("both graded steps run their team's loop through runStep, record the run, and stop before starting with a mechanism they are not built for", () => {
  for (const path of ["agents/specification/agent/tools/run_web_design_spec_loop.ts", "agents/uiux/agent/tools/run_uiux_build.ts"]) {
    const tool = read(path);
    assert.match(tool, /const MECHANISMS_BUILT = \["eve-agent"\];/, path);
    assert.match(tool, /const ran = await runStep\(\{\s*request,\s*executors: \{[\s\S]*?"eve-agent": \(\) =>\s*runGradeRefineLoop\(\{/, path);
    assert.equal(tool.match(/runGradeRefineLoop\(/g).length, 1, `${path}: the loop runs only through its executor`);
    assert.match(tool, /await recordStepRun\(\{ record: stepRunRecord\(\{ request, ran, startedAt: run\.startedAt \}\) \}\);/, path);
    assert.match(tool, /const unavailable = mechanismUnavailable\(variant, \{ step: STEP, built: MECHANISMS_BUILT \}\);\s*if \(unavailable\) return \{ stop: true as const, reason: unavailable \};/, path);
  }
  // The run record is written by a workflow step, which may keep a clock.
  assert.match(read("lib/graded-run.ts"), /export async function recordStepRun\(input: \{ record: StepRunRecord \}\) \{\n  "use step";/);
});

test("the contract is plain code a workflow body can import: no Node.js builtins", () => {
  for (const path of ["lib/step-execution.mjs", "lib/harness.mjs", "lib/grade-refine-loop.mjs", "lib/intelligent-unit.mjs"]) assert.doesNotMatch(read(path), /from "node:/, path);
});
