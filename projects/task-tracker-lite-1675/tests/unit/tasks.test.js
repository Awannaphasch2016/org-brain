// ISS-004: task service against the in-memory repository
// (FR-014 to FR-024, FR-026, FR-027, NFR-002).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createTaskService } from '../../src/lib/services/tasks.js';
import { messages, fieldMessages } from '../../src/lib/domain/messages.js';
import { world, disable, snapshot } from './fixtures.js';

async function setup() {
  const w = await world();
  return { ...w, svc: createTaskService(w.repo) };
}

// Asserts a refusal with the given code and that nothing stored changed.
async function refusedUnchanged(repo, code, run) {
  const before = await snapshot(repo);
  const r = await run();
  assert.equal(r.ok, false);
  assert.equal(r.code, code);
  assert.deepEqual(await snapshot(repo), before);
  return r;
}

describe('createTask (FR-014, FR-015)', () => {
  test('a Member creates a task with status To do, creator set and times set', async () => {
    const { svc, people } = await setup();
    const r = await svc.createTask(people.a, { title: '  Prepare agenda ', description: 'For Monday meeting' });
    assert.equal(r.ok, true);
    assert.equal(r.value.title, 'Prepare agenda');
    assert.equal(r.value.status, 'todo');
    assert.equal(r.value.creator.id, people.a.id);
    assert.equal(r.value.version, 1);
    assert.ok(r.value.createdAt instanceof Date && r.value.updatedAt instanceof Date);
    assert.equal(r.value.assignee, null);
  });

  test('AC-023: empty, spaces-only or 201-character title names the rule and creates nothing', async () => {
    const { svc, repo, people } = await setup();
    for (const title of ['', '   ', 'x'.repeat(201)]) {
      const r = await refusedUnchanged(repo, 'VALIDATION', () => svc.createTask(people.a, { title }));
      assert.ok(r.errors.title === fieldMessages.titleRequired || r.errors.title === fieldMessages.titleTooLong);
    }
    assert.equal((await svc.listTasks(people.a)).value.tasks.length, 0);
  });

  test('AC-024: a 5001-character description is refused; no description is accepted', async () => {
    const { svc, repo, people } = await setup();
    const r = await refusedUnchanged(repo, 'VALIDATION', () => svc.createTask(people.a, { title: 'T', description: 'd'.repeat(5001) }));
    assert.equal(r.errors.description, fieldMessages.descriptionTooLong);
    const created = await svc.createTask(people.a, { title: 'T' });
    assert.equal(created.ok, true);
    assert.equal(created.value.description, '');
  });

  test('an assignee given at creation must be Active (AC-027)', async () => {
    const { svc, repo, people } = await setup();
    await disable(repo, people.b.id);
    const r = await refusedUnchanged(repo, 'ASSIGNEE_DISABLED', () => svc.createTask(people.a, { title: 'T', assigneeId: String(people.b.id) }));
    assert.equal(r.message, "This person's account is disabled");
    const okR = await svc.createTask(people.a, { title: 'T', assigneeId: String(people.c.id) });
    assert.equal(okR.value.assignee.id, people.c.id);
    const unknown = await refusedUnchanged(repo, 'VALIDATION', () => svc.createTask(people.a, { title: 'T', assigneeId: '9999' }));
    assert.equal(unknown.errors.assigneeId, fieldMessages.assigneeUnknown);
  });
});

