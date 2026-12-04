export const TOR_DRAFT_DOCS: readonly string[];

export function assessAgentDraftWrite(
  filePath: string,
  options: {
    agent: "tor" | "project-planner";
    createClient: (target?: any) => Promise<{ owner: string; repo: string; request: Function }>;
    issueTorGrant?: Function;
    issuePlanGrant?: Function;
  },
): Promise<{ allowed: true; relative: string } | { allowed: false; reason: string }>;
