export function threadTarget(messages: readonly unknown[] | null | undefined): { projectId: string; repo: string | null } | null;
export function clientFor<T>(createClient: (target: { projectId: string | null; repo: string | null } | null) => Promise<T>, target: { projectId?: string | null; repo?: string | null } | null | undefined): Promise<T>;
