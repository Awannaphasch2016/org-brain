// TC-005 task lifecycle (SRS 9.1, 9.2, 9.4): create, assign, list and filter, details, status,
// edit, delete, stale changes and tasks deleted while open (FR-014 to FR-024, FR-026).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { seededProduct, signIn, actorOf, accountByName, refused, state, ok } from './support.mjs';
import { messages, fieldMessages } from '../../src/lib/domain/messages.js';
import { assigneeLabel, formStateFrom, taskValues, parseTaskFilters, NOTICES } from '../../src/lib/ui/presenter.js';

async function setup() {
  const p = await seededProduct();
  const who = {
    admin: await actorOf(p, await signIn(p, 'admin.one@demo.test')),
    a: await actorOf(p, await signIn(p, 'member.a@demo.test')),
    b: await actorOf(p, await signIn(p, 'member.b@demo.test')),
  };
  return { p, who };
}

const rows = (list) => list.tasks.map((t) => [t.title, assigneeLabel(t.assignee), t.statusLabel]);

describe('create (FR-014, FR-015)', () => {
  test('AC-022: a Member creates a task: To do, creator set, created and updated times set by the system', async () => {
    const { p, who } = await setup();
    const t = ok(await p.tasks.createTask(who.a, { title: 'Prepare agenda', description: 'For Monday meeting' }));
    assert.deepEqual(rows(ok(await p.tasks.listTasks(who.a, {}))), [['Prepare agenda', 'Unassigned', 'To do']]);
    const d = ok(await p.tasks.getTask(who.b, t.id));
    assert.equal(d.creator.displayName, 'Member A');
    assert.ok(d.createdAt instanceof Date);
    assert.equal(d.createdAt.getTime(), d.updatedAt.getTime());
  });

  test('AC-023 and AC-024: title and description bounds, with the message next to the field and nothing created', async () => {
    const { p, who } = await setup();
    const bad = [
      [{ title: '', description: '' }, 'title', fieldMessages.titleRequired],
      [{ title: '    ', description: '' }, 'title', fieldMessages.titleRequired],
      [{ title: 't'.repeat(201), description: '' }, 'title', fieldMessages.titleTooLong],
      [{ title: 'Ok', description: 'd'.repeat(5001) }, 'description', fieldMessages.descriptionTooLong],
    ];
    for (const [input, field, msg] of bad) {
      const r = await refused(p, 'VALIDATION', () => p.tasks.createTask(who.a, input));
      assert.equal(r.errors[field], msg);
      assert.deepEqual(formStateFrom(r, input).values, input, 'entered values are kept');
    }
    const t200 = ok(await p.tasks.createTask(who.a, { title: `  ${'t'.repeat(200)}  `, description: 'd'.repeat(5000) }));
    assert.equal(t200.title.length, 200);
    const noDesc = ok(await p.tasks.createTask(who.a, { title: 'No description' }));
    assert.equal(noDesc.description, '');
  });

  test('AC-027: only Active accounts are offered; a Disabled assignee is refused at creation and on assign', async () => {
    const { p, who } = await setup();
    const b = await accountByName(p, 'Member B');
    ok(await p.accounts.disableAccount(who.admin, b.id, b.version));
    const offered = ok(await p.tasks.listAssignableAccounts(who.a)).map((x) => x.displayName);
    assert.deepEqual(offered, ['Admin One', 'Member A']);
    await refused(p, 'ASSIGNEE_DISABLED', () => p.tasks.createTask(who.a, { title: 'X', assigneeId: String(b.id) }), messages.assigneeDisabled);
    const t = ok(await p.tasks.createTask(who.a, { title: 'Y' }));
    const r = await refused(p, 'ASSIGNEE_DISABLED', () => p.tasks.assignTask(who.a, t.id, t.version, b.id), messages.assigneeDisabled);
    assert.equal(formStateFrom(r, {}).message, "This person's account is disabled");
    await refused(p, 'VALIDATION', () => p.tasks.assignTask(who.a, t.id, t.version, 4242));
  });

  test('AC-025: creator assigns to B, B reassigns to A, an Administrator unassigns', async () => {
    const { p, who } = await setup();
    let t = ok(await p.tasks.createTask(who.a, { title: 'Pass it on' }));
    t = ok(await p.tasks.assignTask(who.a, t.id, t.version, String(who.b.id)));
    assert.deepEqual(rows(ok(await p.tasks.listTasks(who.a, {}))), [['Pass it on', 'Member B', 'To do']]);
    t = ok(await p.tasks.assignTask(who.b, t.id, t.version, String(who.a.id)));
    assert.deepEqual(rows(ok(await p.tasks.listTasks(who.a, {}))), [['Pass it on', 'Member A', 'To do']]);
    t = ok(await p.tasks.assignTask(who.admin, t.id, t.version, ''));
    assert.deepEqual(rows(ok(await p.tasks.listTasks(who.a, {}))), [['Pass it on', 'Unassigned', 'To do']]);
  });
});

