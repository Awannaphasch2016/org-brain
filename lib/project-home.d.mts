import type { GithubClient } from "./github.mjs";
import type { RepositoryPointer } from "./project-repository.mjs";
export { pointerMatches, projectsSettings, repositoryFor, repositoryPointer, withRepositoryPointer } from "./project-repository.mjs";
export interface ProjectTargetInput { projectId?: string | null; repo?: string | null }
export interface ProjectRegistry { [method: string]: (...args: any[]) => Promise<any> }
export interface GithubConnection { account: string; installation_ref: string | null }
export interface HomeOptions { env?: Record<string, string | undefined>; mint?: (...args: any[]) => Promise<{ token: string; botLogin: string }>; now?: () => number; registry?: ProjectRegistry | null; github?: GithubConnection | null }
export function repositoryClient(origin: GithubClient, home: { owner: string; name: string; installationId: string | null }, projectId: string, options?: HomeOptions): Promise<GithubClient>;
export function createProjectRepository(origin: GithubClient, input: { projectId: string; github?: GithubConnection | null; env?: Record<string, string | undefined>; sleep?: (ms: number) => Promise<void>; mint?: HomeOptions["mint"]; now?: () => number }): Promise<{ client: GithubClient; repo: string; url: string; branch: string; created: boolean }>;
export function forgetProjectHomes(): void;
export function readRepositoryPointer(origin: GithubClient, projectId: string, options?: HomeOptions): Promise<RepositoryPointer | null>;
export function homeClient(origin: GithubClient, pointer: RepositoryPointer, projectId: string, options?: HomeOptions): Promise<GithubClient>;
export function projectClient(origin: GithubClient, target?: ProjectTargetInput, options?: HomeOptions): Promise<GithubClient>;
export function projectLocationFor(origin: GithubClient, projectId: string, options?: HomeOptions): Promise<{ repo: string; rootDirectory: string }>;
export function provisionProjectRepository(origin: GithubClient, input: { projectId: string; sourceSha: string; env?: Record<string, string | undefined>; sleep?: (ms: number) => Promise<void> }): Promise<null | { client: GithubClient; repo: string; url: string; branch: string; created: boolean; imported: boolean; files: number; checked: string[] }>;
export function seededFrom(project: unknown): { project: string; commit: string } | null;
export function seededProjectYaml(yaml: string, input: { projectId: string; definition: string }): string;
export function seedProjectRepository(origin: GithubClient, input: Record<string, any>): Promise<{ client: GithubClient; repo: string; url: string; branch: string; created: boolean; imported: boolean; files: number; checked: string[] }>;
export function repositoryState(origin: GithubClient, name: string, options?: HomeOptions): Promise<"none" | "empty" | "seeded">;
