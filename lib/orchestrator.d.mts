import type { StatusHandle } from "./thread-work.mjs";
export function projectIdFromSlackText(text: string | undefined): string | null;

export function loadOrchestratorProject(
  client: { request: Function; owner: string; repo: string },
  projectId: string,
): Promise<Record<string, any> | null>;

export function projectIdFromThread(messages: readonly { text?: string; body?: string }[] | undefined): string | null;

export function bindingMessage(binding: string): { text: string; blocks: Record<string, unknown>[] };
export function phaseSessionFromThread(messages: readonly { text?: string; body?: string }[] | undefined): Record<string, any> | null;

export function deliverAnsweredPhase(input: {
  answer: { agent: string; sessionId: string; interactionId: string; optionId: string };
  actor?: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null } | null;
  threadTs?: string | null;
  post: (payload: { text: string; blocks?: Record<string, any>[]; threadTs?: string | null }) => Promise<unknown> | unknown;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  auth?: Record<string, string>;
  readRegister?: RegisterReader | null;
  status?: StatusHandle | null;
  recordNotes?: NotesRecorder | null;
  attachDocument?: DocumentAttacher | null;
  findPreview?: PreviewFinder | null;
}): Promise<{ reply: string; question: { interactionId: string; prompt?: string; options?: { id: string; label?: string }[] } | null }>;

export type GateCard = { text: string; blocks: readonly Record<string, any>[] };

export function carryRunRecord(status: StatusHandle | null | undefined, binding: string | null | undefined, options?: { agent?: string | null }): Promise<boolean>;

export function deliverPhaseOutput(input: {
  binding?: string | null;
  reply?: string | null;
  question?: { interactionId: string; prompt?: string; options?: readonly { id: string; label?: string }[] } | null;
  cards?: readonly GateCard[] | null;
  ended?: boolean;
  nextIndex?: number | null;
  agent?: string | null;
  sessionId?: string | null;
  threadTs?: string | null;
  post: (payload: { text: string; blocks?: Record<string, any>[]; threadTs?: string | null }) => Promise<unknown> | unknown;
  actor?: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null } | null;
  review?: ((input: Record<string, any>) => Promise<unknown>) | null;
  readRegister?: RegisterReader | null;
  failed?: TurnFailure | null;
  activity?: TurnActivity | null;
  /** The run's team and what it said, as a read saw them (lib/run-team.mjs). */
  team?: readonly { name: string; state: string }[] | null;
  recent?: readonly string[] | null;
  notes?: Record<string, any> | null;
  workflow?: string | null;
  status?: StatusHandle | null;
  recordNotes?: NotesRecorder | null;
  attachDocument?: DocumentAttacher | null;
  findPreview?: PreviewFinder | null;
  readinessFor?: ReadinessFor | null;
  work?: number;
  startStatus?: ((payload: { text: string; blocks?: readonly Record<string, unknown>[] }, options: { carry?: string | null }) => Promise<any> | any) | null;
  threadMessages?: readonly Record<string, any>[] | null;
  pendingDecision?: ((threadMessages: readonly Record<string, any>[] | null) => Promise<{ pr: number; step: string | null; url: string | null } | null>) | null;
  runLog?: ((entry: Record<string, unknown>) => Promise<unknown> | unknown) | null;
  projectKey?: string | null;
  followLine?: ((line: { agent?: string | null; stage?: string | null; state: string; waitingFor?: readonly (string | null | undefined)[] }) => Promise<unknown> | unknown) | null;
}): Promise<void>;

export type ReadinessFor = (target: { projectId: string; stage: string; pr: number; headSha: string; repo?: string | null }) => Promise<import("./readiness.mjs").Readiness & { items: import("./readiness.mjs").ReadinessItem[] }>;
export function readinessReader(createClient: ((target?: any) => Promise<any> | any) | null | undefined): ReadinessFor | null;

export type PreviewFinder = (target: { projectId: string; stage: string; pr: number; headSha: string }) => Promise<{ url?: string; label?: string; note?: string } | null>;

export type DocumentAttacher = (input: { target: { projectId: string; stage: string; pr: number; headSha: string; repo?: string | null }; status?: "draft" | "approved"; decision?: Record<string, any> | null; ref?: string | null }) => Promise<{ permalink: string | null; documentId: string } | null>;

export const BRIEF_KIND: string;
export function renderGateBrief(input: { stage: string; pr: number; projectId: string | null; headSha: string; revision: number; previousSha?: string | null; repo?: string | null; summary?: string | null; decisions?: { line: string | null; url: string | null } | null; text: string }): string;
export function briefNumber(comments: readonly Record<string, any>[] | null | undefined, headSha: string, botLogin?: string | null): { revision: number; previousSha: string | null };
export function documentSummary(card: { blocks?: readonly Record<string, any>[] } | null | undefined): string | null;
export type NotesRecorder = ((input: { pr: number; text: string; projectId?: string | null; repo?: string | null; stage?: string | null; headSha?: string | null; summary?: string | null; decisions?: { line: string | null; url: string | null } | null }) => Promise<unknown>) & {
  // L-112: the brief gets its link to the card once the card is in Slack.
  linkCard?: (input: { projectId?: string | null; repo?: string | null; id: number | null; body: string | null; url: string }) => Promise<unknown>;
  // L-111: the pull request's record of a gate card that did not reach Slack.
  delivery?: import("./card-delivery.mjs").DeliveryLog;
  report?: import("./card-delivery.mjs").FailureReporter;
};
export function notesRecorder(createClient: (target?: any) => Promise<any> | any): NotesRecorder;
export function replySummary(reply: string | null | undefined, limit?: number): string;