describe('list, filters and details (FR-016 to FR-019, FR-026)', () => {
  test('AC-028 and AC-029: empty state, then newest first with assignee or Unassigned and status', async () => {
    const { p, who } = await setup();
    assert.equal(ok(await p.tasks.listTasks(who.a, {})).empty, 'No tasks yet');
    ok(await p.tasks.createTask(who.a, { title: 'First', assigneeId: who.b.id }));
    ok(await p.tasks.createTask(who.b, { title: 'Second' }));
    ok(await p.tasks.createTask(who.admin, { title: 'Third', assigneeId: who.a.id }));
    const list = ok(await p.tasks.listTasks(who.a, {}));
    assert.equal(list.empty, null);
    assert.deepEqual(rows(list), [['Third', 'Member A', 'To do'], ['Second', 'Unassigned', 'To do'], ['First', 'Member B', 'To do']]);
  });

  test('AC-030 and AC-031: "assigned to me", status, both together, and an empty filtered list', async () => {
    const { p, who } = await setup();
    const a1 = ok(await p.tasks.createTask(who.a, { title: 'A todo', assigneeId: who.a.id }));
    const a2 = ok(await p.tasks.createTask(who.a, { title: 'A done', assigneeId: who.a.id }));
    ok(await p.tasks.changeStatus(who.a, a2.id, a2.version, 'done'));
    const b1 = ok(await p.tasks.createTask(who.b, { title: 'B done', assigneeId: who.b.id }));
    ok(await p.tasks.changeStatus(who.b, b1.id, b1.version, 'done'));
    const titles = async (q) => ok(await p.tasks.listTasks(who.a, parseTaskFilters(q))).tasks.map((t) => t.title).sort();
    assert.deepEqual(await titles({ mine: '1' }), ['A done', 'A todo']);
    assert.deepEqual(await titles({ status: 'done' }), ['A done', 'B done']);
    assert.deepEqual(await titles({ mine: '1', status: 'done' }), ['A done']);
    const none = ok(await p.tasks.listTasks(who.a, parseTaskFilters({ status: 'in_progress' })));
    assert.equal(none.empty, 'No tasks match this filter');
    assert.equal(none.filtered, true);
    // Clearing the filters (/tasks with no query) shows the full list again.
    assert.equal(ok(await p.tasks.listTasks(who.a, parseTaskFilters({}))).tasks.length, 3);
    // Junk in the address is ignored, not an error.
    assert.deepEqual(parseTaskFilters({ mine: 'yes', status: 'archived' }), { mine: false, status: '' });
    assert.ok(a1);
  });

  test('AC-032: details show title, description, assignee, status, creator, created and last-updated times', async () => {
    const { p, who } = await setup();
    const t = ok(await p.tasks.createTask(who.a, { title: 'Details', description: 'All fields', assigneeId: who.b.id }));
    const d = ok(await p.tasks.getTask(who.admin, t.id));
    assert.deepEqual(
      [d.title, d.description, assigneeLabel(d.assignee), d.statusLabel, d.creator.displayName],
      ['Details', 'All fields', 'Member B', 'To do', 'Member A'],
    );
    assert.ok(d.createdAt && d.updatedAt);
  });

  test('AC-044: a Disabled assignee shows "(disabled)" in the list and the details; the task stays assigned (AC-014)', async () => {
    const { p, who } = await setup();
    const t = ok(await p.tasks.createTask(who.a, { title: 'Write notes', assigneeId: who.b.id }));
    const b = await accountByName(p, 'Member B');
    ok(await p.accounts.disableAccount(who.admin, b.id, b.version));
    assert.deepEqual(rows(ok(await p.tasks.listTasks(who.a, {}))), [['Write notes', 'Member B (disabled)', 'To do']]);
    const d = ok(await p.tasks.getTask(who.a, t.id));
    assert.equal(assigneeLabel(d.assignee), 'Member B (disabled)');
    assert.equal(d.assignee.id, b.id);
  });
});

