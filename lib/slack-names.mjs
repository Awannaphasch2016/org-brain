// A member added from Slack is named as Slack names them, not "Slack U…"
// (owner, 18 Dec 2026). users.info needs users:read, which the app has
// (lib/document-delivery.mjs approverIdentity). A name Slack does not give
// is left as it was, never guessed.

const PLACEHOLDER = /^Slack [UW][A-Z0-9]+$/;

export function isPlaceholderName(name) {
  return PLACEHOLDER.test(String(name ?? ""));
}

// slack(method, body): a Slack Web API caller (lib/slack-token.ts slackWebApi).
export async function slackNameOf(slack, slackId) {
  if (!/^[UW][A-Z0-9]+$/.test(String(slackId ?? ""))) return null;
  const info = await Promise.resolve(slack("users.info", { user: slackId })).catch(() => null);
  const user = info?.ok === true ? info.user ?? null : null;
  const name = user?.real_name || user?.profile?.real_name_normalized || user?.profile?.real_name || user?.profile?.display_name || user?.name || "";
  return String(name).trim() || null;
}

// Gives each active member of an organisation who is still named
// "Slack U…" their Slack name. nameOf(slackId) -> name or null. Returns the
// Slack ids renamed.
export async function repairSlackNames(store, { orgId, tenant, nameOf }) {
  const renamed = [];
  for (const row of await store.activeMembers(orgId, { tenant })) {
    if (!row.external_id) continue;
    const user = await store.userById(row.user_id);
    if (!user || !isPlaceholderName(user.display_name)) continue;
    const name = await nameOf(row.external_id);
    if (!name || isPlaceholderName(name)) continue;
    await store.setDisplayName({ userId: row.user_id, displayName: name });
    renamed.push(row.external_id);
  }
  return renamed;
}
