// ISS-012: SRS section 13 reference scenarios SC-001 and SC-002, in Chromium, Firefox and WebKit
// (AC-048). Runs first (file name) on the database the build just seeded: no tasks exist, and
// Admin One is the only Administrator. The first browser checks "No tasks yet"; later browsers
// use their own task title and their own Member C. The restart of SC-001 step 6 is done by the
// proof workflow, then tests/checks/restart/persistence.check.js checks the data.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  browserNames, launch, newPage, DEMO, signIn, signOut, pathOf, createAccount, setAccountStatus,
  listRows, createTask, setStatus, SC_TITLE, SC_DESCRIPTION,
} from './lib/browser.js';

const browsers = [];
after(async () => { for (const b of browsers) await b.close(); });

browserNames().forEach((name, index) => {
  const first = index === 0;
  const title = first ? SC_TITLE : `${SC_TITLE} (${name})`;
  const memberC = first ? 'Member C' : `Member C ${name}`;
  const memberCEmail = first ? 'member.c@demo.test' : `member.c.${name}@demo.test`;

  test(`SC-001 and SC-002 in ${name}`, async (t) => {
    const browser = await launch(name);
    browsers.push(browser);
    const open = async (who) => {
      const p = await newPage(browser);
      await signIn(p.page, who);
      return p;
    };

    let taskId;
    await t.test('SC-001 steps 1 to 3: Member A creates the task and assigns it to Member B', async () => {
      const a = await open(DEMO.memberA.name);
      assert.equal(pathOf(a.page), '/tasks');
      if (first) {
        await a.page.getByText('No tasks yet').waitFor();
        await a.page.getByRole('link', { name: 'Create a task' }).first().click();
        await a.page.waitForURL(/\/tasks\/new$/);
      }
      taskId = await createTask(a.page, { title, description: SC_DESCRIPTION, assignee: 'Member B' });
      const row = (await listRows(a.page)).find((r) => r[0] === title);
      assert.deepEqual(row, [title, 'Member B', 'To do']);
      await signOut(a.page);
      await a.context.close();
    });

    await t.test('SC-001 steps 4 and 5: Member B filters "assigned to me" and moves the task to Done', async () => {
      const b = await open(DEMO.memberB.name);
      await b.page.goto('/tasks');
      await b.page.getByLabel('Assigned to me').check();
      await b.page.getByRole('button', { name: 'Apply filters' }).click();
      await b.page.waitForURL(/mine=1/);
      await b.page.getByRole('link', { name: title, exact: true }).waitFor();
      await setStatus(b.page, taskId, 'In progress');
      assert.equal(await b.page.locator('dl.details dt:text-is("Status") + dd').textContent(), 'In progress');
      await setStatus(b.page, taskId, 'Done');
      assert.equal(await b.page.locator('dl.details dt:text-is("Status") + dd').textContent(), 'Done');
      await signOut(b.page);
      await b.context.close();
    });

    await t.test('SC-001 step 6: Admin One sees the task with its data; the details show creator Member A', async () => {
      const admin = await open(DEMO.admin.name);
      assert.deepEqual((await listRows(admin.page)).find((r) => r[0] === title), [title, 'Member B', 'Done']);
      await admin.page.getByRole('link', { name: title, exact: true }).click();
      const dd = (label) => admin.page.locator(`dl.details dt:text-is("${label}") + dd`).textContent();
      assert.equal(await dd('Description'), SC_DESCRIPTION);
      assert.equal(await dd('Creator'), 'Member A');
      await admin.context.close();
    });

    await t.test('SC-002: refusals and account control', async () => {
      const admin = await open(DEMO.admin.name);
      // 1. Admin One creates Member C.
      await createAccount(admin.page, { email: memberCEmail, displayName: memberC, role: 'Member' });
      // 2. Member C may not change the status.
      const c = await open(memberCEmail);
      await setStatus(c.page, taskId, 'To do');
      await c.page.getByRole('alert').filter({ hasText: 'You are not allowed to do this' }).waitFor();
      await c.page.goto(`/tasks/${taskId}`);
      assert.equal(await c.page.locator('dl.details dt:text-is("Status") + dd').textContent(), 'Done');
      // 3. Member C may not open the account list.
      await c.page.goto('/accounts');
      await c.page.getByRole('alert').filter({ hasText: 'You are not allowed to do this' }).waitFor();
      assert.equal(await c.page.getByRole('table').count(), 0);
      await c.context.close();
      // 4. Disabling Member B ends Member B's session at the next request.
      const b = await open(DEMO.memberB.name);
      await setAccountStatus(admin.page, DEMO.memberB.name, 'disable');
      await b.page.goto('/tasks');
      assert.equal(pathOf(b.page), '/signin?error=denied');
      await b.page.getByRole('alert').filter({ hasText: 'You do not have access' }).waitFor();
      await admin.page.goto(`/tasks/${taskId}`);
      assert.equal(await admin.page.locator('dl.details dt:text-is("Assignee") + dd').textContent(), 'Member B (disabled)');
      // 5. Admin One may not disable the only Administrator account.
      await setAccountStatus(admin.page, DEMO.admin.name, 'disable');
      await admin.page.getByRole('alert').filter({ hasText: 'There must be at least one active Administrator' }).waitFor();
      // 6. Re-enabled, Member B signs in and still has the task.
      await setAccountStatus(admin.page, DEMO.memberB.name, 'enable');
      await signIn(b.page, DEMO.memberB.name);
      assert.equal(pathOf(b.page), '/tasks');
      const mine = await listRows(b.page, '?mine=1');
      assert.ok(mine.some((r) => r[0] === title && r[1] === 'Member B'));
      await b.context.close();
      await admin.context.close();
    });
  });
});
