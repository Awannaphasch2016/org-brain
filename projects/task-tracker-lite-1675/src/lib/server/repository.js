// Server layer: one Postgres repository per server process (pooled DATABASE_URL).
// Kept on globalThis so development reloads do not open new pools.
import { createPgRepositoryFromEnv } from '../repo/pg.js';

const KEY = Symbol.for('task-tracker-lite.repository');

export function getRepository() {
  if (!globalThis[KEY]) {
    globalThis[KEY] = createPgRepositoryFromEnv(process.env).catch((err) => {
      globalThis[KEY] = undefined;
      throw err;
    });
  }
  return globalThis[KEY];
}
