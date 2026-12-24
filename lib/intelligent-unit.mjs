// The evaluate-and-improve loop every Intelligent Unit shares
// (docs/agent-architecture). A unit names a writer, a verifier, a rubric, a
// threshold, and a round budget. The loop is code, not a prompt: the writer
// produces work, an optional deterministic check runs, the verifier scores
// every rubric criterion from 1 to 10, and the work is accepted only when
// every criterion reaches the threshold. Findings go back to the writer until
// the budget is spent; then the unit escalates instead of calling the work done.

import { LOOP_POLICIES, decideStop, withMaxRounds } from "./loop-policy.mjs";

// The caps live in lib/loop-policy.mjs (W2-1); these names stay for callers.
export const DEFAULT_THRESHOLD = LOOP_POLICIES.intelligentUnit.threshold;
export const DEFAULT_MAX_ROUNDS = LOOP_POLICIES.intelligentUnit.maxRounds;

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
    findings: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["text", "kind"],
        properties: {
          text: { type: "string" },
          // writer: the writer can fix it by revising. person: it needs a
          // decision or information from a person. unit: the unit itself is
          // wrong (missing input, a rubric that cannot be judged).
          kind: { type: "string", enum: ["writer", "person", "unit"] },
        },
      },
    },
  },
});

// The writer returns its work and the evidence a verifier needs to judge it:
// each decision it relied on, with who made it. Live spike 2026-12-01: a
// verifier that saw only the text could not confirm what the person had
// answered, and three rounds were spent on a finding no rewrite could fix.
export const WORK_SCHEMA = Object.freeze({
  type: "object",
  additionalProperties: false,
  required: ["work", "decisions"],
  properties: {
    work: { type: "string" },
    decisions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "answer", "decidedBy"],
        properties: { question: { type: "string" }, answer: { type: "string" }, decidedBy: { type: "string" } },
      },
    },
  },
});

function finding(entry) {
  if (typeof entry === "string") return { text: entry, kind: "writer" };
  const kind = ["writer", "person", "unit"].includes(entry?.kind) ? entry.kind : "writer";
  return { text: String(entry?.text ?? ""), kind };
}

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
  return { accepted: failed.length === 0, scores, failed, findings: (verdict?.findings ?? []).map(finding) };
}

export function writerMessage(unit, { input, round, previous }) {
  if (round === 1) return [`Task: ${unit.task}`, "", String(input ?? "")].join("\n").trim();
  return [
    `Round ${round} of ${unit.maxRounds}. The independent verifier did not accept your work. Improve it and return the full revised work.`,
    "",
    "Criteria below the threshold:",
    ...(previous.failed.length ? previous.failed.map((entry) => `- ${entry.criterion}: ${entry.score ?? "not scored"}/10. ${entry.evidence}`) : ["- none"]),
    "",
    "Findings:",
    ...(previous.findings.length ? previous.findings.map((entry) => `- [${entry.kind}] ${entry.text}`) : ["- none listed"]),
    "",
    "A finding marked [person] needs the person's decision: ask them, record the answer, and write it into the work. Do not decide it yourself.",
  ].join("\n");
}

// The verifier gets the same ground truth the writer had (the input) and the
// decision record, not only the work.
export function verifierMessage(unit, { work, round, input = "", decisions = [] }) {
  return [
    `Evaluate this work for: ${unit.task}`,
    `Round ${round}. Score every criterion from 1 to 10 with evidence. ${unit.threshold} or more means the criterion is met. Do not rewrite the work.`,
    "Judge the work against the input and the decision record below; they are the ground truth the writer was given. Mark each finding: writer (a revision can fix it), person (it needs a person's decision or information), or unit (an input is missing or a criterion cannot be judged).",
    "",
    "Rubric:",
    ...unit.rubric.map((criterion) => `- ${criterion.id}: ${criterion.description}`),
    "",
    "Input given to the writer:",
    String(input ?? "") || "(none)",
    "",
    "Decision record (question, answer, who decided):",
    ...(decisions.length ? decisions.map((entry) => `- ${entry.question} -> ${entry.answer} (decided by ${entry.decidedBy})`) : ["- none"]),
    "",
    "Work:",
    String(work ?? ""),
  ].join("\n");
}

