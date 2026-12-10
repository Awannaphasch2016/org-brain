export function webActorId(orgId: string, userId: string): string;
export function isWebId(id: unknown): boolean;
export function personIdOf(orgId: string, row: { user_id: string; external_id?: string | null }): string;
export function userForPerson(store: any, input: { organization: { id: string }; place: any; personId: string }): Promise<{ id: string } | null>;
