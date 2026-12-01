// ISS-011: account screens in a real browser with client JavaScript turned OFF.
// Leaves Admin One as the only Active Administrator. npm run check:browser.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  launch, newPage, DEMO, signIn, pathOf, createAccount, openAccount, setAccountStatus, changeRole, unique, emailFor,
} from './lib/browser.js';

let browser;
let admin;
let member;
const noJs = { javaScriptEnabled: false };

async function accountRows(page) {
  await page.goto('/accounts');
  return page.locator('table tbody tr').evaluateAll((rows) =>
    rows.map((r) => [...r.querySelectorAll('td')].map((td) => td.textContent.trim())));
}

before(async () => {
  browser = await launch(process.env.ACCOUNTS_BROWSER || 'chromium');
  admin = await newPage(browser, noJs);
  await signIn(admin.page, DEMO.admin.name);
  member = await newPage(browser, noJs);
  await signIn(member.page, DEMO.memberA.name);
});
after(async () => { await browser?.close(); });

test('AC-001: an Administrator creates an account; it is listed as Active Member and its person can sign in', async () => {
  const tag = unique('');
  const name = `Member Three ${tag}`;
  const email = `member3.${tag}@example.test`;
  await createAccount(admin.page, { email, displayName: name, role: 'Member' });
  assert.deepEqual((await accountRows(admin.page)).find((r) => r[0] === name), [name, email, 'Member', 'Active']);
  const p = await newPage(browser, noJs);
  await signIn(p.page, email);
  assert.equal(pathOf(p.page), '/tasks');
  await p.context.close();
});

test('create-account validation keeps the values and links each message to its field', async () => {
  await admin.page.goto('/accounts/new');
  await admin.page.getByLabel('Sign-in email', { exact: true }).fill('not-an-email');
  await admin.page.getByLabel('Display name', { exact: true }).fill('   ');
  await admin.page.getByRole('button', { name: 'Create account' }).click();
  await admin.page.waitForLoadState('load');
  const email = admin.page.getByLabel('Sign-in email', { exact: true });
  assert.equal(await email.inputValue(), 'not-an-email');
  assert.match(await email.getAttribute('aria-describedby'), /account-email-error/);
  assert.match(await admin.page.locator('#account-email-error').textContent(), /valid email address/);
  assert.match(await admin.page.locator('#account-name-error').textContent(), /Display name is required/);
  await admin.page.getByLabel('Sign-in email', { exact: true }).fill(DEMO.memberA.email);
  await admin.page.getByLabel('Display name', { exact: true }).fill('Duplicate');
  await admin.page.getByRole('button', { name: 'Create account' }).click();
  await admin.page.waitForLoadState('load');
  assert.equal(await admin.page.locator('#account-email-error').textContent(), 'This email already belongs to another account');
});

test('AC-010 and AC-015: all accounts with email, role and status, ordered alice, Bob, Charlie (Disabled)', async () => {
  const tag = unique(' ');
  for (const n of ['Charlie', 'alice', 'Bob']) await createAccount(admin.page, { email: emailFor(`${n}${tag}`), displayName: `${n}${tag}` });
  await setAccountStatus(admin.page, `Charlie${tag}`, 'disable');
  const rows = (await accountRows(admin.page)).filter((r) => r[0].endsWith(tag));
  assert.deepEqual(rows.map((r) => r[0]), [`alice${tag}`, `Bob${tag}`, `Charlie${tag}`]);
  assert.deepEqual(rows[2].slice(1), [emailFor(`Charlie${tag}`), 'Member', 'Disabled']);
});

test('AC-012: a role change to Administrator shows in the reloaded list (then changed back)', async () => {
  const name = unique('Promoted ');
  await createAccount(admin.page, { email: emailFor(name), displayName: name });
  await changeRole(admin.page, name, 'Administrator');
  assert.equal((await accountRows(admin.page)).find((r) => r[0] === name)[2], 'Administrator');
  await changeRole(admin.page, name, 'Member');
  assert.equal((await accountRows(admin.page)).find((r) => r[0] === name)[2], 'Member');
});

test('AC-018: a new display name shows everywhere; the email is shown and not editable; no delete is offered', async () => {
  const name = unique('Rename me ');
  const email = emailFor(name);
  await createAccount(admin.page, { email, displayName: name });
  await openAccount(admin.page, name);
  await admin.page.getByText(email, { exact: true }).waitFor();
  assert.equal(await admin.page.locator(`input[value="${email}"]`).count(), 0);
  assert.equal(await admin.page.getByLabel('Sign-in email').count(), 0);
  assert.equal(await admin.page.getByRole('button', { name: /delete/i }).count(), 0);
  assert.equal(await admin.page.getByRole('link', { name: /delete/i }).count(), 0);
  const renamed = `Member Renamed ${unique('')}`;
  await admin.page.getByLabel('Display name', { exact: true }).fill(renamed);
  await admin.page.getByRole('button', { name: 'Save name' }).click();
  await admin.page.getByRole('heading', { level: 1, name: renamed }).waitFor();
  assert.deepEqual((await accountRows(admin.page)).find((r) => r[1] === email)?.[0], renamed);
  await admin.page.goto('/tasks/new');
  assert.ok((await admin.page.locator('#task-assignee option').allTextContents()).includes(renamed));
});

test('FR-010: the only Active Administrator cannot be disabled or changed to Member', async () => {
  await setAccountStatus(admin.page, DEMO.admin.name, 'disable');
  await admin.page.getByRole('alert').filter({ hasText: 'There must be at least one active Administrator' }).waitFor();
  await changeRole(admin.page, DEMO.admin.name, 'Member');
  await admin.page.getByRole('alert').filter({ hasText: 'There must be at least one active Administrator' }).waitFor();
  const row = (await accountRows(admin.page)).find((r) => r[0] === DEMO.admin.name);
  assert.deepEqual(row.slice(2), ['Administrator', 'Active']);
});

test('AC-021: a change based on an old version shows "This account was changed by someone else"', async () => {
  const name = unique('Stale account ');
  await createAccount(admin.page, { email: emailFor(name), displayName: name });
  await openAccount(admin.page, name);
  const other = await newPage(browser, noJs);
  await signIn(other.page, DEMO.admin.name);
  await openAccount(other.page, name);
  await other.page.getByRole('button', { name: 'Disable account' }).click();
  await other.page.waitForLoadState('load');
  await admin.page.getByLabel('Role', { exact: true }).selectOption({ label: 'Administrator' });
  await admin.page.getByRole('button', { name: 'Save role' }).click();
  await admin.page.getByRole('alert').filter({ hasText: 'This account was changed by someone else' }).waitFor();
  assert.deepEqual((await accountRows(admin.page)).find((r) => r[0] === name).slice(2), ['Member', 'Disabled']);
  await other.context.close();
});

test('AC-011: a Member opening the account pages sees "You are not allowed to do this" and no account data', async () => {
  for (const path of ['/accounts', '/accounts/new', '/accounts/1']) {
    await member.page.goto(path);
    await member.page.getByRole('alert').filter({ hasText: 'You are not allowed to do this' }).waitFor();
    assert.equal(await member.page.getByRole('table').count(), 0, path);
    assert.equal(await member.page.getByText('@demo.test').count(), 0, path);
  }
  assert.equal(await member.page.getByRole('link', { name: 'Accounts' }).count(), 0, 'no Accounts link for Members');
});

test('an unknown account id answers 404 with a link to the account list', async () => {
  const response = await admin.page.goto('/accounts/999999999');
  assert.equal(response.status(), 404);
  await admin.page.getByRole('link', { name: 'Back to the account list' }).waitFor();
});
