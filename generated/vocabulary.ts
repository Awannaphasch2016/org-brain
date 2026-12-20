// Generated from org-brain lib/vocabulary.mjs. Do not edit by hand.

/** A gate card's state (gate_cards.state). */
export type GateCardState = "open" | "decided" | "replaced" | "unknown";
export const GATE_CARD_STATE_VALUES = ["open","decided","replaced","unknown"] as const;

/** What a person or delegate agent does on a gate card. reject-draft exists on the project plan only. */
export type GateAction = "approve" | "revise" | "reject" | "reject-draft" | "unknown";
export const GATE_ACTION_VALUES = ["approve","revise","reject","reject-draft","unknown"] as const;

/** A decided gate card's decision as stored (gate_cards.decision; empty while open). Mixed tense is historical: revise and reject-draft are action words. */
export type GateDecision = "approved" | "rejected" | "revise" | "reject-draft" | "unknown";
export const GATE_DECISION_VALUES = ["approved","rejected","revise","reject-draft","unknown"] as const;

/** A project's status in the web API's project list. */
export type WebProjectStatus = "running" | "in_review" | "unknown";
export const WEB_PROJECT_STATUS_VALUES = ["running","in_review","unknown"] as const;

/** One step's state in the web API's project view. */
export type WebStepState = "waiting" | "active" | "in_review" | "recording" | "approved" | "needs_review" | "rejected" | "unknown";
export const WEB_STEP_STATE_VALUES = ["waiting","active","in_review","recording","approved","needs_review","rejected","unknown"] as const;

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

/** An action a person may delegate to a delegate agent (agent_grants.actions). Each is named: "Select all" ticks every one the person may delegate (owner, 2026-12-19). */
export type GrantAction = "phase.approve" | "phase.reject" | "phase.request_revision" | "design.restart" | "run.check" | "run.retry" | "run.answer" | "project.create" | "unknown";
export const GRANT_ACTION_VALUES = ["phase.approve","phase.reject","phase.request_revision","design.restart","run.check","run.retry","run.answer","project.create","unknown"] as const;

/** Why a run or loop stopped (foundations F5). Ending is not finishing: only `verified` means done. */
export type StopReason = "verified" | "cannot_judge" | "blocked" | "needs_decision" | "needs_answer" | "regressed" | "oscillating" | "stagnated" | "budget_exhausted" | "incomplete" | "interrupted" | "outdated" | "unknown";
export const STOP_REASON_VALUES = ["verified","cannot_judge","blocked","needs_decision","needs_answer","regressed","oscillating","stagnated","budget_exhausted","incomplete","interrupted","outdated","unknown"] as const;

/** A non-claimant's verdict on evidence (foundations F1). */
export type Judgment = "pass" | "fail" | "not_addressed" | "input_missing" | "input_pending" | "cannot_judge" | "unknown";
export const JUDGMENT_VALUES = ["pass","fail","not_addressed","input_missing","input_pending","cannot_judge","unknown"] as const;
