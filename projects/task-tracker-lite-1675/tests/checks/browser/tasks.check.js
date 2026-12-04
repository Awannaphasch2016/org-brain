// ISS-010: task screens in a real browser with client JavaScript turned OFF, so every form is
// proved to work as plain HTML. Runs after 1-scenarios.check.js. npm run check:browser.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  launch, newPage, DEMO, signIn, pathOf, createAccount, setAccountStatus, unique, emailFor,
  createTask, setAssignee, setStatus, listRows, submit,
} from './lib/browser.js';

let browser;
const pages = {};
const noJs = { javaScriptEnabled: false };

before(async () => {
  browser = await launch(process.env.TASKS_BROWSER || 'chromium');
  for (const [key, who] of [['admin', DEMO.admin.name], ['a', DEMO.memberA.name], ['b', DEMO.memberB.name]]) {
    pages[key] = await newPage(browser, noJs);
    await signIn(pages[key].page, who);
  }
});
after(async () => { await browser?.close(); });

test('AC-031: filtering to In progress when no task has it shows "No tasks match this filter"; clearing shows the full list', async () => {
  const { page } = pages.a;
  const rows = await listRows(page, '?status=in_progress');
  assert.deepEqual(rows, [], 'precondition: no task is In progress');
  await page.getByText('No tasks match this filter').waitFor();
  await page.getByRole('link', { name: 'Clear filters' }).last().click();
  await page.waitForURL((u) => u.pathname === '/tasks' && u.search === '');
  assert.equal(pathOf(page), '/tasks');
  assert.ok((await page.locator('table tbody tr').count()) > 0);
});

test('AC-022 and AC-032: a Member creates a task; it is To do, and the details show every field', async () => {
  const { page } = pages.a;
  const title = unique('Prepare agenda ');
  const id = await createTask(page, { title, description: 'For Monday meeting' });
  const dl = page.locator('dl.details');
  for (const label of ['Title', 'Description', 'Assignee', 'Status', 'Creator', 'Created', 'Last updated']) {
    await dl.locator('dt', { hasText: new RegExp(`^${label}$`) }).waitFor();
  }
  assert.equal(await dl.locator('dt:text-is("Creator") + dd').textContent(), 'Member A');
  assert.equal(await dl.locator('dt:text-is("Status") + dd').textContent(), 'To do');
  assert.equal(await dl.locator('dt:text-is("Assignee") + dd').textContent(), 'Unassigned');
  assert.equal(await dl.locator('dt:text-is("Description") + dd').textContent(), 'For Monday meeting');
  assert.match(await dl.locator('dt:text-is("Created") + dd').textContent(), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/);
  const rows = await listRows(page);
  assert.deepEqual(rows.find((r) => r[0] === title), [title, 'Unassigned', 'To do']);
  assert.ok(id > 0);
});

test('field messages are linked by aria-describedby and the entered values are kept', async () => {
  const { page } = pages.a;
  await page.goto('/tasks/new');
  await page.getByLabel('Description', { exact: true }).fill('keep me');
  await submit(page, page.getByRole('button', { name: 'Create task' }));
  const title = page.getByLabel('Title', { exact: true });
  assert.equal(await title.getAttribute('aria-invalid'), 'true');
  assert.match(await title.getAttribute('aria-describedby'), /task-title-error/);
  assert.match(await page.locator('#task-title-error').textContent(), /Title is required/);
  assert.equal(await page.getByLabel('Description', { exact: true }).inputValue(), 'keep me');
  await page.getByLabel('Title', { exact: true }).fill('x'.repeat(201));
  await submit(page, page.getByRole('button', { name: 'Create task' }));
  assert.match(await page.locator('#task-title-error').textContent(), /1 to 200 characters/);
});

test('AC-028: tasks are listed newest first with title, assignee or "Unassigned" and status; a title opens the details', async () => {
  const { page } = pages.a;
  const tag = unique('');
  for (const [n, assignee] of [['First', 'Member B'], ['Second', 'Unassigned'], ['Third', 'Member A']]) {
    await createTask(page, { title: `${n} ${tag}`, assignee });
  }
  const mine = (await listRows(page)).filter((r) => r[0].endsWith(tag));
  assert.deepEqual(mine, [[`Third ${tag}`, 'Member A', 'To do'], [`Second ${tag}`, 'Unassigned', 'To do'], [`First ${tag}`, 'Member B', 'To do']]);
  await page.getByRole('link', { name: `Second ${tag}` }).click();
  await page.getByRole('heading', { level: 1, name: `Second ${tag}` }).waitFor();
});

