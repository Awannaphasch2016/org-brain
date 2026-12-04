// TC-002 SRS 13 SC-002: refusals and account control, after SC-001, through the services,
// the session gate and the sign-in check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seededProduct, signIn, actorOf, request, accountByName, refused, state, ok } from './support.mjs';
import { messages } from '../../src/lib/domain/messages.js';
import { endSessionTarget, isAccessDeniedError } from '../../src/lib/domain/session.js';
import { assigneeLabel, formStateFrom } from '../../src/lib/ui/presenter.js';

async function afterSc001() {
  const p = await seededProduct();
  const a = await actorOf(p, await signIn(p, 'member.a@demo.test'));
  const memberB = await accountByName(p, 'Member B');
  const t = ok(await p.tasks.createTask(a, {
    title: 'Prepare team agenda', description: 'Topics for the weekly meeting', assigneeId: memberB.id,
  }));
  const b = await actorOf(p, await signIn(p, 'member.b@demo.test'));
  let cur = ok(await p.tasks.changeStatus(b, t.id, t.version, 'in_progress'));
  cur = ok(await p.tasks.changeStatus(b, cur.id, cur.version, 'done'));
  return { p, taskId: t.id };
}

test('SC-002: refusals change nothing; disable and re-enable work; the last Administrator is protected', async () => {
  const { p, taskId } = await afterSc001();
  const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));

  // Step 1: Admin One creates Member C (FR-001); Member C can sign in at once (FR-003).
  const c = ok(await p.accounts.createAccount(admin, { email: 'Member.C@Example.test', displayName: ' Member C ', role: 'member' }));
  assert.equal(c.email, 'member.c@example.test');
  assert.equal(c.displayName, 'Member C');
  assert.equal(c.statusLabel, 'Active');
  const memberC = await actorOf(p, await signIn(p, 'member.c@example.test'));

  // Step 2: Member C tries to change the status: refused (FR-027).
  const task = ok(await p.tasks.getTask(memberC, taskId));
  assert.equal(task.permissions.changeStatus, false);
  await refused(p, 'FORBIDDEN', () => p.tasks.changeStatus(memberC, taskId, task.version, 'todo'), messages.notAllowed);

  // Step 3: Member C tries to open the account list: refused, no account data (FR-006, FR-027).
  const list = await refused(p, 'FORBIDDEN', () => p.accounts.listAccounts(memberC), messages.notAllowed);
  assert.equal(list.value, undefined);

  // Step 4: Admin One disables Member B while Member B has a session (FR-008, FR-003, FR-026).
  const sessionB = await signIn(p, 'member.b@demo.test');
  await actorOf(p, sessionB);
  const bAccount = await accountByName(p, 'Member B');
  ok(await p.accounts.disableAccount(admin, bAccount.id, bAccount.version));
  const next = await request(p, sessionB);
  assert.equal(next.kind, 'denied', "Member B's next request is not carried out");
  assert.equal(endSessionTarget('denied'), '/signin?error=denied');
  assert.equal(isAccessDeniedError('denied'), true, 'the sign-in page shows "You do not have access"');
  assert.equal(await signIn(p, 'member.b@demo.test'), null, 'sign-in is refused with no session');
  const shown = ok(await p.tasks.getTask(admin, taskId));
  assert.equal(assigneeLabel(shown.assignee), 'Member B (disabled)');
  const row = ok(await p.tasks.listTasks(admin, {})).tasks.find((t) => t.id === taskId);
  assert.equal(assigneeLabel(row.assignee), 'Member B (disabled)');

  // Step 5: Admin One tries to disable their own account as the only Administrator (FR-010).
  const self = await accountByName(p, 'Admin One');
  const r = await refused(p, 'LAST_ADMIN', () => p.accounts.disableAccount(admin, self.id, self.version), messages.lastAdmin);
  assert.equal(formStateFrom(r, {}).message, 'There must be at least one active Administrator');
  await refused(p, 'LAST_ADMIN', () => p.accounts.changeRole(admin, self.id, self.version, 'member'), messages.lastAdmin);

  // Step 6: Admin One re-enables Member B; Member B signs in and still has the task (FR-009).
  const disabledB = await accountByName(p, 'Member B');
  ok(await p.accounts.enableAccount(admin, disabledB.id, disabledB.version));
  assert.equal((await request(p, sessionB)).kind, 'signin', 'the pre-disable session must sign in again, without a refusal');
  assert.equal(endSessionTarget('signin'), '/signin');
  const b2 = await actorOf(p, await signIn(p, 'member.b@demo.test'));
  const mine = ok(await p.tasks.listTasks(b2, { mine: true }));
  assert.deepEqual(mine.tasks.map((t) => [t.title, assigneeLabel(t.assignee), t.statusLabel]),
    [['Prepare team agenda', 'Member B', 'Done']]);

  // Expected result: final state is as after step 6.
  const final = await state(p);
  assert.equal(final.accounts.length, 4);
  assert.ok(final.accounts.every((a) => a.status === 'active'));
  assert.equal(final.accounts.filter((a) => a.role === 'administrator').length, 1);
  assert.equal(final.tasks.length, 1);
});
