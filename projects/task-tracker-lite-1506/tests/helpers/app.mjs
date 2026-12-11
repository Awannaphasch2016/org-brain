// Helpers for tests of the pages and server actions over the stubbed thin layer.
import { stubs, resetStubs } from './stubs.mjs';
import { installFakeDb } from './fake-db.mjs';
import { newSessionToken } from '../../src/lib/access.mjs';

export function freshApp() {
  resetStubs();
  delete globalThis[Symbol.for('task-tracker-lite.pool')];
  return installFakeDb();
}

export function signIn(db, email = 'demo-owner@uat.invalid', createdAt = new Date()) {
  const { token, tokenHash } = newSessionToken();
  db.sessions.set(tokenHash, { token_hash: tokenHash, account_email: email, created_at: createdAt });
  stubs.cookies.set('ttl_session', { value: token });
  return { token, tokenHash };
}

export function form(fields) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

export function addTask(db, { title, description = '', status = 'todo', createdAt = new Date() }) {
  const id = crypto.randomUUID();
  db.tasks.set(id, { id, title, description, status, createdAt });
  return id;
}
