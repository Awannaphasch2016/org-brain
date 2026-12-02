// Account screens in a running product: the seeded accounts, the list order, a role change,
// a rename shown everywhere, the read-only email, no delete, and a field message.
export const scenario = {
  id: 'E2E-ACCOUNTS',
  title: 'Account list, role change and rename',
  criteria: ['AC-004', 'AC-010', 'AC-012', 'AC-018', 'AC-019', 'AC-020'],
  phone: false,
};

export default async function run({ page, baseUrl, step, check }) {
  const detail = async (label) => ((await page.locator(`dl.details dt:text-is("${label}") + dd`).first().textContent()) ?? '').trim();
  const rows = () => page.$$eval('table tbody tr', (trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())));
  const signIn = async (who) => {
    await page.context().clearCookies();
    await page.goto(`${baseUrl}/signin`);
    await page.getByRole('button', { name: `Sign in as ${who}` }).click();
    await page.waitForURL((u) => u.pathname !== '/signin' || u.searchParams.has('error'));
  };
  const createAccount = async (email, name, role) => {
    await page.goto(`${baseUrl}/accounts/new`);
    await page.getByLabel('Sign-in email', { exact: true }).fill(email);
    await page.getByLabel('Display name', { exact: true }).fill(name);
    await page.getByLabel('Role', { exact: true }).selectOption({ label: role });
    await page.getByRole('button', { name: 'Create account' }).click();
    await page.waitForURL((u) => u.pathname === '/accounts');
  };
  const openAccount = async (name) => {
    await page.goto(`${baseUrl}/accounts`);
    await page.getByRole('link', { name, exact: true }).click();
    await page.waitForURL((u) => /^\/accounts\/\d+$/.test(u.pathname));
  };

  await step('AC-004 · FR-028', 'A seeded Administrator opens the account list.');
  await signIn('Admin One');
  await page.goto(`${baseUrl}/accounts`);
  await check('the seeded accounts include an Administrator and two Members (AC-004)', async () => {
    const r = await rows();
    return r.filter((x) => x[2] === 'Administrator').length >= 1 && r.filter((x) => x[2] === 'Member').length >= 2;
  });

  await step('AC-010 · FR-006', 'With "Charlie" (Disabled), "alice" and "Bob", the list is ordered ignoring case.');
  await createAccount('charlie@demo.test', 'Charlie', 'Member');
  await createAccount('alice@demo.test', 'alice', 'Member');
  await createAccount('bob@demo.test', 'Bob', 'Member');
  await openAccount('Charlie');
  await page.getByRole('button', { name: 'Disable account' }).click();
  await page.locator('dl.details dt:text-is("Status") + dd', { hasText: /^Disabled$/ }).waitFor();
  await page.goto(`${baseUrl}/accounts`);
  await check('the list shows alice, Bob, Charlie in that order (AC-010)', async () => {
    const names = (await rows()).map((r) => r[0]).filter((n) => ['alice', 'Bob', 'Charlie'].includes(n));
    return JSON.stringify(names) === JSON.stringify(['alice', 'Bob', 'Charlie']);
  });
  await check('each row shows display name, sign-in email, role and status (AC-010)', async () =>
    (await rows()).some((r) => JSON.stringify(r) === JSON.stringify(['Charlie', 'charlie@demo.test', 'Member', 'Disabled'])));
  await check('the whole list is sorted by display name ignoring case', async () => {
    const names = (await rows()).map((r) => r[0].toLowerCase());
    return JSON.stringify(names) === JSON.stringify([...names].sort());
  });

  await step('AC-012 · FR-007', "An Administrator changes Member A's role to Administrator.");
  await openAccount('Member A');
  await page.getByLabel('Role', { exact: true }).selectOption({ label: 'Administrator' });
  await page.getByRole('button', { name: 'Save role' }).click();
  await page.locator('dl.details dt:text-is("Role") + dd', { hasText: /^Administrator$/ }).waitFor();
  await check('the role control shows Administrator after saving', async () =>
    (await page.getByLabel('Role', { exact: true }).inputValue()) === 'administrator');
  await page.goto(`${baseUrl}/accounts`);
  await page.reload();
  await check('the reloaded list shows Member A as Administrator (AC-012)', async () =>
    (await rows()).some((r) => r[0] === 'Member A' && r[2] === 'Administrator'));

  await step('AC-018, AC-019, AC-020 · FR-011, FR-012', 'An Administrator renames Member B to "Member Renamed".');
  await page.goto(`${baseUrl}/tasks/new`);
  await page.getByLabel('Title', { exact: true }).fill('Rename check');
  await page.getByLabel('Assignee', { exact: true }).selectOption({ label: 'Member B' });
  await page.getByRole('button', { name: 'Create task' }).click();
  await page.waitForURL((u) => /^\/tasks\/\d+$/.test(u.pathname));
  const taskPath = new URL(page.url()).pathname;
  await openAccount('Member B');
  await check('the sign-in email is shown but there is no field to edit it (AC-018)', async () =>
    (await detail('Sign-in email')) === 'member.b@demo.test'
    && (await page.locator('input[name="email"], input[value="member.b@demo.test"]').count()) === 0);
  await check('no action to delete the account is offered (AC-020)', async () =>
    (await page.getByRole('button', { name: /delete/i }).count()) === 0 && (await page.getByRole('link', { name: /delete/i }).count()) === 0);
  await page.getByLabel('Display name', { exact: true }).fill('   ');
  await page.getByRole('button', { name: 'Save name' }).click();
  await page.locator('#rename-name-error').waitFor();
  await check('a name of only spaces shows the rule next to the field, linked to it (AC-019)', async () => {
    const msg = (await page.locator('#rename-name-error').textContent()) ?? '';
    const described = (await page.getByLabel('Display name', { exact: true }).getAttribute('aria-describedby')) ?? '';
    return /required/i.test(msg) && described.includes('rename-name-error');
  });
  await page.reload();
  await check('the name is unchanged after the refused save (AC-019)', async () => (await page.getByRole('heading', { level: 1 }).textContent()) === 'Member B');
  await page.getByLabel('Display name', { exact: true }).fill('Member Renamed');
  await page.getByRole('button', { name: 'Save name' }).click();
  await page.getByRole('heading', { level: 1, name: 'Member Renamed' }).waitFor();
  await check('the account page shows "Member Renamed" (AC-018)', async () => page.getByRole('heading', { level: 1, name: 'Member Renamed' }).isVisible());
  await page.goto(`${baseUrl}/accounts`);
  await check('the account list shows "Member Renamed" with the same email (AC-018)', async () =>
    (await rows()).some((r) => r[0] === 'Member Renamed' && r[1] === 'member.b@demo.test'));
  await page.goto(`${baseUrl}${taskPath}`);
  await check('the task assigned to the account shows "Member Renamed" (AC-018)', async () => (await detail('Assignee')) === 'Member Renamed');
  await page.goto(`${baseUrl}/tasks`);
  await check('the task list shows "Member Renamed" (AC-018)', async () => (await rows()).some((r) => r[1] === 'Member Renamed'));
}
