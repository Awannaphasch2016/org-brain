// The closed sets of words Org Brain uses for status, decisions and outcomes.
//
// One source (foundations F3, F11): a status word is a contract. Code, the
// database's CHECK lists and Org Brain UI take these sets from here, and each
// set has `unknown`, so a value nobody recognises is shown and stored as
// unknown, never as a success-like guess (F2).
//
// Sets in two groups:
//   - WIRE: the words in use today, exactly as stored or sent. A drift test
//     (tests/vocabulary.test.mjs) checks each against platform-schema.mjs.
//   - TARGET: the closed sets the foundations plan introduces (run outcome,
//     judgment). The run record (runs, W1-5) stores stopReason and judgment.
//     Effect state moved to WIRE with the acted-for record (W1-3, 19 Dec
//     2026); obligation state, kind and discharger with the obligations
//     (W1-4, 19 Dec 2026).
// GLOSSARY.md defines the nouns; this file defines the values.

export const UNKNOWN = "unknown";

const closed = (description, values) => {
  if (values.includes(UNKNOWN)) throw new Error(`vocabulary: list "${UNKNOWN}" only through closed(): ${description}`);
  return Object.freeze({ description, values: Object.freeze([...values, UNKNOWN]) });
};

export const VOCABULARY = Object.freeze({
  // ---- WIRE --------------------------------------------------------------
  gateCardState: closed("A gate card's state (gate_cards.state).", ["open", "decided", "replaced"]),
  gateAction: closed("What a person or delegate agent does on a gate card. reject-draft exists on the project plan only.", ["approve", "revise", "reject", "reject-draft"]),
  gateDecision: closed("A decided gate card's decision as stored (gate_cards.decision; empty while open). Mixed tense is historical: revise and reject-draft are action words.", ["approved", "rejected", "revise", "reject-draft"]),
  previewAccess: closed("Whether a Vercel project's previews open without a Vercel sign-in, as karant.ai left it when it set up or found the project (ensureVercelProject in lib/vercel-previews.mjs): already public, switched to public, or the switch failed.", ["public", "made-public", "failed"]),
  webProjectStatus: closed("A project's status in the web API's project list.", ["running", "in_review"]),
  webStepState: closed("One step's state in the web API's project view. recording_blocked: the approval could not be recorded (lib/web-api.mjs).", ["waiting", "active", "in_review", "recording", "recording_blocked", "approved", "needs_review", "rejected"]),
  stepRunStatus: closed("A phase agent run's lifecycle status (step_runs.status).", ["started", "inputs-read", "questions", "reported", "handed-over", "failed", "timed-out", "not-started", "disconnected", "replaced", "over-budget"]),
  designRunStatus: closed("A design run's lifecycle status (design_runs.status).", ["started", "inputs-read", "reported", "failed", "timed-out", "not-started", "disconnected", "over-budget"]),
  jobRole: closed("A member's job role on a project, lowercase on the wire.", ["pm", "sa", "ae", "dev"]),
  // Owner, 19 Dec 2026 (W1-3): the acted-for record (acted_for_records, lib/acted-for.mjs).
  actedForKind: closed("An acted-for record's kind: the controlled action itself, or an effect of it that completed later (acted_for_records.kind).", ["decision", "effect"]),
  actorKind: closed("Who acted in an acted-for record: a person, a delegate agent with its key, or a platform agent by name through a command (acted_for_records.actor_kind).", ["person", "delegate_agent", "platform_agent"]),
  actedForChannel: closed("Where the action came from (acted_for_records.channel); cli is the ob command line.", ["web", "slack", "agent-api", "cli"]),
  actedForAuthority: closed("On what authority: the person's own right, a grant, or none found (a refusal) (acted_for_records.authority).", ["own_right", "grant", "none"]),
  actedForOutcome: closed("Whether karant.ai allowed the action or refused it (acted_for_records.outcome).", ["allowed", "refused"]),
  effectState: closed("Whether something the platform did because of a decision actually happened (acted_for_records.effect_state).", ["pending", "confirmed", "failed"]),
  // W1-5 (19 Dec 2026): the run record (runs, lib/run-outcome.mjs).
  runKind: closed("Which kind of run a runs row is: a step run of the step runner, or a design run of the designer (runs.kind).", ["step", "design"]),
  runStatus: closed("Whether a run is still going or has stopped; why it stopped is its stop reason (runs.status).", ["running", "stopped"]),
  // W1-4 (owner-approved plan, 19 Dec 2026): obligations (lib/obligations.mjs, migration 040).
  obligationKind: closed("What an obligation asks for (obligations.kind): a check the platform runs, an answer to a question, a person's decision, a confirmation that an effect happened, or a piece of evidence.", ["check", "answer", "decision", "confirmation", "evidence"]),
  dischargerKind: closed("Who may discharge an obligation (obligations.discharger_kind).", ["person", "delegate_agent", "platform", "phase_agent"]),
  obligationState: closed("Where an obligation stands (obligations.state, the projection of obligation_events.state).", ["open", "discharged", "expired", "waived"]),
  // Goals and their evidence (lib/web-goals.mjs; GLOSSARY.md "Goal", "Evidence").
  goalKind: closed("What kind of thing a goal wants to be true (goals.kind).", ["capability", "deliverable", "outcome"]),
  evidenceType: closed("What kind of fact a piece of evidence is (goal_evidence.type).", ["run_result", "artifact", "human_judgment"]),
  evidenceState: closed("Where a piece of evidence stands: nothing produced, produced and not yet checked, or the owner's newest judgment (evidenceState in lib/web-goals.mjs).", ["nothing_yet", "produced", "verified", "rejected"]),
  experimentValidity: closed("Whether an experiment, or one arm, was run correctly (experiment_validity_events.verdict, CD-064). Separate from what it showed: a negative or inconclusive result from a correct run is valid.", ["valid", "invalid"]),
  experimentInvalidReason: closed("What was wrong with an invalid experiment (experiment_validity_events.reason_kind, CD-064).", ["setup", "methodology", "measurement", "data", "analysis"]),
  // CD-071 (owner, 21 Dec 2026): the company's decisions in the database (lib/decisions.mjs).
  decisionStatus: closed("A company decision's status (decision_versions.status, the decision file's status). A superseded decision names the decision that replaced it.", ["proposed", "approved", "superseded"]),
  grantAction: closed("An action a person may delegate to a delegate agent (agent_grants.actions). Each is named: \"Select all\" ticks every one the person may delegate (owner, 2026-12-19).", ["phase.approve", "phase.reject", "phase.request_revision", "design.restart", "run.check", "run.retry", "run.answer", "project.create"]),

  // ---- TARGET ------------------------------------------------------------
  stopReason: closed("Why a run or loop stopped (foundations F5). Ending is not finishing: only `verified` means done.", [
    "verified",
    "cannot_judge",
    "blocked",
    "needs_decision",
    "needs_answer",
    "regressed",
    "oscillating",
    "stagnated",
    "budget_exhausted",
    "incomplete",
    "interrupted",
    "outdated",
  ]),
  judgment: closed("A non-claimant's verdict on evidence (foundations F1).", ["pass", "fail", "not_addressed", "input_missing", "input_pending", "cannot_judge"]),
});

