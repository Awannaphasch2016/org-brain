// Applies platform/seed.json to a database: the people, organisations,
// memberships, roles, places, connections, knowledge sources, and projects
// the platform starts with. Every step finds what is already there, so
// applying it again changes nothing.
import { platformStore } from "./platform-store.mjs";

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
    }
    if (entry.approval?.approverRole && !(await store.approverRole({ orgId: org.id }))) await store.setApprovalPolicy({ orgId: org.id, approverRole: entry.approval.approverRole });
    for (const place of entry.channels ?? []) await store.connectPlace({ orgId: org.id, kind: place.kind, workspaceId: place.workspaceId, channelId: place.channelId ?? "" });
    for (const integration of entry.integrations ?? []) {
      if (!(await store.integration(org.id, integration.kind))) await store.setIntegration({ orgId: org.id, ...integration });
    }
    for (const source of entry.knowledgeSources ?? []) await store.addKnowledgeSource({ orgId: org.id, ...source });
    for (const project of entry.projects ?? []) await store.createProject({ orgId: org.id, ...project });
  }
}
