// SRS 13 SC-001: create, assign, view and update with persisted data (TOR 4.3).
// Runs on an empty database seeded with Admin One, Member A and Member B (DEMO_SIGN_IN=1).
export const scenario = {
  id: 'SC-001',
  title: 'Create, assign, view and update with persisted data',
  criteria: ['AC-006', 'AC-008', 'AC-022', 'AC-029', 'AC-033', 'AC-043', 'AC-048', 'AC-049'],
  phone: true,
};

const TITLE = 'Prepare team agenda';
const DESCRIPTION = 'Topics for the weekly meeting';

export default async function run({ page, baseUrl, step, check, redeploy }) {
  const path = () => new URL(page.url()).pathname;
  const detail = async (label) => ((await page.locator(`dl.details dt:text-is("${label}") + dd`).first().textContent()) ?? '').trim();
  const rows = () => page.$$eval('table tbody tr', (trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())));
  const noSideways = () => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
  const signIn = async (who) => {
    await page.goto(`${baseUrl}/signin`);
    await page.getByRole('button', { name: `Sign in as ${who}` }).click();
    await page.waitForURL((u) => u.pathname !== '/signin' || u.searchParams.has('error'));
  };
  const signOut = async () => {
    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.waitForURL((u) => u.pathname === '/signin');
  };
  const setStatus = async (label) => {
    await page.getByLabel('New status', { exact: true }).selectOption({ label });
    await page.getByRole('button', { name: 'Save status' }).click();
    await page.locator('dl.details dt:text-is("Status") + dd', { hasText: new RegExp(`^${label}$`) }).waitFor();
  };

  await step('Step 1 · FR-003, FR-017', 'Member A signs in; the task list shows "No tasks yet".');
  await signIn('Member A');
  await check('1. Member A is signed in and sees the task list (AC-006)', async () =>
    path() === '/tasks' && (await page.getByRole('heading', { level: 1, name: 'Tasks' }).isVisible()));
  await check('1. the list shows "No tasks yet" with a link to create a task (AC-029)', async () =>
    (await page.getByText('No tasks yet').isVisible()) && (await page.getByRole('link', { name: 'Create a task' }).count()) > 0);
  await check('1. the task list does not scroll sideways (AC-049)', noSideways);

  await step('Step 2 · FR-014, FR-015', 'Member A creates "Prepare team agenda" and assigns it to Member B.');
  await page.getByRole('link', { name: 'Create a task' }).last().click();
  await page.waitForURL((u) => u.pathname === '/tasks/new');
  await check('2. the create form opens from the empty list link', async () => path() === '/tasks/new');
  await check('2. the create form does not scroll sideways (AC-049)', noSideways);
  await page.getByLabel('Title', { exact: true }).fill(TITLE);
  await page.getByLabel('Description', { exact: true }).fill(DESCRIPTION);
  await page.getByLabel('Assignee', { exact: true }).selectOption({ label: 'Member B' });
  await page.getByRole('button', { name: 'Create task' }).click();
  await page.waitForURL((u) => /^\/tasks\/\d+$/.test(u.pathname));
  const taskPath = path();
  await check('2. the saved task shows assignee Member B, status To do and creator Member A (AC-022)', async () =>
    (await detail('Assignee')) === 'Member B' && (await detail('Status')) === 'To do' && (await detail('Creator')) === 'Member A');
  await check('2. the assignee control shows Member B selected', async () =>
    (await page.getByLabel('Assignee', { exact: true }).locator('option:checked').textContent()) === 'Member B');
  await check('2. the task details do not scroll sideways (AC-049)', noSideways);

  await step('Step 3 · FR-016', 'The list shows the task with assignee Member B and status To do.');
  await page.getByRole('link', { name: 'Tasks', exact: true }).first().click();
  await page.waitForURL((u) => u.pathname === '/tasks');
  await check('3. the list shows "Prepare team agenda", Member B, To do', async () =>
    JSON.stringify(await rows()) === JSON.stringify([[TITLE, 'Member B', 'To do']]));

  await step('Step 4 · FR-004, FR-018', 'Member A signs out. Member B signs in and filters to "Assigned to me".');
  await signOut();
  await page.goto(`${baseUrl}/tasks`);
  await check('4. after sign-out the task list is not shown; the person is at sign-in (AC-008)', async () =>
    path() === '/signin' && (await page.locator('table').count()) === 0);
  await signIn('Member B');
  await page.getByLabel('Assigned to me').check();
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await page.waitForURL((u) => u.searchParams.get('mine') === '1');
  await check('4. "Assigned to me" shows the task to Member B', async () =>
    (await rows()).some((r) => r[0] === TITLE && r[1] === 'Member B'));
  await check('4. the "Assigned to me" box stays ticked after filtering', async () => page.getByLabel('Assigned to me').isChecked());

  await step('Step 5 · FR-020', 'Member B changes the status to In progress, then to Done.');
  await page.getByRole('link', { name: TITLE, exact: true }).click();
  await page.waitForURL((u) => u.pathname === taskPath);
  await setStatus('In progress');
  await check('5. the status is In progress and the status control shows it (AC-033)', async () =>
    (await detail('Status')) === 'In progress' && (await page.getByLabel('New status', { exact: true }).inputValue()) === 'in_progress');
  await setStatus('Done');
  await check('5. the status is Done and the status control shows it (AC-033)', async () =>
    (await detail('Status')) === 'Done' && (await page.getByLabel('New status', { exact: true }).inputValue()) === 'done');
  await page.goto(`${baseUrl}/tasks`);
  await check('5. the list shows status Done (AC-033)', async () =>
    (await rows()).some((r) => r[0] === TITLE && r[2] === 'Done'));

  await step('Step 6 · FR-025', 'Member B signs out; the application is redeployed; Admin One signs in.');
  await signOut();
  await redeploy();
  await signIn('Admin One');
  await check('6. after the restart Admin One sees the task with Member B and Done (AC-043)', async () =>
    JSON.stringify(await rows()) === JSON.stringify([[TITLE, 'Member B', 'Done']]));
  await page.getByRole('link', { name: TITLE, exact: true }).click();
  await page.waitForURL((u) => u.pathname === taskPath);
  await check('Expected: the details show the title, description, assignee Member B, status Done and creator Member A', async () =>
    (await detail('Title')) === TITLE && (await detail('Description')) === DESCRIPTION && (await detail('Assignee')) === 'Member B'
    && (await detail('Status')) === 'Done' && (await detail('Creator')) === 'Member A');
}
