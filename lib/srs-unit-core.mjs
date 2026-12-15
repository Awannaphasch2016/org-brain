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

const DECIDER_ID = /^(?:U[A-Z0-9]{6,}|web:[0-9a-f-]{36}:[0-9a-f-]{36})$/;

// Org-brain-ui #122: an approver who answers an open item in a Request
// revision reason has decided it. The unit tells its writer who the approver
// is, so the writer can record that decision in the register (open_items
// resolve) and the next card does not list the item as still open. Nothing
// is said when the approver is not known: the writer then resolves nothing.
export function revisionDecisionLine(approver) {
  return typeof approver === "string" && DECIDER_ID.test(approver)
    ? `The approver who requested it is ${approver}. Where the reason itself decides an item on the open-items register, record that decision with open_items resolve and decidedBy ${approver}, in the reason's own words. Resolve only what the reason decides: if it leaves an item open, or contradicts a decision already recorded, ask.`
    : "";
}

// The unit's input: what the writer is given, which the verifier also reads
// as the ground truth the writer had (lib/intelligent-unit.mjs). requirements:
// the company standard's requirements for the SRS, when the step's harness
// tells its agent them (lib/harness.mjs toldDocument; only once the standard
// is approved): the writer writes the SRS on the agent's behalf.
export function srsUnitInput({ projectId, branch, revisionReason = null, pullNumber = null, requirements = null, approver = null }) {
  return [
    `Project id: ${projectId}.`,
    `Draft branch for submit_srs_draft: ${branch}.`,
    revisionReason ? `The approver requested a revision of the SRS: ${revisionReason}` : "",
    revisionReason ? revisionDecisionLine(approver) : "",
    pullNumber ? `Start from the draft the approver reviewed: call load_previous_draft with pull request ${pullNumber}, then read docs/srs-verification.md for the findings that were still open.` : "",
    requirements ? `\n${String(requirements).trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

// What the verifier reads for a draft: the draft's material and, when the
// step's harness tells its grader the standard's requirements and the writer
// was not given them (the verifier reads the writer's input too), those.
export function srsVerifierMaterial(material, { grader = null, writer = null } = {}) {
  return grader && !writer ? [String(material ?? ""), String(grader).trim()].join("\n\n") : material;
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
