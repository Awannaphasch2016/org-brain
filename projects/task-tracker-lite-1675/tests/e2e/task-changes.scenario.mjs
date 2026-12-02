// Task changes in a running product: create with a field message, assign and reassign by three
// people, edit by the creator and an Administrator, a refused edit screen, delete with cancel and
// confirm, and the screens a refused or late person sees.
export const scenario = {
  id: 'E2E-TASK-CHANGES',
  title: 'Create, assign, edit and delete tasks',
  criteria: ['AC-022', 'AC-023', 'AC-025', 'AC-036', 'AC-037', 'AC-038', 'AC-039', 'AC-040'],
  phone: false,
};

export default async function run({ page, baseUrl, step, check }) {
  const path = () => new URL(page.url()).pathname;
  const detail = async (label) => ((await page.locator(`dl.details dt:text-is("${label}") + dd`).first().textContent()) ?? '').trim();
  const rows = () => page.$$eval('table tbody tr', (trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())));
  const alert = (text) => page.getByRole('alert').filter({ hasText: text });
  const signIn = async (who) => {
    await page.context().clearCookies();
    await page.goto(`${baseUrl}/signin`);
    await page.getByRole('button', { name: `Sign in as ${who}` }).click();
    await page.waitForURL((u) => u.pathname !== '/signin' || u.searchParams.has('error'));
  };
  const assign = async (taskPath, label) => {
    await page.goto(`${baseUrl}${taskPath}`);
    await page.getByLabel('Assignee', { exact: true }).selectOption({ label });
    await page.getByRole('button', { name: 'Save assignee' }).click();
    await page.locator('dl.details dt:text-is("Assignee") + dd', { hasText: new RegExp(`^${label}$`) }).waitFor();
  };
  const edit = async (taskPath, title, description) => {
    await page.goto(`${baseUrl}${taskPath}/edit`);
    await page.getByLabel('Title', { exact: true }).fill(title);
    await page.getByLabel('Description', { exact: true }).fill(description);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByRole('heading', { level: 1, name: title }).waitFor();
  };

  await step('AC-023 · FR-014', 'Member A submits the create form with a title of only spaces.');
  await signIn('Member A');
  await page.goto(`${baseUrl}/tasks/new`);
  await page.getByLabel('Title', { exact: true }).fill('   ');
  await page.getByLabel('Description', { exact: true }).fill('For Monday meeting');
  await page.getByRole('button', { name: 'Create task' }).click();
  await page.locator('#task-title-error').waitFor();
  await check('a message next to the title names the rule and is linked to the field (AC-023)', async () =>
    /required/i.test((await page.locator('#task-title-error').textContent()) ?? '')
    && ((await page.getByLabel('Title', { exact: true }).getAttribute('aria-describedby')) ?? '').includes('task-title-error'));
  await check('the entered description is kept and nothing is created', async () =>
    (await page.getByLabel('Description', { exact: true }).inputValue()) === 'For Monday meeting' && path() === '/tasks/new');

  await step('AC-022 · FR-014', 'Member A creates "Prepare agenda" with description "For Monday meeting".');
  await page.getByLabel('Title', { exact: true }).fill('Prepare agenda');
  await page.getByRole('button', { name: 'Create task' }).click();
  await page.waitForURL((u) => /^\/tasks\/\d+$/.test(u.pathname));
  const task = path();
  await check('the details show Member A as creator and the created time (AC-022)', async () =>
    (await detail('Creator')) === 'Member A' && /\d{4}-\d{2}-\d{2}/.test(await detail('Created')));
  await page.goto(`${baseUrl}/tasks`);
  await check('the list shows the task with status To do (AC-022)', async () => (await rows()).some((r) => r[0] === 'Prepare agenda' && r[2] === 'To do'));

  await step('AC-025 · FR-015', 'Member A assigns to Member B; Member B reassigns to Member A; Admin One unassigns.');
  await assign(task, 'Member B');
  await page.goto(`${baseUrl}/tasks`);
  await check('the list shows Member B (AC-025)', async () => (await rows()).some((r) => r[0] === 'Prepare agenda' && r[1] === 'Member B'));
  await signIn('Member B');
  await assign(task, 'Member A');
  await page.goto(`${baseUrl}/tasks`);
  await check('the list shows Member A (AC-025)', async () => (await rows()).some((r) => r[0] === 'Prepare agenda' && r[1] === 'Member A'));
  await signIn('Admin One');
  await assign(task, 'Unassigned');
  await page.goto(`${baseUrl}/tasks`);
  await check('the list shows "Unassigned" (AC-025)', async () => (await rows()).some((r) => r[0] === 'Prepare agenda' && r[1] === 'Unassigned'));

  await step('AC-036 · FR-021', 'Member A, the creator, edits title and description; then Admin One does.');
  await signIn('Member A');
  await edit(task, 'Prepare agenda v2', 'Updated by Member A');
  await check('the creator\'s changes are saved and shown (AC-036)', async () =>
    (await detail('Title')) === 'Prepare agenda v2' && (await detail('Description')) === 'Updated by Member A');
  await signIn('Admin One');
  await edit(task, 'Prepare agenda v3', 'Updated by Admin One');
  await check('the Administrator\'s changes are saved and shown (AC-036)', async () =>
    (await detail('Title')) === 'Prepare agenda v3' && (await detail('Description')) === 'Updated by Admin One');

  await step('AC-037 · FR-027', 'Member B, not the creator, opens the edit screen.');
  await assign(task, 'Member B');
  await signIn('Member B');
  await page.goto(`${baseUrl}${task}/edit`);
  await check('Member B sees "You are not allowed to do this" and no edit form (AC-037)', async () =>
    (await alert('You are not allowed to do this').isVisible()) && (await page.getByRole('button', { name: 'Save changes' }).count()) === 0);

  await step('AC-040 · FR-022', 'Member A, the creator, opens the delete screen of the task.');
  await signIn('Member A');
  await page.goto(`${baseUrl}${task}`);
  await check('no delete action is offered to a Member', async () => (await page.getByRole('link', { name: 'Delete task' }).count()) === 0);
  await page.goto(`${baseUrl}${task}/delete`);
  await check('Member A sees "You are not allowed to do this" and no Delete button (AC-040)', async () =>
    (await alert('You are not allowed to do this').isVisible()) && (await page.getByRole('button', { name: 'Delete', exact: true }).count()) === 0);

  await step('AC-039 · FR-022', 'Admin One chooses delete, then cancels.');
  await signIn('Admin One');
  await page.goto(`${baseUrl}${task}`);
  await page.getByRole('link', { name: 'Delete task' }).click();
  await page.waitForURL((u) => u.pathname === `${task}/delete`);
  await check('a confirmation asks before deleting', async () => page.getByRole('button', { name: 'Delete', exact: true }).isVisible());
  await page.getByRole('link', { name: 'Cancel' }).click();
  await page.waitForURL((u) => u.pathname === task);
  await check('after Cancel the task is unchanged (AC-039)', async () =>
    (await detail('Title')) === 'Prepare agenda v3' && (await detail('Assignee')) === 'Member B');

  await step('AC-038 · FR-022', 'Admin One deletes the task and confirms.');
  await page.getByRole('link', { name: 'Delete task' }).click();
  await page.waitForURL((u) => u.pathname === `${task}/delete`);
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.waitForURL((u) => u.pathname === '/tasks');
  await check('the task is no longer in the list (AC-038)', async () => !(await rows()).some((r) => r[0] === 'Prepare agenda v3'));
  const response = await page.goto(`${baseUrl}${task}`);
  await check('its address answers 404 with "This task no longer exists" and a link to the list (AC-038)', async () =>
    response?.status() === 404 && (await page.getByRole('heading', { name: 'This task no longer exists' }).isVisible())
    && (await page.getByRole('link', { name: 'Back to the task list' }).isVisible()));
  await check('no task data is shown and no action restores it (AC-038)', async () =>
    (await page.getByText('Prepare agenda v3').count()) === 0 && (await page.getByRole('button').filter({ hasText: /restore|undo/i }).count()) === 0);
}
