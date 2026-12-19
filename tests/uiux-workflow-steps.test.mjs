// The UI/UX workflow's two graded steps (owner, 2026-12-08): the SRS is a
// web design specification written from the brief, and the UI/UX design is
// built from the approved specification in one run. Both run on Opus at high
// reasoning effort with the Haiku and Sonnet coders, and both iterate with
// three independent graders until every metric reaches 8 of 10 within three
// rounds (lib/grade-refine-loop.mjs), through the same run steps
// (lib/graded-run.ts).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { assessBriefStep } from "../lib/brief-project.mjs";
import { metricsOf, roundLines, roundResult, runGradeRefineLoop, scoreLines } from "../lib/grade-refine-loop.mjs";
import { commitStepVersion, gitBlobSha, isStepPath, proposedDecisions, restoreInputs } from "../lib/graded-step.mjs";
import { harnessScopeFromText } from "../lib/harness.mjs";
import { harnessSubagent, scopeForTurn, variantFor } from "../lib/harness-runtime.ts";
import { phaseSessionMessage } from "../lib/phase-hop.mjs";
import { builderMessage, builderRevisionMessage, screensFixMessage, uiGraderMessage } from "../lib/uiux-step.mjs";
import { authorRequestMessage, authorRevisionMessage, specGraderMessage } from "../lib/web-spec-step.mjs";
import { planHarness } from "../scripts/prepare-harness.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
// Owner, 2026-12-10 (#426): the design step runs on DeepSeek V4.1 Flash.
const DEEPSEEK_HIGH = { id: "deepseek/deepseek-v4.1-flash-1017", reasoning: "high" };

async function variants(agent) {
  const { summary } = await planHarness();
  const entry = summary[agent];
  return { iso: entry.variants[entry.table["*"]["*"]], uiux: entry.variants[entry.table["*"].uiux ?? entry.table["*"]["*"]] };
}

// --- The harness each step runs with ---------------------------------------

test("the UI/UX workflow's SRS writes a web design specification: its own core, the web team, its grader, DeepSeek at high effort", async () => {
  const { iso, uiux } = await variants("specification");
  assert.equal(uiux.core, "web-design-spec-lead");
  assert.deepEqual(uiux.instructions, ["slack-writing", "team-lead", "karant-team"]);
  assert.deepEqual(uiux.skills, ["self-contained-message", "grade-refine-loop", "web-design-spec"], "the ISO SRS skills are removed");
  assert.deepEqual(uiux.subagents, ["haiku-coder", "sonnet-coder", "web-design-spec-grader"]);
  assert.deepEqual(uiux.model, DEEPSEEK_HIGH);
  assert.deepEqual(uiux.subagentModels["web-design-spec-grader"], DEEPSEEK_HIGH);
  assert.deepEqual(uiux.subagentModels["haiku-coder"], DEEPSEEK_HIGH);
  assert.deepEqual(uiux.subagentModels["sonnet-coder"], DEEPSEEK_HIGH);
  assert.deepEqual(uiux.loop, { graders: 3, threshold: 8, maxRounds: 3, grader: "web-design-spec-grader" });
  // The ISO workflow's SRS is not affected.
  assert.equal(iso.core, "@step");
  assert.deepEqual(iso.skills, ["self-contained-message", "elicit-requirements", "generate-srs", "map-tor-analysis"]);
  assert.deepEqual(iso.subagents, []);
  assert.deepEqual(iso.model, DEEPSEEK_HIGH, "the default model of every step (owner, 2026-12-11)");
});

test("the UI/UX design step designs with the same web team and grades with the Figma design grader, all DeepSeek at high effort", async () => {
  // Owner, 2026-12-09: the screens are a Figma design, graded as a design.
  const { uiux } = await variants("uiux");
  assert.equal(uiux.core, "@step");
  assert.deepEqual(uiux.instructions, ["slack-writing", "team-lead", "karant-team"]);
  assert.deepEqual(uiux.subagents, ["haiku-coder", "sonnet-coder", "figma-design-grader"]);
  assert.deepEqual(uiux.model, DEEPSEEK_HIGH);
  for (const name of ["figma-design-grader", "haiku-coder", "sonnet-coder"]) assert.deepEqual(uiux.subagentModels[name], DEEPSEEK_HIGH, name);
  assert.deepEqual(uiux.loop, { graders: 3, threshold: 8, maxRounds: 3, grader: "figma-design-grader" });
});

