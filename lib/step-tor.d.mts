import type { StepAdapter } from "./step-runs.mjs";
export const TOR_STRUCTURE: string;
export function torWritable(projectId: string): string[];
export function torStepAdapter(input: {
  createClient: (projectKey: string) => Promise<any>;
  workersOf: (run: Record<string, any>) => Promise<readonly string[]>;
  knowledgeText: (path: string) => Promise<string | null>;
  now?: () => Date;
  load?: (client: any, input: Record<string, any>) => Promise<Record<string, any>>;
  open?: (client: any, input: Record<string, any>) => Promise<Record<string, any>>;
  grant?: (client: any, projectId: string) => Promise<{ ok: boolean; reason?: string; grant?: Record<string, any> }>;
  findOpen?: (client: any, input: { branchPrefix: string }) => Promise<{ number: number; url: string; branch: string; headSha: string | null } | null>;
  readText?: (client: any, path: string, ref: string) => Promise<string | null>;
}): StepAdapter;