function escalated(unit, rounds, reason, stopReason) {
  const last = rounds.at(-1);
  return {
    status: "escalated",
    stopReason,
    unit: unit.id,
    rounds,
    work: last?.work ?? "",
    scores: last?.scores ?? [],
    outstanding: [...(last?.scores ?? []).filter((entry) => !entry.passed).map((entry) => `${entry.criterion}: ${entry.score ?? "not scored"}/10`), ...(last?.findings ?? []).map((entry) => `[${entry.kind}] ${entry.text}`)],
    reason,
  };
}

// A verifier turn that completes without its structured verdict is asked once
// more, and a verdict written as JSON text is read. Live 2026-12-01: one such
// turn failed a whole unit after two good rounds.
async function verdictFrom(verifier, message, signal) {
  let judged = await (await verifier.send(message, { outputSchema: VERDICT_SCHEMA, signal })).result();
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (judged.status === "completed" && Array.isArray(judged.data?.scores)) return { ok: true, data: judged.data };
    try {
      const parsed = JSON.parse(String(judged.reply ?? ""));
      if (Array.isArray(parsed?.scores)) return { ok: true, data: parsed };
    } catch {
      // Not JSON: ask again below.
    }
    if (attempt === 0) judged = await (await verifier.send("Your verdict did not arrive in the required structure. Return the same verdict again: a score and evidence for every criterion, and the classed findings.", { outputSchema: VERDICT_SCHEMA, signal })).result();
  }
  return { ok: false, reason: `verifier ${judged.status}: ${judged.error?.message ?? "no structured verdict"}` };
}

// The median of numbers; for an even count, the mean of the middle two (the
// same rule as lib/grade-refine-loop.mjs, kept here because this file may
// import only the loop policy).
function median(values) {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// One round judged by several fresh verifiers. Each is a new session given the
// same message. -> { verdict: { ok, data } | { ok: false, reason }, judgments }
// where data has the median score of each criterion and the findings of the
// judge whose total is the middle one, and judgments keeps every verdict.
async function judgedByPanel(unit, { judges, openAgent, message, signal }) {
  const answers = await Promise.all(Array.from({ length: judges }, () => verdictFrom(openAgent(unit.verifier), message, signal)));
  const usable = answers.filter((answer) => answer.ok).map((answer) => assessVerdict(unit, answer.data));
  const judgments = answers.map((answer) => (answer.ok ? assessVerdict(unit, answer.data) : null)).map((assessed, index) => (assessed ? { ok: true, scores: assessed.scores.map((entry) => ({ criterion: entry.criterion, score: entry.score })), findings: assessed.findings } : { ok: false, reason: answers[index].reason }));
  if (usable.length < 2) return { verdict: { ok: false, reason: `cannot judge the round: ${usable.length} of ${judges} verifiers gave a usable verdict` }, judgments };
  const total = (assessed) => assessed.scores.reduce((sum, entry) => sum + (entry.score ?? 0), 0);
  const byTotal = [...usable].sort((a, b) => total(a) - total(b));
  const middle = byTotal[Math.floor((byTotal.length - 1) / 2)];
  const scores = unit.rubric.map((criterion) => {
    const given = usable.map((assessed) => assessed.scores.find((entry) => entry.criterion === criterion.id)).filter((entry) => entry && entry.score !== null);
    const mid = median(given.map((entry) => entry.score));
    // The evidence is the middle judge's own; the score is the median of all.
    const said = middle.scores.find((entry) => entry.criterion === criterion.id);
    return { criterion: criterion.id, score: mid === null ? null : Math.floor(mid), evidence: said?.evidence ?? "" };
  });
  return { verdict: { ok: true, data: { scores, findings: middle.findings } }, judgments };
}

// openAgent(name) returns a session with send(message, options) whose
// result() resolves to { status, reply, data, error } (Eve's ctx.agent shape).
// check(work) is the unit's deterministic validator: { ok, errors, material,
// blocking, ground }.
//
// unit.maxRounds rounds (three) are the unit's best effort to meet its
// criteria. The scores are decision support for the person's gate, not a
// condition for reaching it: the caller submits the work to the gate whether
// or not every criterion was met, and a "Request revision" there runs the
// unit again (owner's decision, 2026-12-01).
//
// The sha256 of a text as hex, by the web's own crypto (a workflow body may
// not import Node's). null when it cannot be worked out.
export async function sha256Hex(text) {
  try {
    const bytes = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text ?? "")));
    return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
}

