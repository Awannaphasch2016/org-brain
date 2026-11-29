// API routes for I-003, I-004 and I-005. The server only calls these after
// C-002 has established a valid session; `member` is the session identity.

import { readJson, sendJson } from './http.mjs';

export function createApi({ commands }) {
  return async function api(req, res, url, member) {
    const { pathname } = url;

    // I-003 create task
    if (pathname === '/api/tasks' && req.method === 'POST') {
      const body = await readJson(req);
      const task = commands.createTask(member, body);
      sendJson(res, 201, { task });
      return true;
    }

    return false;
  };
}
