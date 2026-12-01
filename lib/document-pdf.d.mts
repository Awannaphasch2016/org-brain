export function documentType(stage: string): { code: string; name: string };
export function sha256(text: string): string;
export function documentId(input: { projectId: string; stage: string; pr?: number | null }): string;
export function markdownToContent(markdown: string): Record<string, any>[];
export function documentTitle(markdown: string, stage: string): string;
export function documentDefinition(markdown: string, meta: Record<string, any>): Record<string, any>;
export function renderDocumentPdf(markdown: string, meta: Record<string, any>): Promise<{ bytes: Buffer; sourceSha256: string; documentId: string; title: string }>;
export function breakableRuns(text: string, style?: Record<string, any>): Record<string, any>[];
export function approverLine(meta: Record<string, any>): string;
