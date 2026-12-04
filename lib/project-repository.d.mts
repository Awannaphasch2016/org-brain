export interface RepositoryPointer { owner: string; name: string }
export function projectsSettings(env?: Record<string, string | undefined>): { owner: string; installationId: string } | null;
export function repositoryFor(projectId: string, env?: Record<string, string | undefined>): RepositoryPointer | null;
export function repositoryPointer(project: unknown): RepositoryPointer | null;
export function withRepositoryPointer(yaml: string, pointer: RepositoryPointer): string;
export function pointerMatches(afterYaml: unknown, expected: { projectId: string; owner: string | null }): boolean;
