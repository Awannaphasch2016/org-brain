// Owner, 2026-12-10 (org-brain-ui #16): Org Brain UI is a channel of its own,
// for people who need no Slack account. They sign in with Clerk, which only
// proves who they are. Org Brain keeps the user, the membership and the job
// role, and every permission is still asked of the same mayAct.
//
// This file holds the two pieces that need no service of their own:
// - checking a Clerk session token against Clerk's public keys (JWKS), so no
//   secret is shared with the web app;
// - link invitations, until there is an email provider: an admin makes a
//   link, and the person who opens it signed in becomes a member with the
//   role the admin chose.
import { createHash, createPublicKey, randomBytes, verify } from "node:crypto";
import { jobRoleFrom } from "./job-roles.mjs";

export const CLERK = "clerk";
export const INVITATION_DAYS = 7;
const SKEW_SECONDS = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

const b64url = (text) => Buffer.from(String(text).replace(/-/g, "+").replace(/_/g, "/"), "base64");
const json = (part) => JSON.parse(b64url(part).toString("utf8"));
export const tokenHash = (token) => createHash("sha256").update(String(token)).digest("hex");

// Clerk publishes its keys at <issuer>/.well-known/jwks.json.
export async function fetchJwks(issuer, { fetchImpl = fetch } = {}) {
  const response = await fetchImpl(`${String(issuer).replace(/\/+$/, "")}/.well-known/jwks.json`);
  if (!response.ok) throw new Error(`Clerk's keys could not be read (HTTP ${response.status})`);
  const body = await response.json();
  if (!Array.isArray(body?.keys)) throw new Error("Clerk's keys are not in the expected form");
  return body.keys;
}

// Whether a token's azp claim is one allowed party: the same origin, or one
// that a ^…$ pattern matches. A pattern that cannot be read matches nothing.
function partyMatches(party, azp) {
  if (party.startsWith("^") && party.endsWith("$")) {
    try {
      return new RegExp(party).test(azp);
    } catch {
      return false;
    }
  }
  return party === azp;
}

