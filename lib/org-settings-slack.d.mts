export interface Card { text: string; blocks: Record<string, unknown>[] }
export interface SettingsMember { slackId: string; role: string | null; admin: boolean }
export interface SettingsOrganization { name: string }
export const MENU: Readonly<Record<"start" | "settings" | "cancel", string>>;
export const SETTINGS: Readonly<Record<"home" | "close" | "members" | "pickMember" | "pickRole" | "saveRole" | "admin" | "remove" | "removeYes" | "add" | "pickPerson" | "pickNewRole" | "saveAdd" | "definitions" | "pickDefinition" | "toggleStage" | "toggleAction" | "saveDefinition" | "connections" | "rules", string>>;
export const NOTHING_TO_START: string;
export function menuCard(input: { asker: string; organization: SettingsOrganization; canStart?: boolean; canSettings?: boolean }): Card | null;
export function notYours(asker: string, options?: { setup?: boolean }): string;
export function settingsRecord(text: string, note?: string | null): Card;
export function settingsCard(input: { asker: string; organization: SettingsOrganization }): Card;
export function membersCard(input: { asker: string; organization: SettingsOrganization; members: readonly SettingsMember[]; names?: Record<string, string> }): Card;
export function memberCard(input: { asker: string; organization: SettingsOrganization; member: SettingsMember; picked?: string | null }): Card;
export function removeConfirmCard(input: { asker: string; organization: SettingsOrganization; member: { slackId: string } }): Card;
export function addPersonCard(input: { asker: string; organization: SettingsOrganization; candidates: readonly { slackId: string; name?: string | null }[]; picked?: string | null; role?: string | null }): Card;
export function definitionsCard(input: { asker: string; organization: SettingsOrganization }): Card;
export function definitionCard(input: { asker: string; organization: SettingsOrganization; role: string; stages: readonly string[]; actions: readonly string[] }): Card;
export function definitionWords(input: { stages: readonly string[]; actions: readonly string[] }): string;
export function checkingCard(input: { organization: SettingsOrganization; what?: string | null }): Card;
export function connectionsCard(input: { asker: string; organization: SettingsOrganization; lines: readonly { label: string; ok: boolean; detail: string; advice?: string | null }[] }): Card;
export interface SettingsState { asker: string; member?: string | null; person?: string | null; role?: string | null; stages?: string[]; actions?: string[] }
export function settingsState(blocks: readonly Record<string, any>[] | null | undefined): SettingsState | null;
export interface SettingsStep { kind: string; asker?: string | null; member?: string | null; person?: string | null; role?: string | null; stages?: string[]; actions?: string[]; admin?: boolean; selected?: string; fromCard: boolean }
export function settingsAction(action: { actionId?: string; value?: string; selectedOptionValue?: string | null } | null | undefined): SettingsStep | null;
