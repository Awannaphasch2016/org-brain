import type { AccessView, RulesView } from "./project-access.mjs";
export const ACCESS: Readonly<Record<string, string>>;
export const RULES: Readonly<Record<string, string>>;
export interface Card { text: string; blocks: Record<string, unknown>[] }
export function accessCard(view: AccessView, options?: { manage?: boolean; note?: string | null }): Card;
export function addMemberCard(view: AccessView, options?: { picked?: string | null; names?: Record<string, string> }): Card;
export function removeMemberCard(view: AccessView, options?: { picked?: string | null; names?: Record<string, string> }): Card;
export function phaseCard(view: AccessView): Card;
export function approversCard(view: AccessView, options?: { stage: string | null; picked?: readonly string[] | null; rule?: string | null; names?: Record<string, string> }): Card;
export function accessRecord(text: string): Card;
export function rulesCard(view: RulesView, options?: { manage?: boolean }): Card;
export function rulesConfirmCard(view: RulesView): Card;
export function rulesNotice(view: RulesView, input: { userId: string }): Card;
export interface AccessAction { kind: string; projectId?: string | null; selected?: string | null; stage?: string | null; rule?: string | null; picked?: string[]; pick?: string | null }
export function accessAction(action: { actionId?: string; value?: string; selectedOptionValue?: string } | null | undefined): AccessAction | null;
export function approverState(blocks: readonly Record<string, any>[] | null | undefined): { projectId: string | null; stage: string | null; rule: string; picked: string[] } | null;
export function cardProject(blocks: readonly Record<string, any>[] | null | undefined): string | null;
export function isAccessCommand(text: string | null | undefined): boolean;
export function isRulesCommand(text: string | null | undefined): boolean;
