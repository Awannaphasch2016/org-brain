export const PHASE_AGENT_TOOL: Record<string, string>;

export function phaseAgentSessionUrl(agent: string, env?: Record<string, string | undefined>): string;

export function phaseTaskMessage(input: {
  agent: string;
  projectId?: string;
  text?: string;
  threadTs?: string;
  workflow?: string | null;
}): string;

export function phaseSessionMessage(input: { projectId?: string | null; workflow?: string | null; text?: string | null }): string;

export function gateCardFromOutput(output: unknown): { text: string; blocks: Record<string, any>[] } | null;

export function phaseSessionContinueUrl(agent: string, sessionId: string, env?: Record<string, string | undefined>): string;

export function phaseSessionStreamUrl(agent: string, sessionId: string, env?: Record<string, string | undefined>): string;

export function startPhaseAgent(input: {
  agent: string;
  message: string;
  actor?: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null } | null;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  auth?: Record<string, string>;
}): Promise<{
  agent: string;
  sessionId: string;
  deliveryId: string | null;
  tool: string;
  url: string;
}>;

export function continuePhaseSession(input: {
  agent: string;
  sessionId: string;
  message?: string;
  answers?: readonly { interactionId: string; optionId: string }[];
  actor?: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null } | null;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  auth?: Record<string, string>;
}): Promise<{
  agent: string;
  sessionId: string;
  deliveryId: string | null;
  tool: string;
  url: string;
}>;

export function readPhaseFollowUp(input: {
  agent: string;
  sessionId: string;
  answeredInteractionId: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  auth?: Record<string, string>;
  budgetMs?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<unknown>;
}): Promise<{
  reply: string;
  question: { interactionId: string; prompt: string; options: { id: string; label: string }[] } | null;
  cards: { text: string; blocks: Record<string, any>[] }[];
  ended: boolean; nextIndex?: number; activity?: { tool: string; label: string | null } | null; failed?: { outcome: string; message: string | null; hook?: string } | null;
}>;

export function readPhaseTailIndex(input: {
  agent: string;
  sessionId: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  auth?: Record<string, string>;
}): Promise<number | null>;

export function phaseReadBudgetMs(env?: Record<string, string | undefined>): number;
export function readPhaseReply(input: {
  agent: string;
  sessionId: string;
  startIndex?: number;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  auth?: Record<string, string>;
  budgetMs?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<unknown>;
}): Promise<{
  reply: string;
  question: { interactionId: string; prompt: string; options: { id: string; label: string }[] } | null;
  cards: { text: string; blocks: Record<string, any>[] }[];
  ended: boolean; nextIndex?: number; activity?: { tool: string; label: string | null } | null; failed?: { outcome: string; message: string | null; hook?: string } | null;
}>;

export function answerPhaseSession(input: {
  agent: string;
  sessionId: string;
  interactionId: string;
  optionId?: string;
  text?: string;
  actor?: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null } | null;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  auth?: Record<string, string>;
}): Promise<{
  agent: string;
  sessionId: string;
  deliveryId: string | null;
  tool: string;
  url: string;
}>;

export function readOpenInteraction(input: { agent: string; sessionId: string; env?: Record<string, string | undefined>; fetchImpl?: typeof fetch; auth?: Record<string, string> }): Promise<{ interactionId: string; request: Record<string, any> } | null>;
export function answerFromText(text: string, open: { interactionId: string; request?: Record<string, any> }): { interactionId: string; optionId: string } | { interactionId: string; text: string } | null;
