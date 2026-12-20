import type { StepAdapter } from "./step-runs.mjs";
type Files = Record<string, string>;
type Client = any;
type Loader = (client: Client, input: Record<string, any>) => Promise<Record<string, any>>;
type Opener = (client: Client, input: Record<string, any>) => Promise<Record<string, any>>;
export type DocumentStep = {
  stage: string;
  prefix: string;
  writes: readonly string[];
  load: Loader;
  loadTool?: string;
  loaded?: (input: { projectId: string; project: any; files: Files; context?: any }) => unknown;
  check: (input: { run?: Record<string, any>; projectId: string; project: any; files: Files; context?: any }) => string[] | Promise<string[]>;
  grant?: (client: Client, projectId: string) => Promise<{ ok: boolean; reason?: string; grant?: Record<string, any> }>;
  open: (client: Client, input: { run?: Record<string, any>; projectId: string; project: any; files: Files; openItems: string; stamp: string; baseBranch: string; grant: Record<string, any> | null; summary: string; context?: any }) => Promise<Record<string, any>>;
};
export function loadStopText(reason: string | null | undefined): string;
export function documentStepAdapter(
  step: DocumentStep,
  deps: {
    createClient: (projectKey: string) => Promise<Client>;
    workersOf: (run: Record<string, any>) => Promise<readonly string[]>;
    now?: () => Date;
    findOpen?: (client: Client, input: { branchPrefix: string }) => Promise<{ number: number; url: string; branch: string; headSha: string | null } | null>;
    readText?: (client: Client, path: string, ref: string) => Promise<string | null>;
  },
): StepAdapter;
export function planStep(input?: { approvers?: (input: { run?: Record<string, any>; projectId: string }) => readonly string[] | Promise<readonly string[]>; load?: Loader; grant?: DocumentStep["grant"]; open?: Opener }): DocumentStep;
export function planningStep(input?: { load?: Loader; open?: Opener }): DocumentStep;
export function closureStep(input?: { load?: Loader; open?: Opener; findingsOf?: ((projectId: string) => Promise<readonly { id: string; title: string; status?: string | null }[]>) | null }): DocumentStep;