// record(event), when given, receives one event per step of the loop (round
// started, writer result, check, verdict, stop) for lib/obs.mjs. The loop
// runs in a workflow body, which may not import the database, so the caller
// passes a step that records. A failed record never stops the unit.
//
// The first round's start also records what the run was given, so that a
// run can later be tied to its inputs: the sha256 and the length of the
// input text, and `given` when the caller passes it (for a run whose writer
// loads its inputs itself: the commit its branch was made from). A hash
// that cannot be worked out is null, never a guess.
//
// Two refusals a caller may turn on; both are off when not given, and the
// loop is then exactly as it was.
//   inputCheck(input) -> the names of the inputs that are missing. When any
//     is missing the unit does not start: no round, no model call, the
//     result is "failed" with `refused: true` and the reason names them.
//   personQuote: { quotes(finding, input) -> boolean, ask, dropped }. A
//     finding of kind person for which quotes() is false is returned to the
//     verifier once, with `ask` and the list. Of what comes back, a finding
//     for a person that still has no quotation is dropped, and the round
//     records it with `dropped` as the reason; the rest replaces the
//     returned findings. The first verdict's scores and its other findings
//     stand. When the re-ask gets no usable answer, nothing is dropped.
//
// judges: a whole number of two or more (three is meant), for a test of a
// steadier judgment; when not given the loop is exactly as it was, with one
// verifier that is one conversation over the rounds. With judges, every
// round opens that many FRESH verifier sessions, gives each the same
// message, and none sees another or any earlier round. A criterion's score
// is the median of the scores given. The findings, and whether something
// waits for a person, are those of the one judge whose total is the middle
// one, so the writer gets one coherent set. Every judge's verdict is kept
// on the round. Fewer than two usable verdicts: the round cannot be judged.
export async function runUnit({ unit: raw, input, openAgent, check = null, signal, record = null, given = null, inputCheck = null, personQuote = null, judges = null }) {
  const unit = assertUnit(raw);
  const inputText = String(input ?? "");
  const inputSha256 = record ? await sha256Hex(inputText) : null;
  const note = async (fields) => {
    if (!record) return;
    try {
      await record({ kind: "unit", agent: unit.id, maxRounds: unit.maxRounds, ...fields });
    } catch {
      // Recording never stops the unit.
    }
  };
  const stop = async (result) => {
    await note({ name: "unit.stopped", outcome: result.status, round: result.rounds.length, errorMessage: result.reason ?? "", attrs: { scores: result.scores ?? result.rounds.at(-1)?.scores ?? [], stopReason: result.stopReason } });
    return result;
  };
  // W2-1: whether the unit goes on is decideStop's answer (lib/loop-policy.mjs),
  // from one entry per round; the unit's own maxRounds is its cap.
  const policy = withMaxRounds(LOOP_POLICIES.intelligentUnit, unit.maxRounds);
  const history = [];
  const decide = (entry) => {
    history.push(entry);
    return decideStop(history, policy);
  };
  if (inputCheck) {
    const missing = (await inputCheck(inputText)) ?? [];
    if (missing.length) {
      const reason = `the step did not start: ${missing.length === 1 ? "an input a real run has is" : "inputs a real run has are"} missing: ${missing.join("; ")}`;
      await note({ name: "unit.refused", outcome: "refused", errorMessage: reason, attrs: { missing, inputSha256, inputChars: inputText.length, given: given ?? null } });
      return { status: "failed", refused: true, stopReason: "blocked", unit: unit.id, rounds: [], reason };
    }
  }
  const writer = openAgent(unit.writer);
  const verifier = openAgent(unit.verifier);
  const rounds = [];
  let previous = null;
  let decided = null;
  for (let round = 1; !decided?.stop; round += 1) {
    await note({ name: "unit.round.started", round, attrs: { findingsCarried: previous?.findings?.length ?? 0, ...(round === 1 ? { inputSha256, inputChars: inputText.length, given: given ?? null } : {}) } });
    const written = await (await writer.send(writerMessage(unit, { input, round, previous }), { outputSchema: WORK_SCHEMA, signal })).result();
    // A failed writer round is recorded with what the writer returned: the
    // round the loop could not use is the one a person needs to see (SRS run,
    // 17 Dec: round 2 failed the schema in every revision and left no trace).
    await note({
      name: "unit.writer.settled", round, outcome: written.status, parentAgent: unit.id, agent: unit.writer, error: written.error ?? undefined,
      payload: written.status === "completed" ? undefined : (written.reply ?? (written.data === undefined ? undefined : JSON.stringify(written.data))),
      attrs: { workChars: String(written.data?.work ?? written.reply ?? "").length, errorCode: written.error?.code ?? "" },
    });
    if (written.status !== "completed") {
      const why = `writer ${written.status}: ${written.error?.message ?? "no reply"}`;
      return stop({ status: "failed", stopReason: decide({ failed: why }).reason, unit: unit.id, rounds, reason: why });
    }
    const work = String(written.data?.work ?? written.reply ?? "");
    const decisions = Array.isArray(written.data?.decisions) ? written.data.decisions : (rounds.at(-1)?.decisions ?? []);
    // Another round cannot help when the writer returned the same work.
    if (rounds.length > 0 && work.trim() === rounds.at(-1).work.trim()) {
      return stop(escalated(unit, rounds, `the writer returned the same work in round ${round}; another round cannot help`, decide({ unchanged: true }).reason));
    }
    const checked = check ? await check(work) : { ok: true, errors: [] };
    await note({ name: "unit.check.settled", round, outcome: checked.ok ? "passed" : "failed", attrs: { errors: checked.errors ?? [], blocking: checked.blocking ?? [] } });
    if (!checked.ok) {
      previous = { failed: [], findings: checked.errors.map((error) => ({ text: `Deterministic check: ${error}`, kind: "writer" })) };
      rounds.push({ round, work, decisions, check: { ok: false, errors: checked.errors }, accepted: false, scores: [], findings: previous.findings });
      decided = decide({ passed: false });
      continue;
    }
    // A check may return `material`: what the verifier reads when the work
    // itself is a reference, for example a commit. It may also return
    // `blocking`: things already on record that a person must still decide.
    const asked = verifierMessage(unit, { work: checked.material ?? work, round, input, decisions });
    const panel = judges ? await judgedByPanel(unit, { judges, openAgent, message: asked, signal }) : null;
    const verdict = panel ? panel.verdict : await verdictFrom(verifier, asked, signal);
    if (!verdict.ok) {
      await note({ name: "unit.verifier.settled", round, outcome: "failed", agent: unit.verifier, parentAgent: unit.id, errorMessage: verdict.reason ?? "" });
      return stop({ status: "failed", stopReason: decide({ judged: false }).reason, unit: unit.id, rounds, reason: verdict.reason });
    }
    let assessed = assessVerdict(unit, verdict.data);
    // A finding for a person must quote what it looked at (when the caller
    // asks for it): asked once, then dropped with the reason recorded.
    let dropped = [];
    if (personQuote) {
      // What a quotation must stand in: the input, and what the check says
      // the verifier was given beside the work (`ground`), when it says so.
      const ground = [inputText, String(checked.ground ?? "")].join("\n");
      const lacking = (list) => list.filter((entry) => entry.kind === "person" && !personQuote.quotes(entry, ground));
      const returned = lacking(assessed.findings);
      if (returned.length) {
        // Only the returned findings are asked about. The scores of the
        // first verdict stand: a second draw of scores is not taken. A
        // re-ask that gets no usable answer changes nothing: a lost reply
        // must not remove a question for a person.
        const again = await verdictFrom(verifier, [personQuote.ask, ...returned.map((entry) => `- ${entry.text}`)].join("\n"), signal);
        let cameBack = [];
        if (again.ok) {
          cameBack = assessVerdict(unit, again.data).findings;
          dropped = lacking(cameBack);
          const kept = cameBack.filter((entry) => !dropped.includes(entry));
          assessed = { ...assessed, findings: [...assessed.findings.filter((entry) => !returned.includes(entry)), ...kept] };
        }
        await note({
          name: "unit.person-findings.settled", round, outcome: !again.ok ? "unanswered" : dropped.length ? "dropped" : "quoted", agent: unit.verifier, parentAgent: unit.id,
          attrs: { askedAgain: true, answered: again.ok, returned: returned.length, cameBack: cameBack.length, withdrawnByVerifier: again.ok ? Math.max(0, returned.length - cameBack.length) : 0, dropped: dropped.map((entry) => ({ text: String(entry.text).slice(0, 500), reason: personQuote.dropped })) },
        });
      }
    }
    const blocking = (checked.blocking ?? []).map((text) => ({ text: String(text), kind: "person", recorded: true }));
    const findings = [...assessed.findings, ...blocking];
    // The work is accepted only when every criterion is met and nothing waits
    // for a person. Live 2026-11-30: round 2 met every criterion, the unit
    // stopped, and the verifier's one question for the person was never asked.
    const accepted = assessed.accepted && !findings.some((entry) => entry.kind === "person");
    rounds.push({ round, work, decisions, check: { ok: true, errors: [] }, accepted, scores: assessed.scores, findings, ...(panel ? { judgments: panel.judgments } : {}), ...(personQuote ? { droppedFindings: dropped.map((entry) => ({ text: entry.text, kind: entry.kind, reason: personQuote.dropped })) } : {}) });
    await note({
      name: "unit.verifier.settled", round, outcome: accepted ? "accepted" : "below-threshold", agent: unit.verifier, parentAgent: unit.id,
      attrs: { scores: assessed.scores, findings: findings.map((entry) => ({ kind: entry.kind, text: String(entry.text).slice(0, 500) })), ...(panel ? { judges: panel.judgments.length, judgeScores: panel.judgments.map((judgment) => (judgment.scores ?? []).map((entry) => entry.score)) } : {}) },
    });
    if (accepted) return stop({ status: "accepted", stopReason: decide({ passed: true }).reason, unit: unit.id, rounds, work, decisions, scores: assessed.scores });
    previous = { ...assessed, findings };
    const waiting = findings.some((entry) => entry.kind === "person") && assessed.scores.every((entry) => entry.passed);
    decided = decide({ passed: false, waitingOnPerson: waiting });
  }
  // The cap is reached (decideStop: budget_exhausted, or needs_answer when
  // every criterion is met and a question still waits for a person).
  const waiting = (rounds.at(-1)?.findings ?? []).filter((entry) => entry.kind === "person").length;
  if (decided.reason === "needs_answer") {
    return stop(escalated(unit, rounds, `${unit.maxRounds} rounds ended with ${waiting} question(s) still waiting for a person`, decided.reason));
  }
  return stop(escalated(unit, rounds, `${unit.maxRounds} rounds ended before every criterion reached ${unit.threshold}/10`, decided.reason));
}

