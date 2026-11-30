// The evaluate-and-improve loop every Intelligent Unit shares
// (docs/agent-architecture). A unit names a writer, a verifier, a rubric, a
// threshold, and a round budget. The loop is code, not a prompt: the writer
// produces work, an optional deterministic check runs, the verifier scores
// every rubric criterion from 1 to 10, and the work is accepted only when
// every criterion reaches the threshold. Findings go back to the writer until
// the budget is spent; then the unit escalates instead of calling the work done.

export const DEFAULT_THRESHOLD = 8;
export const DEFAULT_MAX_ROUNDS = 3;

export const VERDICT_SCHEMA = Object.freeze({
  type: "object",
  additionalProperties: false,
  required: ["scores", "findings"],
  properties: {
    scores: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["criterion", "score", "evidence"],
        properties: {
          criterion: { type: "string" },
          score: { type: "integer", minimum: 1, maximum: 10 },
          evidence: { type: "string" },
        },
      },
    },
    findings: { type: "array", items: { type: "string" } },
  },
});

export function assertUnit(unit) {
  if (!unit?.id) throw new Error("a unit needs an id");
  if (!unit.writer || !unit.verifier) throw new Error(`unit ${unit.id} needs a writer and a verifier`);
  if (unit.writer === unit.verifier) throw new Error(`unit ${unit.id}: the writer and the verifier must be separate agents`);
  const ids = (unit.rubric ?? []).map((criterion) => criterion?.id);
  if (ids.length === 0 || ids.some((id) => !id) || new Set(ids).size !== ids.length) {
    throw new Error(`unit ${unit.id} needs a rubric of uniquely named criteria`);
  }
  const threshold = unit.threshold ?? DEFAULT_THRESHOLD;
  const maxRounds = unit.maxRounds ?? DEFAULT_MAX_ROUNDS;
  if (!Number.isInteger(threshold) || threshold < 1 || threshold > 10) throw new Error(`unit ${unit.id}: threshold must be 1 to 10`);
  if (!Number.isInteger(maxRounds) || maxRounds < 1) throw new Error(`unit ${unit.id}: maxRounds must be at least 1`);
  return { ...unit, threshold, maxRounds };
}

// A criterion the verifier did not score, or scored outside 1-10, counts as
// failed: an incomplete verdict never passes work.
export function assessVerdict(unit, verdict) {
  const byId = new Map((verdict?.scores ?? []).map((entry) => [entry?.criterion, entry]));
  const scores = unit.rubric.map((criterion) => {
    const entry = byId.get(criterion.id);
    const score = Number.isInteger(entry?.score) && entry.score >= 1 && entry.score <= 10 ? entry.score : null;
    return { criterion: criterion.id, score, evidence: String(entry?.evidence ?? ""), passed: score !== null && score >= unit.threshold };
  });
  const failed = scores.filter((entry) => !entry.passed);
  return { accepted: failed.length === 0, scores, failed, findings: (verdict?.findings ?? []).map(String) };
}

export function writerMessage(unit, { input, round, previous }) {
  if (round === 1) return [`Task: ${unit.task}`, "", String(input ?? "")].join("\n").trim();
  return [
    `Round ${round} of ${unit.maxRounds}. The independent verifier did not accept your work. Improve it and return the full revised work.`,
    "",
    "Criteria below the threshold:",
    ...previous.failed.map((entry) => `- ${entry.criterion}: ${entry.score ?? "not scored"}/10. ${entry.evidence}`),
    "",
    "Findings:",
    ...(previous.findings.length ? previous.findings.map((finding) => `- ${finding}`) : ["- none listed"]),
  ].join("\n");
}

export function verifierMessage(unit, { work, round }) {
  return [
    `Evaluate this work for: ${unit.task}`,
    `Round ${round}. Score every criterion from 1 to 10 with evidence from the work. ${unit.threshold} or more means the criterion is met. Do not rewrite the work.`,
    "",
    "Rubric:",
    ...unit.rubric.map((criterion) => `- ${criterion.id}: ${criterion.description}`),
    "",
    "Work:",
    String(work ?? ""),
  ].join("\n");
}

// openAgent(name) returns a session with send(message, options) whose
// result() resolves to { status, reply, data, error } (Eve's ctx.agent shape).
// check(work) is the unit's deterministic validator: { ok, errors }.
export async function runUnit({ unit: raw, input, openAgent, check = null, signal }) {
  const unit = assertUnit(raw);
  const writer = openAgent(unit.writer);
  const verifier = openAgent(unit.verifier);
  const rounds = [];
  let previous = null;
  for (let round = 1; round <= unit.maxRounds; round += 1) {
    const written = await (await writer.send(writerMessage(unit, { input, round, previous }), { signal })).result();
    if (written.status !== "completed") return { status: "failed", unit: unit.id, rounds, reason: `writer ${written.status}: ${written.error?.message ?? "no reply"}` };
    const work = String(written.reply ?? "");
    const checked = check ? await check(work) : { ok: true, errors: [] };
    if (!checked.ok) {
      previous = { failed: [], findings: checked.errors.map((error) => `Deterministic check: ${error}`) };
      rounds.push({ round, work, check: checked, accepted: false, scores: [], findings: previous.findings });
      continue;
    }
    const judged = await (await verifier.send(verifierMessage(unit, { work, round }), { outputSchema: VERDICT_SCHEMA, signal })).result();
    if (judged.status !== "completed") return { status: "failed", unit: unit.id, rounds, reason: `verifier ${judged.status}: ${judged.error?.message ?? "no verdict"}` };
    const assessed = assessVerdict(unit, judged.data);
    rounds.push({ round, work, check: checked, accepted: assessed.accepted, scores: assessed.scores, findings: assessed.findings });
    if (assessed.accepted) return { status: "accepted", unit: unit.id, rounds, work, scores: assessed.scores };
    previous = assessed;
  }
  const last = rounds.at(-1);
  return {
    status: "escalated",
    unit: unit.id,
    rounds,
    work: last?.work ?? "",
    scores: last?.scores ?? [],
    outstanding: [...(last?.scores ?? []).filter((entry) => !entry.passed).map((entry) => `${entry.criterion}: ${entry.score ?? "not scored"}/10`), ...(last?.findings ?? [])],
    reason: `the round budget (${unit.maxRounds}) was spent before every criterion reached ${unit.threshold}/10`,
  };
}

export function unitSummary(result) {
  const lines = [`Unit ${result.unit}: ${result.status} after ${result.rounds.length} round(s).`];
  for (const entry of result.scores ?? []) lines.push(`- ${entry.criterion}: ${entry.score ?? "not scored"}/10${entry.passed ? "" : " (below threshold)"}`);
  if (result.status === "escalated") lines.push(`Not complete: ${result.reason}.`, ...result.outstanding.map((item) => `- ${item}`));
  if (result.status === "failed") lines.push(`Failed: ${result.reason}.`);
  return lines.join("\n");
}
