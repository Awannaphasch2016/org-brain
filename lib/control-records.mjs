// Owner, 19 Dec 2026 (pilot): one control record per controlled action. A
// control record describes one action in four parts that only make sense
// together (a tuple, not layers):
//
//   authority       which permission (lib/permissions.mjs), whether a person
//                   may give it to a delegate agent, and the limits on that.
//                   Who holds the permission is read from the catalogue
//                   (holdersOf below), never copied here.
//   responsibility  who answers for the action (the person of record, even
//                   when a delegate agent acts), and who produced the work
//                   the action is about, where there is such work.
//   access          what the actor needs to take the action: what it reads
//                   and the karant.ai API route(s) it sends it through. A
//                   delegate agent holds no tool that has the effect itself.
//   execution       what karant.ai does as a result, which code does it, and
//                   the guard that code checks before it acts.
//
// Owner, 19 Dec 2026 (W1-3): a control record describes a KIND of action.
// Each time one is taken, karant.ai writes an acted-for record (lib/acted-for
// .mjs, acted_for_records): the same four parts filled in with values, plus
// who acted for whom. `occurrence` says what every acted-for record of the
// action must carry; recordActedFor reads it and refuses to write a record
// that misses a value, and the action is then refused (fail closed).
//
// The pilot covers the actions a delegate agent can be given. The code reads
// these fields: DELEGABLE_ACTIONS and the setup action (lib/agent-delegation
// .mjs), the delegable options and grants (the same file), the check at each
// use (lib/delegation-controls.mjs agentAuthority) and lib/authorize.mjs all
// come from here; tests/control-records.test.mjs checks the rules that join
// the four parts on every record.
//
// This file imports only the permission catalogue.
import { GATE_ACTIONS, PERMISSIONS } from "./permissions.mjs";

const freeze = (value) => {
  if (value && typeof value === "object") {
    for (const inner of Object.values(value)) freeze(inner);
    Object.freeze(value);
  }
  return value;
};

// The person who gave the grant: a delegate agent's action counts as theirs.
export const PERSON_OF_RECORD = "grantor";
// What a delegate agent sends its action through: karant.ai, never a tool
// that has the effect itself (merging, closing, starting a run).
export const EXECUTED_BY = "karant.ai";

// What every acted-for record carries (lib/acted-for.mjs): the control
// record's key, the organisation, who acted and through which channel, for
// whom, on what authority, what it was about, what karant.ai did, and the
// outcome. subject: the values the record's subject must name. A delegate
// agent gives its reason with every gate decision (owner, 19 Dec 2026); a
// person's typed reason is not kept (lib/gate-decision-audit.mjs).
export const OCCURRENCE_CARRIES = Object.freeze(["action", "org", "actor", "channel", "forWhom", "authority", "subject", "execution", "outcome"]);
const occurrence = (subject, reasonRequiredFor = []) => ({ carries: [...OCCURRENCE_CARRIES], subject, reasonRequiredFor });

// Shared parts of the three gate decisions.
const gateDecision = (permission, effect, code, guard, precondition) => ({
  authority: { permission, delegable: true, limits: { personOnlySteps: true, onlyNewProjects: false } },
  responsibility: {
    personOfRecord: PERSON_OF_RECORD,
    producedBy: "the phase agent of the card's step",
    // A phase agent never decides the gate of its own work. Enforced by
    // keeping delegate agent keys out of every phase agent run
    // (tests/control-records.test.mjs); see docs/agent-delegation.md for the limits.
    deciderIsNotProducer: true,
  },
  access: {
    needs: ["read the card's evidence: its pull request at the card's commit and its Slack card", "send the decision, with its reason, through the karant.ai API"],
    routes: ["GET /web/agent/me", "POST /web/agent/projects/:project/cards/:cardId/decision"],
    effectTools: [],
  },
  execution: { by: EXECUTED_BY, effect, code, guard, precondition },
  occurrence: occurrence(["card", "step"], ["delegate_agent"]),
});