export type TurnFailure = { outcome: string; message: string | null };
export type TurnActivity = { tool: string; label: string | null };

export type RegisterReader = ((target: { stage: string; pr: number; headSha: string; projectId: string }) => Promise<string | null>) & { createClient?: () => Promise<any> | any };
export function registerReader(createClient: (target?: any) => Promise<any> | any): RegisterReader;

export function handleSpecificationInbound(input: {
  projectState: Record<string, any> | null;
  text?: string;
  threadMessages?: readonly { text?: string; body?: string }[];
  startAgent?: (input: { agent: string; message: string }) => Promise<{ agent: string; sessionId: string; tool: string }>;
  continueAgent?: (input: { agent: string; sessionId: string; message: string }) => Promise<{ agent: string; sessionId: string; tool: string }>;
  readReply?: (invoked: { agent: string; sessionId: string; startIndex?: number }) => Promise<string | { reply?: string | null; question?: { interactionId: string; prompt?: string; options?: readonly { id: string; label?: string }[] } | null; cards?: readonly GateCard[] }>;
  readTail?: (target: { agent: string; sessionId: string }) => Promise<number | null>;
  recordSession?: (record: { pr?: number; idempotencyKey?: string; projectId?: string; agent?: string; sessionId?: string }) => Promise<{ agent?: string; sessionId?: string } | null>;
  actor?: { userId: string; teamId?: string | null; channelId?: string | null; threadTs?: string | null } | { webUserId: string; orgId: string; channelId?: string | null; threadTs?: string | null } | null;
  requestUrl?: string;
  now?: number;
  tailSleep?: (ms: number) => Promise<unknown>;
  mustSend?: boolean;
  startOverWhenUnreadable?: boolean;
}): Promise<{
  agent: string | null;
  advanced: boolean;
  requestUrl: string;
  invoked: { agent: string; sessionId: string; tool: string } | null;
  resumed?: boolean;
  reply?: string | null;
  question?: { interactionId: string; prompt?: string; options?: readonly { id: string; label?: string }[] } | null;
  cards?: readonly GateCard[];
  ended?: boolean;
  nextIndex?: number | null;
  failed?: TurnFailure | null;
  activity?: TurnActivity | null;
  binding?: string | null;
}>;

export function dispatchSpecificationInbound(input: {
  projectState: Record<string, any> | null;
  text?: string;
  requestUrl?: string;
}): {
  agent: string | null;
  prompt: string | null;
  advanced: boolean;
  requestUrl: string;
  bot: string;
};

export function isNewProjectRequest(input: {
  projectId: string | null;
  botMentioned: boolean;
  threadMessages?: readonly { text?: string; body?: string }[];
  isTopLevel: boolean;
}): boolean;

export function renderThreadProjectBinding(input: { projectId: string | null; threadTs?: string | null; agent?: string | null; sessionId?: string | null; idempotencyKey?: string | null; pr?: number | null; repo?: string | null }): string;
export function readBoundTurn(readReply: ((invoked: any) => Promise<any>) | null | undefined, invoked: any): Promise<{ reply: string | null; question: any; cards: any[]; ended: boolean; nextIndex?: number | null; activity?: any; failed?: any; work?: number }>;
export function routeFor(projectState: Record<string, any> | null | undefined): { phase: string; step: string; agent: string | null; stage: string } | null;
export function chapterBaseUrl(env?: Record<string, string | undefined>): string;
export const THREAD_PROJECT_KIND: "factory-thread-project";
export function phaseRecordFromThread(messages: any): { record: Record<string, any>; ts: any } | null;
export function newerStatusRun(found: any, messages: any): { agent: string; sessionId: string; messageTs: string | null } | null;
export function recordForRun(recorded: any, named: any, threadTs?: string | null): { bound: any; carry: string };
export const BOT_IDENTITY: string;
export const PHASE_REQUEST_URL: string;
export const PHASE_SEQUENCE: { phase: string; step: string; agent: string }[];
export function createWorkflowThread(projectState: any): { bot: string; requestUrl: string; projectState: any; messages: any[] };
export function postSlackMessage(thread: any, text: string): { agent: any; advanced: boolean; posted: boolean; requestUrl: any; projectState: any };
export function transitionStartsNext(projectState: any, event: any): boolean;
export function applyGateEvent(thread: any, event: any): { advanced: boolean; agent: any; posted: boolean; requestUrl: any };
export function startFromTransition(projectState: any, event: any, startAgent?: (input: any) => Promise<any>, actor?: any): Promise<{ advanced: boolean; agent: any; invoked: any; event: any; messages: any[] }>;
export const TAIL_ATTEMPTS: number;
