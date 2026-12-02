// ISS-005: account service against the in-memory repository
// (FR-001, FR-006 to FR-013, NFR-002, NFR-009).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createAccountService } from '../../src/lib/services/accounts.js';
import { createTaskService } from '../../src/lib/services/tasks.js';
import { DuplicateEmailError } from '../../src/lib/repo/errors.js';
import { fieldMessages } from '../../src/lib/domain/messages.js';
import { world, snapshot } from './fixtures.js';

async function setup(names) {
  const w = await world(names);
  return { ...w, svc: createAccountService(w.repo) };
}

const records = (repo, id) => repo.withTransaction((t) => t.listAccountChanges(id));
const fresh = (repo, id) => repo.withTransaction((t) => t.findAccountById(id));

async function refusedUnchanged(repo, code, run) {
  const before = await snapshot(repo);
  const r = await run();
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.code, code);
  assert.deepEqual(await snapshot(repo), before);
  return r;
}

describe('createAccount (FR-001)', () => {
  test('creates an Active account with a lower-cased email and a "created" record', async () => {
    const { svc, repo, people } = await setup();
    const r = await svc.createAccount(people.admin, { email: 'Member3@Example.test', displayName: ' Member Three ', role: 'member' });
    assert.equal(r.ok, true);
    assert.deepEqual([r.value.email, r.value.displayName, r.value.role, r.value.status, r.value.version],
      ['member3@example.test', 'Member Three', 'member', 'active', 1]);
    const recs = await records(repo, r.value.id);
    assert.equal(recs.length, 1);
    assert.equal(recs[0].change, 'created');
    assert.equal(recs[0].actorAccountId, people.admin.id);
  });

  test('AC-002: empty, spaces-only, 101-character name, invalid or used email are refused next to the field', async () => {
    const { svc, repo, people } = await setup();
    const base = { email: 'new@example.test', displayName: 'New', role: 'member' };
    const cases = [
      [{ displayName: '' }, 'displayName', fieldMessages.displayNameRequired],
      [{ displayName: '   ' }, 'displayName', fieldMessages.displayNameRequired],
      [{ displayName: 'n'.repeat(101) }, 'displayName', fieldMessages.displayNameTooLong],
      [{ email: 'not-an-email' }, 'email', fieldMessages.emailInvalid],
      [{ email: 'A@demo.test' }, 'email', fieldMessages.emailTaken],
    ];
    for (const [change, field, message] of cases) {
      const r = await refusedUnchanged(repo, 'VALIDATION', () => svc.createAccount(people.admin, { ...base, ...change }));
      assert.equal(r.errors[field], message, JSON.stringify(change));
    }
  });

  test('a DuplicateEmailError from the unique index becomes a VALIDATION result on the email field', async () => {
    const { repo, people } = await setup();
    // A repository whose email check misses the other creation, as when two creations race.
    const racing = {
      withTransaction: (fn) => repo.withTransaction((tx) => fn({
        ...tx,
        findAccountByEmail: async () => null,
        insertAccount: async (row) => { throw new DuplicateEmailError(row.email); },
      })),
    };
    const r = await createAccountService(racing).createAccount(people.admin, { email: 'b@demo.test', displayName: 'X', role: 'member' });
    assert.deepEqual(r, { ok: false, code: 'VALIDATION', message: r.message, errors: { email: fieldMessages.emailTaken } });
  });
});

describe('Members are refused every account action (AC-003, NFR-002)', () => {
  test('create, rename, change role, disable, re-enable and list are refused with nothing changed', async () => {
    const { svc, repo, people } = await setup();
    const target = await fresh(repo, people.b.id);
    for (const run of [
      () => svc.createAccount(people.a, { email: 'x@example.test', displayName: 'X', role: 'member' }),
      () => svc.renameAccount(people.a, target.id, target.version, 'Renamed'),
      () => svc.changeRole(people.a, target.id, target.version, 'administrator'),
      () => svc.disableAccount(people.a, target.id, target.version),
      () => svc.enableAccount(people.a, target.id, target.version),
      () => svc.listAccounts(people.a),
      () => svc.getAccount(people.a, target.id),
    ]) {
      const r = await refusedUnchanged(repo, 'FORBIDDEN', run);
      assert.equal(r.message, 'You are not allowed to do this');
    }
  });
});

