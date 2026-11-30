// The parts of the SRS unit that the workflow body of run_srs_unit uses. A
// workflow body may not import Node.js builtins, directly or through another
// module, so this file imports nothing. Everything that reads or writes
// GitHub stays in srs-unit.mjs and runs inside a step.
export const SRS_UNIT_ID = "srs";
export const SRS_WRITER = "srs-writer";
export const SRS_VERIFIER = "srs-verifier";

// The rubric's criteria come from the guideline's table, so the verifier's
// ground truth and the unit's rubric cannot drift apart.
export function parseRubric(markdown) {
  const rubric = [];
  for (const line of String(markdown ?? "").split("\n")) {
    const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());
    if (cells.length === 2 && /^[a-z][a-z-]+$/.test(cells[0])) rubric.push({ id: cells[0], description: cells[1] });
  }
  return rubric;
}

export function rubricVersion(markdown) {
  return String(markdown ?? "").match(/^Version (\d+)\./m)?.[1] ?? "unknown";
}

export function srsUnit(rubricMarkdown) {
  return {
    id: SRS_UNIT_ID,
    task: "Produce the Software Requirements Specification for the project, in structure 2, from the approved TOR and project plan.",
    writer: SRS_WRITER,
    verifier: SRS_VERIFIER,
    rubric: parseRubric(rubricMarkdown),
    threshold: 8,
    maxRounds: 3,
  };
}

export function srsDraftBranch(projectId, stamp) {
  if (!/^\d{8}T\d{6}Z$/.test(String(stamp))) throw new Error(`invalid stamp: ${stamp}`);
  return `spec/${projectId}/srs/${stamp}`;
}

// The last validated draft with scores, whether or not every criterion was met.
export function draftForGate(result) {
  const last = result?.rounds?.at(-1);
  if (!last) return { ok: false, reason: `the unit produced no draft (${result?.reason ?? "no rounds"})` };
  if (!last.check.ok) return { ok: false, reason: `the last draft does not pass validate_srs: ${last.check.errors.slice(0, 5).join("; ")}` };
  if (last.scores.length === 0) return { ok: false, reason: `the last draft was not scored (${result.reason ?? result.status})` };
  return { ok: true, commit: last.work };
}
