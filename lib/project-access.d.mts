export interface AccessPlace { kind: string; workspaceId: string; channelId: string }
export interface AccessStage { stage: string; title: string; approvers: string[]; userIds: string[]; rule: "all" | "any"; stopped: string[] }
export interface AccessView {
  organization: { id: string; key: string; name: string };
  project: { id: string; key: string; workflow_definition: string; created_by: string | null };
  members: { userId: string; slackId: string | null; name: string; starter: boolean; role: string | null }[];
  candidates: { userId: string; slackId: string }[];
  stages: AccessStage[];
  definitions: Record<string, { stages: string[]; actions: string[] }>;
}
export function accessView(store: any, input: { place: AccessPlace; projectKey: string }): Promise<AccessView>;
export function addProjectMember(store: any, input: { place: AccessPlace; projectKey: string; slackId: string; actorUserId?: string | null }): Promise<AccessView>;
export function removeProjectMember(store: any, input: { place: AccessPlace; projectKey: string; slackId: string; actorUserId?: string | null }): Promise<AccessView>;
export function nameApprovers(store: any, input: { place: AccessPlace; projectKey: string; stage: string; slackIds: readonly string[]; rule?: string; actorUserId?: string | null }): Promise<AccessView & { removed: string[] }>;
export function openCardRefusal(store: any, input: { organization: { id: string; name: string }; project: { id: string; key: string }; stage: string; title?: string }): Promise<string | null>;
export interface RoleDefinitionView { role: string; title: string | null; stages: string[]; actions: string[]; changed: boolean }
export interface RolesOverview { organization: { id: string; key: string; name: string }; members: { userId: string; slackId: string; role: string | null; admin: boolean }[]; definitions: RoleDefinitionView[] }
export function rolesOverview(store: any, input: { place: AccessPlace }): Promise<RolesOverview>;
export function setMemberRole(store: any, input: { place: AccessPlace; slackId: string; role: string; actorUserId?: string | null }): Promise<{ organization: { id: string; key: string; name: string }; role: string; before: string | null; changed: boolean }>;
export function defineRole(store: any, input: { place: AccessPlace; role: string; stages: readonly string[]; actions: readonly string[]; actorUserId?: string | null }): Promise<{ organization: { id: string; key: string; name: string }; definition: RoleDefinitionView }>;
export function setMemberAdmin(store: any, input: { place: AccessPlace; slackId: string; admin: boolean; actorUserId?: string | null }): Promise<{ organization: { id: string; key: string; name: string }; admin: boolean; changed: boolean }>;
