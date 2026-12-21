// Generated from org-brain lib/vocabulary.mjs by `node scripts/generate-vocabulary.mjs`. Do not edit by hand.
// sha256 of everything below this line: 04c69a50816813f8513f9962f69f1e0f74172b48ed92677cf46a97981676e496

/** A gate card's state (gate_cards.state). */
export type GateCardState = "open" | "decided" | "replaced" | "unknown";
export const GATE_CARD_STATE_VALUES = ["open","decided","replaced","unknown"] as const;

/** What a person or delegate agent does on a gate card. reject-draft exists on the project plan only. */
export type GateAction = "approve" | "revise" | "reject" | "reject-draft" | "unknown";
export const GATE_ACTION_VALUES = ["approve","revise","reject","reject-draft","unknown"] as const;

/** A decided gate card's decision as stored (gate_cards.decision; empty while open). Mixed tense is historical: revise and reject-draft are action words. */
export type GateDecision = "approved" | "rejected" | "revise" | "reject-draft" | "unknown";
export const GATE_DECISION_VALUES = ["approved","rejected","revise","reject-draft","unknown"] as const;

/** Whether a Vercel project's previews open without a Vercel sign-in, as karant.ai left it when it set up or found the project (ensureVercelProject in lib/vercel-previews.mjs): already public, switched to public, or the switch failed. */
export type PreviewAccess = "public" | "made-public" | "failed" | "unknown";
export const PREVIEW_ACCESS_VALUES = ["public","made-public","failed","unknown"] as const;

/** A project's status in the web API's project list. */
export type WebProjectStatus = "running" | "in_review" | "unknown";
export const WEB_PROJECT_STATUS_VALUES = ["running","in_review","unknown"] as const;

/** One step's state in the web API's project view. recording_blocked: the approval could not be recorded (lib/web-api.mjs). */
export type WebStepState = "waiting" | "active" | "in_review" | "recording" | "recording_blocked" | "approved" | "needs_review" | "rejected" | "unknown";
export const WEB_STEP_STATE_VALUES = ["waiting","active","in_review","recording","recording_blocked","approved","needs_review","rejected","unknown"] as const;

/** A phase agent run's lifecycle status (step_runs.status). */
export type StepRunStatus = "started" | "inputs-read" | "questions" | "reported" | "handed-over" | "failed" | "timed-out" | "not-started" | "disconnected" | "replaced" | "over-budget" | "unknown";
export const STEP_RUN_STATUS_VALUES = ["started","inputs-read","questions","reported","handed-over","failed","timed-out","not-started","disconnected","replaced","over-budget","unknown"] as const;

/** A design run's lifecycle status (design_runs.status). */
export type DesignRunStatus = "started" | "inputs-read" | "reported" | "failed" | "timed-out" | "not-started" | "disconnected" | "over-budget" | "unknown";
export const DESIGN_RUN_STATUS_VALUES = ["started","inputs-read","reported","failed","timed-out","not-started","disconnected","over-budget","unknown"] as const;

/** A member's job role on a project, lowercase on the wire. */
export type JobRole = "pm" | "sa" | "ae" | "dev" | "unknown";
export const JOB_ROLE_VALUES = ["pm","sa","ae","dev","unknown"] as const;

/** An acted-for record's kind: the controlled action itself, or an effect of it that completed later (acted_for_records.kind). */
export type ActedForKind = "decision" | "effect" | "unknown";
export const ACTED_FOR_KIND_VALUES = ["decision","effect","unknown"] as const;

/** Who acted in an acted-for record: a person, a delegate agent with its key, or a platform agent by name through a command (acted_for_records.actor_kind). */
export type ActorKind = "person" | "delegate_agent" | "platform_agent" | "unknown";
export const ACTOR_KIND_VALUES = ["person","delegate_agent","platform_agent","unknown"] as const;

/** Where the action came from (acted_for_records.channel); cli is the ob command line. */
export type ActedForChannel = "web" | "slack" | "agent-api" | "cli" | "unknown";
export const ACTED_FOR_CHANNEL_VALUES = ["web","slack","agent-api","cli","unknown"] as const;

