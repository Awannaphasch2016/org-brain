// CD-039: the permission catalogue. The one place that says which actions
// exist, what each is for, and which roles may do it. A new feature that
// needs a permission adds one entry here and asks lib/authorize.mjs; nothing
// else decides who may do what. This file imports nothing.
//
// Roles and where they are held (lib/platform-schema.mjs role_assignments):
//   platform_owner    platform      runs the platform itself
//   known_verdict_confirmer platform confirms the known verdicts of calibration items (CD-058)
//   org_admin         organization  manages one organisation and all its projects
//   org_pm            organization  the earlier "project manager"; replaced by the PM role (plan #347) and no longer checked
//   org_member        organization  belongs to the organisation and can be put on its projects
//   project_member    project       works in one project's thread (CD-045)
//   project_approver  project       decides gates of one project
//   project_viewer    project       reads one project
// Plan #347: apart from these, every member has one role of their own (PM,
// SA, AE or Dev: lib/job-roles.mjs). An entry with `roleAction: true` is an
// action a role's definition can hold, so that role may do it as well.
// A role applies only in the scope it was granted in. Platform owner grants
// nothing inside an organisation; admin of one organisation grants nothing in
// another.

export const ROLES = Object.freeze({
  platform_owner: Object.freeze({ scope: "platform", title: "Platform owner" }),
  // CD-058 (owner, 20 Dec 2026): a person the owner names to confirm the
  // known verdicts of the grader calibration's items in the owner's place.
  known_verdict_confirmer: Object.freeze({ scope: "platform", title: "Known verdict confirmer" }),
  org_admin: Object.freeze({ scope: "organization", title: "Organisation admin" }),
  org_pm: Object.freeze({ scope: "organization", title: "Project manager" }),
  org_member: Object.freeze({ scope: "organization", title: "Organisation member" }),
  project_member: Object.freeze({ scope: "project", title: "Project member" }),
  project_approver: Object.freeze({ scope: "project", title: "Project approver" }),
  project_viewer: Object.freeze({ scope: "project", title: "Project viewer" }),
});

