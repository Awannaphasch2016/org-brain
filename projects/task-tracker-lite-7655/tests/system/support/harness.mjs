// System-test harness. It drives the product only through its public entry points:
//  - the provisioning script `main()` (src/scripts/provision.js), as the Vercel build runs it;
//  - the request pipeline the Next.js layer wires up: the middleware decisions
//    (httpsRedirectTarget, decideAccess, auth.currentSession) followed by the page loader or
//    server action handler of createApp() (src/lib/app.js), with page data rendered through
//    the view helpers the pages use (src/lib/ui/view.js).
// Next.js and pg cannot be installed in the offline sandbox (OI-006), so the thin React/Next
// layer is replaced by this pipeline; the business behaviour under it is the shipped code.
import { main as provision } from '../../../src/scripts/provision.js';
import { createApp } from '../../../src/lib/app.js';
import { createDataAccess } from '../../../src/lib/db/data.js';
import { decideAccess, SIGN_IN_PATH } from '../../../src/lib/guard.js';
import { httpsRedirectTarget } from '../../../src/lib/http/https.js';
import { SESSION_COOKIE, COOKIE_OPTIONS } from '../../../src/lib/auth/auth-service.js';
import { listView, detailView } from '../../../src/lib/ui/view.js';
import { PgStandIn } from './pg-stand-in.mjs';

export const HOUR = 60 * 60 * 1000;
export const MINUTE = 60 * 1000;
export const UAT = 'https://task-tracker-lite-git-uat.vercel.app';

export const DEMO = { ACCOUNT_EMAIL: 'demo@uat.example.test', ACCOUNT_PASSWORD: 'demo-Password-1' };
export const REAL = { ACCOUNT_EMAIL: 'anak@example.com', ACCOUNT_PASSWORD: 'Real-secret-77' };

/** One environment (UAT or production): its own database, a clock, and its deployments. */
export class Environment {
  constructor({ start = new Date('2026-12-01T09:00:00Z') } = {}) {
    this.time = start.getTime();
    this.clock = () => new Date(this.time);
    this.db = new PgStandIn({ now: this.clock });
    this.logs = [];
    this.app = null;
  }

  advance(ms) {
    this.time += ms;
  }

  /** A deploy: the provisioning step, then (if it succeeded) a fresh application process. */
  async deploy(env) {
    const out = [];
    const code = await provision(
      { DATABASE_URL: 'postgres://u:p@db.example.test/app?sslmode=require', ...env },
      { connect: async () => this.db, log: (m) => out.push(m), error: (m) => out.push(m) },
    );
    this.logs.push(...out);
    if (code === 0) this.app = createApp({ data: createDataAccess(this.db), clock: this.clock });
    return { code, output: out.join('\n') };
  }

  browser() {
    return new Browser(this);
  }

  storedTasks() {
    return this.db.dump().task;
  }
}

/** A browser cookie store with the get/set shape of Next.js cookies(). */
export class CookieStore {
  constructor() {
    this.map = new Map();
    this.setCookies = [];
  }
  get(name) {
    return this.map.has(name) ? { name, value: this.map.get(name) } : undefined;
  }
  set(name, value, options = {}) {
    this.setCookies.push({ name, value, options: { ...options } });
    if (value === '' || options.maxAge === 0) this.map.delete(name);
    else this.map.set(name, value);
  }
}

const ROUTES = [
  { method: 'GET', re: /^\/$/, run: async (app, c) => app.handlers.listTasks(c), view: (r) => ({ list: listView(r.tasks) }) },
  { method: 'GET', re: /^\/tasks\/new$/, run: async (app, c) => app.handlers.newTaskPage(c), view: () => ({ createForm: true }) },
  { method: 'GET', re: /^\/tasks\/([^/]+)$/, run: async (app, c, m) => app.handlers.taskDetail(c, decodeURIComponent(m[1])), view: (r) => ({ task: detailView(r.task) }) },
  { method: 'GET', re: /^\/sign-in$/, run: async (app, c) => app.handlers.signInPage(c), view: () => ({ signInForm: true }) },
];

