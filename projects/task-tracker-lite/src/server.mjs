// Single deployable server application (D-003).
// Every request on I-003, I-004 and I-005 (/api/*) passes through C-002
// first. Requests without a valid session are refused before they reach
// task logic or task data. The store (C-005) has no route of its own.

import http from 'node:http';
import { sendError } from './http.mjs';

// api(req, res, url, member) -> Promise<boolean> handled
// pages(req, res, url, member|null) -> Promise<boolean> handled
export function createApp({ auth, api = async () => false, pages = async () => false }) {
  return async function app(req, res) {
    const url = new URL(req.url, 'http://localhost');
    try {
      if (url.pathname.startsWith('/auth/')) {
        if (await auth.handle(req, res, url)) return;
        sendError(res, 404, 'not_found', 'not found');
        return;
      }

      if (url.pathname.startsWith('/api/')) {
        const member = auth.getSession(req);
        if (!member) {
          req.resume();
          sendError(res, 401, 'not_signed_in', 'sign in required');
          return;
        }
        if (await api(req, res, url, member)) return;
        sendError(res, 404, 'not_found', 'not found');
        return;
      }

      const member = auth.getSession(req);
      if (await pages(req, res, url, member)) return;
      if (!member && req.method === 'GET') {
        // Unauthenticated page requests go to the identity provider.
        auth.startSignIn(res);
        return;
      }
      sendError(res, 404, 'not_found', 'not found');
    } catch (err) {
      if (res.headersSent) {
        res.end();
        return;
      }
      if (err && err.status) sendError(res, err.status, err.code || 'bad_request', err.message);
      else sendError(res, 500, 'internal', 'internal error');
    }
  };
}

export function createHttpServer(options) {
  return http.createServer(createApp(options));
}
