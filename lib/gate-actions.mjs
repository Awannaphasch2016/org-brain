// W2-2: who decides without the platform's database is one named branch of
// mayDecide (lib/authority.mjs); this file only re-exports it.
import { noDatabaseDeciders, OWNER_SLACK_ID } from "./authority.mjs";

export const DEFAULT_GATE_APPROVER_SLACK_ID = OWNER_SLACK_ID;

export const GATE_ACTIONS = ["approve", "reject", "revise"];

export const ACTION_LABELS = {
  approve: "Approve",
  reject: "Reject",
  revise: "Request revision",
  "reject-draft": "Reject draft",
};

export const HUMAN_GATE_ACTIONS = {
  setup: ["approve", "reject"],
  tor: ["approve", "reject", "revise"],
  srs: ["approve", "reject", "revise"],
  uiux: ["approve", "reject", "revise"],
  "uiux-baseline": [],
  architecture: ["approve", "reject", "revise"],
  planning: ["approve", "reject", "revise"],
  "planning-baseline": [],
  implementation: ["approve", "reject", "revise"],
  "implementation-baseline": [],
  testing: ["approve", "reject", "revise"],
  "testing-baseline": [],
  uat: ["approve", "reject", "revise"],
  "uat-baseline": [],
  release: ["approve", "reject", "revise"],
  "release-baseline": [],
  closure: ["approve", "reject", "revise"],
  "closure-baseline": [],
  "tor-baseline": [],
  "srs-baseline": [],
  "architecture-baseline": [],
  "project-plan": ["approve", "revise", "reject-draft"],
  "project-plan-baseline": [],
};

const INFO_STAGES = new Set(["approved", "rejected", "hash-mismatch"]);

export const RECORDING_STAGES = new Set(["uiux-baseline", "tor-baseline", "srs-baseline", "architecture-baseline", "project-plan-baseline", "planning-baseline", "implementation-baseline", "testing-baseline", "uat-baseline", "release-baseline", "closure-baseline"]);

// Who decides a gate when the platform's database is not connected: the
// owner alone. With the database, a gate is decided by the people named for
// the phase whose role is eligible (lib/authorize.mjs, CD-045, plan #347);
// nobody else, and nobody when nobody is named. FACTORY_GATE_APPROVER_IDS
// cannot widen either list (lib/authority.mjs decideWithoutDatabase).
export function gateApproverIds(_env = process.env) {
  return noDatabaseDeciders();
}

export function gateDenyIds(env = process.env) {
  const raw = env.FACTORY_GATE_DENY_SLACK_IDS;
  if (typeof raw !== "string" || !raw.trim()) return [];
  return raw.split(",").map((item) => item.trim()).filter(Boolean);
}

export function actionsForStage(stage, state) {
  if (state !== "open") return [];
  if (INFO_STAGES.has(stage)) return [];
  // Own stages only: "constructor" is a property of every object, not a stage.
  return Object.hasOwn(HUMAN_GATE_ACTIONS, stage) ? [...HUMAN_GATE_ACTIONS[stage]] : [];
}

export function actionNeedsReason(action) {
  return action === "reject" || action === "revise" || action === "reject-draft";
}

export function stageIsKnown(stage) {
  return Object.hasOwn(HUMAN_GATE_ACTIONS, stage) || INFO_STAGES.has(stage);
}
