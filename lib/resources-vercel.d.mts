export function vercelResources(credentials?: { token?: string; teamId?: string; projectId?: string }): {
  listSandboxes(): Promise<Array<Record<string, unknown>>>;
  listSnapshots(): Promise<Array<Record<string, unknown>>>;
  stop(name: string): Promise<void>;
};
