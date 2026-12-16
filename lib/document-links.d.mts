import type { PlatformStore } from "./platform-store.mjs";
export const DOCUMENT_PATH: string;
export const DOCUMENT_PUBLIC_PATH: string;
export function newDocumentToken(): string;
export function isDocumentToken(token: unknown): boolean;
export function documentLink(token: string, env?: Record<string, string | undefined>): string;
export function keepDocumentPdf(store: PlatformStore, pdf: { filename: string; title: string; bytes: Uint8Array }, options?: { env?: Record<string, string | undefined>; token?: string }): Promise<string>;
export function documentResponse(store: PlatformStore, token: string): Promise<Response>;
