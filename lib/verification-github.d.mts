import type { VerificationReport } from "./verification.mjs";
export function readVerification(client: any, input: { projectId: string; pullNumber: number }): Promise<{ pullNumber: number; headSha: string; report: VerificationReport | null; status: string }>;
