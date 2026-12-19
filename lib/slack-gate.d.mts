export function revisionInstruction(decision: Record<string, unknown> | null | undefined, options?: { workflow?: string | null }): string | null;
export function revisionToolVaries(stage: string): boolean;

export function gateFailureText(message: string): string;
export const AUDIT_REFUSED: string;

export function decisionNotice(status: string, decision: { stage?: string; pr?: number } | null | undefined, options?: { codeFixes?: { id: string }[] | null; next?: string | null }): { text: string };

export function actorFromUsersInfo(
  userId: string,
  info: { ok?: boolean; user?: { is_bot?: boolean; is_app_user?: boolean; bot_id?: string } } | null,
): { ok: true; actor: { id: string; isBot: boolean } } | { ok: false; reason: string };
export function parseGateButtonValue(value: string):
  | { ok: true; button: { projectId: string; stage: string; pr: number; headSha: string; action: string; repo: string } }
  | { ok: false; reason: string };
export function renderGateCard(input: {
  projectId: string;
  stage: string;
  repo: string;
  pr: number;
  headSha: string;
  state?: string;
  humanCommits?: readonly {
    sha: string;
    summary?: string;
    files?: readonly { filename: string }[];
    additions?: number;
    deletions?: number;
  }[];
  stale?: boolean;
  note?: string;
  summary?: string;
}): { text: string; blocks: readonly Record<string, unknown>[] };
export function renderHashMismatchAlert(input: { projectId: string; reason?: string }): {
  text: string;
  blocks: readonly Record<string, unknown>[];
};
export function resolveGateClick(input: { value?: string; blockId?: string; reason?: string }):
  | { ok: true; button: { projectId: string; stage: string; pr: number; headSha: string; action: string; repo: string }; reason: string | undefined }
  | { ok: false; reason: string };
export function handleGateClick(input: Record<string, any>): Promise<Record<string, any>>;
export function handleWebDecision(input: Record<string, any>): Promise<Record<string, any>>;
export function pendingFromThread(threadMessages: readonly { text?: string; isBot?: boolean }[]): Record<string, any> | null;
export function handleReasonReply(input: Record<string, any>): Promise<Record<string, any>>;
export const REPLAY_PASSED_ON_TEXT: string;
export function replayPassesOn(result: Record<string, any> | null | undefined, messageTs: string | number | undefined): boolean;
export const DECISION_KIND: string;

export const GATE_SUMMARY_BLOCK: string;
export function stageDocumentPath(stage: string): string | null;
export function gateCardLinks(input: { projectId: string; stage: string; repo: string; pr: number; headSha: string }): { label: string; url: string }[];
export function withCardSummary<T extends { blocks?: readonly Record<string, any>[] }>(card: T, summary: string): T;
export const GATE_LINKS_BLOCK: string;
export function withCardLink<T extends { blocks?: readonly Record<string, any>[] }>(card: T, link: { label: string; url: string | null | undefined; replaces?: string | null }): T;
export const LINK_LABELS: Readonly<{ results: string; document: string; verification: string; decisions: string; notes: string; changes: string; pullRequest: string }>;
export function draftDocumentLabel(stage: string): string;
export function documentLink(input: { projectId: string; stage: string; repo?: string | null; headSha: string; anchor?: string | null }): { label: string; url: string } | null;
export function changesUrl(input: { repo: string; pr: number; headSha?: string | null; since?: string | null }): string;
export function cardLinks(card: { blocks?: readonly Record<string, any>[] } | null | undefined): { label: string; url: string }[];
export const GATE_WHERE_BLOCK: string;
export function withCardRevision<T extends { blocks?: readonly Record<string, any>[] }>(card: T, input: { projectId: string; pr: number; headSha: string; revision: number }): T;
export function closedCard<T extends { blocks?: readonly Record<string, any>[] }>(card: T, input: { status: string; userId?: string | null; name?: string | null; reason?: string | null }): T & { blocks: Record<string, unknown>[] };
export const FROM_DOCUMENT: string;
export function documentLead(input: { stage: string; summary?: string | null }): string;
export function withCardNote<T extends { blocks?: readonly Record<string, any>[] }>(card: T, note: string | null | undefined): T;
export function gateDecisionBlocks(input: { projectId: string; stage: string; repo: string; pr: number; headSha: string; actions?: readonly string[] }): Record<string, unknown>[];
export function reasonEntryBlocks(button: Record<string, any>): Record<string, unknown>[];
export function cardTarget(input: { value?: string | null; blockId?: string | null }): Record<string, any> | null;
export function swapDecisionBlocks(blocks: readonly Record<string, unknown>[] | null | undefined, replacement: readonly Record<string, unknown>[]): Record<string, unknown>[];
export const GATE_APPROVERS_BLOCK: string;
export const ACCESS_OPEN_ACTION: string;
export const APPROVAL_KIND: string;
export interface GateApprovalPlan { mode: "off" | "named"; rule: "all" | "any"; approvers: string[] }
export function approversText(input: { plan: GateApprovalPlan | null | undefined; approvals?: readonly { userId: string; at: string }[]; approved?: boolean; stage?: string | null }): string | null;
export function withApprovers(blocks: readonly Record<string, any>[] | null | undefined, input: { plan: GateApprovalPlan | null | undefined; approvals?: readonly { userId: string; at: string }[]; approved?: boolean; projectId?: string | null; stage?: string | null }): Record<string, any>[];
export function approvalsOn(comments: readonly { authorLogin?: string | null; body?: string }[] | null | undefined, botLogin: string | null, pr: number, headSha: string): { userId: string; at: string }[];
export function renderSrsReviewNotice(input: { projectId: string }): { text: string; blocks: any[] };