/** On what authority: the person's own right, a grant, or none found (a refusal) (acted_for_records.authority). */
export type ActedForAuthority = "own_right" | "grant" | "none" | "unknown";
export const ACTED_FOR_AUTHORITY_VALUES = ["own_right","grant","none","unknown"] as const;

/** Whether karant.ai allowed the action or refused it (acted_for_records.outcome). */
export type ActedForOutcome = "allowed" | "refused" | "unknown";
export const ACTED_FOR_OUTCOME_VALUES = ["allowed","refused","unknown"] as const;

/** Whether something the platform did because of a decision actually happened (acted_for_records.effect_state). */
export type EffectState = "pending" | "confirmed" | "failed" | "unknown";
export const EFFECT_STATE_VALUES = ["pending","confirmed","failed","unknown"] as const;

/** Which kind of run a runs row is: a step run of the step runner, or a design run of the designer (runs.kind). */
export type RunKind = "step" | "design" | "unknown";
export const RUN_KIND_VALUES = ["step","design","unknown"] as const;

/** Whether a run is still going or has stopped; why it stopped is its stop reason (runs.status). */
export type RunStatus = "running" | "stopped" | "unknown";
export const RUN_STATUS_VALUES = ["running","stopped","unknown"] as const;

/** What an obligation asks for (obligations.kind): a check the platform runs, an answer to a question, a person's decision, a confirmation that an effect happened, or a piece of evidence. */
export type ObligationKind = "check" | "answer" | "decision" | "confirmation" | "evidence" | "unknown";
export const OBLIGATION_KIND_VALUES = ["check","answer","decision","confirmation","evidence","unknown"] as const;

/** Who may discharge an obligation (obligations.discharger_kind). */
export type DischargerKind = "person" | "delegate_agent" | "platform" | "phase_agent" | "unknown";
export const DISCHARGER_KIND_VALUES = ["person","delegate_agent","platform","phase_agent","unknown"] as const;

/** Where an obligation stands (obligations.state, the projection of obligation_events.state). */
export type ObligationState = "open" | "discharged" | "expired" | "waived" | "unknown";
export const OBLIGATION_STATE_VALUES = ["open","discharged","expired","waived","unknown"] as const;

/** What kind of thing a goal wants to be true (goals.kind). */
export type GoalKind = "capability" | "deliverable" | "outcome" | "unknown";
export const GOAL_KIND_VALUES = ["capability","deliverable","outcome","unknown"] as const;

/** What kind of fact a piece of evidence is (goal_evidence.type). */
export type EvidenceType = "run_result" | "artifact" | "human_judgment" | "unknown";
export const EVIDENCE_TYPE_VALUES = ["run_result","artifact","human_judgment","unknown"] as const;

/** Where a piece of evidence stands: nothing produced, produced and not yet checked, or the owner's newest judgment (evidenceState in lib/web-goals.mjs). */
export type EvidenceState = "nothing_yet" | "produced" | "verified" | "rejected" | "unknown";
export const EVIDENCE_STATE_VALUES = ["nothing_yet","produced","verified","rejected","unknown"] as const;

/** Whether an experiment, or one arm, was run correctly (experiment_validity_events.verdict, CD-064). Separate from what it showed: a negative or inconclusive result from a correct run is valid. */
export type ExperimentValidity = "valid" | "invalid" | "unknown";
export const EXPERIMENT_VALIDITY_VALUES = ["valid","invalid","unknown"] as const;

/** What was wrong with an invalid experiment (experiment_validity_events.reason_kind, CD-064). */
export type ExperimentInvalidReason = "setup" | "methodology" | "measurement" | "data" | "analysis" | "unknown";
export const EXPERIMENT_INVALID_REASON_VALUES = ["setup","methodology","measurement","data","analysis","unknown"] as const;

/** A company decision's status (decision_versions.status, the decision file's status). A superseded decision names the decision that replaced it. */
export type DecisionStatus = "proposed" | "approved" | "superseded" | "unknown";
export const DECISION_STATUS_VALUES = ["proposed","approved","superseded","unknown"] as const;

