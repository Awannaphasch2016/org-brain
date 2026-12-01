// Helpers for the browser checks (npm run check:browser, against `npm run start` with
// DEMO_SIGN_IN=1 at http://localhost:3000). Needs Playwright; never loaded by `node --test`.
import { chromium, firefox, webkit, request as playwrightRequest } from 'playwright';

export const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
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
    await page.getByRole('button', { name: 'Sign in with email' }).click();
  } else {
    await page.getByRole('button', { name: `Sign in as ${who}` }).click();
  }
  await page.waitForLoadState('load');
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
  await adminPage.getByLabel('Sign-in email').fill(email);
  await adminPage.getByLabel('Display name').fill(displayName);
  await adminPage.getByLabel('Role').selectOption({ label: role });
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
  await adminPage.getByRole('button', { name: label }).click();
  await adminPage.waitForLoadState('load');
}

export async function changeRole(adminPage, displayName, roleLabel) {
  await openAccount(adminPage, displayName);
  await adminPage.getByLabel('Role').selectOption({ label: roleLabel });
  await adminPage.getByRole('button', { name: 'Save role' }).click();
  await adminPage.waitForLoadState('load');
}

export function unique(label) {
  return `${label}${Date.now().toString(36)}`;
}