describe('listTasks (FR-016, FR-017, FR-018, FR-026)', () => {
  test('newest first, with title, assignee or Unassigned, status; empty state "No tasks yet"', async () => {
    const { svc, people } = await setup();
    const empty = await svc.listTasks(people.a);
    assert.deepEqual(empty.value, { tasks: [], filtered: false, empty: 'No tasks yet' });
    await svc.createTask(people.a, { title: 'First', assigneeId: people.a.id });
    await svc.createTask(people.a, { title: 'Second', assigneeId: people.b.id });
    await svc.createTask(people.b, { title: 'Third' });
    const r = await svc.listTasks(people.c);
    assert.deepEqual(r.value.tasks.map((t) => t.title), ['Third', 'Second', 'First']);
    assert.equal(r.value.tasks[0].assignee, null);
    assert.equal(r.value.tasks[1].assignee.displayName, 'Person B');
    assert.equal(r.value.tasks[1].statusLabel, 'To do');
    assert.equal(r.value.empty, null);
  });

  test('AC-030: "assigned to me", status, and both together', async () => {
    const { svc, people } = await setup();
    const t1 = (await svc.createTask(people.a, { title: 'A todo', assigneeId: people.a.id })).value;
    const t2 = (await svc.createTask(people.a, { title: 'A done', assigneeId: people.a.id })).value;
    const t3 = (await svc.createTask(people.b, { title: 'B done', assigneeId: people.b.id })).value;
    await svc.changeStatus(people.a, t2.id, t2.version, 'done');
    await svc.changeStatus(people.b, t3.id, t3.version, 'done');
    assert.ok(t1);
    const titles = async (f) => (await svc.listTasks(people.a, f)).value.tasks.map((t) => t.title);
    assert.deepEqual(await titles({ mine: true }), ['A done', 'A todo']);
    assert.deepEqual(await titles({ status: 'done' }), ['B done', 'A done']);
    assert.deepEqual(await titles({ mine: true, status: 'done' }), ['A done']);
  });

  test('AC-031: a filter matching nothing gives "No tasks match this filter"', async () => {
    const { svc, people } = await setup();
    await svc.createTask(people.a, { title: 'T' });
    const r = await svc.listTasks(people.a, { status: 'in_progress' });
    assert.deepEqual(r.value, { tasks: [], filtered: true, empty: 'No tasks match this filter' });
    const bad = await svc.listTasks(people.a, { status: 'blocked' });
    assert.equal(bad.code, 'VALIDATION');
  });

  test('rows and details carry the disabled flag of the assignee (FR-026)', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'Write notes', assigneeId: people.b.id })).value;
    await disable(repo, people.b.id);
    const row = (await svc.listTasks(people.admin)).value.tasks[0];
    assert.deepEqual(row.assignee, { id: people.b.id, displayName: 'Person B', disabled: true });
    const details = (await svc.getTask(people.admin, t.id)).value;
    assert.equal(details.assignee.disabled, true);
    assert.equal(details.creator.disabled, false);
  });
});

describe('getTask (FR-019, FR-024)', () => {
  test('details show title, description, assignee, status, creator, created and updated times', async () => {
    const { svc, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T', description: 'D', assigneeId: people.b.id })).value;
    const d = (await svc.getTask(people.c, String(t.id))).value;
    assert.equal(d.title, 'T');
    assert.equal(d.description, 'D');
    assert.equal(d.assignee.displayName, 'Person B');
    assert.equal(d.status, 'todo');
    assert.equal(d.creator.displayName, 'Person A');
    assert.ok(d.createdAt && d.updatedAt);
    assert.deepEqual(d.permissions, { assign: false, changeStatus: false, edit: false, delete: false });
    const missing = await svc.getTask(people.c, '999');
    assert.deepEqual(missing, { ok: false, code: 'NOT_FOUND', message: 'This task no longer exists' });
  });
});

describe('assignTask (FR-015)', () => {
  test('creator assigns, assignee reassigns, Administrator unassigns', async () => {
    const { svc, people } = await setup();
    let t = (await svc.createTask(people.a, { title: 'T' })).value;
    t = (await svc.assignTask(people.a, t.id, t.version, String(people.b.id))).value;
    assert.equal(t.assignee.id, people.b.id);
    t = (await svc.assignTask(people.b, t.id, t.version, String(people.a.id))).value;
    assert.equal(t.assignee.id, people.a.id);
    t = (await svc.assignTask(people.admin, t.id, t.version, '')).value;
    assert.equal(t.assignee, null);
    assert.equal(t.version, 4);
  });

  test('AC-026: Member C, neither creator nor assignee, is refused and the assignee is unchanged', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T', assigneeId: people.b.id })).value;
    const r = await refusedUnchanged(repo, 'FORBIDDEN', () => svc.assignTask(people.c, t.id, t.version, String(people.c.id)));
    assert.equal(r.message, 'You are not allowed to do this');
  });

  test('AC-027: assigning to a Disabled account is refused; it is not offered as an assignee', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T' })).value;
    await disable(repo, people.b.id);
    const offered = (await svc.listAssignableAccounts(people.a)).value.map((x) => x.id);
    assert.ok(!offered.includes(people.b.id));
    assert.ok(offered.includes(people.c.id));
    const r = await refusedUnchanged(repo, 'ASSIGNEE_DISABLED', () => svc.assignTask(people.a, t.id, t.version, String(people.b.id)));
    assert.equal(r.message, messages.assigneeDisabled);
  });
});

