export function architectureGateSummary(validation: { ok: boolean; components: string[]; requirements: string[]; covered: string[]; decisions: string[]; proofsPending: string[] }): string;
export function openArchitectureDraft(client: any, input: {
  projectId: string;
  stamp: string;
  baseBranch: string;
  architecture: string;
  srs: string;
  title?: string;
  supersededPullNumber?: number;
  humanCommits?: readonly Record<string, any>[];
  openItems?: string | null;
}): Promise<any>;
