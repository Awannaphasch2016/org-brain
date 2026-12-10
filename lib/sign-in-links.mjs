// Owner, 2026-12-10 (org-brain #449, step 6): every non-bot member of the
// Slack workspace needs a way to sign in to Org Brain UI. Each is already an
// Org Brain user; the Slack app sends them, privately, a personal link that
// connects their web sign-in to that user, so their role, projects and
// approvals carry over. No email matching: the link in their own Slack
// messages is what shows it is them. A member who has not signed in yet keeps
// working in Slack as before.
import { inviteMember } from "./web-identity.mjs";

export const SIGN_IN_PATH = "/invite";

export function signInLinkText({ url, organization, days }) {
  return `Your sign-in link for Org Brain UI${organization ? `, for ${organization}` : ""}: <${url}|Sign in to Org Brain UI>. It is personal: it signs you in as yourself, with your role and projects. It works once and expires in ${days} days. You can keep working in Slack as before.`;
}

// post(slackUserId, { text }): sends one private message in Slack.
// baseUrl: Org Brain UI's address (ORG_BRAIN_UI_URL). only: user ids to send
// to (a member just added); otherwise every member without a web sign-in.
// Returns { sent: [slackId], skipped: [{ slackId, why }] }.
export async function sendSignInLinks({ store, orgId, tenant, baseUrl, post, invitedBy = null, only = null, now = new Date(), days = 7 }) {
  if (!baseUrl) throw new Error("Org Brain UI's address is not set (ORG_BRAIN_UI_URL), so no sign-in link can be made");
  const organization = (await store.organizationById(orgId))?.name ?? null;
  const sent = [];
  const skipped = [];
  for (const member of await store.membersWithoutWebSignIn({ orgId, tenant })) {
    if (only && !only.includes(member.user_id)) continue;
    if (await store.openPersonalInvitation({ orgId, userId: member.user_id, now })) {
      skipped.push({ slackId: member.external_id, why: "a link sent earlier is still open" });
      continue;
    }
    const { token } = await inviteMember(store, { orgId, userId: member.user_id, invitedBy, now, days });
    const url = `${String(baseUrl).replace(/\/+$/, "")}${SIGN_IN_PATH}/${token}`;
    try {
      await post(member.external_id, { text: signInLinkText({ url, organization, days }) });
      sent.push(member.external_id);
    } catch (error) {
      skipped.push({ slackId: member.external_id, why: `the message could not be sent (${error instanceof Error ? error.message.slice(0, 80) : "failed"})` });
    }
  }
  return { sent, skipped };
}
