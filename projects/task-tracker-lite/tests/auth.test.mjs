// ISS-002 acceptance: authentication and session gateway.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createAuthGateway, SESSION_COOKIE } from '../src/auth.mjs';
import { createHttpServer } from '../src/server.mjs';
import { createFakeIdp, teamOnly, listen, close, createBrowser, IDP_ORIGIN } from './helpers.mjs';

const identities = {
  ada: { id: 'idp|ada', displayName: 'Ada', team: true },
  eve: { id: 'idp|eve', displayName: 'Eve Outsider', team: false },
};

let server, base;
const signedIn = [];
const seenByApi = [];
let apiReached = 0;

before(async () => {
  const auth = createAuthGateway({
    identityProvider: createFakeIdp(identities),
    isTeamIdentity: teamOnly,
    onSignIn: (m) => signedIn.push(m),
  });
  server = createHttpServer({
    auth,
    api: async (req, res, url, member) => {
      apiReached++;
      seenByApi.push(member);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ tasks: [{ title: 'secret task' }], member }));
      return true;
    },
  });
  base = await listen(server);
});

after(() => close(server));

test('unauthenticated page request is redirected to the organisation identity provider', async () => {
  const b = createBrowser(base);
  const res = await b.request('/');
  assert.equal(res.status, 302);
  const loc = new URL(res.headers.get('location'));
  assert.equal(loc.origin, IDP_ORIGIN);
  assert.ok(loc.searchParams.get('state'));
});

test('requests to I-003, I-004, I-005 without a valid session are refused before task logic and return no task data (AC-001)', async () => {
  const b = createBrowser(base);
  const before = apiReached;
  for (const [method, path, body] of [
    ['POST', '/api/tasks', { title: 'x', description: 'y' }],
    ['POST', '/api/tasks/1/assignee', { assignee_id: 'u' }],
    ['POST', '/api/tasks/1/status', { status: 'Done' }],
    ['GET', '/api/tasks'],
    ['GET', '/api/members'],
  ]) {
    const res = await b.request(path, { method, body });
    assert.equal(res.status, 401, `${method} ${path}`);
    const text = await res.text();
    assert.ok(!text.includes('secret task'));
  }
  // A forged cookie is not a valid session either.
  const forged = await fetch(base + '/api/tasks', { headers: { cookie: `${SESSION_COOKIE}=forged` } });
  assert.equal(forged.status, 401);
  assert.equal(apiReached, before);
});

test('a team identity signs in; session cookie is secure and HTTP-only; identity is passed downstream', async () => {
  const b = createBrowser(base);
  const res = await b.signIn('ada');
  assert.equal(res.status, 302);
  const setCookie = res.headers.getSetCookie().find((c) => c.startsWith(SESSION_COOKIE + '='));
  assert.ok(setCookie);
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /Secure/);
  assert.match(setCookie, /SameSite=Lax/);
  assert.ok(!setCookie.includes('idp|ada'), 'cookie holds an opaque token, not the identity');
  assert.deepEqual(signedIn.at(-1), { id: 'idp|ada', displayName: 'Ada' });

  const session = await (await b.request('/auth/session')).json();
  assert.deepEqual(session, { signedIn: true, member: { id: 'idp|ada', displayName: 'Ada' } });

  const api = await b.request('/api/tasks');
  assert.equal(api.status, 200);
  assert.deepEqual(seenByApi.at(-1), { id: 'idp|ada', displayName: 'Ada' });
});

test('a non-team identity is refused and gets no session', async () => {
  const b = createBrowser(base);
  const res = await b.signIn('eve');
  assert.equal(res.status, 403);
  assert.ok(!b.jar.has(SESSION_COOKIE));
  assert.equal((await b.request('/api/tasks')).status, 401);
});

test('an unknown identity or a replayed/forged sign-in state is refused', async () => {
  const b = createBrowser(base);
  assert.equal((await b.signIn('nobody')).status, 401);
  const forged = await b.request('/auth/callback?state=made-up&code=ada');
  assert.equal(forged.status, 400);
  assert.ok(!b.jar.has(SESSION_COOKIE));
});

test('signing out ends the session', async () => {
  const b = createBrowser(base);
  await b.signIn('ada');
  const stolen = b.jar.get(SESSION_COOKIE);
  assert.equal((await b.request('/api/tasks')).status, 200);
  const out = await b.signOut();
  assert.equal(out.status, 302);
  assert.ok(!b.jar.has(SESSION_COOKIE));
  assert.equal((await b.request('/api/tasks')).status, 401);
  // The old token is invalid on the server, not only removed from the browser.
  const replay = await fetch(base + '/api/tasks', { headers: { cookie: `${SESSION_COOKIE}=${stolen}` } });
  assert.equal(replay.status, 401);
  assert.deepEqual(await (await b.request('/auth/session')).json(), { signedIn: false });
});

test('expired sessions are refused', async () => {
  let clock = 1_000;
  const auth = createAuthGateway({
    identityProvider: createFakeIdp(identities),
    isTeamIdentity: teamOnly,
    sessionTtlMs: 1000,
    now: () => clock,
  });
  const s = createHttpServer({ auth, api: async (req, res) => { res.end('ok'); return true; } });
  const url = await listen(s);
  try {
    const b = createBrowser(url);
    await b.signIn('ada');
    assert.equal((await b.request('/api/tasks')).status, 200);
    clock += 1001;
    assert.equal((await b.request('/api/tasks')).status, 401);
  } finally {
    await close(s);
  }
});
