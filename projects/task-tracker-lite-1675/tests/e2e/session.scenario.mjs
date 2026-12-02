// Sign-in and session in a running product: nothing without a session, refused sign-in screens,
// first sign-in, sign-out, and a role change applied at the next request.
export const scenario = {
  id: 'E2E-SESSION',
  title: 'Sign-in, sign-out and the session gate',
  criteria: ['AC-006', 'AC-007', 'AC-008', 'AC-013', 'AC-045'],
  phone: false,
};

export default async function run({ page, baseUrl, step, check }) {
  const ctx = page.context();
  const url = () => new URL(page.url());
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

  await step('AC-045 · NFR-001', 'Nobody is signed in: the task list, a task, the create form and the account list are requested.');
  for (const p of ['/tasks', '/tasks/1', '/tasks/new', '/accounts', '/accounts/1', '/']) {
    await page.goto(`${baseUrl}${p}`);
    await check(`${p} without a session goes to sign-in and shows no data (AC-045)`, async () =>
      url().pathname === '/signin' && (await page.locator('table, dl.details, form textarea').count()) === 0);
  }
  const posted = await page.request.post(`${baseUrl}/tasks/new`, { form: { title: 'Sneaky' }, maxRedirects: 0 });
  await check('a save posted without a session is answered 303 to sign-in (AC-045)', async () =>
    posted.status() === 303 && (posted.headers().location ?? '').endsWith('/signin'));

  await step('AC-007 · FR-003', 'A person with no account tries to sign in.');
  await signIn('nobody@example.test');
  await check('"You do not have access" is shown and no session starts (AC-007)', async () =>
    url().pathname === '/signin' && (await alert('You do not have access').isVisible()) && (await sessionCookies()).length === 0);

  await step('AC-006 · FR-003', 'Member A signs in for the first time.');
  await signIn('Member A');
  await check('a session starts and the task list is shown (AC-006)', async () =>
    url().pathname === '/tasks' && (await page.getByRole('heading', { level: 1, name: 'Tasks' }).isVisible())
    && (await page.getByText('Signed in as Member A (Member)').isVisible()));

  await step('AC-008 · FR-004', 'Member A signs out and opens the task list.');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.waitForURL((u) => u.pathname === '/signin');
  await page.goto(`${baseUrl}/tasks`);
  await check('after sign-out the task list is not shown; the person is at sign-in (AC-008)', async () =>
    url().pathname === '/signin' && (await page.locator('table').count()) === 0 && (await sessionCookies()).length === 0);

  await step('AC-013 · FR-007', 'Member A has an open session; Admin One makes Member A an Administrator, then a Member again.');
  await signIn('Member A');
  const memberA = await sessionCookies();
  await page.goto(`${baseUrl}/accounts`);
  await check('as a Member, the account list is refused', async () => alert('You are not allowed to do this').isVisible());
  await signIn('Admin One');
  const admin = await sessionCookies();
  const setRole = async (label) => {
    await page.goto(`${baseUrl}/accounts`);
    await page.getByRole('link', { name: 'Member A', exact: true }).click();
    await page.waitForURL((u) => /^\/accounts\/\d+$/.test(u.pathname));
    await page.getByLabel('Role', { exact: true }).selectOption({ label });
    await page.getByRole('button', { name: 'Save role' }).click();
    await page.locator('dl.details dt:text-is("Role") + dd', { hasText: new RegExp(`^${label}$`) }).waitFor();
  };
  await setRole('Administrator');
  await ctx.clearCookies();
  await ctx.addCookies(memberA);
  await page.goto(`${baseUrl}/accounts`);
  await check('in the same session Member A now sees the account list (FR-007)', async () => (await page.locator('table').count()) === 1);
  await ctx.clearCookies();
  await ctx.addCookies(admin);
  await setRole('Member');
  await ctx.clearCookies();
  await ctx.addCookies(memberA);
  await page.goto(`${baseUrl}/accounts`);
  await check('at the next request Member A is refused the account list (AC-013)', async () =>
    (await alert('You are not allowed to do this').isVisible()) && (await page.locator('table').count()) === 0);
}
