export function parseDebugCommand(text: string | null | undefined): { phases: string[]; source: string } | null;
export const DEBUG_USAGE: string;
export function prepareDebugProject(origin: any, input: Record<string, any>): Promise<Record<string, any>>;
export function debugRunNotice(run: Record<string, any>): { text: string; blocks: Record<string, unknown>[] };
export function startDebugRun(input: {
  origin: any;
  source: string;
  phases: readonly string[];
  home?: any;
  actor?: any;
  threadTs?: string | null;
  env?: Record<string, string | undefined>;
  prepare?: (...args: any[]) => Promise<any>;
  startBuild?: (...args: any[]) => Promise<any>;
  afterSeed?: ((run: any) => Promise<string | null>) | null;
  startAgent: (input: any) => Promise<any>;
  taskMessage: (input: any) => string;
}): Promise<{ run: Record<string, any>; notices: { text: string; blocks: Record<string, unknown>[] }[]; agent: string; invoked: any }>;