describe('listAccounts (FR-006)', () => {
  test('AC-010 order: alice, Bob, Charlie (Disabled) by lower-cased name, with email, role and status', async () => {
    const { svc, repo, people } = await setup({ admin: 'administrator' });
    for (const name of ['Charlie', 'alice', 'Bob']) {
      await svc.createAccount(people.admin, { email: `${name}@example.test`, displayName: name, role: 'member' });
    }
    const charlie = await repo.withTransaction((t) => t.findAccountByEmail('charlie@example.test'));
    await svc.disableAccount(people.admin, charlie.id, charlie.version);
    const list = (await svc.listAccounts(people.admin)).value;
    assert.deepEqual(list.map((a) => a.displayName), ['alice', 'Bob', 'Charlie', 'Person ADMIN']);
    const c = list.find((a) => a.displayName === 'Charlie');
    assert.deepEqual([c.email, c.roleLabel, c.statusLabel], ['charlie@example.test', 'Member', 'Disabled']);
  });
});

describe('rename and role (FR-007, FR-011)', () => {
  test('AC-019: an empty, spaces-only or 101-character display name is refused and the name is unchanged', async () => {
    const { svc, repo, people } = await setup();
    const t = await fresh(repo, people.b.id);
    for (const name of ['', '  ', 'n'.repeat(101)]) {
      const r = await refusedUnchanged(repo, 'VALIDATION', () => svc.renameAccount(people.admin, t.id, t.version, name));
      assert.ok(r.errors.displayName);
    }
    const ok = await svc.renameAccount(people.admin, t.id, t.version, 'Member Renamed');
    assert.equal(ok.value.displayName, 'Member Renamed');
    assert.equal(ok.value.email, 'b@demo.test');
    assert.equal(ok.value.version, t.version + 1);
  });

  test('a role change is recorded with from and to', async () => {
    const { svc, repo, people } = await setup();
    const t = await fresh(repo, people.b.id);
    const r = await svc.changeRole(people.admin, t.id, t.version, 'administrator');
    assert.equal(r.value.role, 'administrator');
    const recs = await records(repo, t.id);
    assert.deepEqual(recs.map((x) => [x.change, x.detail]), [['role_changed', { from: 'member', to: 'administrator' }]]);
    const bad = await refusedUnchanged(repo, 'VALIDATION', () => svc.changeRole(people.admin, t.id, r.value.version, 'owner'));
    assert.equal(bad.errors.role, fieldMessages.roleInvalid);
  });
});

