export const ROUTINE_BETA: string;
export function ROUTINE_FIRE_URL(task: string): string;
export type RoutineSettings = { task: string; token: string; base: string };
export function routineSettings(env: Record<string, string | undefined> | null | undefined, prefix: string): RoutineSettings | null;
export function newRunKey(random?: (size: number) => Buffer): { key: string; hash: string };
export function keyMatches(given: string | null | undefined, hash: string | null | undefined): boolean;
export function bearerKey(request: { headers?: { get?: (name: string) => string | null } } | null | undefined): string | null;
export const RUN_KEY_HEADERS_LINE: string;
export function fireRoutine(input: { settings: RoutineSettings; text: string; name: string; regenerate?: string; fetchImpl?: typeof fetch }): Promise<{ sessionUrl: string }>;
export type Routine<S extends RoutineSettings = RoutineSettings> = Readonly<{
  name: string;
  envPrefix: string;
  notSetUp: string;
  settings(env?: Record<string, string | undefined>): S | null;
  fire(input: { settings: S; text: string; fetchImpl?: typeof fetch }): Promise<{ sessionUrl: string }>;
}>;
export function defineRoutine<E extends object = {}>(input: { name: string; envPrefix: string; regenerate?: string; extra?: ((env: Record<string, string | undefined>) => E) | null }): Routine<RoutineSettings & E>;
