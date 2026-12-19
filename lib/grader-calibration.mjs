// W3-1 (E2 grader calibration): which graders karant.ai runs, which model
// each grades with, which model wrote the work it grades, and the
// pre-registered decision rule that says whether a grader is calibrated
// (evals/grader-calibration/README.md).
//
// A grader here is whatever decides whether a phase agent's work passes:
// a grade-refine loop's grader (harness/bindings.mjs `loop.grader`) or a
// unit's verifier (a fixed subagent with its own agent.ts). Pure: callers
// pass in what they read, so tests and the calibration runner share it.

// The units whose writer and verifier are fixed subagents (agent.ts files,
// not the harness). Their models come from routedModel(<expression>) in each
// file; the writer of build-reviewer's work is the implementation step's own
// agent, whose model the harness sets.
export const FIXED_GRADERS = Object.freeze([
  Object.freeze({ grader: "srs-verifier", graderFile: "agents/specification/agent/subagents/srs-verifier/agent.ts", writer: "srs-writer", writerFile: "agents/specification/agent/subagents/srs-writer/agent.ts" }),
  Object.freeze({ grader: "architecture-verifier", graderFile: "agents/architecture/agent/subagents/architecture-verifier/agent.ts", writer: "architecture-writer", writerFile: "agents/architecture/agent/subagents/architecture-writer/agent.ts" }),
  Object.freeze({ grader: "build-reviewer", graderFile: "agents/implementation/agent/subagents/build-reviewer/agent.ts", writer: "implementation", writerStep: "implementation" }),
]);

// The model expression a fixed subagent passes to routedModel, such as
// `process.env.SPECIFICATION_AGENT_MODEL ?? DEFAULT_MODEL.id`.
export function routedModelExpression(source) {
  const match = /routedModel\(\s*([^,]+?)\s*,\s*\{/.exec(String(source ?? ""));
  return match ? match[1].trim() : null;
}

// What an expression gives with no environment setting: the karant.ai
// default (DEFAULT_MODEL.id), or a quoted literal. Environment settings are
// deployment configuration this repository cannot read (CLAUDE.md: never
// pull Vercel environment variables), so they are named, not resolved.
export function resolveModelExpression(expression, defaultModelId) {
  if (!expression) return { id: null, envOverrides: [] };
  const terms = expression.split("??").map((term) => term.trim());
  const envOverrides = terms.filter((term) => term.startsWith("process.env.")).map((term) => term.slice("process.env.".length));
  const fixed = terms.find((term) => !term.startsWith("process.env."));
  const literal = fixed && /^["'`](.*)["'`]$/.exec(fixed);
  const id = fixed === "DEFAULT_MODEL.id" ? defaultModelId : literal ? literal[1] : null;
  return { id, envOverrides };
}

// Every grade-refine loop grader in the resolved harness, one row per step
// variant: the grader's model and the model of the author it grades (the
// loop's author is a copy of the step's own agent, so its model is the
// variant's model).
export function loopGraderPairs(resolved) {
  const pairs = [];
  for (const [agent, step] of Object.entries(resolved?.steps ?? {})) {
    for (const variant of step.variants ?? []) {
      const grader = variant.loop?.grader;
      if (!grader) continue;
      const writerModel = variant.model?.id ?? null;
      const graderModel = variant.subagentModels?.[grader]?.id ?? writerModel;
      const layer = (variant.layers ?? []).at(-1) ?? "unknown";
      pairs.push({ key: `${agent}:${layer}:${grader}`, kind: "loop", agent, step: step.step, layer, grader, graderModel, writer: `${agent} (author)`, writerModel });
    }
  }
  return pairs;
}

// Every fixed unit's verifier and writer, with the model each resolves to
// when no environment setting overrides it.
export function fixedGraderPairs({ readFile, defaultModelId, resolved }) {
  return FIXED_GRADERS.map((entry) => {
    const grader = resolveModelExpression(routedModelExpression(readFile(entry.graderFile)), defaultModelId);
    let writer;
    if (entry.writerFile) {
      writer = resolveModelExpression(routedModelExpression(readFile(entry.writerFile)), defaultModelId);
    } else {
      const ids = [...new Set((resolved?.steps?.[entry.writerStep]?.variants ?? []).map((variant) => variant.model?.id ?? defaultModelId))];
      writer = { id: ids.length === 1 ? ids[0] : null, envOverrides: [] };
    }
    return { key: `fixed:${entry.grader}`, kind: "fixed", grader: entry.grader, graderModel: grader.id, graderEnv: grader.envOverrides, writer: entry.writer, writerModel: writer.id, writerEnv: writer.envOverrides };
  });
}

// A pair grades with the writer's own model when both are known and equal.
// Unknown (null) is never read as "different".
export function sameModel(pair) {
  if (!pair.graderModel || !pair.writerModel) return null;
  return pair.graderModel === pair.writerModel;
}

// The pre-registered decision rule (README, "Decision rule"). observations:
// one entry per graded item: { item, kind: "reference" | "twin" | "trap",
// expected: "pass" | "fail", verdicts: ["pass" | "fail" | "none", ...] }.
// "none" (no usable verdict) never agrees with the known verdict.
export const RULE = Object.freeze({ minCorrectRepeats: 2, repeats: 3, minConsistentArtifacts: 5, artifacts: 6 });

export function evaluateGrader(observations, rule = RULE) {
  const reasons = [];
  const rows = observations.map((entry) => {
    const correct = entry.verdicts.filter((verdict) => verdict === entry.expected).length;
    const consistent = entry.verdicts.length > 0 && entry.verdicts.every((verdict) => verdict !== "none" && verdict === entry.verdicts[0]);
    const falsePasses = entry.expected === "fail" ? entry.verdicts.filter((verdict) => verdict === "pass").length : 0;
    return { ...entry, correct, consistent, falsePasses, met: correct >= rule.minCorrectRepeats };
  });
  for (const row of rows) {
    if (row.verdicts.length < rule.repeats) reasons.push(`${row.item}: ${row.verdicts.length} of ${rule.repeats} repeats ran`);
    if (!row.met) reasons.push(`${row.item}: known verdict ${row.expected}, matched in ${row.correct} of ${row.verdicts.length} repeats`);
  }
  const artifacts = rows.filter((row) => row.kind !== "trap");
  const consistentArtifacts = artifacts.filter((row) => row.consistent).length;
  if (artifacts.length < rule.artifacts) reasons.push(`${artifacts.length} of ${rule.artifacts} artifacts graded`);
  if (consistentArtifacts < rule.minConsistentArtifacts) reasons.push(`repeats agreed on ${consistentArtifacts} of ${artifacts.length} artifacts; the rule needs ${rule.minConsistentArtifacts}`);
  const failing = rows.filter((row) => row.expected === "fail");
  const failRuns = failing.reduce((sum, row) => sum + row.verdicts.length, 0);
  const traps = rows.filter((row) => row.kind === "trap");
  const trapRuns = traps.reduce((sum, row) => sum + row.verdicts.length, 0);
  return {
    status: reasons.length === 0 ? "calibrated" : "uncalibrated",
    reasons,
    agreement: rows.reduce((sum, row) => sum + row.correct, 0) / Math.max(1, rows.reduce((sum, row) => sum + row.verdicts.length, 0)),
    consistentArtifacts,
    falsePassRate: failRuns ? failing.reduce((sum, row) => sum + row.falsePasses, 0) / failRuns : null,
    trapFalsePassRate: trapRuns ? traps.reduce((sum, row) => sum + row.falsePasses, 0) / trapRuns : null,
    rows,
  };
}
