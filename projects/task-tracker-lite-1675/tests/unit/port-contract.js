// Port tests shared by the in-memory repository (tests/unit/repo-memory.test.js) and the
// Postgres repository (tests/checks/pg/port.check.js). Plain module, no packages.
// Every test makes its own data with unique emails, so it also runs on a database that
// already holds accounts and tasks.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { DuplicateEmailError, RetryExhaustedError } from '../../src/lib/repo/errors.js';
import { TRANSACTION_FUNCTIONS } from '../../src/lib/repo/port.js';

let counter = 0;
function uniqueEmail(label) {
  counter += 1;
  return `${label}.${process.pid}.${Date.now()}.${counter}@contract.test`.toLowerCase();
}

export function portContract(name, getRepo) {
  describe(`repository port: ${name}`, () => {
    const repo = () => getRepo();
    const tx = (fn) => repo().withTransaction(fn);
    const newAccount = (label, role = 'member') =>
      tx((t) => t.insertAccount({ email: uniqueEmail(label), displayName: `Contract ${label}`, role }));

    test('the transaction object has exactly the port functions, none deleting accounts or purging tasks', async () => {
      await tx(async (t) => {
        assert.deepEqual(Object.keys(t).sort(), [...TRANSACTION_FUNCTIONS].sort());
        for (const key of Object.keys(t)) {
          assert.doesNotMatch(key, /delete.*account|account.*delete|purge|truncate|remove/i, key);
        }
        assert.equal(Object.keys(t).filter((k) => /delete/i.test(k)).join(), 'deleteTask');
      });
    });

    test('insertAccount stores an Active account with version 1 and a lower-cased email', async () => {
      const email = uniqueEmail('upper');
      const a = await tx((t) => t.insertAccount({ email, displayName: 'Contract Upper', role: 'member' }));
      assert.equal(a.email, email);
      assert.equal(a.status, 'active');
      assert.equal(a.version, 1);
      assert.equal(a.sessionsValidAfter, null);
      const found = await tx((t) => t.findAccountByEmail(email.toLowerCase()));
      assert.equal(found.id, a.id);
      assert.equal((await tx((t) => t.findAccountById(a.id))).displayName, 'Contract Upper');
    });

    test('insertAccount raises DuplicateEmailError for a used email and the transaction rolls back', async () => {
      const a = await newAccount('dup');
      const otherEmail = uniqueEmail('dup-other');
      await assert.rejects(
        tx(async (t) => {
          await t.insertAccount({ email: otherEmail, displayName: 'Contract Other', role: 'member' });
          await t.insertAccount({ email: a.email, displayName: 'Contract Again', role: 'member' });
        }),
        DuplicateEmailError,
      );
      assert.equal(await tx((t) => t.findAccountByEmail(otherEmail)), null);
    });

    test('updateAccountIfVersion returns null on a version mismatch and increments version on success', async () => {
      const a = await newAccount('upd');
      assert.equal(await tx((t) => t.updateAccountIfVersion(a.id, 2, { displayName: 'Contract Wrong' })), null);
      const b = await tx((t) => t.updateAccountIfVersion(a.id, 1, { displayName: 'Contract Renamed', role: 'administrator' }));
      assert.equal(b.version, 2);
      assert.equal(b.displayName, 'Contract Renamed');
      assert.equal(b.role, 'administrator');
      assert.equal(b.email, a.email);
      const c = await tx((t) => t.updateAccountIfVersion(a.id, 2, { status: 'disabled', invalidateSessions: true }));
      assert.equal(c.version, 3);
      assert.equal(c.status, 'disabled');
      assert.ok(c.sessionsValidAfter, 'disabling sets sessionsValidAfter');
      assert.equal((await tx((t) => t.findAccountById(a.id))).version, 3);
    });

    test('insertTask, findTask and updateTaskIfVersion', async () => {
      const creator = await newAccount('creator');
      const assignee = await newAccount('assignee');
      const task = await tx((t) => t.insertTask({ title: 'Contract task', description: '', creatorId: creator.id, assigneeId: assignee.id }));
      assert.equal(task.status, 'todo');
      assert.equal(task.version, 1);
      assert.equal(task.creator.displayName, creator.displayName);
      assert.equal(task.assignee.id, assignee.id);
      assert.equal(task.assignee.status, 'active');
      assert.equal(await tx((t) => t.updateTaskIfVersion(task.id, 5, { status: 'done' })), null);
      const updated = await tx((t) => t.updateTaskIfVersion(task.id, 1, { status: 'done', assigneeId: null }));
      assert.equal(updated.version, 2);
      assert.equal(updated.status, 'done');
      assert.equal(updated.assignee, null);
      assert.ok(new Date(updated.updatedAt) >= new Date(updated.createdAt));
      const found = await tx((t) => t.findTask(task.id));
      assert.equal(found.version, 2);
      assert.equal(found.title, 'Contract task');
    });

    test('deleteTask removes the row once and reports whether it deleted', async () => {
      const creator = await newAccount('del');
      const task = await tx((t) => t.insertTask({ title: 'Contract delete', description: 'x', creatorId: creator.id, assigneeId: null }));
      assert.equal(await tx((t) => t.deleteTask(task.id)), true);
      assert.equal(await tx((t) => t.deleteTask(task.id)), false);
      assert.equal(await tx((t) => t.findTask(task.id)), null);
      assert.ok(await tx((t) => t.findAccountById(creator.id)), 'the creator account stays');
    });

    test('listTasks orders newest first and filters by assignee and status', async () => {
      const me = await newAccount('lister');
      const other = await newAccount('other');
      const mk = (title, assigneeId) => tx((t) => t.insertTask({ title, description: '', creatorId: me.id, assigneeId }));
      const first = await mk('First', me.id);
      const second = await mk('Second', other.id);
      const third = await mk('Third', me.id);
      await tx((t) => t.updateTaskIfVersion(third.id, 1, { status: 'done' }));
      const all = (await tx((t) => t.listTasks({}))).filter((t) => [first.id, second.id, third.id].includes(t.id));
      assert.deepEqual(all.map((t) => t.title), ['Third', 'Second', 'First']);
      const mine = await tx((t) => t.listTasks({ assigneeId: me.id }));
      assert.deepEqual(mine.map((t) => t.title), ['Third', 'First']);
      const mineDone = await tx((t) => t.listTasks({ assigneeId: me.id, status: 'done' }));
      assert.deepEqual(mineDone.map((t) => t.title), ['Third']);
      const done = await tx((t) => t.listTasks({ status: 'done' }));
      assert.ok(done.every((t) => t.status === 'done'));
      assert.ok(done.some((t) => t.id === third.id));
    });

    test('listActiveAccounts leaves out Disabled accounts; listAccounts keeps them', async () => {
      const a = await newAccount('active');
      const d = await newAccount('disabled');
      await tx((t) => t.updateAccountIfVersion(d.id, 1, { status: 'disabled', invalidateSessions: true }));
      const active = await tx((t) => t.listActiveAccounts());
      assert.ok(active.some((x) => x.id === a.id));
      assert.ok(!active.some((x) => x.id === d.id));
      const all = await tx((t) => t.listAccounts());
      assert.ok(all.some((x) => x.id === d.id && x.status === 'disabled'));
    });

    test('lockTargetAndActiveAdministrators returns the target and every Active Administrator', async () => {
      const admin = await newAccount('lock-admin', 'administrator');
      const member = await newAccount('lock-member');
      const r = await tx((t) => t.lockTargetAndActiveAdministrators(member.id));
      assert.equal(r.target.id, member.id);
      assert.ok(r.activeAdministrators.some((x) => x.id === admin.id));
      assert.ok(r.activeAdministrators.every((x) => x.role === 'administrator' && x.status === 'active'));
      const missing = await tx((t) => t.lockTargetAndActiveAdministrators(999999999));
      assert.equal(missing.target, null);
    });

    test('insertAccountChange records actor, target, change, detail and time', async () => {
      const admin = await newAccount('rec-admin', 'administrator');
      const target = await newAccount('rec-target');
      await tx((t) => t.insertAccountChange({ actorAccountId: admin.id, targetAccountId: target.id, change: 'role_changed', detail: { from: 'member', to: 'administrator' } }));
      const records = await tx((t) => t.listAccountChanges(target.id));
      assert.equal(records.length, 1);
      assert.equal(records[0].actorAccountId, admin.id);
      assert.equal(records[0].change, 'role_changed');
      assert.deepEqual(records[0].detail, { from: 'member', to: 'administrator' });
      assert.ok(records[0].changedAt);
    });

    test('withTransaction rolls back when the function throws', async () => {
      const email = uniqueEmail('rollback');
      await assert.rejects(
        tx(async (t) => {
          await t.insertAccount({ email, displayName: 'Contract Rollback', role: 'member' });
          throw new Error('boom');
        }),
        /boom/,
      );
      assert.equal(await tx((t) => t.findAccountByEmail(email)), null);
    });

    test('withTransaction rolls back and retries on 40P01 and 40001, up to 3 attempts', async () => {
      for (const code of ['40P01', '40001']) {
        const email = uniqueEmail(`retry-${code}`);
        let calls = 0;
        const a = await tx(async (t) => {
          calls += 1;
          const row = await t.insertAccount({ email, displayName: 'Contract Retry', role: 'member' });
          if (calls < 3) throw Object.assign(new Error(`simulated ${code}`), { code });
          return row;
        });
        assert.equal(calls, 3);
        assert.equal(a.email, email);
        const all = (await tx((t) => t.listAccounts())).filter((x) => x.email === email);
        assert.equal(all.length, 1, 'the failed attempts left nothing behind');
      }
    });

    test('withTransaction gives up after 3 failed attempts with nothing changed', async () => {
      const email = uniqueEmail('exhaust');
      let calls = 0;
      await assert.rejects(
        tx(async (t) => {
          calls += 1;
          await t.insertAccount({ email, displayName: 'Contract Exhaust', role: 'member' });
          throw Object.assign(new Error('simulated deadlock'), { code: '40P01' });
        }),
        RetryExhaustedError,
      );
      assert.equal(calls, 3);
      assert.equal(await tx((t) => t.findAccountByEmail(email)), null);
    });

    test('other errors are not retried', async () => {
      let calls = 0;
      await assert.rejects(
        tx(async () => {
          calls += 1;
          throw Object.assign(new Error('unique'), { code: '23514' });
        }),
      );
      assert.equal(calls, 1);
    });
  });
}
