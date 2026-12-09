import type { ThreadFile } from "./onboarding.mjs";
export const ACTIONS: Readonly<{ pick: string; proceed: string; source: string; start: string }>;
export interface Card { text: string; blocks: Record<string, unknown>[] }
export function choiceCard(input: { chosen?: string | null; reason?: string | null; admin?: boolean; head?: string | null; asker?: string | null; cancel?: Record<string, unknown> | null }): Card;
export function stepCard(input: { definition: string; sources?: readonly { key: string }[]; source?: string | null }): Card;
export function chosenRecord(input: { definition: string; userId: string }): Card;
export function startedRecord(input: { definition: string; userId: string; source?: string | null }): Card;
export type OnboardingAction =
  | { kind: "pick"; definition: string | null }
  | { kind: "continue"; definition: string | null }
  | { kind: "source"; source: string | null }
  | { kind: "start"; definition: string; source: string | null };
export function onboardingAction(action: { actionId?: string; value?: string; selectedOptionValue?: string } | null | undefined): OnboardingAction | null;
export function pendingOnboarding(messages: readonly unknown[] | null | undefined): boolean;
export function readMessage(request: (method: string, body: Record<string, unknown>) => Promise<any>, where: { channelId: string; ts: string | null | undefined }): Promise<{ ts: string; user: string | null; text: string; isBot: boolean; files: ThreadFile[] } | null>;
export function readThread(request: (method: string, body: Record<string, unknown>) => Promise<any>, where: { channelId: string; threadTs: string }): Promise<{ ts: string; user: string | null; text: string; isBot: boolean; files: ThreadFile[] }[]>;
