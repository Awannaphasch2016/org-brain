export interface ApprovalPlan { mode: "off" | "named"; rule: "all" | "any"; approvers: string[]; agents?: { name: string; forUser: string }[] }
export function approvalPlanFor(target: { projectId?: string | null; stage?: string | null; teamId?: string | null; channelId?: string | null }, options?: { log?: (line: string) => void }): Promise<ApprovalPlan | null>;