/** The values of a set, `unknown` last. */
export function valuesOf(name) {
  const set = VOCABULARY[name];
  if (!set) throw new Error(`vocabulary: no set named ${name}`);
  return set.values;
}

/** The value if the set has it, else `unknown`. Never a guess. */
export function parseWord(name, value) {
  return typeof value === "string" && valuesOf(name).includes(value) ? value : UNKNOWN;
}

/** True when the set has the value (unknown included). */
export function isWord(name, value) {
  return typeof value === "string" && valuesOf(name).includes(value);
}

const pascal = (name) => name[0].toUpperCase() + name.slice(1);
const constant = (name) => `${name.replace(/([a-z])([A-Z])/g, "$1_$2").toUpperCase()}_VALUES`;

/** TypeScript source for Org Brain UI: one union type and one value list per
 * set, the whole vocabulary, and parseWord/isWord with the same rules as here.
 * The file's header is added by lib/vocabulary-file.mjs (this file imports
 * nothing, so a workflow tool body can use it). */
export function vocabularyTypeScript() {
  const lines = [];
  for (const [name, set] of Object.entries(VOCABULARY)) {
    lines.push(`/** ${set.description} */`);
    lines.push(`export type ${pascal(name)} = ${set.values.map((value) => JSON.stringify(value)).join(" | ")};`);
    lines.push(`export const ${constant(name)} = ${JSON.stringify(set.values)} as const;`);
    lines.push("");
  }
  lines.push(
    `export const UNKNOWN = ${JSON.stringify(UNKNOWN)};`,
    "",
    "/** Every closed set, by name. */",
    "export const VOCABULARY = {",
    ...Object.keys(VOCABULARY).map((name) => `  ${name}: ${constant(name)},`),
    "} as const;",
    "",
    "export type VocabularyName = keyof typeof VOCABULARY;",
    "export type WordOf<N extends VocabularyName> = (typeof VOCABULARY)[N][number];",
    "",
    "/** True when the set has the value (unknown included). */",
    "export function isWord<N extends VocabularyName>(name: N, value: unknown): value is WordOf<N> {",
    "  return typeof value === \"string\" && (VOCABULARY[name] as readonly string[]).includes(value);",
    "}",
    "",
    "/** The value if the set has it, else \"unknown\". Never a guess. */",
    "export function parseWord<N extends VocabularyName>(name: N, value: unknown): WordOf<N> {",
    "  return isWord(name, value) ? value : (UNKNOWN as WordOf<N>);",
    "}",
    "",
  );
  return lines.join("\n");
}
