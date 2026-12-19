export const TRANSITION_KIND: string;
export const RECORDING_POINTER_KIND: string;
export const PHASE_SESSION_KIND: string;
export function nextPhaseFor(stage: string): "tor" | "project-planner" | "specification" | null | undefined;
export function rememberPhaseSession(
  client: { request: Function; owner: string; repo: string },
  pullNumber: number,
  record: { idempotencyKey?: string; projectId?: string | null; agent?: string; sessionId?: string; pr?: number; repo?: string | null },
): Promise<{ agent?: string; sessionId?: string } | null>;
export function stampForDecision(decision: { decidedAt?: string }): string;
export function renderTransition(event: Record<string, unknown>): string;
export function recordingAlreadyOpened(client: { request: Function; owner: string; repo: string }, pullNumber: number): Promise<boolean>;
export function deferGateChain(waitUntil: (work: Promise<void>) => void, start: () => Promise<unknown>): Promise<void>;
export function runApprovedGateChain(input: Record<string, any>): Promise<Record<string, any>>;

export function defectBuildStart(
  input: Record<string, any>,
  event: { projectId: string } & Record<string, unknown>,
  defects: { id: string; severity: string; issue?: string | null }[],
  projectState?: Record<string, unknown> | null,
): () => Promise<Record<string, any>>;
export function approvedCodeDefects(client: any, decision: Record<string, any> | null | undefined): Promise<{ id: string; severity: string }[] | null | undefined>;
export function workflowOutlook(client: any, decision: Record<string, any> | null | undefined): Promise<{ next?: string | null }>;
export function completionText(project: unknown): string;
export const STEP_RUN_KIND: "factory-step-run";
export function renderPhaseSession(record: any): string;
export function renderStepRunRecord(record: any): string;
export function repositoryNotice(projectId: string, provisioned: any): { text: string; blocks: any[] };
