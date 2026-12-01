// ISS-010: how task results are shown (architecture C-006 result table) and how the screens are wired.
// The screens themselves are walked in real browsers by tests/checks/browser/walkthrough.check.js.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  formStateFrom, taskValues, parseTaskFilters, assigneeLabel, formatTime, describedBy, NOTICES,
} from '../../src/lib/ui/presenter.js';
import { createTaskService } from '../../src/lib/services/tasks.js';
import { world, disable } from './fixtures.js';

const srcDir = fileURLToPath(new URL('../../src/', import.meta.url));
const src = (p) => readFileSync(join(srcDir, p), 'utf8');

describe('result to screen (C-006)', () => {
  test('VALIDATION keeps the entered values and gives a message per failing field', async () => {
    const { repo, people } = await world();
    const svc = createTaskService(repo);
    const entered = { title: '', description: 'kept text', assigneeId: '' };
    const s = formStateFrom(await svc.createTask(people.a, entered), entered);
    assert.equal(s.kind, 'validation');
    assert.deepEqual(s.values, entered);
    assert.match(s.errors.title, /Title is required/);
    assert.equal(s.message, null);
  });

  test('FORBIDDEN and ASSIGNEE_DISABLED show their SRS texts', async () => {
    const { repo, people } = await world();
    const svc = createTaskService(repo);
    const t = (await svc.createTask(people.a, { title: 'T', assigneeId: people.b.id })).value;
    const f = formStateFrom(await svc.changeStatus(people.c, t.id, t.version, 'done'), { status: 'done' });
    assert.equal(f.message, 'You are not allowed to do this');
    await disable(repo, people.c.id);
    const d = formStateFrom(await svc.assignTask(people.a, t.id, t.version, String(people.c.id)), { assigneeId: String(people.c.id) });
    assert.equal(d.message, "This person's account is disabled");
  });

  test('STALE shows the message with the current version in the form', async () => {
    const { repo, people } = await world();
    const svc = createTaskService(repo);
    const t = (await svc.createTask(people.a, { title: 'Original', assigneeId: people.b.id })).value;
    await svc.changeStatus(people.b, t.id, t.version, 'done');
    const entered = { title: 'Mine', description: '' };
    const s = formStateFrom(await svc.editTask(people.a, t.id, t.version, entered), entered, { currentToValues: taskValues });
    assert.equal(s.kind, 'stale');
    assert.equal(s.message, 'This task was changed by someone else');
    assert.equal(s.version, 2);
    assert.equal(s.values.title, 'Original');
    assert.equal(s.values.status, 'done');
    assert.equal(s.current.statusLabel, 'Done');
  });

  test('a save or delete on a deleted task goes to the list with "This task no longer exists"', () => {
    const actions = src('app/actions/tasks.js');
    assert.match(actions, /const TASK_GONE = '\/tasks\?notice=task-gone'/);
    assert.match(actions, /if \(result\.code === 'NOT_FOUND'\) redirect\(TASK_GONE\)/);
    assert.deepEqual(NOTICES['task-gone'], { kind: 'error', text: 'This task no longer exists' });
    assert.match(src('app/tasks/page.js'), /NOTICES\[params\?\.notice\]/);
  });
});

describe('list helpers (FR-016, FR-018, FR-026)', () => {
  test('filters come only from mine=1 and a valid status', () => {
    assert.deepEqual(parseTaskFilters({ mine: '1', status: 'done' }), { mine: true, status: 'done' });
    assert.deepEqual(parseTaskFilters({ mine: 'yes', status: 'blocked' }), { mine: false, status: '' });
    assert.deepEqual(parseTaskFilters(undefined), { mine: false, status: '' });
  });
  test('assignee shows "Unassigned", the name, or the name followed by "(disabled)"', () => {
    assert.equal(assigneeLabel(null), 'Unassigned');
    assert.equal(assigneeLabel({ displayName: 'Member B', disabled: false }), 'Member B');
    assert.equal(assigneeLabel({ displayName: 'Member B', disabled: true }), 'Member B (disabled)');
  });
  test('times read the same in every browser', () => {
    assert.equal(formatTime(new Date('2026-12-01T09:05:30Z')), '2026-12-01 09:05 UTC');
    assert.equal(formatTime('nonsense'), '');
  });
  test('a failing field is linked to its message by aria-describedby', () => {
    assert.deepEqual(describedBy('task-title', { hint: true, errors: { title: 'x' }, field: 'title' }),
      { 'aria-describedby': 'task-title-hint task-title-error', 'aria-invalid': 'true' });
    assert.deepEqual(describedBy('task-title', { hint: true, errors: {}, field: 'title' }), { 'aria-describedby': 'task-title-hint' });
  });
});

describe('screen wiring', () => {
  test('missing tasks answer 404 with only the message and a link to the list', () => {
    for (const page of ['app/tasks/[id]/page.js', 'app/tasks/[id]/edit/page.js', 'app/tasks/[id]/delete/page.js']) {
      assert.match(src(page), /if \(!result\.ok && result\.code === 'NOT_FOUND'\) notFound\(\)/, page);
    }
    const nf = src('app/tasks/[id]/not-found.js');
    assert.match(nf, /messages\.taskGone/);
    assert.match(nf, /href="\/tasks"/);
    assert.doesNotMatch(nf, /getTask|services/);
  });

  test('every page and server action calls getActor() first', () => {
    for (const page of ['app/tasks/page.js', 'app/tasks/new/page.js', 'app/tasks/[id]/page.js', 'app/tasks/[id]/edit/page.js', 'app/tasks/[id]/delete/page.js']) {
      assert.match(src(page), /export default async function \w+\([^)]*\) \{\n\s+const actor = await getActor\(\);/, page);
    }
    const actions = src('app/actions/tasks.js');
    const bodies = actions.split(/export async function /).slice(1);
    assert.equal(bodies.length, 5);
    for (const b of bodies) assert.match(b, /^\w+\([^)]*\) \{\n\s+const actor = await getActor\(\);/, b.slice(0, 40));
  });

  test('forms post to server actions with HTML forms only, so they work without client JavaScript', () => {
    const files = [];
    const walk = (d) => readdirSync(d).forEach((n) => {
      const p = join(d, n);
      if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js')) files.push(p);
    });
    walk(join(srcDir, 'app'));
    walk(join(srcDir, 'components'));
    for (const f of files) {
      const s = readFileSync(f, 'utf8');
      assert.doesNotMatch(s, /onClick=|onSubmit=|fetch\(|useEffect|localStorage|navigator\./, f);
    }
    assert.match(src('components/TaskForm.js'), /<form action=\{formAction\}/);
    assert.match(src('components/TaskControls.js'), /useActionState\(deleteTaskAction, null\)/);
  });

  test('delete is a separate confirmation page with Delete and Cancel; the link shows only for Administrators', () => {
    assert.match(src('app/tasks/[id]/page.js'), /task\.permissions\.delete && <a href=\{`\/tasks\/\$\{task\.id\}\/delete`\}>Delete task<\/a>/);
    const controls = src('components/TaskControls.js');
    assert.match(controls, />Delete<\/button>/);
    assert.match(controls, /href=\{`\/tasks\/\$\{taskId\}`\}>Cancel<\/a>/);
  });

  test('the create form offers only Active accounts as assignees', () => {
    assert.match(src('app/tasks/new/page.js'), /tasks\.listAssignableAccounts\(actor\)/);
  });
});
