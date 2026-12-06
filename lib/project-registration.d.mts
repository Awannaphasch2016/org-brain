import type { GithubClient } from "./github.mjs";
import type { GithubConnection } from "./project-home.mjs";

export interface Place { kind: string; workspaceId?: string | null; channelId?: string | null }
export interface MadeRepository { client: GithubClient; repo: string; url: string; branch: string; created: boolean }
export interface ProjectHome {
  organization: { id: string; key: string; name: string; type: string };
  github: GithubConnection;
  available(projectId: string): Promise<{ ok: boolean; reason?: string }>;
  create(projectId: string): Promise<MadeRepository>;
  record(projectId: string, repository: string): Promise<unknown>;
  unrecorded(projectId: string): Promise<boolean>;
  owns(projectId: string): Promise<boolean>;
}
export function organisationAt(store: unknown, place: Place): Promise<{ organization: ProjectHome["organization"]; github: GithubConnection }>;
export function projectHome(origin: GithubClient, store: unknown, input: { place: Place; definition: string; actorUserId?: string | null; [key: string]: unknown }): Promise<ProjectHome>;