test("both steps reuse one copy of each shared component and one loop, never a duplicate", () => {
  for (const agent of ["specification", "uiux"]) {
    const generated = read(`generated/harness/${agent}.ts`);
    for (const path of ["harness/instructions/team-lead.md", "harness/instructions/karant-team.md", "harness/skills/grade-refine-loop/SKILL.md", "harness/subagents/haiku-coder.md", "harness/subagents/sonnet-coder.md"]) {
      assert.match(generated, new RegExp(`from "\\.\\./\\.\\./${path.replace(/[./-]/g, (c) => `\\${c}`)}\\?raw"`), `${agent} imports ${path}`);
    }
    for (const coder of ["haiku-coder", "sonnet-coder"]) {
      assert.match(read(`agents/${agent}/agent/subagents/${coder}/instructions.ts`), new RegExp(`harness/subagents/${coder}\\.md\\?raw`), `${agent}'s ${coder} reads the registry's text`);
    }
  }
  const spec = read("agents/specification/agent/tools/run_web_design_spec_loop.ts");
  const build = read("agents/uiux/agent/tools/run_uiux_build.ts");
  for (const tool of [spec, build]) {
    assert.match(tool, /import \{ AUTHOR_SCHEMA, [^}]*\brunGradeRefineLoop\b[^}]* \} from "\.\.\/\.\.\/\.\.\/\.\.\/lib\/grade-refine-loop\.mjs";/);
    assert.match(tool, /from "\.\.\/\.\.\/\.\.\/\.\.\/lib\/graded-run\.js";/);
    assert.doesNotMatch(tool, /function (roundResult|selectBest|median|mergedFindings)\b/, "the loop's rules live in one module");
  }
});

function harnessFor(agent, variant, texts) {
  return { agent, step: agent, core: "", instructions: {}, skills: {}, subagents: texts, variants: [variant], table: { "*": { "*": 0 } } };
}
const resolveDynamic = (definition) => definition[Object.getOwnPropertySymbols(definition)[0]]({ model: { id: "anthropic/claude-opus-5.5" } });

test("delegation: the lead can call the Haiku and Sonnet coders; only the loop calls the grader; the ISO SRS offers none", async () => {
  const texts = Object.fromEntries(["haiku-coder", "sonnet-coder", "web-design-spec-grader", "figma-design-grader"].map((name) => [name, read(`harness/subagents/${name}.md`)]));
  for (const [agent, grader] of [["specification", "web-design-spec-grader"], ["uiux", "figma-design-grader"]]) {
    const { uiux } = await variants(agent);
    const harness = harnessFor(agent, uiux, texts);
    // Owner, 2026-12-11: every subagent of every step runs on DeepSeek.
    const deepseek = "deepseek/deepseek-v4.1-flash-1017";
    const haiku = resolveDynamic(harnessSubagent(harness, "haiku-coder"));
    assert.equal(haiku.model, deepseek ?? "anthropic/claude-haiku-5.5", agent);
    assert.equal(haiku.tool, undefined, `${agent}: the lead sees haiku-coder as a tool`);
    assert.match(haiku.description, /small, well-defined coding tasks/);
    const sonnet = resolveDynamic(harnessSubagent(harness, "sonnet-coder"));
    assert.equal(sonnet.model, deepseek ?? "anthropic/claude-sonnet-5.5", agent);
    assert.equal(sonnet.tool, undefined, agent);
    const graded = resolveDynamic(harnessSubagent(harness, grader));
    assert.deepEqual({ model: graded.model, reasoning: graded.reasoning, tool: graded.tool }, { model: deepseek ?? "anthropic/claude-opus-5.5", reasoning: "high", tool: false }, `${agent}: the grader is hidden from the model`);
  }
  const { iso } = await variants("specification");
  assert.equal(resolveDynamic(harnessSubagent(harnessFor("specification", iso, texts), "haiku-coder")), null, "the ISO SRS has no coders");
  // Who delegates what: the imported routing, and what each step hands over.
  assert.match(read("harness/instructions/team-lead.md"), /Small and mechanical.*\| `haiku-coder` \|/);
  assert.match(read("harness/instructions/team-lead.md"), /Medium to large.*\| `sonnet-coder` \|/);
  assert.match(read("harness/instructions/web-design-spec-lead.md"), /Hand mechanical work with an exact brief to `haiku-coder`/);
  assert.match(read("agents/uiux/agent/core.md"), /haiku-coder/);
});