describe('changeStatus (FR-020)', () => {
  test('AC-034: the creator reopens a Done task to To do', async () => {
    const { svc, people } = await setup();
    let t = (await svc.createTask(people.a, { title: 'T' })).value;
    t = (await svc.changeStatus(people.a, t.id, t.version, 'done')).value;
    t = (await svc.changeStatus(people.a, t.id, t.version, 'todo')).value;
    assert.equal(t.status, 'todo');
  });

  test('the assignee moves To do to In progress to Done', async () => {
    const { svc, people } = await setup();
    let t = (await svc.createTask(people.a, { title: 'T', assigneeId: people.b.id })).value;
    t = (await svc.changeStatus(people.b, t.id, t.version, 'in_progress')).value;
    assert.equal(t.status, 'in_progress');
    t = (await svc.changeStatus(people.b, t.id, t.version, 'done')).value;
    assert.equal(t.status, 'done');
  });

  test('AC-035: Member C is refused and the status is unchanged', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T', assigneeId: people.b.id })).value;
    await refusedUnchanged(repo, 'FORBIDDEN', () => svc.changeStatus(people.c, t.id, t.version, 'done'));
  });

  test('AC-053: an Administrator who is neither creator nor assignee changes the status', async () => {
    const { svc, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T', assigneeId: people.b.id })).value;
    const r = await svc.changeStatus(people.admin, t.id, t.version, 'in_progress');
    assert.equal(r.value.status, 'in_progress');
  });

  test('an unknown status is a validation refusal with nothing changed', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T' })).value;
    const r = await refusedUnchanged(repo, 'VALIDATION', () => svc.changeStatus(people.a, t.id, t.version, 'blocked'));
    assert.equal(r.errors.status, fieldMessages.statusInvalid);
  });
});

describe('editTask (FR-021)', () => {
  test('the creator and an Administrator edit title and description', async () => {
    const { svc, people } = await setup();
    let t = (await svc.createTask(people.a, { title: 'T', description: 'D' })).value;
    t = (await svc.editTask(people.a, t.id, t.version, { title: 'T2', description: 'D2' })).value;
    assert.deepEqual([t.title, t.description], ['T2', 'D2']);
    t = (await svc.editTask(people.admin, t.id, t.version, { title: 'T3', description: '' })).value;
    assert.deepEqual([t.title, t.description], ['T3', '']);
  });

  test('AC-037: the assignee may not edit; the creator saving an empty title is refused', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T', assigneeId: people.b.id })).value;
    await refusedUnchanged(repo, 'FORBIDDEN', () => svc.editTask(people.b, t.id, t.version, { title: 'Hijack', description: '' }));
    const r = await refusedUnchanged(repo, 'VALIDATION', () => svc.editTask(people.a, t.id, t.version, { title: '', description: '' }));
    assert.equal(r.errors.title, fieldMessages.titleRequired);
  });

  test('AC-054: a 5001-character description is refused and the task is unchanged', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T' })).value;
    const r = await refusedUnchanged(repo, 'VALIDATION', () => svc.editTask(people.a, t.id, t.version, { title: 'T', description: 'd'.repeat(5001) }));
    assert.equal(r.errors.description, fieldMessages.descriptionTooLong);
  });
});

