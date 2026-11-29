// Serves the C-001 web interface (ISS-007). Files are read once from an
// explicit allowlist in src/public, so no request path can reach any other
// file on disk (including the C-005 store file).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

// path -> { file, requiresSession }
const ROUTES = {
  '/': { file: 'index.html', requiresSession: true },
  '/index.html': { file: 'index.html', requiresSession: true },
  '/signed-out': { file: 'signed-out.html', requiresSession: false },
  '/app.js': { file: 'app.js', requiresSession: false },
  '/view.mjs': { file: 'view.mjs', requiresSession: false },
  '/client.mjs': { file: 'client.mjs', requiresSession: false },
  '/controller.mjs': { file: 'controller.mjs', requiresSession: false },
  '/styles.css': { file: 'styles.css', requiresSession: false },
};

export function createPages() {
  const files = new Map();
  for (const { file } of Object.values(ROUTES)) {
    if (!files.has(file)) files.set(file, fs.readFileSync(path.join(publicDir, file)));
  }

  return async function pages(req, res, url, member) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return false;
    const route = ROUTES[url.pathname];
    if (!route) return false;
    // The task page is only served to signed-in members; otherwise the
    // server sends the request to the identity provider.
    if (route.requiresSession && !member) return false;
    const body = files.get(route.file);
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(route.file)],
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return true;
  };
}