test("a session that does not know its project's workflow runs nothing, not the default settings, and the router's messages let it find the workflow again (owner, 2026-12-10; live 2026-12-09, issue #404)", async () => {
  const texts = Object.fromEntries(["haiku-coder", "sonnet-coder", "web-design-spec-grader", "figma-design-grader"].map((name) => [name, read(`harness/subagents/${name}.md`)]));
  const { summary } = await planHarness();
  const entry = summary.specification;
  const harness = { agent: "specification", step: "srs", core: "", instructions: {}, skills: {}, subagents: texts, variants: entry.variants, table: entry.table };
  // No session scope, as in the session a deployment reset: it gets no
  // variant at all, so neither the ISO SRS's settings nor any subagent.
  assert.equal(variantFor(harness, null), null);
  assert.equal(resolveDynamic(harnessSubagent(harness, "web-design-spec-grader")), null);
  assert.equal(resolveDynamic(harnessSubagent(harness, "haiku-coder")), null);
  const none = { project: null, workflow: null, organization: null, source: "none" };
  const lookup = async () => ({ workflow: "uiux", organization: "acme" });
  // "continue" alone, as it reached the session that day: the hook stops the turn.
  assert.deepEqual(await scopeForTurn(harness, none, "continue", lookup), { scope: none, changed: false, known: false });
  // The router now names the project and its workflow with the person's words.
  const message = phaseSessionMessage({ projectId: "salon-booking-v2", workflow: "uiux", text: "continue" });
  assert.equal(message, "Project salon-booking-v2. Workflow uiux. User message: continue");
  const found = await scopeForTurn(harness, none, message, lookup);
  assert.deepEqual(found, { scope: { project: "salon-booking-v2", workflow: "uiux", organization: "acme", source: "platform" }, changed: true, known: true });
  const graded = resolveDynamic(harnessSubagent({ ...harness, variants: [variantFor(harness, found.scope)], table: { "*": { "*": 0 } } }, "web-design-spec-grader"));
  assert.deepEqual({ model: graded.model, reasoning: graded.reasoning, tool: graded.tool }, { model: "deepseek/deepseek-v4.1-flash-1017", reasoning: "high", tool: false }, "the UI/UX workflow's loop opens its grader, hidden from the model");
});

test("the graders are read-only, and the Figma design grader may render the screens", () => {
  for (const name of ["write_file", "edit_file", "bash"]) {
    assert.match(read(`agents/specification/agent/subagents/web-design-spec-grader/tools/${name}.ts`), /disableTool\(\)/, `web-design-spec-grader: ${name}`);
  }
  for (const name of ["write_file", "edit_file"]) assert.match(read(`agents/uiux/agent/subagents/figma-design-grader/tools/${name}.ts`), /disableTool\(\)/, `figma-design-grader: ${name}`);
  assert.throws(() => read("agents/uiux/agent/subagents/figma-design-grader/tools/bash.ts"), /ENOENT/, "the Figma design grader keeps bash to render the screens in Chromium");
  assert.throws(() => read("agents/uiux/agent/subagents/code-grader/agent.ts"), /ENOENT/, "the UI/UX step no longer offers the code grader");
});

test("the graders' metrics are read from their definitions: ten for the specification, eight for the build", () => {
  const spec = metricsOf(read("harness/subagents/web-design-spec-grader.md"));
  assert.deepEqual(spec.map((metric) => metric.name), [
    "Scope and traceability",
    "Screens and navigation",
    "Journeys and behaviour",
    "Content, data and validation",
    "Visual design and components",
    "Responsive behaviour",
    "Accessibility",
    "Roles, integrations and failures",
    "Acceptance testability",
    "Build readiness and consistency",
  ]);
  assert.equal(metricsOf(read("harness/subagents/code-grader.md")).length, 8);
  assert.deepEqual(metricsOf(read("harness/subagents/figma-design-grader.md")).map((metric) => metric.name), [
    "Specification coverage",
    "Flows",
    "Content and data",
    "Layout and hierarchy",
    "Design system use",
    "Accessibility as designed",
    "Responsive frames",
    "Figma readiness",
  ]);
});

// --- The loop's completion conditions ----------------------------------------

const METRICS = [
  { number: 1, name: "One" },
  { number: 2, name: "Two" },
];

function verdict(scores, { verdict: word = "REVISE", applicable = {} } = {}) {
  return {
    status: "completed",
    data: {
      verdict: word,
      limits: "",
      scores: scores.map((score, index) => ({ metric: index + 1, score, applicable: applicable[index + 1] ?? true, evidence: "seen" })),
      revisions: scores.map((score, index) => ({ metric: index + 1, gap: `gap ${index + 1}`, fix: `fix ${index + 1}`, ownerDecision: false })),
      nextLevel: [],
    },
  };
}

