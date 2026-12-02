// Task list in a running product: order, details, the filters alone and together, and the
// empty filtered list with its clear control.
export const scenario = {
  id: 'E2E-TASK-LIST',
  title: 'Task list order, details and filters',
  criteria: ['AC-028', 'AC-030', 'AC-031', 'AC-032'],
  phone: false,
};

export default async function run({ page, baseUrl, step, check }) {
  const path = () => new URL(page.url()).pathname;
  const detail = async (label) => ((await page.locator(`dl.details dt:text-is("${label}") + dd`).first().textContent()) ?? '').trim();
  const rows = () => page.$$eval('table tbody tr', (trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())));
  const titles = async () => (await rows()).map((r) => r[0]).sort();
  const signIn = async (who) => {
    await page.context().clearCookies();
    await page.goto(`${baseUrl}/signin`);
    await page.getByRole('button', { name: `Sign in as ${who}` }).click();
    await page.waitForURL((u) => u.pathname !== '/signin' || u.searchParams.has('error'));
  };
  const create = async (title, assignee) => {
    await page.goto(`${baseUrl}/tasks/new`);
    await page.getByLabel('Title', { exact: true }).fill(title);
    await page.getByLabel('Description', { exact: true }).fill(`About ${title}`);
    await page.getByLabel('Assignee', { exact: true }).selectOption({ label: assignee });
    await page.getByRole('button', { name: 'Create task' }).click();
    await page.waitForURL((u) => /^\/tasks\/\d+$/.test(u.pathname));
    return path();
  };
  const setStatus = async (taskPath, label) => {
    await page.goto(`${baseUrl}${taskPath}`);
    await page.getByLabel('New status', { exact: true }).selectOption({ label });
    await page.getByRole('button', { name: 'Save status' }).click();
    await page.locator('dl.details dt:text-is("Status") + dd', { hasText: new RegExp(`^${label}$`) }).waitFor();
  };
  const filter = async ({ mine, status }) => {
    await page.goto(`${baseUrl}/tasks`);
    if (mine) await page.getByLabel('Assigned to me').check();
    await page.getByLabel('Status', { exact: true }).selectOption({ label: status ?? 'Any status' });
    await page.getByRole('button', { name: 'Apply filters' }).click();
    await page.waitForURL((u) => u.search.length > 0);
  };

  await step('AC-028 · FR-016', 'Tasks "First", "Second", "Third" are created in that order, one Unassigned.');
  await signIn('Member A');
  const first = await create('First', 'Member A');
  const second = await create('Second', 'Unassigned');
  const third = await create('Third', 'Member B');
  await page.goto(`${baseUrl}/tasks`);
  await check('the list shows Third, Second, First with assignee or "Unassigned" and status (AC-028)', async () =>
    JSON.stringify(await rows()) === JSON.stringify([['Third', 'Member B', 'To do'], ['Second', 'Unassigned', 'To do'], ['First', 'Member A', 'To do']]));

  await step('AC-032 · FR-019', 'Selecting a task opens its details.');
  await page.getByRole('link', { name: 'Second', exact: true }).click();
  await page.waitForURL((u) => u.pathname === second);
  await check('the details show title, description, assignee, status and creator (AC-032)', async () =>
    (await detail('Title')) === 'Second' && (await detail('Description')) === 'About Second' && (await detail('Assignee')) === 'Unassigned'
    && (await detail('Status')) === 'To do' && (await detail('Creator')) === 'Member A');
  await check('the details show the created and last-updated times (AC-032)', async () =>
    /\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(await detail('Created')) && /\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(await detail('Last updated')));

  await step('AC-030 · FR-018', "Member A has tasks in To do and Done; Member B has a task in Done.");
  await setStatus(first, 'Done');
  await page.goto(`${baseUrl}${second}`);
  await page.getByLabel('Assignee', { exact: true }).selectOption({ label: 'Member A' });
  await page.getByRole('button', { name: 'Save assignee' }).click();
  await page.locator('dl.details dt:text-is("Assignee") + dd', { hasText: /^Member A$/ }).waitFor();
  await setStatus(third, 'Done');
  await filter({ mine: true });
  await check('"Assigned to me" alone shows only Member A\'s two tasks (AC-030)', async () =>
    JSON.stringify(await titles()) === JSON.stringify(['First', 'Second']));
  await filter({ status: 'Done' });
  await check('status Done alone shows both Done tasks (AC-030)', async () => JSON.stringify(await titles()) === JSON.stringify(['First', 'Third']));
  await check('the status control shows Done after filtering', async () => (await page.getByLabel('Status', { exact: true }).inputValue()) === 'done');
  await filter({ mine: true, status: 'Done' });
  await check('"Assigned to me" with Done shows only Member A\'s Done task (AC-030)', async () => JSON.stringify(await titles()) === JSON.stringify(['First']));
  await check('both filter controls show the filters in use', async () =>
    (await page.getByLabel('Assigned to me').isChecked()) && (await page.getByLabel('Status', { exact: true }).inputValue()) === 'done');

  await step('AC-031 · FR-018', 'Filtering to In progress matches nothing; the clear control shows the full list.');
  await filter({ status: 'In progress' });
  await check('"No tasks match this filter" is shown with a control to clear the filters (AC-031)', async () =>
    (await page.getByText('No tasks match this filter').isVisible()) && (await page.getByRole('link', { name: 'Clear filters' }).count()) > 0);
  await page.getByRole('link', { name: 'Clear filters' }).last().click();
  await page.waitForURL((u) => u.pathname === '/tasks' && u.search === '');
  await check('after clearing, the full list of three tasks is shown (AC-031)', async () =>
    JSON.stringify(await titles()) === JSON.stringify(['First', 'Second', 'Third']));
}
