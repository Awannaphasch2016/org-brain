// System test harness. Starts the real server entry point (src/main.mjs) as
// its own process, with a test identity provider adapter, and talks to it
// only over HTTP: the same public entry points a browser uses.
// Node built-ins only.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const projectDir = path.join(here, '..', '..');
const mainPath = path.join(projectDir, 'src', 'main.mjs');
const adapterPath = path.join(here, 'idp-adapter.mjs');

export function tempStoreFile(label) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `ttl-sys-${label}-`));
  return path.join(dir, 'data', 'store.json');
}

// Starts one server process on a free port. INSECURE_COOKIE=1 only because
// the sandbox has no TLS; one test checks the default is a Secure cookie.
export async function startServer(storeFile, extraEnv = {}) {
  const child = spawn(process.execPath, [mainPath], {
    env: { PATH: process.env.PATH, PORT: '0', STORE_FILE: storeFile, IDP_ADAPTER: adapterPath, INSECURE_COOKIE: '1', ...extraEnv },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  let err = '';
  child.stderr.on('data', (d) => (err += d));
  const port = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`server did not start: ${err}`)), 10000);
    child.stdout.on('data', (d) => {
      out += d;
      const m = out.match(/"port":(\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve(Number(m[1]));
      }
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`server exited ${code}: ${err}`));
    });
  });
  return { child, base: `http://127.0.0.1:${port}`, stderr: () => err };
}

export async function stopServer(server, signal = 'SIGKILL') {
  const { child } = server;
  if (child.exitCode !== null || child.signalCode !== null) return;
  const exited = once(child, 'exit');
  child.kill(signal);
  await exited;
}

// A minimal browser: its own cookie jar, manual redirects. A new browser is
// a new browser session with no cookies.
export function createBrowser(base) {
  const jar = new Map();
  const setCookies = [];
  function keep(res) {
    for (const c of res.headers.getSetCookie()) {
      setCookies.push(c);
      const [pair, ...attrs] = c.split(';');
      const i = pair.indexOf('=');
      const name = pair.slice(0, i).trim();
      const value = pair.slice(i + 1).trim();
      const maxAge = attrs.map((a) => a.trim()).find((a) => a.toLowerCase().startsWith('max-age='));
      if (value === '' || (maxAge && Number(maxAge.split('=')[1]) <= 0)) jar.delete(name);
      else jar.set(name, value);
    }
  }
  async function request(p, { method = 'GET', body, headers = {} } = {}) {
    const h = { ...headers };
    if (jar.size && !h.cookie) h.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
    if (body !== undefined && !h['content-type']) h['content-type'] = 'application/json';
    const res = await fetch(base + p, {
      method,
      headers: h,
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      redirect: 'manual',
    });
    keep(res);
    return res;
  }
  async function json(p, opts) {
    const res = await request(p, opts);
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { status: res.status, data, text, headers: res.headers };
  }
  // Follows the sign-in flow: app -> identity provider -> callback.
  async function signIn(code) {
    const start = await request('/auth/login');
    const idpUrl = new URL(start.headers.get('location'));
    const state = idpUrl.searchParams.get('state');
    return request(`/auth/callback?state=${encodeURIComponent(state)}&code=${encodeURIComponent(code)}`);
  }
  const signOut = () => request('/auth/logout', { method: 'POST' });
  return {
    request,
    json,
    signIn,
    signOut,
    jar,
    setCookies,
    listTasks: async () => (await json('/api/tasks')).data?.tasks,
    createTask: (body) => json('/api/tasks', { method: 'POST', body }),
    assign: (id, assignee_id, extra = {}) => json(`/api/tasks/${encodeURIComponent(id)}/assignee`, { method: 'POST', body: { assignee_id, ...extra } }),
    setStatus: (id, status, extra = {}) => json(`/api/tasks/${encodeURIComponent(id)}/status`, { method: 'POST', body: { status, ...extra } }),
  };
}

// Signs a new browser in as the given identity code and checks it worked.
export async function signedIn(base, code) {
  const b = createBrowser(base);
  const res = await b.signIn(code);
  if (res.status !== 302 || res.headers.get('location') !== '/') {
    throw new Error(`sign-in for ${code} failed with ${res.status}`);
  }
  return b;
}

export const ID = {
  ada: 'org|ada',
  bob: 'org|bob',
  cat: 'org|cat',
  dan: 'org|dan',
};
