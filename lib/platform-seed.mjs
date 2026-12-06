// Applies platform/seed.json to a database: the people, organisations,
// memberships, roles, places, connections, knowledge sources, and projects
// the platform starts with. Every step finds what is already there, so
// applying it again changes nothing.
import { platformStore } from "./platform-store.mjs";
import { approvableStages } from "./workflows.mjs";

export async function applySeed(db, seed) {
  const store = platformStore(db);
  const users = new Map();
  for (const entry of seed.users ?? []) {
    let user = null;
    for (const identity of entry.identities ?? []) user = user ?? (await store.userByIdentity(identity));
    user = user ?? (await store.createUser({ displayName: entry.displayName }));
    for (const identity of entry.identities ?? []) await store.linkIdentity({ userId: user.id, ...identity });
    for (const role of entry.platformRoles ?? []) await store.assignRole({ userId: user.id, role });
    users.set(entry.ref, user);
  }
  for (const entry of seed.organizations ?? []) {
    const org = await store.createOrganization({ key: entry.key, name: entry.name, type: entry.type });
    for (const member of entry.members ?? []) {
      const user = users.get(member.user);
      if (!user) throw new Error(`seed: organisation ${entry.key} names an unknown user ${member.user}`);
      await store.addMember({ orgId: org.id, userId: user.id });
      for (const role of member.roles ?? []) await store.assignRole({ userId: user.id, role, orgId: org.id });
      // Plan #347: the role a member starts with. One that was changed since is kept.
      if (member.jobRole && !(await store.jobRole(org.id, user.id))) await store.setJobRole({ orgId: org.id, userId: user.id, role: member.jobRole });
    }
    if (entry.approval?.approverRole && !(await store.approverRole({ orgId: org.id }))) await store.setApprovalPolicy({ orgId: org.id, approverRole: entry.approval.approverRole });
    for (const place of entry.channels ?? []) await store.connectPlace({ orgId: org.id, kind: place.kind, workspaceId: place.workspaceId, channelId: place.channelId ?? "" });
    for (const integration of entry.integrations ?? []) {
      if (!(await store.integration(org.id, integration.kind))) await store.setIntegration({ orgId: org.id, ...integration });
    }
    for (const source of entry.knowledgeSources ?? []) await store.addKnowledgeSource({ orgId: org.id, ...source });
    for (const entry2 of entry.projects ?? []) {
      const { createdBy = null, members = [], approvers = null, ...fields } = entry2;
      const person = (ref) => {
        const user = users.get(ref);
        if (!user) throw new Error(`seed: project ${entry2.key} names an unknown user ${ref}`);
        return user;
      };
      const project = await store.createProject({ orgId: org.id, ...fields, createdBy: createdBy ? person(createdBy).id : null });
      // CD-045: who started it, who works in it, and who decides each phase.
      // Written once: a project that already has approvers is left alone.
      if (createdBy) await store.setProjectCreator({ projectId: project.id, userId: person(createdBy).id });
      for (const ref of members) await store.assignRole({ userId: person(ref).id, role: "project_member", orgId: org.id, projectId: project.id });
      if (approvers?.everyPhase?.length && (await store.phaseApprovers({ projectId: project.id })).length === 0) {
        for (const phase of approvableStages(project.workflow_definition)) {
          await store.setPhaseApprovers({ orgId: org.id, projectId: project.id, phase, userIds: approvers.everyPhase.map((ref) => person(ref).id), rule: approvers.rule ?? "any" });
        }
      }
    }
  }
}