// action -> { scope, roles, what }. scope: where the action happens.
// CD-045: the three gate decisions are made by the people named for the
// phase whose role is eligible (lib/authorize.mjs); the roles listed for them
// here decide nothing (CD-049, owner, 19 Dec 2026: no switch hands gates to admins).
export const PERMISSIONS = Object.freeze({
  "project.create": Object.freeze({ scope: "organization", roles: [], roleAction: true, what: "Start a new project from the organisation's channel" }),
  "project.read": Object.freeze({ scope: "project", roles: ["org_admin", "project_member", "project_viewer"], what: "Read a project's documents and status" }),
  "thread.reply": Object.freeze({ scope: "project", roles: ["org_admin", "project_member"], what: "Answer an agent or give it an instruction in a project's thread" }),
  "project.manage_access": Object.freeze({ scope: "project", roles: ["org_admin"], roleAction: true, what: "Change a project's members and who may approve each of its steps (with a role that includes it: only on projects the person is a member of)" }),
  "phase.approve": Object.freeze({ scope: "project", roles: ["org_admin"], what: "Approve a workflow phase at its gate" }),
  "phase.reject": Object.freeze({ scope: "project", roles: ["org_admin"], what: "Reject a workflow phase at its gate" }),
  "phase.request_revision": Object.freeze({ scope: "project", roles: ["org_admin"], what: "Send a phase back to its agent with instructions" }),
  // Owner, 2026-12-14: Start the design again, under a UI/UX design run that
  // stopped. Anyone who may reply in the project's thread may press it; an
  // AI agent may, when a grant gives it (lib/agent-delegation.mjs).
  "design.restart": Object.freeze({ scope: "project", roles: ["org_admin", "project_member"], what: "Start a stopped UI/UX design run again" }),
  // Owner, 2026-12-15: Check now and Try again on a project's run, which a
  // person presses in the thread (thread.reply covers them there). Named so
  // that a grant can give them to a delegate agent (lib/agent-delegation.mjs).
  "run.check": Object.freeze({ scope: "project", roles: ["org_admin", "project_member"], what: "Check whether a project's run is still working (Check now)" }),
  "run.retry": Object.freeze({ scope: "project", roles: ["org_admin", "project_member"], what: "Start a project's stopped run again (Try again)" }),
  "run.answer": Object.freeze({ scope: "project", roles: ["org_admin", "project_member"], what: "Answer a phase agent's question by choosing one of its choices" }),
  "debug.start": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Start a debug run from an existing project" }),
  "knowledge.read": Object.freeze({ scope: "organization", roles: ["org_admin", "org_pm", "org_member"], what: "Let an agent read the organisation's knowledge sources for this person's request" }),
  "org.manage_members": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Add or remove members and their roles" }),
  "org.manage_roles": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Change a member's role, and what a role is eligible for" }),
  // Owner, 2026-12-13: register an AI agent and give it some of one's own
  // gate decisions (lib/agent-delegation.mjs). Only a person does this; an
  // agent is never allowed it (lib/authorize.mjs).
  "agent.manage": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Manage every AI agent of the organisation: see them, issue keys, disable them, take back grants" }),
  // Owner, 2026-12-14 (option B): any member may register their own AI agents
  // and give them some of their own gate decisions. Each use is checked
  // against what that person may decide at that moment (lib/authorize.mjs).
  "agent.own": Object.freeze({ scope: "organization", roles: ["org_admin", "org_pm", "org_member"], what: "Register one's own AI agents and delegate to them some of one's own gate decisions" }),
  // Owner, 19 Dec 2026: the organisation's stop switch for delegate agents
  // (lib/delegation-controls.mjs). It only takes authority away: while it is
  // on, no delegate agent of the organisation may act; people are unaffected.
  "agent.pause": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Pause and resume every delegate agent of the organisation, and pause any delegate agent, creator or project of it" }),
  // CD-053 (owner, 19 Dec 2026, W2-7): a member pauses and resumes their own delegate
  // agents: one of them, one of them on a project, or all of them
  // (lib/delegation-controls.mjs). A pause keeps the keys and grants.
  "agent.pause_own": Object.freeze({ scope: "organization", roles: ["org_admin", "org_pm", "org_member"], what: "Pause and resume one's own delegate agents, everywhere or on one project" }),
  "org.manage_integrations": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Connect or change GitHub, Slack, hosting, and knowledge sources" }),
  "platform.approve_installation": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Approve a Slack workspace that installed the app and choose its organisation" }),
  "platform.manage_organizations": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Create an organisation and name its first admin" }),
  // Owner, 2026-12-15 (org-brain#584): the Report page covers the whole
  // company: goals, what waits for the owner, and every organisation's spend.
  "platform.read_report": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Read the Report page: goals, what waits for the owner, and model spend across all organisations" }),
  // Owner, 2026-12-17 (first release, Step 3): a message the owner sends a
  // platform agent from the web counts as the owner's own words, as if typed in
  // that agent's session. It is never a gate decision (lib/gate-actions.mjs).
  "platform.message_agents": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Send a platform agent a message from the web, which the agent takes as the owner's own words" }),
  // Owner, 2026-12-17 (first release, Step 4): the owner checks the evidence
  // of their goals: verified or rejected, with a note.
  "platform.judge_evidence": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Verify or reject the evidence of the owner's goals" }),
  // Owner, 19 Dec 2026: the platform owner may also pause and resume the
  // delegate agents of any organisation (a platform role grants nothing
  // inside an organisation, so it is its own entry).
  "platform.pause_delegation": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Pause and resume the delegate agents of any organisation" }),
  // CD-058 (owner, 20 Dec 2026): confirm the known verdict of a calibration
  // item, the verdict a grader must give it to be calibrated
  // (lib/known-verdicts.mjs). The owner, or a person the owner gives the
  // known_verdict_confirmer role. A delegate agent cannot be given a platform
  // action today, so its verdicts are recorded and compared, never counted.
  "platform.confirm_known_verdict": Object.freeze({ scope: "platform", roles: ["platform_owner", "known_verdict_confirmer"], what: "Confirm the known verdict of a grader calibration item" }),
  "platform.view_spend": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "See what the company pays each vendor (the Spend page)" }),
  // Ivy, 18 Dec 2026 (Agent Playground, recruited with the owner's approval):
  // running a phase agent's writer/verifier pair alone spends model credit,
  // within the playground's own cap (lib/agent-playground.mjs CAP_USD).
  "platform.run_playground": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Run a phase agent's subagents alone in the Agent Playground, within its spending cap" }),
  // Plan W2-5: the guarded writes of the command layer (lib/commands/, the
  // ob command line). A platform agent runs them for a person, and each is
  // allowed only when that person may take it themselves (mayDecide).
  "platform.add_model_price": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Add a model price (a new record; a price is never changed or deleted)" }),
  "platform.record_experiment": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Record an experiment in the experiments database" }),
  // CD-061: workflow findings are recorded and given a new state only through
  // `ob findings` (lib/commands/findings.mjs).
  "platform.record_finding": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Record a workflow finding, or give one a new disposition or status (a new record; nothing is changed or deleted)" }),
  // CD-071: decisions are imported into the database only through
  // `ob decisions import | add | revise | supersede` (lib/commands/decisions.mjs).
  "platform.record_decision": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Record the company's decisions in the database: import, add, revise or supersede one (a new version; nothing is changed or deleted)" }),
  // CD-081 (owner, 23 Dec 2026): the journal platform agents keep as they work is
  // written only through `ob journal add | import` (lib/commands/journal.mjs).
  "platform.write_journal": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Write a journal entry as a platform agent (a new record; an entry is never changed or deleted)" }),
  "platform.retire_model_price": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Retire a model's price, so the model is not called until a newer price is added" }),
});

// The gate's three decisions, as actions.
export const GATE_ACTIONS = Object.freeze({ approve: "phase.approve", reject: "phase.reject", "reject-draft": "phase.reject", revise: "phase.request_revision" });

export function isAction(action) {
  return typeof action === "string" && Object.hasOwn(PERMISSIONS, action);
}
