// CD-046 (plan #347, owner, 2026-12-06): every member of an organisation has one
// role: PM, SA, AE or Dev. The organisation says, per role, which approval
// steps it is eligible for and which actions it can take. On a project, a
// person approves a step only when their role is eligible for it AND the
// step was allowed for them there (lib/authorize.mjs). The role is the limit
// of what can be allowed, also for the PM.
//
// This file holds the roles, their starting definitions, and the reading of
// a definition an organisation changed. It talks to no service.
import { ALL_STEPS, groupOf, PHASES, SETUP_STAGE } from "./phases.mjs";

// key: what is stored, never renamed. title: what people read.
export const JOB_ROLES = Object.freeze({
  pm: Object.freeze({ key: "pm", title: "PM" }),
  sa: Object.freeze({ key: "sa", title: "SA" }),
  ae: Object.freeze({ key: "ae", title: "AE" }),
  dev: Object.freeze({ key: "dev", title: "Dev" }),
});
export const JOB_ROLE_KEYS = Object.freeze(Object.keys(JOB_ROLES));

export function isJobRole(role) {
  return typeof role === "string" && Object.hasOwn(JOB_ROLES, role);
}

export function jobRoleTitle(role) {
  return JOB_ROLES[role]?.title ?? null;
}

// The role a person typed ("PM", "dev"), as its key, or null.
export function jobRoleFrom(word) {
  const key = String(word ?? "").trim().toLowerCase();
  return isJobRole(key) ? key : null;
}

// The actions a role definition can hold (lib/permissions.mjs names them).
// Adding people, changing roles and checking connections are not here: they
// belong to organisation admins and are not part of a role.
export const ROLE_ACTIONS = Object.freeze({
  "project.create": "Start a project",
  "project.manage_access": "Edit the approvals of projects they are on",
});

// Steps only the PM can be allowed to approve. No definition can give them
// to another role.
export const PM_ONLY_STAGES = Object.freeze(["closure"]);

// Every step a definition can name: the phases' gate stages. Setup is not
// one: nobody approves it (owner, 2026-12-06).
export function knownStages() {
  return ALL_STEPS.map((phase) => phase.stage);
}

const inGroups = (stage, groups) => groups.includes(groupOf(stage));

// The definitions an organisation starts with (owner, 2026-12-06):
//   PM   every step
//   SA   every step except Implementation, Testing and Closure
//   AE   as SA, without Architecture
//   Dev  UI/UX design, then Implementation through Release
function startingStages(role) {
  const stages = knownStages();
  if (role === "pm") return stages;
  if (role === "sa") return stages.filter((stage) => !inGroups(stage, ["Implementation", "Testing", "Closure"]));
  if (role === "ae") return stages.filter((stage) => stage !== "architecture" && !inGroups(stage, ["Implementation", "Testing", "Closure"]));
  if (role === "dev") return stages.filter((stage) => stage === "uiux" || inGroups(stage, ["Implementation", "Testing", "Acceptance", "Release"]));
  return [];
}

export function startingDefinition(role) {
  if (!isJobRole(role)) return null;
  return { role, stages: startingStages(role), actions: role === "pm" ? Object.keys(ROLE_ACTIONS) : [] };
}

// A definition as it may be stored: only known steps and actions, and never a
// PM-only step for another role.
export function cleanDefinition(role, { stages = [], actions = [] } = {}) {
  if (!isJobRole(role)) throw new Error(`"${role}" is not a role`);
  const known = knownStages();
  return {
    role,
    stages: known.filter((stage) => stages.includes(stage) && (role === "pm" || !PM_ONLY_STAGES.includes(stage))),
    actions: Object.keys(ROLE_ACTIONS).filter((action) => actions.includes(action)),
  };
}

// The definition in force for a role. changed: { role: { stages, actions } }
// as an organisation stored them (lib/platform-store.mjs roleDefinitions); a
// role it never changed has its starting definition.
export function definitionOf(changed, role) {
  if (!isJobRole(role)) return null;
  const stored = changed?.[role];
  return stored ? cleanDefinition(role, stored) : startingDefinition(role);
}

// Whether a role is eligible to approve a step. The setup card of a project
// made before Setup stopped needing approval follows the first step.
export function eligibleFor(changed, role, stage) {
  return definitionOf(changed, role)?.stages.includes(stage === SETUP_STAGE ? PHASES[0].stage : stage) === true;
}

// Whether a role can take an action.
export function roleCan(changed, role, action) {
  return definitionOf(changed, role)?.actions.includes(action) === true;
}

// Why a role cannot be allowed a step: "pm-only", "not-eligible", "no-role",
// or null when it can.
export function ineligibility(changed, role, stage) {
  if (!isJobRole(role)) return "no-role";
  if (eligibleFor(changed, role, stage)) return null;
  return PM_ONLY_STAGES.includes(stage) ? "pm-only" : "not-eligible";
}
