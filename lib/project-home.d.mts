import type { GithubClient } from "./github.mjs";
import type { RepositoryPointer } from "./project-repository.mjs";
export { pointerMatches, projectsSettings, repositoryFor, repositoryPointer, withRepositoryPointer } from "./project-repository.mjs";
export interface ProjectTargetInput { projectId?: string | null; repo?: string | null }
export interface HomeOptions { env?: Record<string, string | undefined>; mint?: (...args: any[]) => Promise<{ token: string; botLogin: string }>; now?: () => number }
export function forgetProjectHomes(): void;
export function readRepositoryPointer(origin: GithubClient, projectId: string): Promise<RepositoryPointer | null>;
export function homeClient(origin: GithubClient, pointer: RepositoryPointer, projectId: string, options?: HomeOptions): Promise<GithubClient>;
export function projectClient(origin: GithubClient, target?: ProjectTargetInput, options?: HomeOptions): Promise<GithubClient>;
export function projectLocationFor(origin: GithubClient, projectId: string): Promise<{ repo: string; rootDirectory: string }>;
export function provisionProjectRepository(origin: GithubClient, input: { projectId: string; sourceSha: string; env?: Record<string, string | undefined>; sleep?: (ms: number) => Promise<void> }): Promise<null | { client: GithubClient; repo: string; url: string; branch: string; created: boolean; imported: boolean; files: number; checked: string[] }>;
