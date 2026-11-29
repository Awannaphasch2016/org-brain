export type DocumentSpec = {
  readonly label: string;
  readonly sourcePrefixes: readonly string[];
  readonly recordingPrefix: string;
  readonly sources: Readonly<Record<string, readonly [string, string]>>;
  readonly defaultPath?: string;
};
export const DOCUMENTS: Readonly<Record<string, DocumentSpec>>;
export const DOCUMENT_BLOCKS: readonly string[];
export const SOURCE_FIELDS: readonly string[];
export function documentFor(block: string): DocumentSpec | null;
export function recordingPrefixFor(block: string, projectId: string): string | null;
export function isSourceBranch(block: string, projectId: string, headRef: string): boolean;
export function sourceFieldsFor(block: string, project: Record<string, any> | null | undefined): Record<string, string | null>;
export function documentPathFor(block: string, project: Record<string, any> | null | undefined): string | null;
export function ensureBaselineFields(yaml: string, block: string): string;
export function ensureDocumentBlock(yaml: string, block: string): string;
