export const BOT_SCOPES: readonly string[];
export const INSTALL_PATH: string;
export const CALLBACK_PATH: string;
export const STATE_COOKIE: string;
export interface InstallSettings { clientId: string; clientSecret: string; key: Buffer }
export function installSettings(env?: Record<string, string | undefined>): InstallSettings | null;
export function newState(secret: string, options?: { now?: () => number; nonce?: string }): { state: string; nonce: string };
export function stateProblem(secret: string, input: { state: string | null; cookieNonce: string | null; now?: () => number }): string | null;
export function authorizeUrl(input: { clientId: string; redirectUri: string; state: string }): string;
export function slackSignatureValid(input: { secrets: readonly (string | null | undefined)[]; timestamp: string | null; signature: string | null; body: string; now?: () => number }): boolean;
export function completeInstall(input: Record<string, any>): Promise<{ workspaceId: string; workspaceName: string; installedBy: string; status: string }>;
export function workspaceToken(store: any, workspaceId: string | null | undefined, key: Buffer): Promise<string | null>;
export function slackApi(token: string, fetchImpl?: typeof fetch): (method: string, body?: Record<string, unknown>) => Promise<any>;
export function pendingNotice(installed: { workspaceId: string; workspaceName: string; installedBy: string }, organizations: readonly { key: string; name: string }[]): string;
export function setupGuide(organization: { name: string }): string;
export function approveInstallation(input: Record<string, any>): Promise<{ workspaceId: string; organization: { id: string; key: string; name: string }; channel: { id: string; name: string }; admin: string | null }>;
export function addMember(store: any, input: { organization: { id: string; name: string }; workspaceId: string; slackUserId: string; role?: string; displayName?: string | null; nameOf?: ((slackId: string) => Promise<string | null>) | null }): Promise<{ id: string }>;
export function removeMember(store: any, input: { organization: { id: string; name: string }; workspaceId: string; slackUserId: string }): Promise<{ id: string }>;
export type AdminCommand =
  | { kind: "approve-workspace"; workspaceId: string; organizationKey: string }
  | { kind: "pending-workspaces" }
  | { kind: "add-member"; role: string; slackUserId: string; jobRole?: string }
  | { kind: "set-role"; slackUserId: string; jobRole: string }
  | { kind: "roles" }
  | { kind: "remove-member"; slackUserId: string }
  | { kind: "check-connections" };
export function parseAdminCommand(text: string | null | undefined): AdminCommand | null;
export function withoutMentions(text: string | null | undefined): string;
export interface ConnectionLine { label: string; ok: boolean; detail: string }
export function connectionAdvice(line: ConnectionLine | null | undefined): string | null;
export function connectionCheck(input: { store: any; organization: { id: string; name: string }; checks: { slack: () => Promise<string>; github: (connection: any) => Promise<string>; knowledge: (source: any) => Promise<string> } }): Promise<ConnectionLine[]>;
export function connectionReport(organization: { name: string }, lines: readonly ConnectionLine[]): string;
export function redirectUriFor(requestUrl: string, env?: Record<string, string | undefined>): string;
export function installResponse(request: Request, input?: Record<string, any>): Response;
export function callbackResponse(request: Request, input?: Record<string, any>): Promise<Response>;
