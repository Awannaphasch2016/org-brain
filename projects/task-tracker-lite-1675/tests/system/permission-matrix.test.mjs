// TC-003 SRS 7 permission matrix sent directly to the product (AC-003, AC-020, AC-026, AC-035,
// AC-040, AC-046; FR-012, FR-027, NFR-002). Every "No" and every condition, as a direct request
// to the service a server action calls, refused with nothing changed; every "Yes" carried out.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { seededProduct, signIn, actorOf, accountByName, refused, ok } from './support.mjs';
import { messages } from '../../src/lib/domain/messages.js';
import { TRANSACTION_FUNCTIONS } from '../../src/lib/repo/port.js';
import * as accountsModule from '../../src/lib/services/accounts.js';
import * as accountActions from '../../src/lib/services/accounts.js';

async function setup() {
  const p = await seededProduct();
  const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
  ok(await p.accounts.createAccount(admin, { email: 'member.c@demo.test', displayName: 'Member C', role: 'member' }));
  const who = {
    admin,
    a: await actorOf(p, await signIn(p, 'member.a@demo.test')),
    b: await actorOf(p, await signIn(p, 'member.b@demo.test')),
    c: await actorOf(p, await signIn(p, 'member.c@demo.test')),
  };
  // A task created by Member A and assigned to Member B.
  const task = ok(await p.tasks.createTask(who.a, { title: 'Write notes', description: 'x', assigneeId: who.b.id }));
  return { p, who, task };
}

describe('task actions: Member conditions (SRS 7)', () => {
  test('Member C, neither creator nor assignee, is refused assign, status, edit and delete (AC-026, AC-035, AC-046)', async () => {
    const { p, who, task } = await setup();
    const NA = messages.notAllowed;
    await refused(p, 'FORBIDDEN', () => p.tasks.assignTask(who.c, task.id, task.version, who.c.id), NA);
    await refused(p, 'FORBIDDEN', () => p.tasks.assignTask(who.c, task.id, task.version, ''), NA);
    await refused(p, 'FORBIDDEN', () => p.tasks.changeStatus(who.c, task.id, task.version, 'done'), NA);
    await refused(p, 'FORBIDDEN', () => p.tasks.editTask(who.c, task.id, task.version, { title: 'Hijack', description: '' }), NA);
    await refused(p, 'FORBIDDEN', () => p.tasks.deleteTask(who.c, task.id), NA);
  });

  test('the assignee may assign and change status but not edit (AC-037)', async () => {
    const { p, who, task } = await setup();
    await refused(p, 'FORBIDDEN', () => p.tasks.editTask(who.b, task.id, task.version, { title: 'New', description: '' }), messages.notAllowed);
    const s = ok(await p.tasks.changeStatus(who.b, task.id, task.version, 'in_progress'));
    const r = ok(await p.tasks.assignTask(who.b, s.id, s.version, who.a.id));
    assert.equal(r.assignee.displayName, 'Member A');
    // Member B is no longer assignee nor creator: the condition now refuses.
    await refused(p, 'FORBIDDEN', () => p.tasks.changeStatus(who.b, r.id, r.version, 'done'), messages.notAllowed);
  });

  test('the creator may assign, change status and edit, but not delete (AC-040)', async () => {
    const { p, who, task } = await setup();
    let t = ok(await p.tasks.editTask(who.a, task.id, task.version, { title: 'Write meeting notes', description: 'y' }));
    t = ok(await p.tasks.changeStatus(who.a, t.id, t.version, 'done'));
    t = ok(await p.tasks.assignTask(who.a, t.id, t.version, ''));
    assert.equal(t.assignee, null);
    await refused(p, 'FORBIDDEN', () => p.tasks.deleteTask(who.a, t.id), messages.notAllowed);
    assert.ok(ok(await p.tasks.getTask(who.a, t.id)));
  });

  test('every Member may view the list and any task, and create a task', async () => {
    const { p, who, task } = await setup();
    assert.equal(ok(await p.tasks.listTasks(who.c, {})).tasks.length, 1);
    assert.equal(ok(await p.tasks.getTask(who.c, task.id)).title, 'Write notes');
    assert.equal(ok(await p.tasks.createTask(who.c, { title: 'Mine', description: '' })).creator.id, who.c.id);
  });

  test('an Administrator does every task action on any task (AC-053)', async () => {
    const { p, who, task } = await setup();
    let t = ok(await p.tasks.changeStatus(who.admin, task.id, task.version, 'in_progress'));
    assert.equal(t.statusLabel, 'In progress');
    t = ok(await p.tasks.editTask(who.admin, t.id, t.version, { title: 'Edited by admin', description: '' }));
    t = ok(await p.tasks.assignTask(who.admin, t.id, t.version, who.c.id));
    ok(await p.tasks.deleteTask(who.admin, t.id));
    assert.equal((await p.tasks.getTask(who.admin, t.id)).code, 'NOT_FOUND');
  });

  test('a stale page does not hide a missing permission: the version is irrelevant to a refusal', async () => {
    const { p, who, task } = await setup();
    await refused(p, 'FORBIDDEN', () => p.tasks.changeStatus(who.c, task.id, 999, 'done'));
  });
});

