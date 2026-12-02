// ISS-012: WCAG 2.1 A and AA with @axe-core/playwright on every task and account screen,
// no sideways scrolling at 1280 px and 390 px, in Chromium, Firefox and WebKit (AC-048, AC-049,
// AC-050), and SC-001 completed by keyboard only (AC-050). AC-055 is the person's review in UAT.
// Leaves no task In progress. npm run check:browser.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import * as axeModule from '@axe-core/playwright';
import {
  browserNames, launch, newPage, DEMO, signIn, signOut, pathOf, createTask, openAccount, unique,
} from './lib/browser.js';

const AxeBuilder = axeModule.default?.default ?? axeModule.default ?? axeModule.AxeBuilder;
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const WIDTHS = [1280, 390];

const browsers = [];
after(async () => { for (const b of browsers) await b.close(); });

async function axeViolations(page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

async function sidewaysOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

for (const name of browserNames()) {
  test(`accessibility and widths in ${name}`, async (t) => {
    const browser = await launch(name);
    browsers.push(browser);
    const admin = await newPage(browser);
    await signIn(admin.page, DEMO.admin.name);
    const taskId = await createTask(admin.page, { title: unique(`Quality ${name} `), description: 'Checked by axe', assignee: 'Member A' });
    await openAccount(admin.page, 'Member A');
    const accountPath = new URL(admin.page.url()).pathname;

    const screens = [
      ['sign-in', '/signin', { signedOut: true }],
      ['task list', '/tasks'],
      ['task list, filtered empty', '/tasks?mine=1&status=in_progress'],
      ['task details', `/tasks/${taskId}`],
      ['create task form', '/tasks/new'],
      ['create task form with errors', '/tasks/new', { submit: 'Create task' }],
      ['edit task form', `/tasks/${taskId}/edit`],
      ['delete confirmation', `/tasks/${taskId}/delete`],
      ['account list', '/accounts'],
      ['create account form', '/accounts/new'],
      ['create account form with errors', '/accounts/new', { submit: 'Create account' }],
      ['account details and forms', accountPath],
    ];
    const signedOut = await newPage(browser);

    for (const width of WIDTHS) {
      for (const [label, path, opts = {}] of screens) {
        await t.test(`${label} at ${width} px`, async () => {
          const page = opts.signedOut ? signedOut.page : admin.page;
          await page.setViewportSize({ width, height: 900 });
          await page.goto(path);
          if (opts.submit) {
            await page.getByRole('button', { name: opts.submit }).click();
            await page.locator('.field-error').first().waitFor();
          }
          assert.deepEqual(await axeViolations(page), [], `${label}: WCAG 2.1 A/AA violations`);
          assert.ok(await sidewaysOverflow(page) <= 0, `${label} scrolls sideways at ${width} px`);
        });
      }
    }
    await admin.context.close();
    await signedOut.context.close();
  });
}

// Moves focus with Tab only until the focused element matches; returns false if not reached.
async function tabTo(page, matches, max = 80) {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press('Tab');
    const el = await page.evaluate(() => {
      const a = document.activeElement;
      return a ? { tag: a.tagName.toLowerCase(), text: (a.textContent || '').trim(), id: a.id, name: a.getAttribute('name') } : null;
    });
    if (el && matches(el)) return true;
  }
  return false;
}

test('SC-001 by keyboard only (Chromium)', async () => {
  const browser = await launch('chromium');
  browsers.push(browser);
  const title = unique('Keyboard task ');
  const { context, page } = await newPage(browser);
  await page.goto('/signin');
  assert.ok(await tabTo(page, (e) => e.tag === 'button' && e.text === 'Sign in as Member A'));
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/tasks$/);

  assert.ok(await tabTo(page, (e) => e.tag === 'a' && e.text === 'New task'));
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/tasks\/new$/);
  assert.ok(await tabTo(page, (e) => e.id === 'task-title'));
  await page.keyboard.type(title);
  assert.ok(await tabTo(page, (e) => e.id === 'task-description'));
  await page.keyboard.type('Typed with the keyboard');
  assert.ok(await tabTo(page, (e) => e.id === 'task-assignee'));
  await page.keyboard.type('Member B');
  assert.ok(await tabTo(page, (e) => e.tag === 'button' && e.text === 'Create task'));
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/tasks\/\d+$/);
  assert.equal(await page.locator('dl.details dt:text-is("Assignee") + dd').textContent(), 'Member B');

  assert.ok(await tabTo(page, (e) => e.tag === 'button' && e.text === 'Sign out'));
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/signin/);
  assert.ok(await tabTo(page, (e) => e.tag === 'button' && e.text === 'Sign in as Member B'));
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/tasks$/);

  assert.ok(await tabTo(page, (e) => e.tag === 'a' && e.text === title, 200));
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/tasks\/\d+$/);
  assert.ok(await tabTo(page, (e) => e.id === 'status-select'));
  await page.keyboard.type('Done');
  assert.ok(await tabTo(page, (e) => e.tag === 'button' && e.text === 'Save status'));
  await page.keyboard.press('Enter');
  await page.waitForLoadState('load');
  await page.goto(pathOf(page));
  assert.equal(await page.locator('dl.details dt:text-is("Status") + dd').textContent(), 'Done');
  await signOut(page);
  await context.close();
});
