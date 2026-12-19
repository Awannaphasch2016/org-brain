// The grade-refine loop (harness/skills/grade-refine-loop/SKILL.md) as code.
// Every step that iterates an artifact with a grader uses it: UI/UX v2's
// SRS (web-design-spec-grader) and its UI/UX design (figma-design-grader).
// The skill is the procedure the author follows; this file runs the parts
// that must not rest on an agent's judgment: the graders of a round run in
// parallel and never see each other, the medians, the stop rule, which
// version is kept, and the report of every round's scores.
//
// Karant's iteration and escalation policy applies (lib/intelligent-unit.mjs,
// owner 2026-12-01): every metric must reach 8 of 10 within three rounds;
// either way the result goes to the person's gate, where the scores are
// decision support and Request revision runs the loop again. The step's
// harness binding may set other values (harness/bindings.mjs loop).
//
// This file imports no Node built-ins, so a workflow tool body can use it.
import { LOOP_POLICIES, decideStop, withMaxRounds } from "./loop-policy.mjs";

// The caps live in lib/loop-policy.mjs (W2-1); this name stays for callers.
const { graders, threshold, maxRounds } = LOOP_POLICIES.gradeRefine;
export const LOOP_POLICY = Object.freeze({ graders, threshold, maxRounds });

// What each grader returns (the web-app-grader method's Verdict, Scorecard,
// Required revisions and Next level, as data). metric is the metric's number
// in the grader's own METRICS list. applicable false is N/A, which only a
// grader whose SCORING section allows it may use.
export const GRADE_SCHEMA = Object.freeze({
  type: "object",
  additionalProperties: false,
  required: ["verdict", "limits", "scores", "revisions", "nextLevel"],
  properties: {
    verdict: { type: "string", enum: ["PASS", "REVISE", "BLOCKED"] },
    limits: { type: "string" },
    scores: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["metric", "score", "applicable", "evidence"],
        properties: {
          metric: { type: "integer", minimum: 1 },
          score: { type: "integer", minimum: 0, maximum: 10 },
          applicable: { type: "boolean" },
          evidence: { type: "string" },
        },
      },
    },
    revisions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["metric", "gap", "fix", "ownerDecision"],
        properties: {
          metric: { type: "integer", minimum: 1 },
          gap: { type: "string" },
          fix: { type: "string" },
          ownerDecision: { type: "boolean" },
        },
      },
    },
    nextLevel: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["metric", "need"],
        properties: { metric: { type: "integer", minimum: 1 }, need: { type: "string" } },
      },
    },
  },
});

// What the author returns after writing or revising: what it changed, and
// every product choice it made as a default marked Proposed.
export const AUTHOR_SCHEMA = Object.freeze({
  type: "object",
  additionalProperties: false,
  required: ["summary", "proposed"],
  properties: {
    summary: { type: "array", items: { type: "string" } },
    proposed: { type: "array", items: { type: "string" } },
  },
});

// The loop settings from a step's harness (lib/harness.mjs loop), with the
// policy's values where it sets none.
export function loopSettings(loop) {
  const settings = { ...LOOP_POLICY, ...(loop ?? {}) };
  for (const key of ["graders", "threshold", "maxRounds"]) {
    if (!Number.isInteger(settings[key]) || settings[key] < 1) throw new Error(`loop ${key} must be a whole number of at least 1`);
  }
  if (settings.threshold > 10) throw new Error("loop threshold must be 1 to 10");
  return settings;
}

// The metrics a grader owns, from its definition's METRICS section: the
// numbered items, in order. [{ number, name }].
export function metricsOf(definition) {
  const text = String(definition ?? "");
  const start = text.search(/^METRICS\s*$/m);
  if (start < 0) throw new Error("the grader has no METRICS section");
  const rest = text.slice(start).split("\n").slice(1);
  const metrics = [];
  for (const line of rest) {
    if (/^[A-Z][A-Z ]+$/.test(line.trim()) && metrics.length) break;
    const match = line.match(/^(\d+)\.\s+([^:]+):/);
    if (match) metrics.push({ number: Number(match[1]), name: match[2].trim() });
  }
  if (metrics.length === 0) throw new Error("the grader's METRICS section lists no metric");
  metrics.forEach((metric, index) => {
    if (metric.number !== index + 1) throw new Error(`the grader's metrics are not numbered 1 to ${metrics.length}`);
  });
  return metrics;
}

