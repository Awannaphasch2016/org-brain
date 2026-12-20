export const FIRST_ADMIN_EMAIL_ENV: "FIRST_ADMIN_EMAIL";
export const FIRST_ADMIN_PASSWORD_ENV: "FIRST_ADMIN_TEMP_PASSWORD";
export const TEMPORARY_PASSWORD_LENGTH: number;
export function temporaryPassword(length?: number): string;
export function firstAdminVariables(input: { email: string; password: string }): { key: string; value: string; type: "sensitive"; target: string[] }[];
export type FirstAdminStore = {
  firstAdminAccount(projectKey: string): Promise<{ email: string } | null>;
  recordFirstAdminAccount(input: { projectKey: string; email: string; sealedPassword: string }): Promise<boolean>;
  forgetFirstAdminAccount(projectKey: string): Promise<unknown>;
};
export function firstAdminStep(input: { store: FirstAdminStore; key: Buffer; projectKey: string; email: string | null | undefined }): (setVariables: (variables: Record<string, unknown>[]) => Promise<unknown>) => Promise<{ status: string; email?: string }>;
export function firstAdminLine(result: { status: string; email?: string; summary?: string } | null | undefined): string;
export function makeSitePublic(vercel: (method: string, path: string, body?: unknown) => Promise<any>, project: { id: string }): Promise<void>;
