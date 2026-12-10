// Owner, 2026-12-10 (org-brain #449): every person is an Org Brain user. In a
// Slack place a person is named by their Slack id there when they have one;
// otherwise, and in a web place, by web:<orgId>:<userId>. The two forms never
// collide, so lists and teams can hold both.
const WEB_ID = /^web:([0-9a-f-]{36}):([0-9a-f-]{36})$/;

export const webActorId = (orgId, userId) => `web:${orgId}:${userId}`;
export const isWebId = (id) => WEB_ID.test(String(id ?? ""));

// row: { user_id, external_id } from a members query.
export function personIdOf(orgId, row) {
  return row?.external_id || webActorId(orgId, row?.user_id);
}

// The Org Brain user a person id names in an organisation, or null.
export async function userForPerson(store, { organization, place, personId }) {
  const web = String(personId ?? "").match(WEB_ID);
  if (web) {
    if (web[1] !== organization.id) return null;
    return { id: web[2] };
  }
  if (place?.kind !== "slack") return null;
  return store.userByIdentity({ provider: "slack", tenant: place.workspaceId ?? "", externalId: personId });
}