describe('stale changes and deleted tasks (FR-022, FR-023, FR-024)', () => {
  test('AC-041: a title change based on an old version is refused with the current version', async () => {
    const { svc, repo, people } = await setup();
    const opened = (await svc.createTask(people.a, { title: 'Original', assigneeId: people.b.id })).value;
    await svc.changeStatus(people.b, opened.id, opened.version, 'in_progress');
    const r = await refusedUnchanged(repo, 'STALE', () => svc.editTask(people.a, opened.id, opened.version, { title: 'New title', description: '' }));
    assert.equal(r.message, 'This task was changed by someone else');
    assert.equal(r.current.status, 'in_progress');
    assert.equal(r.current.title, 'Original');
    assert.equal(r.current.version, 2);
  });

  test('stale assign and status changes are refused too', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T' })).value;
    await svc.changeStatus(people.a, t.id, t.version, 'done');
    await refusedUnchanged(repo, 'STALE', () => svc.assignTask(people.a, t.id, t.version, String(people.b.id)));
    await refusedUnchanged(repo, 'STALE', () => svc.changeStatus(people.a, t.id, t.version, 'todo'));
  });

  test('AC-042: saving a task an Administrator deleted gives "This task no longer exists"', async () => {
    const { svc, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T' })).value;
    assert.equal((await svc.deleteTask(people.admin, t.id)).ok, true);
    for (const r of [
      await svc.editTask(people.a, t.id, t.version, { title: 'X', description: '' }),
      await svc.changeStatus(people.a, t.id, t.version, 'done'),
      await svc.assignTask(people.a, t.id, t.version, ''),
      await svc.deleteTask(people.admin, t.id),
    ]) {
      assert.deepEqual(r, { ok: false, code: 'NOT_FOUND', message: 'This task no longer exists' });
    }
  });

  test('AC-040: a Member who created a task may not delete it, including by a direct request', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T' })).value;
    await refusedUnchanged(repo, 'FORBIDDEN', () => svc.deleteTask(people.a, t.id));
    assert.equal((await svc.getTask(people.a, t.id)).ok, true);
  });

  test('an Administrator deletes permanently', async () => {
    const { svc, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T' })).value;
    await svc.deleteTask(people.admin, String(t.id));
    assert.equal((await svc.getTask(people.admin, t.id)).code, 'NOT_FOUND');
    assert.equal((await svc.listTasks(people.admin)).value.tasks.length, 0);
  });
});

describe('check order (architecture C-002)', () => {
  test('not found comes before permission, permission before validation, validation before stale', async () => {
    const { svc, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T', assigneeId: people.b.id })).value;
    assert.equal((await svc.editTask(people.c, 999, 1, { title: '' })).code, 'NOT_FOUND');
    assert.equal((await svc.editTask(people.c, t.id, 99, { title: '' })).code, 'FORBIDDEN');
    assert.equal((await svc.editTask(people.a, t.id, 99, { title: '' })).code, 'VALIDATION');
    assert.equal((await svc.editTask(people.a, t.id, 99, { title: 'ok' })).code, 'STALE');
  });

  test('for assign, a Disabled assignee is refused before the version is compared', async () => {
    const { svc, repo, people } = await setup();
    const t = (await svc.createTask(people.a, { title: 'T' })).value;
    await disable(repo, people.c.id);
    assert.equal((await svc.assignTask(people.a, t.id, 99, String(people.c.id))).code, 'ASSIGNEE_DISABLED');
  });

  test('a Disabled actor can do nothing', async () => {
    const { svc, people } = await setup();
    const off = { ...people.admin, status: 'disabled' };
    assert.equal((await svc.listTasks(off)).code, 'FORBIDDEN');
    assert.equal((await svc.createTask(off, { title: 'T' })).code, 'FORBIDDEN');
  });
});
