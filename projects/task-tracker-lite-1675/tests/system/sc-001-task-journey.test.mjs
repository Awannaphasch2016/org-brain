// TC-001 SRS 13 SC-001: create, assign, view and update with persisted data, through the
// services the pages call, the session gate and a restart of the product over the same store.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededProduct, signIn, actorOf, request, accountByName, ok } from './support.mjs';
import { messages } from '../../src/lib/domain/messages.js';
import { endSessionTarget, gateDecision } from '../../src/lib/domain/session.js';
import { assigneeLabel, parseTaskFilters } from '../../src/lib/ui/presenter.js';

test('SC-001: Member A creates and assigns, Member B finishes, Admin One sees it after a restart', async () => {
  let p = await seededProduct();
  const memberB = await accountByName(p, 'Member B');

  // Step 1: Member A signs in; the list shows "No tasks yet" (FR-003, FR-017).
  const sessionA = await signIn(p, 'member.a@demo.test');
  assert.ok(sessionA, 'Member A gets a session');
  const a = await actorOf(p, sessionA);
  const empty = ok(await p.tasks.listTasks(a, parseTaskFilters({})));
  assert.equal(empty.tasks.length, 0);
  assert.equal(empty.empty, messages.noTasks);

  // Step 2: Member A creates the task and assigns it to Member B (FR-014, FR-015).
  const offered = ok(await p.tasks.listAssignableAccounts(a)).map((x) => x.displayName);
  assert.ok(offered.includes('Member B'));
  const created = ok(await p.tasks.createTask(a, {
    title: 'Prepare team agenda', description: 'Topics for the weekly meeting', assigneeId: String(memberB.id),
  }));
  assert.equal(created.status, 'todo');
  assert.equal(created.creator.displayName, 'Member A');

  // Step 3: the list shows the task, assignee Member B, status To do (FR-016).
  const list = ok(await p.tasks.listTasks(a, {}));
  assert.deepEqual(list.tasks.map((t) => [t.title, assigneeLabel(t.assignee), t.statusLabel]),
    [['Prepare team agenda', 'Member B', 'To do']]);

  // Step 4: Member A signs out (FR-004): the cookie is gone, so the next request goes to sign-in.
  assert.equal(gateDecision('/tasks', []), 'redirect');
  assert.equal((await request(p, null)).kind, 'signin');
  const sessionB = await signIn(p, 'member.b@demo.test');
  const b = await actorOf(p, sessionB);
  const mine = ok(await p.tasks.listTasks(b, parseTaskFilters({ mine: '1' })));
  assert.deepEqual(mine.tasks.map((t) => t.title), ['Prepare team agenda']);

  // Step 5: Member B changes the status to In progress, then Done (FR-020).
  let t = ok(await p.tasks.getTask(b, created.id));
  t = ok(await p.tasks.changeStatus(b, String(t.id), String(t.version), 'in_progress'));
  assert.equal(t.statusLabel, 'In progress');
  t = ok(await p.tasks.changeStatus(b, String(t.id), String(t.version), 'done'));
  assert.equal(t.statusLabel, 'Done');

  // Step 6: Member B signs out; the application is restarted; Admin One signs in (FR-025).
  p = p.restart();
  const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
  const after = ok(await p.tasks.listTasks(admin, {}));
  assert.deepEqual(after.tasks.map((x) => [x.title, assigneeLabel(x.assignee), x.statusLabel]),
    [['Prepare team agenda', 'Member B', 'Done']]);
  const details = ok(await p.tasks.getTask(admin, created.id));
  assert.equal(details.description, 'Topics for the weekly meeting');
  assert.equal(details.creator.displayName, 'Member A');
  assert.ok(details.createdAt && details.updatedAt);
  assert.ok(new Date(details.updatedAt) >= new Date(details.createdAt));
});

test('SC-001 refusal paths on the main journey (SRS 9.2): sign-in without an account gets no session', async () => {
  const p = await seededProduct();
  assert.equal(await signIn(p, 'nobody@example.test'), null);
  assert.equal(endSessionTarget('denied'), '/signin?error=denied');
});