export const CONTROL_RECORDS = freeze({
  "phase.approve": gateDecision(
    "phase.approve",
    "the step's pull request is merged with the GitHub App, and the next step starts",
    "lib/slack-gate.mjs recordDecision, lib/github.mjs mergeApprovedPullRequest",
    { module: "./github.mjs", name: "assertMergeAuthorized" },
    "a verified gate decision for that pull request at its head commit; the delegation is checked again right before the decision is written and again before the merge",
  ),
  "phase.reject": gateDecision(
    "phase.reject",
    "the step's pull request is closed with the GitHub App",
    "lib/slack-gate.mjs recordDecision, lib/github.mjs closePullRequest",
    { module: "./delegation-controls.mjs", name: "agentAuthority" },
    "the delegation is checked again right before the decision is written",
  ),
  "phase.request_revision": gateDecision(
    "phase.request_revision",
    "the decision is written on the pull request and the phase agent of the step revises its work",
    "lib/slack-gate.mjs recordDecision",
    { module: "./delegation-controls.mjs", name: "agentAuthority" },
    "the delegation is checked again right before the decision is written",
  ),
  "design.restart": {
    authority: { permission: "design.restart", delegable: true, limits: { personOnlySteps: false, onlyNewProjects: false } },
    responsibility: { personOfRecord: PERSON_OF_RECORD, producedBy: "the UI/UX design run that stopped", deciderIsNotProducer: false },
    access: {
      needs: ["read which design runs stopped (GET /web/agent/me designRuns)", "send the restart through the karant.ai API"],
      routes: ["GET /web/agent/me", "POST /web/agent/projects/:project/design-runs/:runId/restart"],
      effectTools: [],
    },
    execution: {
      by: EXECUTED_BY,
      effect: "a new UI/UX design run starts in the stopped run's place",
      code: "lib/design-runs.mjs restartDesignRun",
      guard: { module: "./design-runs.mjs", name: "restartDesignRun" },
      precondition: "the run is the project's newest, it stopped, and no other request started it again first",
    },
    occurrence: occurrence(["designRun"]),
  },
  "run.check": {
    authority: { permission: "run.check", delegable: true, limits: { personOnlySteps: false, onlyNewProjects: false } },
    responsibility: { personOfRecord: PERSON_OF_RECORD, producedBy: "the phase agent run of the step", deciderIsNotProducer: false },
    access: {
      // Owner, 19 Dec 2026: the grant is checked against the step karant.ai
      // reads the run to be on (webRuns.currentStep), not the step named.
      needs: ["send Check now through the karant.ai API; karant.ai reads the step the run is on and checks the grant against it"],
      routes: ["POST /web/agent/projects/:project/runs/check"],
      effectTools: [],
    },
    execution: {
      by: EXECUTED_BY,
      effect: "karant.ai checks whether the run is still working and says so in the thread",
      code: "agents/specification/agent/channels/slack.ts webRuns.check",
      guard: { module: "./gate-lock.mjs", name: "waitingCard" },
      precondition: "no card is waiting for a decision (otherwise 409 card_waiting)",
    },
    occurrence: occurrence(["project"]),
  },
  "run.retry": {
    authority: { permission: "run.retry", delegable: true, limits: { personOnlySteps: false, onlyNewProjects: false } },
    responsibility: { personOfRecord: PERSON_OF_RECORD, producedBy: "the phase agent run of the step", deciderIsNotProducer: false },
    access: {
      // Owner, 19 Dec 2026: the grant is checked against the step karant.ai
      // reads the run to be on (webRuns.currentStep), not the step named.
      needs: ["send Try again through the karant.ai API; karant.ai reads the step the run is on and checks the grant against it"],
      routes: ["POST /web/agent/projects/:project/runs/retry"],
      effectTools: [],
    },
    execution: {
      by: EXECUTED_BY,
      effect: "the stopped run of the step starts again",
      code: "agents/specification/agent/channels/slack.ts webRuns.retry",
      guard: { module: "./gate-lock.mjs", name: "waitingCard" },
      precondition: "no card is waiting for a decision (otherwise 409 card_waiting)",
    },
    occurrence: occurrence(["project"]),
  },
  "run.answer": {
    authority: { permission: "run.answer", delegable: true, limits: { personOnlySteps: false, onlyNewProjects: false } },
    responsibility: {
      personOfRecord: PERSON_OF_RECORD,
      producedBy: "the phase agent of the step, which asked the question",
      // The phase agent that asked does not answer its own question.
      deciderIsNotProducer: true,
    },
    access: {
      needs: ["read the open question and its choices in the project's thread", "send one choice, copied exactly, or a typed answer through the karant.ai API"],
      routes: ["POST /web/agent/projects/:project/runs/answer"],
      effectTools: [],
    },
    execution: {
      by: EXECUTED_BY,
      effect: "the paused phase agent continues with the answer",
      code: "agents/specification/agent/channels/slack.ts webRuns.answer",
      guard: { module: "./phases.mjs", name: "askedByStep" },
      precondition: "an open question of the step the grant was checked for, with that choice",
    },
    occurrence: occurrence(["project"]),
  },
  "project.create": {
    authority: { permission: "project.create", delegable: true, limits: { personOnlySteps: false, onlyNewProjects: true } },
    responsibility: { personOfRecord: PERSON_OF_RECORD, producedBy: null, deciderIsNotProducer: false },
    access: {
      needs: ["the Slack link of a project's setup thread a person started, with its starting input in it", "send the workflow through the karant.ai API"],
      routes: ["POST /web/agent/setups/complete"],
      effectTools: [],
    },
    execution: {
      by: EXECUTED_BY,
      effect: "the setup's presses are made as the person's own, ending with Create, which creates the project and starts its first step",
      code: "agents/specification/agent/channels/slack.ts agentSetup.complete",
      guard: { module: "./project-team.mjs", name: "setupBlocker" },
      precondition: "each press is checked as the person's own; Create is not pressed while the team leaves a step without an approver",
    },
    occurrence: occurrence(["thread"]),
  },
});

export const recordOf = (action) => (Object.hasOwn(CONTROL_RECORDS, action) ? CONTROL_RECORDS[action] : null);
const limit = (action, name) => recordOf(action)?.authority.limits[name] === true;

// Who holds the record's permission, read from the catalogue. A gate
// decision is held by the people named for the step whose role is eligible
// (lib/authorize.mjs); the roles the catalogue lists for it decide nothing.
export function holdersOf(action) {
  const record = recordOf(action);
  const permission = record ? PERMISSIONS[record.authority.permission] : null;
  if (!permission) return null;
  const named = Object.values(GATE_ACTIONS).includes(record.authority.permission);
  return { scope: permission.scope, roles: named ? [] : [...permission.roles], roleAction: permission.roleAction === true, namedForStep: named };
}

// The actions a person may give a delegate agent: authority.delegable.
export const DELEGABLE_ACTIONS = Object.freeze(Object.keys(CONTROL_RECORDS).filter((action) => CONTROL_RECORDS[action].authority.delegable === true));
// Given only on a grant for every new project: the project does not exist yet.
export const isNewProjectsOnly = (action) => limit(action, "onlyNewProjects");
// Refused to a delegate agent on a step decided by a person only.
export const isPersonOnlyLimited = (action) => limit(action, "personOnlySteps");
// Decided by the people named for a step (a gate decision): delegable only
// on a named step, or where the person's role may approve some step.
export const isNamedForStep = (action) => holdersOf(action)?.namedForStep === true;