describe('disable and re-enable (FR-008, FR-009, FR-010)', () => {
  test('disabling sets sessions_valid_after; tasks stay assigned; re-enabling keeps them (AC-014, AC-016)', async () => {
    const { svc, repo, people } = await setup();
    const tasks = createTaskService(repo);
    const task = (await tasks.createTask(people.a, { title: 'Write notes', assigneeId: people.b.id })).value;
    let t = await fresh(repo, people.b.id);
    assert.equal(t.sessionsValidAfter, null);
    const r = await svc.disableAccount(people.admin, t.id, t.version);
    assert.equal(r.value.status, 'disabled');
    t = await fresh(repo, people.b.id);
    assert.ok(t.sessionsValidAfter instanceof Date);
    assert.equal((await tasks.getTask(people.admin, task.id)).value.assignee.id, people.b.id);
    const e = await svc.enableAccount(people.admin, t.id, t.version);
    assert.equal(e.value.status, 'active');
    assert.equal((await tasks.getTask(people.admin, task.id)).value.assignee.id, people.b.id);
  });

  test('AC-017: the last Active Administrator cannot be disabled or changed to Member', async () => {
    const { svc, repo, people } = await setup();
    const t = await fresh(repo, people.admin.id);
    const r1 = await refusedUnchanged(repo, 'LAST_ADMIN', () => svc.disableAccount(people.admin, t.id, t.version));
    assert.equal(r1.message, 'There must be at least one active Administrator');
    await refusedUnchanged(repo, 'LAST_ADMIN', () => svc.changeRole(people.admin, t.id, t.version, 'member'));
  });

  test('with two Active Administrators one may be disabled; then the other is protected', async () => {
    const { svc, repo, people } = await setup({ admin: 'administrator', admin2: 'administrator' });
    const a2 = await fresh(repo, people.admin2.id);
    assert.equal((await svc.disableAccount(people.admin, a2.id, a2.version)).ok, true);
    const a1 = await fresh(repo, people.admin.id);
    assert.equal((await svc.disableAccount(people.admin, a1.id, a1.version)).code, 'LAST_ADMIN');
    // A Disabled Administrator does not count, and may be changed to Member.
    const a2now = await fresh(repo, people.admin2.id);
    assert.equal((await svc.changeRole(people.admin, a2now.id, a2now.version, 'member')).ok, true);
  });

  test('AC-021: a role change based on an old version after a disable is STALE; the account stays Disabled with its role', async () => {
    const { svc, repo, people } = await setup();
    const opened = await fresh(repo, people.b.id);
    await svc.disableAccount(people.admin, opened.id, opened.version);
    const r = await refusedUnchanged(repo, 'STALE', () => svc.changeRole(people.admin, opened.id, opened.version, 'administrator'));
    assert.equal(r.message, 'This account was changed by someone else');
    assert.equal(r.current.status, 'disabled');
    assert.equal(r.current.role, 'member');
    assert.equal(r.current.version, opened.version + 1);
  });

  test('AC-052: name and role change while Disabled, kept after re-enabling', async () => {
    const { svc, repo, people } = await setup({ admin: 'administrator', d: 'member' });
    let d = await fresh(repo, people.d.id);
    d = (await svc.disableAccount(people.admin, d.id, d.version)).value;
    d = (await svc.renameAccount(people.admin, d.id, d.version, 'Member Dee')).value;
    d = (await svc.changeRole(people.admin, d.id, d.version, 'administrator')).value;
    assert.deepEqual([d.displayName, d.role, d.status], ['Member Dee', 'administrator', 'disabled']);
    d = (await svc.enableAccount(people.admin, d.id, d.version)).value;
    assert.deepEqual([d.displayName, d.role, d.status], ['Member Dee', 'administrator', 'active']);
  });

  test('AC-051: create, role change, disable and re-enable leave four records naming the Administrator', async () => {
    const { svc, repo, people } = await setup({ admin: 'administrator' });
    let a = (await svc.createAccount(people.admin, { email: 'rec@example.test', displayName: 'Rec', role: 'member' })).value;
    a = (await svc.changeRole(people.admin, a.id, a.version, 'administrator')).value;
    a = (await svc.disableAccount(people.admin, a.id, a.version)).value;
    a = (await svc.enableAccount(people.admin, a.id, a.version)).value;
    const recs = await records(repo, a.id);
    assert.deepEqual(recs.map((r) => r.change), ['created', 'role_changed', 'disabled', 'enabled']);
    for (const r of recs) {
      assert.equal(r.actorAccountId, people.admin.id);
      assert.equal(r.targetAccountId, a.id);
      assert.ok(r.changedAt instanceof Date);
    }
  });

  test('after 3 failed transaction attempts the result is STALE with nothing changed', async () => {
    const { svc, repo, people } = await setup();
    const t = await fresh(repo, people.b.id);
    const before = await snapshot(repo);
    repo.injectFault('40P01', 3);
    const r = await svc.disableAccount(people.admin, t.id, t.version);
    assert.equal(r.code, 'STALE');
    assert.deepEqual(await snapshot(repo), before);
    assert.equal(r.message, 'This account was changed by someone else');
    assert.equal(r.current.status, 'active');
    assert.equal((await records(repo, t.id)).length, 0);
  });

  test('two retried attempts still end in success', async () => {
    const { svc, repo, people } = await setup();
    const t = await fresh(repo, people.b.id);
    repo.injectFault('40001', 2);
    assert.equal((await svc.disableAccount(people.admin, t.id, t.version)).ok, true);
    assert.equal((await records(repo, t.id)).length, 1);
  });

  test('an unknown account is NOT_FOUND', async () => {
    const { svc, people } = await setup();
    assert.equal((await svc.disableAccount(people.admin, 999, 1)).code, 'NOT_FOUND');
    assert.equal((await svc.getAccount(people.admin, 'abc')).code, 'NOT_FOUND');
  });
});

describe('no delete and no email change (FR-011, FR-012, AC-020)', () => {
  test('the service offers no way to delete an account or change its email', async () => {
    const { svc, repo, people } = await setup();
    const names = Object.keys(svc);
    assert.deepEqual(names.sort(), ['changeRole', 'createAccount', 'disableAccount', 'enableAccount', 'getAccount', 'listAccounts', 'renameAccount']);
    // Renaming ignores any email field.
    const t = await fresh(repo, people.b.id);
    const r = await svc.renameAccount(people.admin, t.id, t.version, 'Renamed', { email: 'other@x.test' });
    assert.equal(r.value.email, 'b@demo.test');
  });
});
