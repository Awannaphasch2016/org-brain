// CD-039: the permission catalogue. The one place that says which actions
// exist, what each is for, and which roles may do it. A new feature that
// needs a permission adds one entry here and asks lib/authorize.mjs; nothing
// else decides who may do what. This file imports nothing.
//
// Roles and where they are held (lib/platform-schema.mjs role_assignments):
//   platform_owner    platform      runs the platform itself
//   org_admin         organization  manages one organisation and all its projects
//   org_member        organization  works in one organisation's projects
//   project_approver  project       decides gates of one project
//   project_viewer    project       reads one project
// A role applies only in the scope it was granted in. Platform owner grants
// nothing inside an organisation; admin of one organisation grants nothing in
// another.

export const ROLES = Object.freeze({
  platform_owner: Object.freeze({ scope: "platform", title: "Platform owner" }),
  org_admin: Object.freeze({ scope: "organization", title: "Organisation admin" }),
  org_member: Object.freeze({ scope: "organization", title: "Organisation member" }),
  project_approver: Object.freeze({ scope: "project", title: "Project approver" }),
  project_viewer: Object.freeze({ scope: "project", title: "Project viewer" }),
});

// action -> { scope, roles, what }. scope: where the action happens.
// For "phase.approve" the roles here are who may ever approve; the
// organisation's approval policy then names the one role that does, per
// organisation, project, or phase.
export const PERMISSIONS = Object.freeze({
  "project.create": Object.freeze({ scope: "organization", roles: ["org_admin", "org_member"], what: "Start a new project from the organisation's channel" }),
  "project.read": Object.freeze({ scope: "project", roles: ["org_admin", "org_member", "project_approver", "project_viewer"], what: "Read a project's documents and status" }),
  "thread.reply": Object.freeze({ scope: "project", roles: ["org_admin", "org_member", "project_approver"], what: "Answer an agent or give it an instruction in a project's thread" }),
  "phase.approve": Object.freeze({ scope: "project", roles: ["org_admin", "project_approver"], what: "Approve a workflow phase at its gate" }),
  "phase.reject": Object.freeze({ scope: "project", roles: ["org_admin", "project_approver"], what: "Reject a workflow phase at its gate" }),
  "phase.request_revision": Object.freeze({ scope: "project", roles: ["org_admin", "project_approver"], what: "Send a phase back to its agent with instructions" }),
  "debug.start": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Start a debug run from an existing project" }),
  "knowledge.read": Object.freeze({ scope: "organization", roles: ["org_admin", "org_member", "project_approver"], what: "Let an agent read the organisation's knowledge sources for this person's request" }),
  "org.manage_members": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Add or remove members and their roles" }),
  "org.manage_integrations": Object.freeze({ scope: "organization", roles: ["org_admin"], what: "Connect or change GitHub, Slack, hosting, and knowledge sources" }),
  "platform.approve_installation": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Approve a Slack workspace that installed the app and choose its organisation" }),
  "platform.manage_organizations": Object.freeze({ scope: "platform", roles: ["platform_owner"], what: "Create an organisation and name its first admin" }),
});

// The gate's three decisions, as actions.
export const GATE_ACTIONS = Object.freeze({ approve: "phase.approve", reject: "phase.reject", "reject-draft": "phase.reject", revise: "phase.request_revision" });

export function isAction(action) {
  return typeof action === "string" && Object.hasOwn(PERMISSIONS, action);
}