// The median of numbers; for an even count, the mean of the middle two.
export function median(values) {
  const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// The verdicts a round is judged on: complete, and not BLOCKED. A grader that
// could not grade (BLOCKED: it could not read the inputs or start the build)
// is left out like one that returned nothing.
function usableGrades(grades) {
  return grades.filter((grade) => grade?.ok && Array.isArray(grade.data?.scores) && grade.data.verdict !== "BLOCKED");
}

// One round from the graders' verdicts. A grade is { ok, data } or
// { ok: false, reason }. A metric a grader did not score (no entry, or no
// whole-number score, and not marked N/A) is unknown for that grader, never
// 0: its median is taken over the scores that were given. A metric is N/A
// when at least two graders mark it N/A (the skill's rule); it is then left
// out of the stop rule and the total. A metric fewer than two graders judged
// (scored or marked N/A) cannot be judged, and neither can the round: its
// reason starts with "cannot_judge" and it neither passes nor fails. With
// fewer than two usable verdicts the round cannot be judged either.
export function roundResult(metrics, grades, threshold = LOOP_POLICY.threshold) {
  const complete = grades.filter((grade) => grade?.ok && Array.isArray(grade.data?.scores));
  const verdicts = { PASS: 0, REVISE: 0, BLOCKED: 0, missing: grades.length - complete.length };
  for (const grade of complete) verdicts[grade.data.verdict] = (verdicts[grade.data.verdict] ?? 0) + 1;
  const usable = usableGrades(grades);
  if (usable.length < 2) {
    const blocked = complete.filter((grade) => grade.data.verdict === "BLOCKED");
    const reasons = [...grades.filter((grade) => !grade?.ok).map((grade) => grade?.reason ?? "no verdict"), ...blocked.map((grade) => `BLOCKED: ${grade.data.limits || "no reason given"}`)];
    return { judged: false, reason: reasons.join("; ") || "no grader returned a verdict", verdicts, medians: [], total: 0, max: 0, passed: false };
  }
  const medians = metrics.map((metric) => {
    const entries = usable.map((grade) => grade.data.scores.find((score) => score?.metric === metric.number) ?? null);
    const na = entries.filter((entry) => entry?.applicable === false).length;
    // null: N/A or not scored. A missing score is unknown, not 0.
    const scores = entries.map((entry) => (entry && entry.applicable !== false && Number.isInteger(entry.score) ? entry.score : null));
    const given = scores.filter((score) => score !== null).length;
    const missing = entries.map((entry, index) => entry?.applicable !== false && scores[index] === null);
    const unscored = missing.filter(Boolean).length;
    if (na >= 2) return { ...metric, median: null, scores, missing, unscored, notApplicable: true };
    if (na + given < 2) return { ...metric, median: null, scores, missing, unscored, notApplicable: false, cannotJudge: true };
    return { ...metric, median: median(scores.filter((score) => score !== null)), scores, missing, unscored, notApplicable: false };
  });
  const unjudged = medians.filter((entry) => entry.cannotJudge);
  if (unjudged.length) {
    const named = unjudged.map((entry) => `${entry.name} (${entry.unscored} of ${usable.length} graders gave no score)`).join(", ");
    return { judged: false, reason: `cannot_judge: fewer than two graders judged ${named}`, cannotJudge: unjudged.map((entry) => entry.number), verdicts, medians, total: 0, max: 0, passed: false };
  }
  const scored = medians.filter((entry) => !entry.notApplicable);
  const total = scored.reduce((sum, entry) => sum + entry.median, 0);
  return {
    judged: true,
    verdicts,
    medians,
    total,
    max: 10 * scored.length,
    passed: scored.length > 0 && scored.every((entry) => entry.median >= threshold),
  };
}

// The findings the author works from, in the skill's order: metrics whose
// median is below the threshold; then findings raised by two or more graders;
// then the "next level" items of the lowest metrics. Product choices are
// marked as decisions for the owner.
export function mergedFindings(metrics, grades, result, threshold = LOOP_POLICY.threshold) {
  const complete = usableGrades(grades);
  const below = result.medians.filter((entry) => !entry.notApplicable && entry.median < threshold);
  const nameOf = (number) => metrics.find((metric) => metric.number === number)?.name ?? `metric ${number}`;
  const revisions = complete.flatMap((grade, grader) => (grade.data.revisions ?? []).map((entry) => ({ ...entry, grader })));
  const byMetric = new Map();
  for (const entry of revisions) {
    const list = byMetric.get(entry.metric) ?? [];
    list.push(entry);
    byMetric.set(entry.metric, list);
  }
  const lines = [];
  const seen = new Set();
  const add = (entry) => {
    const key = `${entry.metric}|${entry.gap.trim().toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    lines.push(`- ${entry.ownerDecision ? "[decision for the owner] " : ""}${nameOf(entry.metric)}: ${entry.gap.trim()} Fix: ${entry.fix.trim()}`);
  };
  const out = [];
  out.push("1. Metrics below the threshold, with every grader's findings on them:");
  for (const entry of below) {
    out.push(`- ${entry.name}: median ${formatScore(entry.median)} (scores ${entry.scores.map((score, index) => (entry.missing?.[index] ? "no score" : score === null ? "N/A" : score)).join(", ")})`);
    for (const finding of byMetric.get(entry.number) ?? []) add(finding);
    out.push(...lines.splice(0));
  }
  if (below.length === 0) out.push("- none");
  out.push("", "2. Findings two or more graders raised on the other metrics:");
  const shared = [...byMetric.entries()].filter(([metric, list]) => !below.some((entry) => entry.number === metric) && new Set(list.map((entry) => entry.grader)).size >= 2);
  for (const [, list] of shared) list.forEach(add);
  out.push(...(lines.length ? lines.splice(0) : ["- none"]));
  out.push("", "3. What the lowest metrics need to reach the next score:");
  const lowest = [...result.medians].filter((entry) => !entry.notApplicable).sort((a, b) => a.median - b.median).slice(0, 3);
  const next = complete.flatMap((grade) => (grade.data.nextLevel ?? []).filter((entry) => lowest.some((low) => low.number === entry.metric)));
  const needs = [...new Set(next.map((entry) => `- ${nameOf(entry.metric)}: ${entry.need.trim()}`))];
  out.push(...(needs.length ? needs : ["- none"]));
  return out.join("\n");
}

// The version kept: the round with the highest total; on a tie the earliest.
// Round 1, the first version, can win.
export function selectBest(rounds) {
  let best = null;
  for (const round of rounds) {
    if (!round.result?.judged) continue;
    if (!best || round.result.total > best.result.total) best = round;
  }
  return best;
}

export function formatScore(value) {
  if (value === null || value === undefined) return "N/A";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function verdictWords(verdicts) {
  const parts = ["PASS", "REVISE", "BLOCKED"].filter((key) => verdicts[key]).map((key) => `${key} ×${verdicts[key]}`);
  if (verdicts.missing) parts.push(`no verdict ×${verdicts.missing}`);
  return parts.join(", ") || "none";
}

// Metrics as rows, rounds as columns, each cell the median; then the Total
// and the graders' verdicts.
export function progressTable(metrics, rounds) {
  const judged = rounds.filter((round) => round.result?.judged);
  const head = `| Metric | ${judged.map((round) => `Round ${round.round}`).join(" | ")} |`;
  const rule = `| --- | ${judged.map(() => "---").join(" | ")} |`;
  const rows = metrics.map((metric) => `| ${metric.number}. ${metric.name} | ${judged.map((round) => formatScore(round.result.medians.find((entry) => entry.number === metric.number)?.median ?? null)).join(" | ")} |`);
  const total = `| **Total** | ${judged.map((round) => `${formatScore(round.result.total)} / ${round.result.max}`).join(" | ")} |`;
  const verdicts = `| Graders' verdicts | ${judged.map((round) => verdictWords(round.result.verdicts)).join(" | ")} |`;
  return [head, rule, ...rows, total, verdicts].join("\n");
}

// Why an earlier version is kept, when it is.
function keptWords(selected, rounds) {
  const later = rounds.filter((round) => round.round > selected.round);
  if (later.length === 0) return "";
  if (later.some((round) => round.result?.judged)) return " No later round scored a higher total, so this earlier version is kept.";
  return " The version after it could not be graded, so this graded version is kept.";
}

// The report the skill asks for, as Markdown: grader and metrics, the score
// progression, why the loop stopped, the counts, what each revision did, the
// version kept, whether it meets the threshold, and the owner's decisions.
export function loopReport({ grader, metrics, settings, rounds, revisions, selected, stop, proposed = [], location = null }) {
  const kept = selected?.result ?? null;
  const below = kept ? kept.medians.filter((entry) => !entry.notApplicable && entry.median < settings.threshold) : [];
  const lines = [
    `## Grader and metrics`,
    "",
    `Grader: \`${grader}\`, ${settings.graders} independent copies a round, each scoring ${metrics.length} metrics from 0 to 10. A metric's score for a round is the median of the graders' scores. The bar: every metric at ${settings.threshold} or more, within ${settings.maxRounds} rounds.`,
    "",
    ...metrics.map((metric) => `${metric.number}. ${metric.name}`),
    "",
    "## Score progression",
    "",
    rounds.some((round) => round.result?.judged) ? progressTable(metrics, rounds) : "No round could be judged.",
    "",
    "## Stop reason",
    "",
    stop,
    "",
    "## Counts",
    "",
    `Rounds run: ${rounds.length}. Revisions made: ${revisions.length}.`,
    "",
    "## Revisions",
    "",
    ...(revisions.length
      ? revisions.flatMap((revision) => [`### Revision ${revision.number} (after round ${revision.number})`, "", ...(revision.summary.length ? revision.summary.slice(0, 6).map((line) => `- ${line}`) : ["- The author reported no change."]), ""])
      : ["None.", ""]),
    "## Selected version",
    "",
    kept
      ? `Round ${selected.round}${selected.snapshot ? ` (commit ${selected.snapshot})` : ""}, total ${formatScore(kept.total)} / ${kept.max}: ${kept.medians.map((entry) => `${entry.name} ${formatScore(entry.median)}`).join(", ")}.${location ? ` It is ${location}.` : ""}${keptWords(selected, rounds)}`
      : "None: no round could be judged.",
    "",
    "## Threshold",
    "",
    !kept
      ? `Not met: no round was judged.`
      : below.length === 0
        ? `Met: every metric of the selected version is at ${settings.threshold} or more.`
        : `Not met: ${below.map((entry) => `${entry.name} (${formatScore(entry.median)})`).join(", ")} ${below.length === 1 ? "is" : "are"} below ${settings.threshold}. The open findings are in the last round's revisions above and in the graders' scores.`,
    "",
    "## Open owner decisions",
    "",
    ...(proposed.length ? [...new Set(proposed)].map((line) => `- **Proposed:** ${line}`) : ["None."]),
    "",
  ];
  return lines.join("\n");
}

// One grader's verdict. A turn without the structured verdict is asked once
// more, and a verdict written as JSON text is read (as lib/intelligent-unit.mjs).
export async function gradeOnce(session, message, signal) {
  let judged = await (await session.send(message, { outputSchema: GRADE_SCHEMA, signal })).result();
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (judged.status === "completed" && Array.isArray(judged.data?.scores)) return { ok: true, data: judged.data };
    try {
      const parsed = JSON.parse(String(judged.reply ?? ""));
      if (Array.isArray(parsed?.scores)) return { ok: true, data: parsed };
    } catch {
      // Not JSON: ask again below.
    }
    if (attempt === 0 && judged.status === "completed") {
      judged = await (await session.send("Your verdict did not arrive in the required structure. Return the same verdict again: every metric's score with evidence, the required revisions, and the next-level items.", { outputSchema: GRADE_SCHEMA, signal })).result();
    } else break;
  }
  return { ok: false, reason: `grader ${judged.status}: ${judged.error?.message ?? "no structured verdict"}` };
}

// Runs the loop. The author has already written the first version.
//   settings      loopSettings(...)
//   metrics       metricsOf(grader definition)
//   openGrader()  a new, independent grader session (ctx.agent(grader))
//   gradeMessage(round, grader, snapshot)  what grader 1..n of a round is sent
//   revise({ round, findings })  the author's revision: { summary, proposed }
//   snapshot(round)  records the version a round grades; returns its id (a commit)
//   restore(round)   makes a kept earlier version the working one again
export async function runGradeRefineLoop({ grader, settings: given, metrics, openGrader, gradeMessage, revise, snapshot, restore, firstProposed = [], signal }) {
  const settings = loopSettings(given);
  const rounds = [];
  const revisions = [];
  const proposed = [...firstProposed];
  let stop = null;
  // W2-1: whether the loop goes on is decideStop's answer (lib/loop-policy.mjs),
  // with the step's own round cap.
  const policy = withMaxRounds(LOOP_POLICIES.gradeRefine, settings.maxRounds);
  const history = [];
  let decided = null;
  for (let round = 1; !decided?.stop; round += 1) {
    const id = await snapshot(round);
    // Every grader gets the same message; only where it may write scratch
    // files and run servers differs, so parallel graders never collide.
    const grades = await Promise.all(Array.from({ length: settings.graders }, (_, grader) => gradeOnce(openGrader(), gradeMessage(round, grader + 1, id), signal).catch((error) => ({ ok: false, reason: error instanceof Error ? error.message : "the grader failed" }))));
    const result = roundResult(metrics, grades, settings.threshold);
    rounds.push({ round, snapshot: id, result, grades: grades.map((grade) => (grade.ok ? { verdict: grade.data.verdict, scores: grade.data.scores.map((entry) => ({ metric: entry.metric, score: entry.applicable === false ? null : entry.score })) } : { verdict: null, reason: grade.reason })) });
    history.push({ judged: result.judged, passed: result.judged && result.passed });
    decided = decideStop(history, policy);
    if (decided.reason === "cannot_judge") {
      stop = `Round ${round} could not be judged: ${result.reason}.`;
      break;
    }
    if (decided.reason === "verified") {
      stop = `All medians ≥ ${settings.threshold} at Round ${round}.`;
      break;
    }
    if (decided.stop) {
      stop = `Round cap (${settings.maxRounds}) reached.`;
      break;
    }
    const findings = mergedFindings(metrics, grades, result, settings.threshold);
    const done = await revise({ round, findings, result });
    revisions.push({ number: round, summary: done?.summary ?? [], proposed: done?.proposed ?? [] });
    proposed.push(...(done?.proposed ?? []));
  }
  const selected = selectBest(rounds);
  // Every round committed the version it graded, so the latest round's is
  // the working one, judged or not. Any other kept version is put back.
  const latest = rounds.at(-1) ?? null;
  if (selected && latest && selected.round !== latest.round) await restore(selected);
  const status = !selected ? "failed" : selected.result.passed ? "passed" : "below-threshold";
  // report({ location, proposed }): the decisions still marked Proposed in
  // the kept version, when the caller has read them from it, replace what
  // the author reported across every round.
  return {
    status,
    settings,
    rounds,
    revisions,
    selected,
    stop,
    // W2-1: why the loop stopped, a stopReason word (lib/vocabulary.mjs).
    stopReason: decided?.reason ?? null,
    proposed,
    report: ({ location = null, proposed: kept = null } = {}) => loopReport({ grader, metrics, settings, rounds, revisions, selected, stop, proposed: kept ?? proposed, location }),
  };
}

// One line per round, for the reply in the thread: its total, how many
// metrics reached the threshold, and which did not. The grading record has
// every metric's score in every round (progressTable).
export function roundLines(outcome) {
  return outcome.rounds.map((round) => {
    const result = round.result;
    if (!result?.judged) return `Round ${round.round}: not judged (${result?.reason ?? "no verdict"})`;
    const scored = result.medians.filter((entry) => !entry.notApplicable);
    const below = scored.filter((entry) => entry.median < outcome.settings.threshold);
    return `Round ${round.round}: total ${formatScore(result.total)}/${result.max}, ${scored.length - below.length} of ${scored.length} metrics at ${outcome.settings.threshold} or more${below.length ? `; below: ${below.map((entry) => `${entry.name} ${formatScore(entry.median)}`).join(", ")}` : ""}`;
  });
}

// One line per metric for a gate card: the kept version's medians.
export function scoreLines(outcome) {
  const kept = outcome.selected?.result;
  if (!kept) return [`Graders: no round could be judged (${outcome.stop})`];
  const scored = kept.medians.filter((entry) => !entry.notApplicable);
  const below = scored.filter((entry) => entry.median < outcome.settings.threshold);
  const na = kept.medians.length - scored.length;
  return [
    `Graded ${outcome.rounds.length} round${outcome.rounds.length === 1 ? "" : "s"} by ${outcome.settings.graders} independent graders: ${scored.length - below.length}/${scored.length} metrics at ${outcome.settings.threshold} or more${na ? ` (${na} not applicable)` : ""}, kept round ${outcome.selected.round}, total ${formatScore(kept.total)}/${kept.max}`,
    below.length ? `Below ${outcome.settings.threshold}: ${below.map((entry) => `${entry.name} ${formatScore(entry.median)}`).join(", ")}` : `Below ${outcome.settings.threshold}: none`,
    "The scores inform your decision. Approve passes the gate; Request revision runs the loop again.",
  ];
}
