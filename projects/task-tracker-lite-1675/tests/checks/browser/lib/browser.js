// Helpers for the browser checks (npm run check:browser, against `npm run start` with
// DEMO_SIGN_IN=1 at http://localhost:3000). Needs Playwright; never loaded by `node --test`.
import { chromium, firefox, webkit, request as playwrightRequest } from 'playwright';

// The started product: BASE_URL when given, else the PORT it was started on, else 3000.
export const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const ENGINES = { chromium, firefox, webkit };

export function browserNames() {
  const wanted = (process.env.CHECK_BROWSERS || 'chromium,firefox,webkit').split(',').map((s) => s.trim()).filter(Boolean);
  return wanted.filter((n) => ENGINES[n]);
}

export async function launch(name = 'chromium') {
  return ENGINES[name].launch();
}

export async function newPage(browser, { width = 1280, height = 900, javaScriptEnabled = true } = {}) {
  const context = await browser.newContext({ baseURL: BASE_URL, viewport: { width, height }, javaScriptEnabled });
  const page = await context.newPage();
  return { context, page };
}

export async function apiContext() {
  return playwrightRequest.newContext({ baseURL: BASE_URL });
}

// Submits a form by clicking (or pressing Enter on) its button and waits until the outcome is on
// the page: the POST has been answered (a server action with client JavaScript, or a plain form
// POST without it), and any navigation or re-render it caused has finished. Waiting only for
// 'load' returned at once with client JavaScript, before the action had finished.
export async function submit(page, locator, { key } = {}) {
  const posted = page.waitForResponse((r) => r.request().method() === 'POST', { timeout: 30000 });
  if (key) await page.keyboard.press(key); else await locator.click();
  await posted;
  await page.waitForLoadState('load');
  await page.waitForLoadState('networkidle');
}

export const DEMO = {
  admin: { name: 'Admin One', email: 'admin.one@demo.test' },
  memberA: { name: 'Member A', email: 'member.a@demo.test' },
  memberB: { name: 'Member B', email: 'member.b@demo.test' },
};

// Signs in with a demo button (by display name) or the free email field.
export async function signIn(page, who) {
  await page.goto('/signin');
  if (who.includes('@')) {
    await page.getByLabel('Email', { exact: true }).fill(who);
    await submit(page, page.getByRole('button', { name: 'Sign in with email' }));
  } else {
    await submit(page, page.getByRole('button', { name: `Sign in as ${who}` }));
  }
  await page.waitForURL((u) => u.pathname !== '/signin' || u.searchParams.has('error'));
}

export async function signOut(page) {
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.waitForURL(/\/signin/);
}

export async function sessionCookies(context) {
  return (await context.cookies()).filter((c) => c.name.includes('authjs.session-token'));
}

export function pathOf(page) {
  const u = new URL(page.url());
  return u.pathname + u.search;
}

// Account screens (ISS-011).
export async function createAccount(adminPage, { email, displayName, role = 'Member' }) {
  await adminPage.goto('/accounts/new');
  await adminPage.getByLabel('Sign-in email', { exact: true }).fill(email);
  await adminPage.getByLabel('Display name', { exact: true }).fill(displayName);
  await adminPage.getByLabel('Role', { exact: true }).selectOption({ label: role });
  await adminPage.getByRole('button', { name: 'Create account' }).click();
  await adminPage.waitForURL(/\/accounts$/);
}

export async function openAccount(adminPage, displayName) {
  await adminPage.goto('/accounts');
  await adminPage.getByRole('link', { name: displayName, exact: true }).click();
  await adminPage.waitForURL(/\/accounts\/\d+$/);
}

export async function setAccountStatus(adminPage, displayName, action) {
  await openAccount(adminPage, displayName);
  const label = action === 'disable' ? 'Disable account' : 'Re-enable account';
  await submit(adminPage, adminPage.getByRole('button', { name: label }));
}

export async function changeRole(adminPage, displayName, roleLabel) {
  await openAccount(adminPage, displayName);
  await adminPage.getByLabel('Role', { exact: true }).selectOption({ label: roleLabel });
  await submit(adminPage, adminPage.getByRole('button', { name: 'Save role' }));
}

export function unique(label) {
  return `${label}${Date.now().toString(36)}`;
}

// Task screens (ISS-010).
export async function createTask(page, { title, description = '', assignee = 'Unassigned' }) {
  await page.goto('/tasks/new');
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Description', { exact: true }).fill(description);
  await page.getByLabel('Assignee', { exact: true }).selectOption({ label: assignee });
  await page.getByRole('button', { name: 'Create task' }).click();
  await page.waitForURL(/\/tasks\/\d+$/);
  return Number(new URL(page.url()).pathname.split('/').pop());
}

export async function setAssignee(page, taskId, assignee) {
  await page.goto(`/tasks/${taskId}`);
  await page.getByLabel('Assignee', { exact: true }).selectOption({ label: assignee });
  await submit(page, page.getByRole('button', { name: 'Save assignee' }));
}

export async function setStatus(page, taskId, statusLabel) {
  await page.goto(`/tasks/${taskId}`);
  await page.getByLabel('New status', { exact: true }).selectOption({ label: statusLabel });
  await submit(page, page.getByRole('button', { name: 'Save status' }));
}

// Rows of the task list as [title, assignee, status].
export async function listRows(page, query = '') {
  await page.goto(`/tasks${query}`);
  return page.locator('table tbody tr').evaluateAll((rows) =>
    rows.map((r) => [...r.querySelectorAll('td')].map((td) => td.textContent.trim())));
}

export function emailFor(name) {
  return `${name.trim().replace(/\s+/g, '.').toLowerCase()}@demo.test`;
}

// SRS 13, SC-001 data.
export const SC_TITLE = 'Prepare team agenda';
export const SC_DESCRIPTION = 'Topics for the weekly meeting';
