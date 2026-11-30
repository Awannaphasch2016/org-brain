export function planningGateSummary(validation: { ok: boolean; issues: { source?: string }[]; order: string[] }, architecture: string): string;
export function openIssuePlanDraft(client: any, input: {
  projectId: string;
  stamp: string;
  baseBranch: string;
  issues: string;
  architecture: string;
  srs?: string;
  title?: string;
  supersededPullNumber?: number;
  humanCommits?: readonly Record<string, any>[];
  openItems?: string | null;
}): Promise<any>;