test('AC-025: creator assigns to Member B, Member B reassigns to Member A, an Administrator unassigns', async () => {
  const title = unique('Assign flow ');
  const id = await createTask(pages.a.page, { title });
  await setAssignee(pages.a.page, id, 'Member B');
  assert.deepEqual((await listRows(pages.a.page)).find((r) => r[0] === title)?.[1], 'Member B');
  await setAssignee(pages.b.page, id, 'Member A');
  assert.deepEqual((await listRows(pages.b.page)).find((r) => r[0] === title)?.[1], 'Member A');
  await setAssignee(pages.admin.page, id, 'Unassigned');
  assert.deepEqual((await listRows(pages.admin.page)).find((r) => r[0] === title)?.[1], 'Unassigned');
});

test('a Member who is neither creator nor assignee is refused with "You are not allowed to do this"', async () => {
  const title = unique('Not yours ');
  const id = await createTask(pages.a.page, { title });
  await setStatus(pages.b.page, id, 'Done');
  await pages.b.page.getByRole('alert').filter({ hasText: 'You are not allowed to do this' }).waitFor();
  assert.equal((await listRows(pages.b.page)).find((r) => r[0] === title)?.[2], 'To do');
});

test('AC-033: the assignee moves the task to In progress, then Done, and the list shows each', async () => {
  const title = unique('Status flow ');
  const id = await createTask(pages.a.page, { title, assignee: 'Member B' });
  await setStatus(pages.b.page, id, 'In progress');
  assert.equal((await listRows(pages.b.page)).find((r) => r[0] === title)?.[2], 'In progress');
  await setStatus(pages.b.page, id, 'Done');
  assert.equal((await listRows(pages.b.page)).find((r) => r[0] === title)?.[2], 'Done');
});

test('AC-030: "assigned to me", status Done, and both together', async () => {
  const x = unique('Filter X ');
  const y = unique('Filter Y ');
  await createAccount(pages.admin.page, { email: emailFor(x), displayName: x });
  await createAccount(pages.admin.page, { email: emailFor(y), displayName: y });
  const px = await newPage(browser, noJs);
  const py = await newPage(browser, noJs);
  await signIn(px.page, emailFor(x));
  await signIn(py.page, emailFor(y));
  const tag = unique('');
  await createTask(px.page, { title: `X todo ${tag}`, assignee: x });
  const xDone = await createTask(px.page, { title: `X done ${tag}`, assignee: x });
  await setStatus(px.page, xDone, 'Done');
  const yDone = await createTask(py.page, { title: `Y done ${tag}`, assignee: y });
  await setStatus(py.page, yDone, 'Done');

  const mine = await listRows(px.page, '?mine=1');
  assert.deepEqual(mine.map((r) => r[0]), [`X done ${tag}`, `X todo ${tag}`]);
  const done = await listRows(px.page, '?status=done');
  assert.ok(done.every((r) => r[2] === 'Done'));
  assert.deepEqual(done.filter((r) => r[0].endsWith(tag)).map((r) => r[0]), [`Y done ${tag}`, `X done ${tag}`]);
  const both = await listRows(px.page, '?mine=1&status=done');
  assert.deepEqual(both.map((r) => r[0]), [`X done ${tag}`]);
  // The filter form itself (GET, no JavaScript) gives the same result.
  await px.page.goto('/tasks');
  await px.page.getByLabel('Assigned to me').check();
  await px.page.getByLabel('Status', { exact: true }).selectOption({ label: 'Done' });
  await px.page.getByRole('button', { name: 'Apply filters' }).click();
  await px.page.waitForURL(/mine=1/);
  assert.equal(await px.page.locator('table tbody tr').count(), 1);
  await px.context.close();
  await py.context.close();
});

test('AC-036: the creator and an Administrator edit title and description', async () => {
  const title = unique('Edit me ');
  const id = await createTask(pages.a.page, { title, description: 'old' });
  for (const [who, suffix] of [['a', 'by creator'], ['admin', 'by admin']]) {
    const { page } = pages[who];
    await page.goto(`/tasks/${id}/edit`);
    await page.getByLabel('Title', { exact: true }).fill(`${title} ${suffix}`);
    await page.getByLabel('Description', { exact: true }).fill(`desc ${suffix}`);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.waitForURL(new RegExp(`/tasks/${id}$`));
    await page.getByRole('heading', { level: 1, name: `${title} ${suffix}` }).waitFor();
    assert.equal(await page.locator('dl.details dt:text-is("Description") + dd').textContent(), `desc ${suffix}`);
  }
});

