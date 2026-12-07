export const DESIGN_PATH: string;
export const DESIGN_TIMEOUT_MS: number;
export const REPORT_LIMITS: Readonly<{ bytes: number; scripts: number; scriptBytes: number; documentBytes: number }>;
export const DESIGN_DOCUMENT: string;
export const PROVENANCE_FILE: string;
export interface DesignerSettings { task: string; token: string; base: string; figmaToken: string | null }
export interface FigmaState { fileKey: string; name: string | null; version: string; lastModified: string; pages: { id: string; name: string; sha256: string }[] }
export function designerSettings(env?: Record<string, string | undefined>): DesignerSettings | null;
export function newRunKey(random?: (size: number) => Buffer): { key: string; hash: string };
export function keyMatches(given: string | null | undefined, hash: string | null | undefined): boolean;
export function bearerKey(request: { headers?: { get?: (name: string) => string | null } } | null | undefined): string | null;
export function startText(input: { runId: string; key: string; base: string; projectKey: string; kind: string }): string;
export function fireDesigner(input: { settings: DesignerSettings; text: string; fetchImpl?: typeof fetch }): Promise<{ sessionUrl: string }>;
export function startDesignRun(input: { store: any; settings: DesignerSettings | null; projectKey: string; kind?: "first" | "revision"; note?: string; figmaFileKey?: string; threadTs?: string; channelId?: string; workspaceId?: string; startedBy?: string; fetchImpl?: typeof fetch; random?: (size: number) => Buffer }): Promise<Record<string, any>>;
export function runInputs(input: { store: any; runId: string; key: string | null; readBrief: (projectKey: string) => Promise<string | null>; figma?: { planKey?: string | null; projectId?: string | null } }): Promise<{ status: number; body: Record<string, any> }>;
export function checkReport(body: unknown): { ok: true; report: { fileKey: string; fileUrl: string; document: string; scripts: { description: string; code: string; ranAt: string | null }[] } } | { ok: false; error: string };
export function nodeFingerprint(node: unknown): string;
export function readFigmaState(input: { fileKey: string; token: string | null; fetchImpl?: typeof fetch }): Promise<FigmaState>;
export function changedPages(recorded: { pages?: { id: string; name: string; sha256: string }[] } | null | undefined, current: { pages?: { id: string; name: string; sha256: string }[] } | null | undefined): { id: string; name: string; change: "removed" | "edited" | "added" }[];
export function receiveReport(input: { store: any; runId: string; key: string | null; body: unknown; figmaToken: string | null; fetchImpl?: typeof fetch; now?: () => Date }): Promise<{ status: number; body: Record<string, any>; run?: Record<string, any>; result?: Record<string, any> }>;
export function provenanceRecord(input: { projectKey: string; run: Record<string, any>; result: Record<string, any> }): Record<string, any>;
export function scriptPath(index: number): string;
export function designFiles(input: { projectKey: string; run: Record<string, any>; result: Record<string, any> }): { path: string; content: string }[];
export function runTimedOut(run: Record<string, any> | null | undefined, now?: number): boolean;
export const DESIGN_RESTART: string;
export function silentRunNotice(run: Record<string, any>): { text: string; blocks: Record<string, unknown>[] };
export function noticeSilentRuns(input: { store: any; post: (run: Record<string, any>, payload: { text: string; blocks: Record<string, unknown>[] }) => unknown; now?: number }): Promise<Record<string, any>[]>;
export function restartAction(action: { actionId?: string; value?: string } | null | undefined): { run: string; project: string } | null;
export function restartDesignRun(input: { store: any; settings: DesignerSettings | null; runId: string; startedBy?: string; fetchImpl?: typeof fetch; random?: (size: number) => Buffer }): Promise<Record<string, any>>;
