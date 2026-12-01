// Shared pg Pool on DATABASE_URL (pooled) for the task store (C-003) and the session store (C-005).
// The Pool's `error` event is reported through the safe logger with the code only, so an
// idle-connection failure is neither printed by default nor crashes the process.
import pg from 'pg';
import { logEvent } from '../lib/log.mjs';

const KEY = Symbol.for('task-tracker-lite.pool');

export function onPoolError(error) {
  const fields = { event: 'server_error', operation: 'pool' };
  if (error && (typeof error.code === 'string' || typeof error.code === 'number')) fields.errorCode = String(error.code);
  logEvent(fields);
}

export function getPool(env = process.env) {
  if (!globalThis[KEY]) {
    const pool = new pg.Pool({ connectionString: env.DATABASE_URL });
    pool.on('error', onPoolError);
    globalThis[KEY] = pool;
  }
  return globalThis[KEY];
}
