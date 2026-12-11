// ISS-007: access and session rules (FR-015, FR-016, FR-019, FR-020, P-010 unit part).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { isAllowed, newSessionToken, hashToken, sessionState, SESSION_DAYS } from '../src/lib/access.mjs';

const OWNER = 'anak@example.com';
const DAY = 24 * 60 * 60 * 1000;

test('isAllowed accepts only a verified e-mail equal case-insensitively to the allowed account', () => {
  assert.equal(isAllowed({ email: 'anak@example.com', emailVerified: true }, OWNER), true);
  assert.equal(isAllowed({ email: 'Anak@Example.COM', emailVerified: true }, 'ANAK@example.com'), true);
  assert.equal(isAllowed({ email: 'anak@example.com', emailVerified: false }, OWNER), false);
  assert.equal(isAllowed({ email: 'anak@example.com' }, OWNER), false);
  assert.equal(isAllowed({ email: 'other@example.com', emailVerified: true }, OWNER), false);
  assert.equal(isAllowed({ email: 'anak@example.com.evil', emailVerified: true }, OWNER), false);
  assert.equal(isAllowed({ email: '', emailVerified: true }, OWNER), false);
});

test('isAllowed refuses everything when no allowed account is set', () => {
  for (const allowed of [null, undefined, '', '  ']) {
    assert.equal(isAllowed({ email: 'anak@example.com', emailVerified: true }, allowed), false);
    assert.equal(isAllowed({ email: '', emailVerified: true }, allowed), false);
  }
});

test('newSessionToken returns a 32-byte base64url token and its SHA-256 hex hash', () => {
  const { token, tokenHash } = newSessionToken();
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  assert.equal(Buffer.from(token, 'base64url').length, 32);
  assert.match(tokenHash, /^[0-9a-f]{64}$/);
  assert.equal(tokenHash, createHash('sha256').update(token).digest('hex'));
  assert.equal(hashToken(token), tokenHash);
  assert.notEqual(newSessionToken().token, token);
});

test('sessionState: none, valid, expired at exactly created_at + 30 days and later', () => {
  const created = new Date('2026-12-01T00:00:00Z');
  const s = { tokenHash: 'h', accountEmail: OWNER, createdAt: created };
  assert.equal(SESSION_DAYS, 30);
  assert.equal(sessionState(null, created, OWNER), 'none');
  assert.equal(sessionState(s, created, OWNER), 'valid');
  assert.equal(sessionState(s, new Date(created.getTime() + 30 * DAY - 1), OWNER), 'valid');
  assert.equal(sessionState(s, new Date(created.getTime() + 30 * DAY), OWNER), 'expired');
  assert.equal(sessionState(s, new Date(created.getTime() + 31 * DAY), OWNER), 'expired');
  assert.equal(sessionState({ ...s, createdAt: created.toISOString() }, created, OWNER), 'valid');
});

test('sessionState: account_changed when the session e-mail differs or no allowed account is set', () => {
  const now = new Date('2026-12-02T00:00:00Z');
  const s = { tokenHash: 'h', accountEmail: OWNER, createdAt: new Date('2026-12-01T00:00:00Z') };
  assert.equal(sessionState(s, now, 'someone-else@example.com'), 'account_changed');
  assert.equal(sessionState(s, now, null), 'account_changed');
  assert.equal(sessionState(s, now, ''), 'account_changed');
  assert.equal(sessionState(s, now, 'ANAK@example.com'), 'valid');
});