/** An action a person may delegate to a delegate agent (agent_grants.actions). Each is named: "Select all" ticks every one the person may delegate (owner, 2026-12-19). */
export type GrantAction = "phase.approve" | "phase.reject" | "phase.request_revision" | "design.restart" | "run.check" | "run.retry" | "run.answer" | "project.create" | "unknown";
export const GRANT_ACTION_VALUES = ["phase.approve","phase.reject","phase.request_revision","design.restart","run.check","run.retry","run.answer","project.create","unknown"] as const;

/** Why a run or loop stopped (foundations F5). Ending is not finishing: only `verified` means done. */
export type StopReason = "verified" | "cannot_judge" | "blocked" | "needs_decision" | "needs_answer" | "regressed" | "oscillating" | "stagnated" | "budget_exhausted" | "incomplete" | "interrupted" | "outdated" | "unknown";
export const STOP_REASON_VALUES = ["verified","cannot_judge","blocked","needs_decision","needs_answer","regressed","oscillating","stagnated","budget_exhausted","incomplete","interrupted","outdated","unknown"] as const;

/** A non-claimant's verdict on evidence (foundations F1). */
export type Judgment = "pass" | "fail" | "not_addressed" | "input_missing" | "input_pending" | "cannot_judge" | "unknown";
export const JUDGMENT_VALUES = ["pass","fail","not_addressed","input_missing","input_pending","cannot_judge","unknown"] as const;

export const UNKNOWN = "unknown";

/** Every closed set, by name. */
export const VOCABULARY = {
  gateCardState: GATE_CARD_STATE_VALUES,
  gateAction: GATE_ACTION_VALUES,
  gateDecision: GATE_DECISION_VALUES,
  previewAccess: PREVIEW_ACCESS_VALUES,
  webProjectStatus: WEB_PROJECT_STATUS_VALUES,
  webStepState: WEB_STEP_STATE_VALUES,
  stepRunStatus: STEP_RUN_STATUS_VALUES,
  designRunStatus: DESIGN_RUN_STATUS_VALUES,
  jobRole: JOB_ROLE_VALUES,
  actedForKind: ACTED_FOR_KIND_VALUES,
  actorKind: ACTOR_KIND_VALUES,
  actedForChannel: ACTED_FOR_CHANNEL_VALUES,
  actedForAuthority: ACTED_FOR_AUTHORITY_VALUES,
  actedForOutcome: ACTED_FOR_OUTCOME_VALUES,
  effectState: EFFECT_STATE_VALUES,
  runKind: RUN_KIND_VALUES,
  runStatus: RUN_STATUS_VALUES,
  obligationKind: OBLIGATION_KIND_VALUES,
  dischargerKind: DISCHARGER_KIND_VALUES,
  obligationState: OBLIGATION_STATE_VALUES,
  goalKind: GOAL_KIND_VALUES,
  evidenceType: EVIDENCE_TYPE_VALUES,
  evidenceState: EVIDENCE_STATE_VALUES,
  experimentValidity: EXPERIMENT_VALIDITY_VALUES,
  experimentInvalidReason: EXPERIMENT_INVALID_REASON_VALUES,
  decisionStatus: DECISION_STATUS_VALUES,
  grantAction: GRANT_ACTION_VALUES,
  stopReason: STOP_REASON_VALUES,
  judgment: JUDGMENT_VALUES,
} as const;

export type VocabularyName = keyof typeof VOCABULARY;
export type WordOf<N extends VocabularyName> = (typeof VOCABULARY)[N][number];

/** True when the set has the value (unknown included). */
export function isWord<N extends VocabularyName>(name: N, value: unknown): value is WordOf<N> {
  return typeof value === "string" && (VOCABULARY[name] as readonly string[]).includes(value);
}

/** The value if the set has it, else "unknown". Never a guess. */
export function parseWord<N extends VocabularyName>(name: N, value: unknown): WordOf<N> {
  return isWord(name, value) ? value : (UNKNOWN as WordOf<N>);
}
