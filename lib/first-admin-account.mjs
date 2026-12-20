// The first admin account of a generated project (GLOSSARY.md; plan:
// docs/first-admin-account-plan.md; CD-051). When karant.ai creates a
// project's Vercel project, it makes a random temporary password, sets it on
// Vercel with the email of the person who started the project, and keeps an
// encrypted copy for the one-time page that shows it to that person. The
// project's own bootstrap step creates the account from those two settings.
//
// The password is never returned to a caller that posts anything: only the
// encrypted copy leaves this file.
import { randomInt } from "node:crypto";
import { seal } from "./secret-box.mjs";

export const FIRST_ADMIN_EMAIL_ENV = "FIRST_ADMIN_EMAIL";
export const FIRST_ADMIN_PASSWORD_ENV = "FIRST_ADMIN_TEMP_PASSWORD";

// No look-alike characters (0/O, 1/l/I), so it can be typed from the page.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
export const TEMPORARY_PASSWORD_LENGTH = 24;

export function temporaryPassword(length = TEMPORARY_PASSWORD_LENGTH) {
  if (!Number.isInteger(length) || length < TEMPORARY_PASSWORD_LENGTH) throw new Error(`a temporary password has at least ${TEMPORARY_PASSWORD_LENGTH} characters`);
  let text = "";
  for (let i = 0; i < length; i += 1) text += ALPHABET[randomInt(ALPHABET.length)];
  return text;
}

// The Vercel settings, sensitive so nobody can read them back, for both the
// walkthrough (preview) and the release (production).
export function firstAdminVariables({ email, password }) {
  const entries = [];
  for (const target of ["production", "preview"]) {
    entries.push({ key: FIRST_ADMIN_EMAIL_ENV, value: email, type: "sensitive", target: [target] });
    entries.push({ key: FIRST_ADMIN_PASSWORD_ENV, value: password, type: "sensitive", target: [target] });
  }
  return entries;
}

function plainEmail(value) {
  const text = String(value ?? "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? text : null;
}

// store: { firstAdminAccount(projectKey), recordFirstAdminAccount({ projectKey,
// email, sealedPassword }) -> boolean, forgetFirstAdminAccount(projectKey) }
// (lib/platform-store.mjs). key: the platform's encryption key
// (lib/secret-box.mjs keyFrom). Returns a function the Vercel step calls with
// setVariables, like the database step (lib/vercel-previews.mjs).
//
// Safe to repeat: a project that already has one is left as it is, so the
// person's password never changes behind their back.
export function firstAdminStep({ store, key, projectKey, email }) {
  return async (setVariables) => {
    const existing = await store.firstAdminAccount(projectKey);
    if (existing) return { status: "exists", email: existing.email };
    const to = plainEmail(email);
    if (!to) return { status: "no-email" };
    const password = temporaryPassword();
    const recorded = await store.recordFirstAdminAccount({ projectKey, email: to, sealedPassword: seal(password, key) });
    if (!recorded) return { status: "exists", email: to };
    try {
      await setVariables(firstAdminVariables({ email: to, password }));
    } catch (error) {
      // Nothing half-made stays: the next approval tries again from the start.
      await store.forgetFirstAdminAccount(projectKey);
      throw error;
    }
    return { status: "created", email: to };
  };
}

// A sentence for the project's thread. It holds no password.
export function firstAdminLine(result) {
  if (!result) return "";
  if (result.status === "created") return ` A first admin account is prepared for ${result.email}: its temporary password is set on Vercel and kept encrypted by karant.ai, and is never posted here.`;
  if (result.status === "no-email") return " No first admin account was prepared: karant.ai does not know the email of the person who started this project.";
  if (result.status === "failed") return ` The first admin account was not prepared: ${result.summary}. The next approval of this project's plan tries again.`;
  return "";
}

// CD-051: walkthrough links are public for now. Vercel's own login in front
// of the site is turned off; the project's sign-in protects it.
export async function makeSitePublic(vercel, project) {
  await vercel("PATCH", `/v9/projects/${encodeURIComponent(project.id)}`, { ssoProtection: null });
}