// rounds: for each round, each grader's turn result.
function fakeLoop(rounds, { settings = {} } = {}) {
  const log = { messages: [], revisions: [], snapshots: [], restored: [] };
  let round = 0;
  let grader = 0;
  const input = {
    grader: "test-grader",
    settings,
    metrics: METRICS,
    openGrader: () => ({
      send: async (message) => {
        log.messages.push(message);
        const turn = rounds[round - 1][grader % rounds[round - 1].length];
        grader += 1;
        return { result: async () => (turn instanceof Error ? Promise.reject(turn) : turn) };
      },
    }),
    gradeMessage: (number, which, snapshot) => `round ${number} grader ${which} at ${snapshot}`,
    revise: async ({ round: number, findings }) => {
      log.revisions.push({ number, findings });
      return { summary: [`changed after round ${number}`], proposed: [`D-${number} default`] };
    },
    snapshot: async (number) => {
      round = number;
      grader = 0;
      log.snapshots.push(number);
      return `commit-${number}`;
    },
    restore: async (kept) => log.restored.push(kept.round),
  };
  return { input, log };
}

test("the specification applies the company's completeness checks and traceability rules within its own layout (owner, 2026-12-09)", () => {
  const lead = read("harness/instructions/web-design-spec-lead.md");
  assert.match(lead, /`requirement-quality\.md`, `precedence-and-conflicts\.md`, `srs-completeness\.md` and `traceability\.md` apply to everything you write here/);
  assert.match(lead, /only `srs-structure\.md`, the ISO workflow's layout, gives way to the skill's structure/);
  assert.match(lead, /Work through the implied-capability checks of `srs-completeness\.md` against the brief/);
  assert.doesNotMatch(lead, /take their place/);
  const skill = read("harness/skills/web-design-spec/SKILL.md");
  assert.match(skill, /^## Completeness and traceability$/m);
  for (const rule of ["`### FR-001`", "`### NFR-001`", "`### AC-001`", "`Source:` line", "`Verifies:` line", "**Later phase**", "permission matrix", "reference scenario"]) {
    assert.ok(skill.includes(rule), rule);
  }
  const grader = read("harness/subagents/web-design-spec-grader.md");
  assert.match(grader, /`\/workspace\/knowledge\/guidelines\/srs-completeness\.md`/);
  assert.match(grader, /`\/workspace\/knowledge\/guidelines\/traceability\.md`/);
  assert.equal(metricsOf(grader).length, 10, "the metrics stay the same ten");
  const message = specGraderMessage({ projectId: "demo", round: 1, commit: "a".repeat(40) });
  assert.match(message, /\/workspace\/knowledge\/guidelines\/srs-completeness\.md and \/workspace\/knowledge\/guidelines\/traceability\.md/);
  // The guidelines the graders read are the company's own, packaged into the agent's workspace.
  assert.match(read("knowledge/guidelines/srs-completeness.md"), /## Implied capabilities/);
  assert.match(read("knowledge/guidelines/traceability.md"), /## Required links/);
});

test("the loop stops as soon as every metric's median is at 8 or more", async () => {
  const { input, log } = fakeLoop([[verdict([9, 8], { verdict: "PASS" }), verdict([8, 8], { verdict: "PASS" }), verdict([7, 9])]]);
  const outcome = await runGradeRefineLoop(input);
  assert.equal(outcome.status, "passed");
  assert.equal(outcome.rounds.length, 1);
  assert.equal(log.revisions.length, 0, "nothing to revise");
  assert.equal(log.restored.length, 0);
  assert.equal(outcome.stop, "All medians ≥ 8 at Round 1.");
  assert.equal(outcome.stopReason, "verified", "W2-1: the loop says why it stopped");
  assert.deepEqual(outcome.selected.result.medians.map((entry) => entry.median), [8, 8]);
  assert.deepEqual(log.messages, ["round 1 grader 1 at commit-1", "round 1 grader 2 at commit-1", "round 1 grader 3 at commit-1"], "three independent graders, each sent the round's version");
});

test("the loop runs at most three rounds, keeps the best total, puts it back, and reports every round's scores", async () => {
  const { input, log } = fakeLoop([
    [verdict([6, 7]), verdict([6, 7]), verdict([5, 7])],
    [verdict([8, 7]), verdict([8, 7]), verdict([8, 6])],
    [verdict([7, 7]), verdict([7, 7]), verdict([7, 7])],
  ]);
  const outcome = await runGradeRefineLoop(input);
  assert.equal(outcome.status, "below-threshold");
  assert.equal(outcome.rounds.length, 3, "the round cap");
  assert.equal(outcome.stop, "Round cap (3) reached.");
  assert.deepEqual(log.revisions.map((entry) => entry.number), [1, 2], "a revision after each round but the last");
  assert.match(log.revisions[0].findings, /^1\. Metrics below the threshold/);
  assert.match(log.revisions[0].findings, /- One: median 6 \(scores 6, 6, 5\)/);
  assert.equal(outcome.selected.round, 2, "round 2 has the highest total");
  assert.deepEqual(log.restored, [2], "the kept version is committed again on top");
  const report = outcome.report({ location: "on branch spec/demo/srs/x", proposed: ["D-1 Dark theme: Proposed"] });
  assert.match(report, /\| Metric \| Round 1 \| Round 2 \| Round 3 \|/);
  assert.match(report, /\| 1\. One \| 6 \| 8 \| 7 \|/);
  assert.match(report, /\| 2\. Two \| 7 \| 7 \| 7 \|/);
  assert.match(report, /\| \*\*Total\*\* \| 13 \/ 20 \| 15 \/ 20 \| 14 \/ 20 \|/);
  assert.match(report, /Rounds run: 3\. Revisions made: 2\./);
  assert.equal(outcome.stopReason, "budget_exhausted", "W2-1: the round cap is the loop's budget");
  assert.match(report, /Round 2 \(commit commit-2\), total 15 \/ 20: One 8, Two 7\. It is on branch spec\/demo\/srs\/x\. No later round scored a higher total/);
  assert.match(report, /Not met: Two \(7\) is below 8\./);
  assert.match(report, /- \*\*Proposed:\*\* D-1 Dark theme: Proposed/);
  assert.deepEqual(roundLines(outcome), [
    "Round 1: total 13/20, 0 of 2 metrics at 8 or more; below: One 6, Two 7",
    "Round 2: total 15/20, 1 of 2 metrics at 8 or more; below: Two 7",
    "Round 3: total 14/20, 0 of 2 metrics at 8 or more; below: One 7, Two 7",
  ], "the reply's line for each round");
  assert.deepEqual(scoreLines(outcome), [
    "Graded 3 rounds by 3 independent graders: 1/2 metrics at 8 or more, kept round 2, total 15/20",
    "Below 8: Two 7",
    "The scores inform your decision. Approve passes the gate; Request revision runs the loop again.",
  ]);
});

test("a round the graders cannot judge stops the loop, and the graded version before it is the one kept", async () => {
  const failed = new Error("sandbox gone");
  const { input, log } = fakeLoop([
    [verdict([7, 7]), verdict([7, 7]), verdict([7, 7])],
    [failed, failed, verdict([9, 9])],
  ]);
  const outcome = await runGradeRefineLoop(input);
  assert.equal(outcome.rounds.length, 2);
  assert.equal(outcome.stopReason, "cannot_judge");
  assert.match(outcome.stop, /^Round 2 could not be judged: sandbox gone; sandbox gone\.$/);
  assert.equal(outcome.selected.round, 1);
  assert.deepEqual(log.restored, [1], "round 2's ungraded version is replaced by round 1's");
  assert.match(outcome.report(), /The version after it could not be graded, so this graded version is kept\./);
  assert.match(roundLines(outcome)[1], /^Round 2: not judged \(sandbox gone; sandbox gone\)$/);
});

test("one BLOCKED grader does not stop a round; two do; nothing judged is a failed run", async () => {
  const blocked = verdict([0, 0], { verdict: "BLOCKED" });
  assert.equal(roundResult(METRICS, [blocked, verdict([8, 9]), verdict([9, 8])].map((turn) => ({ ok: true, data: turn.data }))).judged, true);
  const two = roundResult(METRICS, [blocked, blocked, verdict([9, 9])].map((turn) => ({ ok: true, data: turn.data })));
  assert.equal(two.judged, false);
  assert.match(two.reason, /BLOCKED/);
  const { input } = fakeLoop([[blocked, blocked, blocked]]);
  const outcome = await runGradeRefineLoop(input);
  assert.equal(outcome.status, "failed");
  assert.equal(outcome.selected, null);
});

test("a metric two graders mark not applicable is left out of the bar and the total", () => {
  const na = { applicable: { 2: false } };
  const result = roundResult(METRICS, [verdict([8, 0], na), verdict([9, 0], na), verdict([8, 3])].map((turn) => ({ ok: true, data: turn.data })));
  assert.equal(result.passed, true);
  assert.equal(result.total, 8);
  assert.equal(result.max, 10);
  assert.equal(result.medians[1].notApplicable, true);
});

// W0-4, unknown stays unknown: a metric a grader left out was counted as 0.
test("a metric a grader did not score is unknown, not 0; fewer than two judgements make the round cannot_judge", async () => {
  const without = (turn, metric) => ({ ok: true, data: { ...turn.data, scores: turn.data.scores.filter((entry) => entry.metric !== metric) } });
  // Two of three graders scored metric 2: its median is theirs, and the missing score is no 0.
  const two = roundResult(METRICS, [verdict([9, 9]), verdict([9, 8]), verdict([9, 8])].map((turn, index) => (index === 0 ? without(turn, 2) : { ok: true, data: turn.data })));
  assert.equal(two.judged, true);
  assert.equal(two.medians[1].median, 8, "the median of 8 and 8, not of 0, 8 and 8");
  assert.equal(two.medians[1].unscored, 1);
  assert.equal(two.passed, true);
  // A score that is not a whole number is no score either.
  const garbled = { ok: true, data: { ...verdict([9, 9]).data, scores: [{ metric: 1, score: 9, applicable: true }, { metric: 2, score: "8", applicable: true }] } };
  assert.equal(roundResult(METRICS, [garbled, verdict([9, 8]), verdict([9, 8])].map((grade, index) => (index === 0 ? grade : { ok: true, data: grade.data }))).medians[1].unscored, 1);
  // Only one grader scored metric 2: the round cannot be judged, and says why.
  const one = roundResult(METRICS, [verdict([9, 9]), verdict([9, 9]), verdict([9, 9])].map((turn, index) => (index === 2 ? { ok: true, data: turn.data } : without(turn, 2))));
  assert.equal(one.judged, false);
  assert.equal(one.passed, false);
  assert.deepEqual(one.cannotJudge, [2]);
  assert.match(one.reason, /^cannot_judge: fewer than two graders judged Two \(2 of 3 graders gave no score\)$/);
  // One N/A and one score are two judgements: judged on the one score, as before.
  const mixed = roundResult(METRICS, [verdict([9, 0], { applicable: { 2: false } }), verdict([9, 8]), verdict([9, 9])].map((turn, index) => (index === 2 ? without(turn, 2) : { ok: true, data: turn.data })));
  assert.equal(mixed.judged, true);
  assert.equal(mixed.medians[1].median, 8);
  // In the loop, a cannot_judge round stops it with that reason; the run is not passed.
  const { input } = fakeLoop([[verdict([9, 9]), { ...verdict([9]), data: { ...verdict([9]).data } }, { ...verdict([9]), data: { ...verdict([9]).data } }]]);
  const outcome = await runGradeRefineLoop(input);
  assert.match(outcome.stop, /^Round 1 could not be judged: cannot_judge: fewer than two graders judged Two/);
  assert.equal(outcome.status, "failed");
  assert.match(roundLines(outcome)[0], /not judged \(cannot_judge:/);
});

// --- What the runs commit and read ------------------------------------------

test("each step commits only its own files; the inputs are put back as approved before grading", async () => {
  assert.equal(isStepPath("srs", "demo", "projects/demo/docs/srs.md"), true);
  assert.equal(isStepPath("srs", "demo", "projects/demo/docs/brief.md"), false, "the brief is never committed by the SRS run");
  // Owner, 2026-12-09: the UI/UX v2 screens are HTML documents in design/.
  assert.equal(isStepPath("uiux", "demo", "projects/demo/design/screens.html"), true);
  assert.equal(isStepPath("uiux", "demo", "projects/demo/design/node_modules/x/index.js"), false);
  assert.equal(isStepPath("uiux", "demo", "projects/demo/design/shot.png"), false);
  assert.equal(isStepPath("uiux", "demo", "projects/demo/ui/index.html"), false, "the working web UI is gone");
  assert.equal(isStepPath("uiux", "demo", "projects/demo/docs/srs.md"), false, "the approved specification is never committed by the UI/UX run");

  const approved = { "projects/demo/docs/brief.md": "# Brief\n", "projects/demo/docs/srs.md": "# Spec\n" };
  const client = {
    owner: "o",
    repo: "r",
    async request(method, path) {
      const file = path.match(/\/contents\/(.+)\?ref=main$/);
      if (method === "GET" && file) return { encoding: "base64", content: Buffer.from(approved[decodeURIComponent(file[1])] ?? "", "utf8").toString("base64") };
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  const workspace = { "projects/demo/docs/brief.md": "# Brief, edited by the builder\n" };
  const sandbox = {
    readTextFile: async ({ path }) => workspace[path] ?? null,
    writeTextFile: async ({ path, content }) => {
      workspace[path] = content;
    },
  };
  assert.deepEqual(await restoreInputs(client, sandbox, { projectId: "demo", step: "uiux", ref: "main" }), ["projects/demo/docs/brief.md"], "a changed input is reported");
  assert.deepEqual(workspace, approved, "a missing input is written, a changed one put back");
});

test("a round whose version did not change makes no new commit", async () => {
  const content = "# Spec\n";
  const calls = [];
  const client = {
    owner: "o",
    repo: "r",
    async request(method, path) {
      calls.push(`${method} ${path}`);
      if (path.startsWith("/repos/o/r/git/trees/")) return { tree: [{ type: "blob", path: "projects/demo/docs/srs.md", sha: gitBlobSha(content) }] };
      if (path === "/repos/o/r/git/ref/heads/spec/demo/srs/run-1") return { object: { sha: "c".repeat(40) } };
      throw new Error(`unexpected ${method} ${path}`);
    },
  };
  const head = await commitStepVersion(client, { projectId: "demo", step: "srs", baseBranch: "main", branch: "spec/demo/srs/run-1", files: [{ path: "projects/demo/docs/srs.md", content }], message: "round 2" });
  assert.equal(head, "c".repeat(40));
  assert.ok(calls.every((call) => call.startsWith("GET ")), "nothing was written");
  await assert.rejects(commitStepVersion(client, { projectId: "demo", step: "srs", baseBranch: "main", branch: "uiux/demo/run-1", files: [{ path: "projects/demo/docs/srs.md", content }], message: "x" }), /not a Web design specification branch/);
  assert.equal(gitBlobSha("hello\n"), "ce013625030ba8dba906f756967f9e9ca394464a", "git hash-object");
});

test("the decisions still marked Proposed are read from the kept document's decision register", () => {
  const table = [
    "# Spec",
    "",
    "## 13. Decision register",
    "",
    "| ID | Decision | Why | Status |",
    "| --- | --- | --- | --- |",
    "| D-1 | Dark header | Brand | **Proposed** |",
    "| D-2 | Two roles | The brief names two | Decided by the approver |",
    "",
    "## 14. Traceability",
    "",
    "| D-9 | Proposed elsewhere |",
  ].join("\n");
  assert.deepEqual(proposedDecisions(table), ["D-1 — Dark header — Brand — **Proposed**"]);
  const list = "## Decision register\n\n- D-1 Keep data in the browser. Proposed.\n- D-2 English only. Decided by the person.\n";
  assert.deepEqual(proposedDecisions(list), ["D-1 Keep data in the browser. Proposed."]);
  assert.deepEqual(proposedDecisions("# Spec\n\nNo register."), []);
});

// --- What each run tells its agents -----------------------------------------

test("every message of the two runs names the project and the workflow, so each agent loads the UI/UX harness", () => {
  const messages = [
    authorRequestMessage({ projectId: "shop-1", reason: "Add a dark theme." }),
    authorRevisionMessage({ projectId: "shop-1", round: 1, findings: "1. ...", first: true }),
    specGraderMessage({ projectId: "shop-1", round: 2, commit: "abc" }),
    builderMessage({ projectId: "shop-1", browser: true }),
    uiGraderMessage({ projectId: "shop-1", round: 1, grader: 2, commit: "abc", browser: false }),
  ];
  for (const message of messages) assert.deepEqual(harnessScopeFromText(message), { project: "shop-1", workflow: "uiux" }, message.slice(0, 80));
  assert.doesNotMatch(authorRevisionMessage({ projectId: "shop-1", round: 2, findings: "x" }), /^Project/, "later revisions go to the same author");
  assert.match(builderRevisionMessage({ projectId: "shop-1", round: 1, findings: "x" }), /x/);
  assert.match(screensFixMessage({ projectId: "shop-1", problems: ["design/screens.html has no <title>"] }), /^Project shop-1\. Your screens cannot be imported into Figma as they are\.[^]*- design\/screens\.html has no <title>/);
  assert.match(specGraderMessage({ projectId: "shop-1", round: 2, commit: "abc" }), /Read only: change no file\./);
  // Graders of one UI/UX round run at the same time, so each has its own scratch folder.
  const first = uiGraderMessage({ projectId: "shop-1", round: 1, grader: 1, commit: "abc", browser: true });
  const second = uiGraderMessage({ projectId: "shop-1", round: 1, grader: 2, commit: "abc", browser: true });
  assert.notEqual(first, second);
  assert.match(first, /\/tmp\/grader-r1-g1/);
  assert.match(second, /\/tmp\/grader-r1-g2/);
  assert.match(first, /each <section class="screen"> becomes one frame, named after its aria-label, at its data-width \(390 or 1280 px\)/);
  assert.match(builderMessage({ projectId: "shop-1", browser: false }), /Write the screens in projects\/shop-1\/design\/screens\.html/);
  assert.throws(() => specGraderMessage({ projectId: "../x", round: 1, commit: null }), /invalid project id/);
});

// --- Where the SRS starts ---------------------------------------------------

test("the SRS of a UI/UX project starts from the brief, read only while it matches the fingerprint recorded when it was given", () => {
  const brief = "# Booking page\n\nPeople book a time.\n";
  const sha256 = createHash("sha256").update(brief, "utf8").digest("hex");
  const project = { id: "shop-1", workflowDefinition: "uiux", workflowRevision: 2, startsFrom: "brief", brief: { path: "docs/brief.md", sha256 } };
  const files = { "projects/shop-1/docs/brief.md": brief };
  assert.deepEqual(assessBriefStep(project, files, { projectId: "shop-1", step: "srs" }), { ok: true, path: "projects/shop-1/docs/brief.md", sha256, workflow: "uiux" });
  assert.deepEqual(assessBriefStep(project, { "projects/shop-1/docs/brief.md": `${brief}edited` }, { projectId: "shop-1", step: "srs" }), { ok: false, reason: "brief-hash-mismatch" });
  assert.deepEqual(assessBriefStep(project, {}, { projectId: "shop-1", step: "srs" }), { ok: false, reason: "brief-missing" });
  assert.deepEqual(assessBriefStep(project, files, { projectId: "shop-1", step: "uiux" }), { ok: false, reason: "step-does-not-start-from-the-brief" });
  assert.deepEqual(assessBriefStep({ ...project, workflowRevision: 1 }, files, { projectId: "shop-1", step: "srs" }), { ok: false, reason: "step-does-not-start-from-the-brief" }, "a first-revision project starts at its Figma design");
  assert.deepEqual(assessBriefStep({ id: "shop", workflowDefinition: "iso" }, files, { projectId: "shop", step: "srs" }), { ok: false, reason: "not-a-brief-project" });
  assert.deepEqual(assessBriefStep({ ...project, brief: { path: "../x.md", sha256 } }, files, { projectId: "shop-1", step: "srs" }), { ok: false, reason: "brief-path-refused" });
});

test("only the step's own session runs a loop, the run is hidden from copies and subagents, and every graded run reaches the gate", () => {
  for (const [path, tool] of [["agents/specification/agent/tools/run_web_design_spec_loop.ts", "run_web_design_spec_loop"], ["agents/uiux/agent/tools/run_uiux_build.ts", "run_uiux_build"]]) {
    const text = read(path);
    assert.match(text, /availableInSubagents: false/, path);
    assert.match(text, new RegExp(`if \\(ctx\\.session\\.parent\\) return \\{ status: "refused", reason: "${tool} runs only in`), path);
    assert.match(text, /const author = ctx\.agent\("agent"\);|const builder = ctx\.agent\("agent"\);/, path);
    assert.match(text, /openGrader: \(\) => ctx\.agent\(start\.loop\.grader\)/, path);
    // Scores are decision support: only a run with no judged round stops short of the gate.
    assert.match(text, /if \(outcome\.status === "failed"\) \{\n\s+return \{ status: "failed"/, path);
    assert.match(text, /const opened = await finishStepRun\(ctx, \{/, path);
    assert.match(text, /perRound: roundLines\(outcome\),/, `${path}: every round's scores are returned for the reply`);
  }
  assert.match(read("agents/specification/agent/tools/run_srs_unit.ts"), /call run_web_design_spec_loop instead/, "the ISO SRS unit refuses a UI/UX project");
});