/** One browser (cookies shared by its tabs). */
export class Browser {
  constructor(environment) {
    this.env = environment;
    this.cookies = new CookieStore();
  }

  get app() {
    return this.env.app;
  }

  /** The middleware step. Returns a redirect response, or null to continue. */
  async #middleware(method, url, proto) {
    const u = new URL(url, UAT);
    const https = httpsRedirectTarget(u.toString(), proto ?? u.protocol.replace(':', ''));
    if (https) return { status: 308, location: https };
    const session = await this.app.auth.currentSession(this.cookies);
    const decision = decideAccess({ method, pathname: u.pathname, signedIn: Boolean(session) });
    if (decision === 'sign-in') {
      if (this.cookies.get(SESSION_COOKIE)) this.cookies.set(SESSION_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 });
      return { status: 303, location: SIGN_IN_PATH };
    }
    if (decision === 'home') return { status: 303, location: '/' };
    return null;
  }

  /** GET a page, following redirects as a browser does. Returns { path, status, ...page }. */
  async open(path, { proto } = {}) {
    for (let hops = 0; hops < 5; hops += 1) {
      const mw = await this.#middleware('GET', path, proto);
      if (mw) {
        if (mw.status === 308) return { path, status: 308, location: mw.location };
        path = mw.location;
        continue;
      }
      const pathname = new URL(path, UAT).pathname;
      const route = ROUTES.find((r) => r.method === 'GET' && r.re.test(pathname));
      if (!route) return { path: pathname, status: 404 };
      const result = await route.run(this.app, this.cookies, pathname.match(route.re));
      if (result?.redirect) {
        path = result.redirect;
        continue;
      }
      if (result?.notFound) return { path: pathname, status: 404 };
      return { path: pathname, status: 200, ...route.view(result) };
    }
    throw new Error('redirect loop');
  }

  /**
   * Submits a server action from the page at `path` (Next.js posts actions to the page URL).
   * Goes through the middleware first. A redirect result is followed with GET.
   */
  async submit(path, action, fields = {}) {
    const mw = await this.#middleware('POST', path);
    if (mw) return { ...(await this.open(mw.location)), actionResult: null, intercepted: true };
    return this.#finish(path, await this.#call(action, fields));
  }

  /** The same server action sent directly, without passing the middleware (P-003). */
  async direct(action, fields = {}) {
    return this.#call(action, fields);
  }

  async #call(action, fields) {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.set(k, v);
    if (action === 'signOut') return this.app.handlers.signOut(this.cookies);
    return this.app.handlers[action](this.cookies, form);
  }

  async #finish(path, result) {
    if (result?.redirect) return { ...(await this.open(result.redirect)), actionResult: result };
    return { path, status: result?.notFound ? 404 : 200, actionResult: result };
  }

  // Convenience steps a user takes.
  signIn(email, password) {
    return this.submit('/sign-in', 'signIn', { email, password });
  }
  signOut(from = '/') {
    return this.submit(from, 'signOut');
  }
  createTask(title, description = '') {
    return this.submit('/tasks/new', 'createTask', { title, description });
  }
  setStatus(id, status) {
    return this.submit(`/tasks/${id}`, 'changeStatus', { id, status });
  }
  hasSessionCookie() {
    return Boolean(this.cookies.get(SESSION_COOKIE));
  }
}

/** Every string anywhere in the page object, to check that no task data leaks. */
export function pageText(page) {
  return JSON.stringify(page ?? {});
}

/** A fresh UAT environment deployed with the demo identity, and a signed-in browser. */
export async function signedInUat() {
  const env = new Environment();
  const deploy = await env.deploy(DEMO);
  if (deploy.code !== 0) throw new Error(`deploy failed: ${deploy.output}`);
  const browser = env.browser();
  const page = await browser.signIn(DEMO.ACCOUNT_EMAIL, DEMO.ACCOUNT_PASSWORD);
  if (page.path !== '/') throw new Error('sign-in did not reach the task list');
  return { env, browser };
}
