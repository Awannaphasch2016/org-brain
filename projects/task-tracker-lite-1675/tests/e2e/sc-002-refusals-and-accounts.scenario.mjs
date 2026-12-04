// SRS 13 SC-002: refusals and account control. The preconditions (SC-001 completed, Admin One
// the only Administrator) are set up first through the screens.
export const scenario = {
  id: 'SC-002',
  title: 'Refusals and account control',
  criteria: ['AC-001', 'AC-011', 'AC-014', 'AC-015', 'AC-016', 'AC-017', 'AC-035', 'AC-044', 'AC-048', 'AC-049'],
  phone: true,
};

const TITLE = 'Prepare team agenda';

export default async function run({ page, baseUrl, step, check }) {
  const ctx = page.context();
  const url = () => new URL(page.url());
  const detail = async (label) => ((await page.locator(`dl.details dt:text-is("${label}") + dd`).first().textContent()) ?? '').trim();
  const rows = () => page.$$eval('table tbody tr', (trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())));
  const noSideways = () => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
  const alert = (text) => page.getByRole('alert').filter({ hasText: text });
  const sessionCookies = async () => (await ctx.cookies()).filter((c) => c.name.includes('authjs.session-token'));
  const signIn = async (who) => {
    await ctx.clearCookies();
    await page.goto(`${baseUrl}/signin`);
    if (who.includes('@')) {
      await page.getByLabel('Email', { exact: true }).fill(who);
      await page.getByRole('button', { name: 'Sign in with email' }).click();
    } else {
      await page.getByRole('button', { name: `Sign in as ${who}` }).click();
    }
    await page.waitForURL((u) => u.pathname !== '/signin' || u.searchParams.has('error'));
  };
  const openAccount = async (name) => {
    await page.goto(`${baseUrl}/accounts`);
    await page.getByRole('link', { name, exact: true }).click();
    await page.waitForURL((u) => /^\/accounts\/\d+$/.test(u.pathname));
  };

  await step('Preconditions', 'SC-001 completed: Member A created the task for Member B, who set it to Done.');
  await signIn('Member A');
  await page.goto(`${baseUrl}/tasks/new`);
  await page.getByLabel('Title', { exact: true }).fill(TITLE);
  await page.getByLabel('Description', { exact: true }).fill('Topics for the weekly meeting');
  await page.getByLabel('Assignee', { exact: true }).selectOption({ label: 'Member B' });
  await page.getByRole('button', { name: 'Create task' }).click();
  await page.waitForURL((u) => /^\/tasks\/\d+$/.test(u.pathname));
  const taskPath = url().pathname;
  await signIn('Member B');
  await page.goto(`${baseUrl}${taskPath}`);
  await page.getByLabel('New status', { exact: true }).selectOption({ label: 'Done' });
  await page.getByRole('button', { name: 'Save status' }).click();
  await page.locator('dl.details dt:text-is("Status") + dd', { hasText: /^Done$/ }).waitFor();

  await step('Step 1 · FR-001', 'Admin One creates the Member account "Member C".');
  await signIn('Admin One');
  await page.goto(`${baseUrl}/accounts/new`);
  await check('1. the create account form does not scroll sideways (AC-049)', noSideways);
  await page.getByLabel('Sign-in email', { exact: true }).fill('member.c@demo.test');
  await page.getByLabel('Display name', { exact: true }).fill('Member C');
  await page.getByLabel('Role', { exact: true }).selectOption({ label: 'Member' });
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForURL((u) => u.pathname === '/accounts');
  await check('1. the account list shows Member C, member.c@demo.test, Member, Active (AC-001)', async () =>
    (await rows()).some((r) => JSON.stringify(r) === JSON.stringify(['Member C', 'member.c@demo.test', 'Member', 'Active'])));
  await check('1. the account list does not scroll sideways (AC-049)', noSideways);

  await step('Step 2 · FR-027', 'Member C opens "Prepare team agenda" and tries to change its status: refused.');
  await signIn('member.c@demo.test');
  await check('2. Member C, a new account, can sign in (AC-001)', async () => url().pathname === '/tasks');
  await page.goto(`${baseUrl}${taskPath}`);
  await page.getByLabel('New status', { exact: true }).selectOption({ label: 'To do' });
  await page.getByRole('button', { name: 'Save status' }).click();
  await alert('You are not allowed to do this').waitFor();
  await check('2. Member C sees "You are not allowed to do this" (AC-035)', async () => alert('You are not allowed to do this').isVisible());
  await page.goto(`${baseUrl}${taskPath}`);
  await check('2. the status is still Done', async () => (await detail('Status')) === 'Done');

  await step('Step 3 · FR-006, FR-027', 'Member C tries to open the account list: refused.');
  await check('3. the navigation offers Member C no Accounts link', async () =>
    (await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Accounts' }).count()) === 0);
  await page.goto(`${baseUrl}/accounts`);
  await check('3. Member C sees "You are not allowed to do this" and no account data (AC-011)', async () =>
    (await alert('You are not allowed to do this').isVisible()) && (await page.locator('table').count()) === 0
    && (await page.getByText('admin.one@demo.test').count()) === 0);

  await step('Step 4 · FR-008, FR-003, FR-026', 'Admin One disables Member B while Member B has a session.');
  await signIn('Member B');
  const memberBCookies = await sessionCookies();
  await signIn('Admin One');
  await openAccount('Member B');
  await page.getByRole('button', { name: 'Disable account' }).click();
  await page.locator('dl.details dt:text-is("Status") + dd', { hasText: /^Disabled$/ }).waitFor();
  await page.goto(`${baseUrl}/accounts`);
  await check('4. the account list shows Member B as Disabled (AC-015)', async () =>
    (await rows()).some((r) => r[0] === 'Member B' && r[3] === 'Disabled'));
  const adminCookies = await sessionCookies();
  await ctx.clearCookies();
  await ctx.addCookies(memberBCookies);
  await page.goto(`${baseUrl}/tasks`);
  await check("4. Member B's next request is not carried out: Member B is at sign-in with \"You do not have access\" (AC-014)", async () =>
    url().pathname === '/signin' && url().searchParams.get('error') === 'denied' && (await alert('You do not have access').isVisible())
    && (await page.locator('table').count()) === 0);
  await check("4. Member B's session cookie is removed", async () => (await sessionCookies()).length === 0);
  await signIn('Member B');
  await check('4. Member B signing in again is refused with "You do not have access" and gets no session', async () =>
    url().searchParams.get('error') === 'denied' && (await alert('You do not have access').isVisible()) && (await sessionCookies()).length === 0);
  await ctx.clearCookies();
  await ctx.addCookies(adminCookies);
  await page.goto(`${baseUrl}${taskPath}`);
  await check('4. the task details show "Member B (disabled)" (AC-044)', async () => (await detail('Assignee')) === 'Member B (disabled)');
  await page.goto(`${baseUrl}/tasks`);
  await check('4. the task list shows "Member B (disabled)" (AC-044)', async () =>
    (await rows()).some((r) => r[0] === TITLE && r[1] === 'Member B (disabled)'));

  await step('Step 5 · FR-010', 'Admin One tries to disable their own account as the only Administrator: refused.');
  await openAccount('Admin One');
  await page.getByRole('button', { name: 'Disable account' }).click();
  await alert('There must be at least one active Administrator').waitFor();
  await check('5. "There must be at least one active Administrator" is shown (AC-017)', async () =>
    alert('There must be at least one active Administrator').isVisible());
  await page.reload();
  await check('5. Admin One is still Active', async () => (await detail('Status')) === 'Active');

  await step('Step 6 · FR-009', 'Admin One re-enables Member B; Member B signs in and still has the task.');
  await openAccount('Member B');
  await page.getByRole('button', { name: 'Re-enable account' }).click();
  await page.locator('dl.details dt:text-is("Status") + dd', { hasText: /^Active$/ }).waitFor();
  await check('6. Member B is Active again', async () => (await detail('Status')) === 'Active');
  await signIn('Member B');
  await check('6. Member B signs in (AC-016)', async () => url().pathname === '/tasks');
  await page.goto(`${baseUrl}/tasks?mine=1`);
  await check('6. Member B still has the task, status Done, unchanged by the refusals', async () =>
    JSON.stringify(await rows()) === JSON.stringify([[TITLE, 'Member B', 'Done']]));
}