test('STALE: a save based on an old version shows "This task was changed by someone else" with the current version', async () => {
  const title = unique('Stale ');
  const id = await createTask(pages.a.page, { title });
  await pages.a.page.goto(`/tasks/${id}/edit`);
  await pages.admin.page.goto(`/tasks/${id}/edit`);
  await pages.admin.page.getByLabel('Title', { exact: true }).fill(`${title} admin`);
  await pages.admin.page.getByRole('button', { name: 'Save changes' }).click();
  await pages.admin.page.waitForURL(new RegExp(`/tasks/${id}$`));
  await pages.a.page.getByLabel('Title', { exact: true }).fill(`${title} member`);
  await pages.a.page.getByRole('button', { name: 'Save changes' }).click();
  await pages.a.page.getByRole('alert').filter({ hasText: 'This task was changed by someone else' }).waitFor();
  assert.equal(await pages.a.page.getByLabel('Title', { exact: true }).inputValue(), `${title} admin`);
});

test('a save on a task deleted meanwhile returns to the list with "This task no longer exists" (AC-042)', async () => {
  const title = unique('Gone ');
  const id = await createTask(pages.a.page, { title });
  await pages.a.page.goto(`/tasks/${id}/edit`);
  await pages.admin.page.goto(`/tasks/${id}/delete`);
  await pages.admin.page.getByRole('button', { name: 'Delete' }).click();
  await pages.admin.page.waitForURL(/\/tasks\?notice=task-deleted/);
  await pages.a.page.getByLabel('Title', { exact: true }).fill(`${title} later`);
  await pages.a.page.getByRole('button', { name: 'Save changes' }).click();
  await pages.a.page.waitForURL(/\/tasks\?notice=task-gone/);
  await pages.a.page.getByRole('alert').filter({ hasText: 'This task no longer exists' }).waitFor();
});

test('AC-039 and AC-038: Cancel leaves the task unchanged; Delete removes it, and its address answers 404', async () => {
  const title = unique('Delete me ');
  const id = await createTask(pages.a.page, { title });
  const { page } = pages.admin;
  await page.goto(`/tasks/${id}`);
  await page.getByRole('link', { name: 'Delete task' }).click();
  await page.getByRole('link', { name: 'Cancel' }).click();
  await page.waitForURL(new RegExp(`/tasks/${id}$`));
  await page.getByRole('heading', { level: 1, name: title }).waitFor();

  await page.getByRole('link', { name: 'Delete task' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.waitForURL(/\/tasks\?notice=task-deleted/);
  assert.equal((await listRows(page)).some((r) => r[0] === title), false);
  for (const path of [`/tasks/${id}`, `/tasks/${id}/edit`, `/tasks/${id}/delete`]) {
    const response = await page.goto(path);
    assert.equal(response.status(), 404, path);
    await page.getByRole('heading', { level: 1, name: 'This task no longer exists' }).waitFor();
    await page.getByRole('link', { name: 'Back to the task list' }).waitFor();
    assert.equal(await page.getByText(title).count(), 0, 'no task data is shown');
  }
});

test('a Member opening the delete page is refused', async () => {
  const id = await createTask(pages.a.page, { title: unique('Keep ') });
  await pages.a.page.goto(`/tasks/${id}/delete`);
  await pages.a.page.getByRole('alert').filter({ hasText: 'You are not allowed to do this' }).waitFor();
  assert.equal(await pages.a.page.getByRole('button', { name: 'Delete' }).count(), 0);
});

test('AC-044: a Disabled assignee is shown with "(disabled)" in the list and the details', async () => {
  const name = unique('Leaver ');
  await createAccount(pages.admin.page, { email: emailFor(name), displayName: name });
  const title = unique('Assigned to leaver ');
  const id = await createTask(pages.a.page, { title, assignee: name });
  await setAccountStatus(pages.admin.page, name, 'disable');
  assert.equal((await listRows(pages.b.page)).find((r) => r[0] === title)?.[1], `${name} (disabled)`);
  await pages.b.page.goto(`/tasks/${id}`);
  assert.equal(await pages.b.page.locator('dl.details dt:text-is("Assignee") + dd').textContent(), `${name} (disabled)`);
  // The Disabled account is not offered as an assignee.
  const options = await pages.a.page.goto('/tasks/new').then(() => pages.a.page.locator('#task-assignee option').allTextContents());
  assert.equal(options.includes(name), false);
});