describe('account actions: Administrators only (SRS 7, AC-003, AC-046)', () => {
  test('a Member is refused list, view, create, rename, role change, disable and re-enable', async () => {
    const { p, who } = await setup();
    const target = await accountByName(p, 'Member B');
    const NA = messages.notAllowed;
    await refused(p, 'FORBIDDEN', () => p.accounts.listAccounts(who.a), NA);
    await refused(p, 'FORBIDDEN', () => p.accounts.getAccount(who.a, target.id), NA);
    await refused(p, 'FORBIDDEN', () => p.accounts.createAccount(who.a, { email: 'x@demo.test', displayName: 'X', role: 'member' }), NA);
    await refused(p, 'FORBIDDEN', () => p.accounts.createAccount(who.a, { email: 'bad', displayName: '', role: 'nope' }), NA);
    await refused(p, 'FORBIDDEN', () => p.accounts.renameAccount(who.a, target.id, target.version, 'Renamed'), NA);
    const selfA = await accountByName(p, 'Member A');
    await refused(p, 'FORBIDDEN', () => p.accounts.changeRole(who.a, selfA.id, selfA.version, 'administrator'), NA);
    await refused(p, 'FORBIDDEN', () => p.accounts.disableAccount(who.a, target.id, target.version), NA);
    ok(await p.accounts.disableAccount(who.admin, target.id, target.version));
    const disabled = await accountByName(p, 'Member B');
    await refused(p, 'FORBIDDEN', () => p.accounts.enableAccount(who.a, disabled.id, disabled.version), NA);
  });

  test('a Member cannot raise their own role by a direct request', async () => {
    const { p, who } = await setup();
    const self = await accountByName(p, 'Member A');
    await refused(p, 'FORBIDDEN', () => p.accounts.changeRole(who.a, self.id, self.version, 'administrator'));
    assert.equal((await accountByName(p, 'Member A')).role, 'member');
  });

  test('nobody can delete an account or change its sign-in email: no such action exists (AC-020, FR-012)', async () => {
    const { p } = await setup();
    const names = Object.keys(p.accounts);
    for (const n of names) assert.doesNotMatch(n, /delete|remove|purge|email/i, `account service offers ${n}`);
    assert.deepEqual(names.sort(), ['changeRole', 'createAccount', 'disableAccount', 'enableAccount', 'getAccount', 'listAccounts', 'renameAccount']);
    for (const n of TRANSACTION_FUNCTIONS) assert.doesNotMatch(n, /deleteAccount|purge|removeAccount/i);
    assert.equal(typeof accountsModule.deleteAccount, 'undefined');
    assert.equal(typeof accountActions.changeEmail, 'undefined');
  });

  test('renaming cannot be used to change the sign-in email', async () => {
    const { p, who } = await setup();
    const t = await accountByName(p, 'Member B');
    const r = ok(await p.accounts.renameAccount(who.admin, t.id, t.version, 'other@demo.test'));
    assert.equal(r.displayName, 'other@demo.test');
    assert.equal(r.email, 'member.b@demo.test');
  });
});
