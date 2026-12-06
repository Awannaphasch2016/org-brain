import type { TeamView, TeamMember } from "./project-team.mjs";
export interface Card { text: string; blocks: Record<string, unknown>[] }
export interface ConnectionLine { label: string; ok: boolean; detail: string; advice?: string | null }
export const SETUP: Readonly<Record<"check" | "skipKnowledge" | "cancel" | "useTor" | "clearTor" | "team" | "pickPerson" | "toggle" | "saveMember" | "removeMember" | "done" | "create" | "approvals" | "close", string>>;
export const SETUP_STEPS: number;
export const REQUIRED_CONNECTIONS: readonly string[];
export function stepHead(step: number, title: string): string;
export function projectLine(input: { starter: string; step?: number | null; what?: string | null; waiting?: boolean }): Card;
export function projectNamedLine(input: { starter: string; projectId: string; workflow: string }): Card;
export function cancelledLine(input: { by: string }): Card;
export function stepRecord(step: number, text: string): Card;
export function setupRecord(text: string, note?: string | null): Card;
export function connectionProblems(lines: readonly ConnectionLine[]): { blocked: ConnectionLine[]; optional: ConnectionLine[] };
export function connectionsStepCard(input: { asker: string; key: string; organization: { name: string }; lines: readonly ConnectionLine[] }): Card;
export interface TorReceived { file: string | null; messages: number; preview?: string | null; problem?: string | null }
export function torStepCard(input: { asker: string; key: string; received?: TorReceived | null }): Card;
export function teamCard(view: TeamView, input: { asker: string; names?: Record<string, string> }): Card;
export function memberCard(view: TeamView, input: { asker: string; member: Pick<TeamMember, "slackId" | "role"> & Partial<TeamMember>; ticked?: readonly string[] | null }): Card;
export function createCard(view: TeamView, input: { asker: string }): Card;
export function teamSummary(view: TeamView): string;
export function teamBlockText(view: TeamView): string;
export function withTeamBlock<T extends { blocks?: readonly Record<string, any>[] }>(card: T, view: TeamView): T;
export function projectMenuCard(input: { asker: string; projectId: string; canApprovals?: boolean }): Card | null;
export function approvalsRecord(input: { by: string; slackId: string; role: string | null; projectId: string; added: readonly string[]; removed: readonly string[]; joined: boolean }): Card | null;
export interface SetupState { asker: string; mode?: "setup" | "project"; key?: string | null; member?: string | null; stages?: string[] }
export function setupState(blocks: readonly Record<string, any>[] | null | undefined): SetupState | null;
export interface SetupStep { kind: string; asker?: string | null; mode?: "setup" | "project"; key?: string | null; member?: string | null; stages?: string[]; selected?: string; fromCard: boolean }
export function setupAction(action: { actionId?: string; value?: string; selectedOptionValue?: string | null } | null | undefined): SetupStep | null;
