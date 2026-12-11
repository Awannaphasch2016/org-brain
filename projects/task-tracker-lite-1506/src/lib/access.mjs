// C-004 Access and session rules (FR-015, FR-016, FR-019, FR-020). Plain module, node:crypto only.
import { randomBytes, createHash } from 'node:crypto';

export const SESSION_DAYS = 30;
export const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000;
export const SESSION_COOKIE = 'ttl_session';

function normEmail(e) {
  return typeof e === 'string' ? e.trim().toLowerCase() : '';
}

// Allowed only for a verified e-mail equal, case-insensitively, to the allowed account.
export function isAllowed({ email, emailVerified } = {}, allowedEmail) {
  const allowed = normEmail(allowedEmail);
  const candidate = normEmail(email);
  if (!allowed || !candidate) return false;
  if (emailVerified !== true) return false;
  return candidate === allowed;
}

export function hashToken(token) {
  return createHash('sha256').update(String(token), 'utf8').digest('hex');
}

export function newSessionToken() {
  const token = randomBytes(32).toString('base64url');
  return { token, tokenHash: hashToken(token) };
}

function timeOf(value) {
  if (value instanceof Date) return value.getTime();
  return new Date(value).getTime();
}

// State of a stored session at this request. created_at is the only input to expiry.
export function sessionState(session, now, allowedEmail) {
  if (!session) return 'none';
  const created = timeOf(session.createdAt);
  const at = timeOf(now);
  if (!Number.isFinite(created) || at >= created + SESSION_MS) return 'expired';
  const allowed = normEmail(allowedEmail);
  if (!allowed || normEmail(session.accountEmail) !== allowed) return 'account_changed';
  return 'valid';
}