describe('status and edit (FR-020, FR-021)', () => {
  test('AC-033 and AC-034: the assignee moves To do -> In progress -> Done; the creator reopens Done to To do; every pair is allowed', async () => {
    const { p, who } = await setup();
    let t = ok(await p.tasks.createTask(who.a, { title: 'Flow', assigneeId: who.b.id }));
    t = ok(await p.tasks.changeStatus(who.b, t.id, t.version, 'in_progress'));
    assert.deepEqual(rows(ok(await p.tasks.listTasks(who.b, {}))), [['Flow', 'Member B', 'In progress']]);
    t = ok(await p.tasks.changeStatus(who.b, t.id, t.version, 'done'));
    assert.deepEqual(rows(ok(await p.tasks.listTasks(who.b, {}))), [['Flow', 'Member B', 'Done']]);
    t = ok(await p.tasks.changeStatus(who.a, t.id, t.version, 'todo'));
    assert.equal(t.statusLabel, 'To do');
    // Every one of the six transitions of SRS 9.1, in turn: todo->in_progress->done->todo->done->in_progress->todo.
    for (const to of ['in_progress', 'done', 'todo', 'done', 'in_progress', 'todo']) {
      t = ok(await p.tasks.changeStatus(who.a, t.id, t.version, to));
      assert.equal(t.status, to);
    }
    await refused(p, 'VALIDATION', () => p.tasks.changeStatus(who.a, t.id, t.version, 'archived'));
  });

  test('AC-036, AC-037 and AC-054: creator and Administrator edit; invalid values are refused and the task is unchanged', async () => {
    const { p, who } = await setup();
    let t = ok(await p.tasks.createTask(who.a, { title: 'Draft', description: 'v1', assigneeId: who.b.id }));
    t = ok(await p.tasks.editTask(who.a, t.id, t.version, { title: 'Draft 2', description: 'v2' }));
    assert.deepEqual([t.title, t.description], ['Draft 2', 'v2']);
    t = ok(await p.tasks.editTask(who.admin, t.id, t.version, { title: 'Final', description: 'v3' }));
    assert.deepEqual([t.title, t.description], ['Final', 'v3']);
    assert.ok(t.updatedAt >= t.createdAt);
    await refused(p, 'FORBIDDEN', () => p.tasks.editTask(who.b, t.id, t.version, { title: 'B edit', description: '' }), messages.notAllowed);
    const e = await refused(p, 'VALIDATION', () => p.tasks.editTask(who.a, t.id, t.version, { title: '', description: 'v3' }));
    assert.equal(e.errors.title, fieldMessages.titleRequired);
    const d = await refused(p, 'VALIDATION', () => p.tasks.editTask(who.a, t.id, t.version, { title: 'Final', description: 'd'.repeat(5001) }));
    assert.equal(d.errors.description, fieldMessages.descriptionTooLong);
  });
});

describe('delete, stale changes, deleted while open (FR-022, FR-023, FR-024)', () => {
  test('AC-038 and AC-040: only an Administrator deletes; the task is gone from the list and its address; deleting again finds nothing', async () => {
    const { p, who } = await setup();
    const t = ok(await p.tasks.createTask(who.a, { title: 'Temporary' }));
    await refused(p, 'FORBIDDEN', () => p.tasks.deleteTask(who.a, t.id), messages.notAllowed);
    ok(await p.tasks.deleteTask(who.admin, t.id));
    assert.equal(ok(await p.tasks.listTasks(who.a, {})).empty, 'No tasks yet');
    assert.equal((await p.tasks.getTask(who.a, t.id)).message, 'This task no longer exists');
    assert.equal((await p.tasks.deleteTask(who.admin, t.id)).code, 'NOT_FOUND');
    const s = await state(p);
    assert.equal(s.tasks.length, 0);
  });

  test('AC-041: the second of two people saving from the same version is refused; the first change is kept', async () => {
    const { p, who } = await setup();
    const opened = ok(await p.tasks.createTask(who.a, { title: 'Shared', description: 'd', assigneeId: who.b.id }));
    ok(await p.tasks.changeStatus(who.b, opened.id, opened.version, 'in_progress'));
    const r = await refused(p, 'STALE', () => p.tasks.editTask(who.a, opened.id, opened.version, { title: 'Renamed', description: 'd' }), messages.taskStale);
    assert.equal(r.current.title, 'Shared');
    assert.equal(r.current.statusLabel, 'In progress');
    const shown = formStateFrom(r, { title: 'Renamed', description: 'd' }, { currentToValues: taskValues });
    assert.equal(shown.message, 'This task was changed by someone else');
    assert.equal(shown.values.title, 'Shared');
    assert.equal(shown.version, r.current.version);
    await refused(p, 'STALE', () => p.tasks.assignTask(who.a, opened.id, opened.version, ''), messages.taskStale);
    await refused(p, 'STALE', () => p.tasks.changeStatus(who.a, opened.id, opened.version, 'done'), messages.taskStale);
  });

  test('two saves from the same version at the same moment: exactly one is kept', async () => {
    const { p, who } = await setup();
    const t = ok(await p.tasks.createTask(who.a, { title: 'Race', assigneeId: who.b.id }));
    const [x, y] = await Promise.all([
      p.tasks.changeStatus(who.b, t.id, t.version, 'done'),
      p.tasks.editTask(who.a, t.id, t.version, { title: 'Race 2', description: '' }),
    ]);
    assert.equal([x, y].filter((r) => r.ok).length, 1);
    assert.equal([x, y].find((r) => !r.ok).code, 'STALE');
  });

  test('AC-042: a save on a task deleted meanwhile gives "This task no longer exists" and goes back to the list', async () => {
    const { p, who } = await setup();
    const t = ok(await p.tasks.createTask(who.a, { title: 'Doomed', assigneeId: who.b.id }));
    ok(await p.tasks.deleteTask(who.admin, t.id));
    for (const fn of [
      () => p.tasks.editTask(who.a, t.id, t.version, { title: 'Too late', description: '' }),
      () => p.tasks.changeStatus(who.b, t.id, t.version, 'done'),
      () => p.tasks.assignTask(who.a, t.id, t.version, ''),
    ]) {
      const r = await refused(p, 'NOT_FOUND', fn, messages.taskGone);
      assert.ok(r);
    }
    assert.equal(NOTICES['task-gone'].text, 'This task no longer exists');
  });
});