// A unit whose writer's or verifier's turn failed returns "failed" with the
// rounds it finished; the caller still submits the last scored draft to the
// gate. Live 10 Dec (#435): round 2's writer call failed on the model
// provider's spending limit, and the SRS card showed round 1's scores as if
// the unit had run its course. This says where the unit stopped and why, for
// the card and the verification record, or returns null when it did not stop
// early. The reason leaves out every sentence with a link (the provider's
// error names its key's settings page, and the record is committed to the
// project's repository) and is cut to 200 characters.
export function stoppedEarly(result) {
  if (result?.status !== "failed" || !(result.rounds?.length > 0)) return null;
  const kept = String(result.reason ?? "").split(/(?<=[.!?])\s+/).filter((sentence) => sentence.trim() && !/https?:\/\//i.test(sentence));
  const full = kept.join(" ").trim().replace(/[.\s]+$/, "") || "a model call failed";
  const reason = full.length > 200 ? `${full.slice(0, 199)}…` : full;
  const finished = result.rounds.length;
  return { finished, reason, words: `Stopped early: round ${finished + 1} did not finish (${reason}), so these are round ${finished}'s scores.` };
}

export function unitSummary(result) {
  const lines = [`Unit ${result.unit}: ${result.status} after ${result.rounds.length} round(s).`];
  for (const entry of result.scores ?? []) lines.push(`- ${entry.criterion}: ${entry.score ?? "not scored"}/10${entry.passed ? "" : " (below threshold)"}`);
  if (result.status === "escalated") lines.push(`Not every criterion was met: ${result.reason}.`, ...result.outstanding.map((item) => `- ${item}`));
  if (result.status === "failed") lines.push(`Failed: ${result.reason}.`);
  return lines.join("\n");
}
