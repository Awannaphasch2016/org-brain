// Process-wide application instance for Next.js (middleware, pages and server actions).
// Thin wiring: not loaded by the tests, which build the same app with createApp().
import { createPool } from '../db/pg.js';
import { createDataAccess } from '../db/data.js';
import { createApp } from '../app.js';

const KEY = Symbol.for('task-tracker-lite.app');

export function getApp() {
  if (!globalThis[KEY]) {
    globalThis[KEY] = createPool()
      .then((pool) => createApp({ data: createDataAccess(pool) }))
      .catch((error) => {
        globalThis[KEY] = null;
        throw error;
      });
  }
  return globalThis[KEY];
}
