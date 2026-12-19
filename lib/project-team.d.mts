type Place = { kind: string; workspaceId: string; channelId: string };
export interface TeamStep { stage: string; title: string; group: string | null }
export interface TeamMember { userId: string; slackId: string; role: string | null; stages: string[]; starter: boolean }
export interface TeamView {
  mode: "setup" | "project";
  key: string;
  organization: { id: string; key: string; name: string };
  setup?: { id: string; org_id?: string; status: string; step: string; workflow: string | null; tor_after: string; card_ts: string; started_by: string; thread_ts: string; channel_id: string; project_title: string; project_name: string; request_ts: string; project_id?: string | null; web_input?: string; web_input_source?: string };
  project?: { id: string; key: string; workflow_definition: string; created_by: string | null };
  starter: string | null;
  workflow: string | null;
  steps: TeamStep[];
  definitions: Record<string, { stages: string[]; actions: string[] }>;
  team: TeamMember[];
  candidates: { userId: string; slackId: string; role: string | null }[];
  uncovered: string[];
}
export function workflowSteps(workflow: string): TeamStep[];
export function memberSteps(view: TeamView, member: { role?: string | null; stages?: readonly string[] } | null, ticked?: readonly string[] | null): (TeamStep & { state: "allowed" | "open" | "pm-only" | "not-eligible" | "no-role" })[];
export function openSetup(store: any, input: { place: Place; threadTs: string; slackId: string }): Promise<TeamView>;
export function setupView(store: any, input: { place: Place; threadTs: string }): Promise<TeamView | null>;
export function setSetupMember(store: any, input: { place: Place; threadTs: string; slackId: string; stages: readonly string[] }): Promise<TeamView>;
export function removeSetupMember(store: any, input: { place: Place; threadTs: string; slackId: string }): Promise<TeamView>;
export function setupBlocker(view: TeamView): string | null;
export function applySetup(store: any, input: { organization: { id: string }; project: { id: string; key: string; workflow_definition: string }; place: { workspaceId?: string; channelId?: string; threadTs?: string | null } | null; actorUserId: string | null }): Promise<Record<string, any> | null>;
export function projectTeamView(store: any, input: { place: Place; projectKey: string }): Promise<TeamView>;
export function setMemberApprovals(store: any, input: { place: Place; projectKey: string; slackId: string; stages: readonly string[]; actorUserId?: string | null }): Promise<{ view: TeamView; added: string[]; removed: string[]; joined: boolean }>;