// A Clerk session token (an RS256 JWT), checked against Clerk's keys.
//   issuer           the Clerk instance's issuer URL (the tenant of the identity)
//   keys             the instance's JWKS keys (fetchJwks)
//   authorizedParties  origins allowed in the token's azp claim; empty: any.
//                      An entry written as ^…$ is a pattern, for the web's
//                      branch previews (org-brain-ui #35).
// Returns { sub, sid } or throws with the reason the token was refused.
export function verifyClerkToken(token, { issuer, keys, authorizedParties = [], now = Date.now() } = {}) {
  const parts = String(token ?? "").split(".");
  if (parts.length !== 3) throw new Error("not a session token");
  let header;
  let claims;
  try {
    header = json(parts[0]);
    claims = json(parts[1]);
  } catch {
    throw new Error("not a session token");
  }
  if (header?.alg !== "RS256") throw new Error("unexpected signing algorithm");
  const jwk = (keys ?? []).find((key) => key?.kid === header.kid && key?.kty === "RSA");
  if (!jwk) throw new Error("signed with an unknown key");
  const signed = verify("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), createPublicKey({ key: jwk, format: "jwk" }), b64url(parts[2]));
  if (!signed) throw new Error("the signature does not match");
  const seconds = Math.floor(now / 1000);
  if (!Number.isInteger(claims.exp) || claims.exp + SKEW_SECONDS < seconds) throw new Error("the session has expired");
  if (Number.isInteger(claims.nbf) && claims.nbf - SKEW_SECONDS > seconds) throw new Error("the session is not valid yet");
  if (!issuer || claims.iss !== String(issuer).replace(/\/+$/, "")) throw new Error("issued by another Clerk instance");
  if (authorizedParties.length && claims.azp && !authorizedParties.some((party) => partyMatches(party, claims.azp))) throw new Error("issued for another site");
  if (typeof claims.sub !== "string" || !claims.sub) throw new Error("names no user");
  return { sub: claims.sub, sid: typeof claims.sid === "string" ? claims.sid : null };
}

// The Org Brain user behind a verified Clerk user, or null: a Clerk user
// nobody invited has no access.
export async function webUser(store, { issuer, sub }) {
  return store.userByIdentity({ provider: CLERK, tenant: issuer, externalId: sub });
}

// A link's secret token and when the link expires.
function newLink({ now, days, random }) {
  return { token: random(32).toString("base64url"), expiresAt: new Date(now.getTime() + days * DAY_MS) };
}

// A new link invitation to an organisation. Returns the token, which is shown
// once (only its hash is stored), and when it expires.
// jobRole: a role key (pm, sa, ae, dev, in any case) or nothing; anything
// else is refused, so a link never carries a role the platform cannot read.
export async function inviteByLink(store, { orgId, invitedBy = null, jobRole = "", now = new Date(), days = INVITATION_DAYS, random = randomBytes }) {
  const given = String(jobRole ?? "").trim();
  if (given && !jobRoleFrom(given)) throw new Error(`"${given}" is not a role. The roles are: pm, sa, ae, dev`);
  jobRole = given ? jobRoleFrom(given) : "";
  const { token, expiresAt } = newLink({ now, days, random });
  await store.createInvitation({ orgId, tokenHash: tokenHash(token), jobRole, invitedBy, expiresAt });
  return { token, expiresAt };
}

// A personal sign-in link for a member who already is an Org Brain user (a
// Slack member, org-brain #449). Returns { token, expiresAt }.
export async function inviteMember(store, { orgId, userId, invitedBy = null, now = new Date(), days = INVITATION_DAYS, random = randomBytes }) {
  const { token, expiresAt } = newLink({ now, days, random });
  await store.createInvitation({ orgId, tokenHash: tokenHash(token), invitedBy, expiresAt, forUser: userId });
  return { token, expiresAt };
}

// An email as a person typed or Clerk gave it, or null when it is not one.
export function cleanEmail(text) {
  const value = String(text ?? "").trim().toLowerCase();
  return /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(value) && value.length <= 254 ? value : null;
}

async function acceptPersonal(store, { invitation, token, issuer, sub, now }) {
  const known = await webUser(store, { issuer, sub });
  if (known && known.id !== invitation.for_user) return { ok: false, reason: "This link is for someone else. Sign out, then open it signed in as yourself." };
  const claimed = await store.claimInvitation({ tokenHash: tokenHash(token), userId: invitation.for_user, now });
  if (!claimed) return { ok: false, reason: "This link was already used or has expired. Ask an organization admin for a new one." };
  if (!known) await store.linkIdentity({ userId: invitation.for_user, provider: CLERK, tenant: issuer, externalId: sub });
  return { ok: true, orgId: claimed.org_id, userId: invitation.for_user };
}

// Accepting a link while signed in with Clerk. The Clerk user becomes (or
// already is) an Org Brain user, and a member of the invitation's
// organisation with its role. A used or expired link is refused.
// Returns { ok: true, orgId, userId } or { ok: false, reason }.
export async function acceptInvitation(store, { token, issuer, sub, displayName = "", email = "", now = new Date() }) {
  // Org brain #449, step 6: a personal link belongs to a user who exists.
  // Accepting it links this web sign-in to that user, once; nobody else can use it.
  const invitation = await store.invitationByHash(tokenHash(String(token ?? "")));
  if (invitation?.for_user) return acceptPersonal(store, { invitation, token, issuer, sub, now });
  const known = await webUser(store, { issuer, sub });
  const user = known ?? (await store.createUser({ displayName: String(displayName || "Org Brain UI user").slice(0, 120) }));
  if (!known) await store.linkIdentity({ userId: user.id, provider: CLERK, tenant: issuer, externalId: sub });
  const claimed = await store.claimInvitation({ tokenHash: tokenHash(token), userId: user.id, now });
  if (!claimed) return { ok: false, reason: "This invitation was already used or has expired. Ask an organization admin for a new one." };
  await store.addMember({ orgId: claimed.org_id, userId: user.id });
  // Org-brain-ui #211: a member as Slack onboarding makes one, with the
  // organisation's member role, so the pages every member may read open.
  await store.assignRole({ userId: user.id, role: "org_member", orgId: claimed.org_id });
  const role = jobRoleFrom(claimed.job_role);
  if (role) await store.setJobRole({ orgId: claimed.org_id, userId: user.id, role });
  if (cleanEmail(email)) await store.setProfile({ userId: user.id, email: cleanEmail(email) });
  return { ok: true, orgId: claimed.org_id, userId: user.id };
}
