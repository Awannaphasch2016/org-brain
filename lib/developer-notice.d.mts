export const REPORT_KIND: string;
export function renderReport(report: Record<string, any>): string;
export function notifyDevelopers(report: Record<string, any>, options?: { client?: any; comment?: (client: any, pr: number, body: string) => Promise<any>; log?: (line: string) => void }): Promise<{ where: string; url: string | null }>;
