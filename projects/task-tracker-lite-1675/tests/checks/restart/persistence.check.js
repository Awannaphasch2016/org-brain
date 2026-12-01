// FR-025, AC-043 and SC-001 step 6: after the proof workflow restarts the product, Admin One
// signs in and sees the SC-001 task with the same title, description, assignee, status and creator.
// Run by the proof workflow after `npm run check:browser` and the restart; never by `node --test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { launch, newPage, DEMO, signIn, listRows, SC_TITLE, SC_DESCRIPTION } from '../browser/lib/browser.js';

test('the SC-001 task is unchanged after the application restarted', async () => {
  const browser = await launch('chromium');
  try {
    const { page } = await newPage(browser);
    await signIn(page, DEMO.admin.name);
    assert.deepEqual((await listRows(page)).find((r) => r[0] === SC_TITLE), [SC_TITLE, 'Member B', 'Done']);
    await page.getByRole('link', { name: SC_TITLE, exact: true }).click();
    const dd = (label) => page.locator(`dl.details dt:text-is("${label}") + dd`).textContent();
    assert.equal(await dd('Description'), SC_DESCRIPTION);
    assert.equal(await dd('Creator'), 'Member A');
    assert.equal(await dd('Assignee'), 'Member B');
    assert.equal(await dd('Status'), 'Done');
  } finally {
    await browser.close();
  }
});
