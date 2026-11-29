// Test helpers: a stub organisation identity provider and an HTTP client
// that follows the sign-in redirects and keeps a cookie jar per "browser".

import { once } from 'node:events';

export const IDP_ORIGIN = 'https://idp.example.test';

// Stub identity provider adapter (DF-003 interface). Each sign-in code maps
// to an identity. `team: true` marks internal team identities.
export function createFakeIdp(identities) {
  return {
    authorizationUrl({ state, redirectUri }) {
      const u = new URL('/authorize', IDP_ORIGIN);
      u.searchParams.set('state', state);
      u.searchParams.set('redirect_uri', redirectUri);
      return u.href;
    },
    async authenticate({ query }) {
      return identities[query.code] ?? null;
    },
  };
}

export const teamOnly = (identity) => identity.team === true;

export async function listen(server) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  return `http://127.0.0.1:${port}`;
}

export async function close(server) {
  server.closeAllConnections?.();
  await new Promise((r) => server.close(r));
}

// A minimal browser: one cookie jar, manual redirects.
export function createBrowser(base) {
  const jar = new Map();
  function store(res) {
    for (const c of res.headers.getSetCookie()) {
      const [pair, ...attrs] = c.split(';');
      const i = pair.indexOf('=');
      const name = pair.slice(0, i).trim();
      const value = pair.slice(i + 1).trim();
      const maxAge = attrs.map((a) => a.trim()).find((a) => a.toLowerCase().startsWith('max-age='));
      if (value === '' || (maxAge && Number(maxAge.split('=')[1]) <= 0)) jar.delete(name);
      else jar.set(name, value);
    }
  }
  async function request(path, { method = 'GET', body, headers = {} } = {}) {
    const h = { ...headers };
    if (jar.size) h.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
    if (body !== undefined && !h['content-type']) h['content-type'] = 'application/json';
    const res = await fetch(base + path, {
      method,
      headers: h,
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      redirect: 'manual',
    });
    store(res);
    return res;
  }
  async function signIn(code) {
    const start = await request('/auth/login');
    const idpUrl = new URL(start.headers.get('location'));
    const state = idpUrl.searchParams.get('state');
    return request(`/auth/callback?state=${encodeURIComponent(state)}&code=${encodeURIComponent(code)}`);
  }
  async function signOut() {
    return request('/auth/logout', { method: 'POST' });
  }
  return { request, signIn, signOut, jar };
}
