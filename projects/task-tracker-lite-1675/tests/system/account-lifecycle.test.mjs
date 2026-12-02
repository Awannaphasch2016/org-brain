// TC-004 account lifecycle (SRS 6): create, list, rename, role, disable, re-enable, last
// Administrator, stale change and the change record (FR-001, FR-006, FR-007, FR-009, FR-010,
// FR-011, FR-013, NFR-009).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { seededProduct, signIn, actorOf, request, accountByName, refused, state, ok } from './support.mjs';
import { messages, fieldMessages } from '../../src/lib/domain/messages.js';
import { formStateFrom, accountValues } from '../../src/lib/ui/presenter.js';

async function setup() {
  const p = await seededProduct();
  const admin = await actorOf(p, await signIn(p, 'admin.one@demo.test'));
  return { p, admin };
}

describe('create account (FR-001)', () => {
  test('AC-001: a created Member is Active, listed and can sign in from the first time', async () => {
    const { p, admin } = await setup();
    const c = ok(await p.accounts.createAccount(admin, { email: 'member3@example.test', displayName: 'Member Three', role: 'member' }));
    const row = ok(await p.accounts.listAccounts(admin)).find((a) => a.id === c.id);
    assert.deepEqual([row.displayName, row.email, row.roleLabel, row.statusLabel], ['Member Three', 'member3@example.test', 'Member', 'Active']);
    const s = await signIn(p, 'MEMBER3@example.test');
    assert.ok(s);
    assert.equal((await actorOf(p, s)).role, 'member');
  });

  test('AC-002: every invalid input is refused next to its field, the entered values are kept, nothing is created', async () => {
    const { p, admin } = await setup();
    const cases = [
      [{ email: 'x1@demo.test', displayName: '', role: 'member' }, 'displayName', fieldMessages.displayNameRequired],
      [{ email: 'x2@demo.test', displayName: '     ', role: 'member' }, 'displayName', fieldMessages.displayNameRequired],
      [{ email: 'x3@demo.test', displayName: 'n'.repeat(101), role: 'member' }, 'displayName', fieldMessages.displayNameTooLong],
      [{ email: 'not-an-email', displayName: 'Valid', role: 'member' }, 'email', fieldMessages.emailInvalid],
      [{ email: '', displayName: 'Valid', role: 'member' }, 'email', fieldMessages.emailRequired],
      [{ email: 'member.a@demo.test', displayName: 'Copy', role: 'member' }, 'email', fieldMessages.emailTaken],
      [{ email: 'MEMBER.A@DEMO.TEST', displayName: 'Copy', role: 'member' }, 'email', fieldMessages.emailTaken],
      [{ email: 'x4@demo.test', displayName: 'Valid', role: 'owner' }, 'role', fieldMessages.roleInvalid],
    ];
    for (const [input, field, msg] of cases) {
      const r = await refused(p, 'VALIDATION', () => p.accounts.createAccount(admin, input));
      assert.equal(r.errors[field], msg, `${JSON.stringify(input)} -> ${field}`);
      const shown = formStateFrom(r, input);
      assert.equal(shown.errors[field], msg);
      assert.deepEqual(shown.values, input, 'entered values stay in the form');
    }
    // Bounds that pass: 1 and 100 characters after trimming.
    ok(await p.accounts.createAccount(admin, { email: 'one@demo.test', displayName: '  Q  ', role: 'member' }));
    ok(await p.accounts.createAccount(admin, { email: 'hundred@demo.test', displayName: 'h'.repeat(100), role: 'administrator' }));
  });

  test('two creations of the same email at once: one account, the other refused on the email field', async () => {
    const { p, admin } = await setup();
    const input = { email: 'race@demo.test', displayName: 'Race', role: 'member' };
    const [r1, r2] = await Promise.all([p.accounts.createAccount(admin, input), p.accounts.createAccount(admin, input)]);
    assert.equal([r1, r2].filter((r) => r.ok).length, 1);
    const bad = [r1, r2].find((r) => !r.ok);
    assert.equal(bad.code, 'VALIDATION');
    assert.equal(bad.errors.email, fieldMessages.emailTaken);
    assert.equal((await state(p)).accounts.filter((a) => a.email === 'race@demo.test').length, 1);
  });
});

describe('account list (FR-006)', () => {
  test('AC-010: every account, Active and Disabled, with name, email, role and status, by name ignoring case', async () => {
    const { p, admin } = await setup();
    const ch = ok(await p.accounts.createAccount(admin, { email: 'charlie@demo.test', displayName: 'Charlie', role: 'member' }));
    ok(await p.accounts.createAccount(admin, { email: 'alice@demo.test', displayName: 'alice', role: 'member' }));
    ok(await p.accounts.createAccount(admin, { email: 'bob@demo.test', displayName: 'Bob', role: 'administrator' }));
    ok(await p.accounts.disableAccount(admin, ch.id, ch.version));
    const rows = ok(await p.accounts.listAccounts(admin));
    assert.deepEqual(rows.map((r) => r.displayName), ['Admin One', 'alice', 'Bob', 'Charlie', 'Member A', 'Member B']);
    const charlie = rows.find((r) => r.displayName === 'Charlie');
    assert.deepEqual([charlie.email, charlie.roleLabel, charlie.statusLabel], ['charlie@demo.test', 'Member', 'Disabled']);
  });
});

describe('role, rename, disable, re-enable (FR-007 to FR-011)', () => {
  test('AC-012 and AC-013: a role change shows in the list and applies at the person\'s next request', async () => {
    const { p, admin } = await setup();
    const a = await accountByName(p, 'Member A');
    const sessionA = await signIn(p, 'member.a@demo.test');
    assert.equal((await actorOf(p, sessionA)).role, 'member');
    ok(await p.accounts.changeRole(admin, a.id, a.version, 'administrator'));
    assert.equal(ok(await p.accounts.listAccounts(admin)).find((r) => r.id === a.id).roleLabel, 'Administrator');
    const asAdmin = await actorOf(p, sessionA);
    assert.equal(asAdmin.role, 'administrator', 'same open session, new role');
    ok(await p.accounts.listAccounts(asAdmin));
    // AC-013: changed back to Member by another Administrator; the next request is refused.
    const a2 = await accountByName(p, 'Member A');
    ok(await p.accounts.changeRole(admin, a2.id, a2.version, 'member'));
    await refused(p, 'FORBIDDEN', async () => p.accounts.listAccounts(await actorOf(p, sessionA)), messages.notAllowed);
  });

  test('AC-016: a re-enabled Member signs in with role Member and keeps the assigned task', async () => {
    const { p, admin } = await setup();
    const b = await accountByName(p, 'Member B');
    const t = ok(await p.tasks.createTask(admin, { title: 'Write notes', description: '', assigneeId: b.id }));
    ok(await p.accounts.disableAccount(admin, b.id, b.version));
    const d = await accountByName(p, 'Member B');
    ok(await p.accounts.enableAccount(admin, d.id, d.version));
    const actor = await actorOf(p, await signIn(p, 'member.b@demo.test'));
    assert.equal(actor.role, 'member');
    assert.equal(ok(await p.tasks.getTask(actor, t.id)).assignee.id, b.id);
  });

  test('AC-017: the last Active Administrator cannot be disabled or made a Member; a Disabled Administrator does not count', async () => {
    const { p, admin } = await setup();
    const self = await accountByName(p, 'Admin One');
    await refused(p, 'LAST_ADMIN', () => p.accounts.disableAccount(admin, self.id, self.version), messages.lastAdmin);
    await refused(p, 'LAST_ADMIN', () => p.accounts.changeRole(admin, self.id, self.version, 'member'), messages.lastAdmin);
    // A second Administrator who is Disabled does not make Admin One removable.
    const second = ok(await p.accounts.createAccount(admin, { email: 'second@demo.test', displayName: 'Second', role: 'administrator' }));
    ok(await p.accounts.disableAccount(admin, second.id, second.version));
    await refused(p, 'LAST_ADMIN', () => p.accounts.disableAccount(admin, self.id, self.version), messages.lastAdmin);
    // Once the second is Active again, Admin One may step down, and then the second is protected.
    const s2 = await accountByName(p, 'Second');
    ok(await p.accounts.enableAccount(admin, s2.id, s2.version));
    ok(await p.accounts.changeRole(admin, self.id, self.version, 'member'));
    const secondActor = await actorOf(p, await signIn(p, 'second@demo.test'));
    const s3 = await accountByName(p, 'Second');
    await refused(p, 'LAST_ADMIN', () => p.accounts.disableAccount(secondActor, s3.id, s3.version), messages.lastAdmin);
  });

  test('FR-010 under concurrency: two Administrators disabling each other at once leave one Active Administrator', async () => {
    for (let i = 0; i < 10; i += 1) {
      const { p, admin } = await setup();
      ok(await p.accounts.createAccount(admin, { email: 'two@demo.test', displayName: 'Admin Two', role: 'administrator' }));
      const two = await actorOf(p, await signIn(p, 'two@demo.test'));
      const one = await accountByName(p, 'Admin One');
      const tw = await accountByName(p, 'Admin Two');
      const results = await Promise.all([
        p.accounts.disableAccount(admin, tw.id, tw.version),
        p.accounts.disableAccount(two, one.id, one.version),
      ]);
      assert.equal(results.filter((r) => r.ok).length, 1);
      assert.equal(results.find((r) => !r.ok).code, 'LAST_ADMIN');
      const admins = (await state(p)).accounts.filter((a) => a.role === 'administrator' && a.status === 'active');
      assert.equal(admins.length, 1);
    }
  });

  test('AC-018 and AC-019: rename shows everywhere; invalid names are refused and the name is unchanged; the email stays', async () => {
    const { p, admin } = await setup();
    const a = await accountByName(p, 'Member A');
    const t = ok(await p.tasks.createTask(admin, { title: 'Named', description: '', assigneeId: a.id }));
    for (const [name, msg] of [['', fieldMessages.displayNameRequired], ['   ', fieldMessages.displayNameRequired], ['n'.repeat(101), fieldMessages.displayNameTooLong]]) {
      const r = await refused(p, 'VALIDATION', () => p.accounts.renameAccount(admin, a.id, a.version, name));
      assert.equal(r.errors.displayName, msg);
    }
    const renamed = ok(await p.accounts.renameAccount(admin, a.id, a.version, 'Member Renamed'));
    assert.equal(renamed.email, 'member.a@demo.test');
    assert.equal(ok(await p.tasks.getTask(admin, t.id)).assignee.displayName, 'Member Renamed');
    assert.equal(ok(await p.tasks.getTask(admin, t.id)).creator.displayName, 'Admin One');
    assert.ok(ok(await p.accounts.listAccounts(admin)).some((r) => r.displayName === 'Member Renamed'));
    const actor = await actorOf(p, await signIn(p, 'member.a@demo.test'));
    assert.equal(actor.displayName, 'Member Renamed');
  });

  test('AC-052: name and role changed while Disabled are kept, and apply after re-enabling', async () => {
    const { p, admin } = await setup();
    let d = ok(await p.accounts.createAccount(admin, { email: 'member.d@demo.test', displayName: 'Member D', role: 'member' }));
    d = ok(await p.accounts.disableAccount(admin, d.id, d.version));
    d = ok(await p.accounts.renameAccount(admin, d.id, d.version, 'Member Dee'));
    d = ok(await p.accounts.changeRole(admin, d.id, d.version, 'administrator'));
    assert.deepEqual([d.displayName, d.roleLabel, d.statusLabel], ['Member Dee', 'Administrator', 'Disabled']);
    assert.equal(await signIn(p, 'member.d@demo.test'), null, 'still Disabled: no session');
    ok(await p.accounts.enableAccount(admin, d.id, d.version));
    const actor = await actorOf(p, await signIn(p, 'member.d@demo.test'));
    assert.deepEqual([actor.displayName, actor.role], ['Member Dee', 'administrator']);
  });

  test('AC-021 and FR-013: a save based on an older version is refused with the current version shown', async () => {
    const { p, admin } = await setup();
    const second = ok(await p.accounts.createAccount(admin, { email: 'second@demo.test', displayName: 'Second', role: 'administrator' }));
    const admin2 = await actorOf(p, await signIn(p, 'second@demo.test'));
    const opened = await accountByName(p, 'Member A'); // both Administrators open it
    ok(await p.accounts.disableAccount(admin, opened.id, opened.version));
    const r = await refused(p, 'STALE', () => p.accounts.changeRole(admin2, opened.id, opened.version, 'administrator'), messages.accountStale);
    assert.equal(r.current.statusLabel, 'Disabled');
    assert.equal(r.current.roleLabel, 'Member');
    const shown = formStateFrom(r, { role: 'administrator' }, { currentToValues: accountValues });
    assert.equal(shown.message, 'This account was changed by someone else');
    assert.equal(shown.values.role, 'member', 'the form shows the current version, not the stale input');
    assert.equal(shown.version, r.current.version);
    for (const fn of [
      () => p.accounts.renameAccount(admin2, opened.id, opened.version, 'X'),
      () => p.accounts.enableAccount(admin2, opened.id, opened.version),
      () => p.accounts.disableAccount(admin2, opened.id, opened.version),
    ]) await refused(p, 'STALE', fn, messages.accountStale);
    assert.ok(second);
  });

  test('a missing account answers NOT_FOUND and changes nothing', async () => {
    const { p, admin } = await setup();
    await refused(p, 'NOT_FOUND', () => p.accounts.getAccount(admin, 9999));
    await refused(p, 'NOT_FOUND', () => p.accounts.disableAccount(admin, 9999, 1));
    await refused(p, 'NOT_FOUND', () => p.accounts.renameAccount(admin, 'abc', 1, 'X'));
  });
});

describe('account change record (NFR-009)', () => {
  test('AC-051: create, role change, disable and re-enable leave four records naming the Administrator, account, change and time', async () => {
    const { p, admin } = await setup();
    let x = ok(await p.accounts.createAccount(admin, { email: 'x@demo.test', displayName: 'X', role: 'member' }));
    x = ok(await p.accounts.changeRole(admin, x.id, x.version, 'administrator'));
    x = ok(await p.accounts.disableAccount(admin, x.id, x.version));
    x = ok(await p.accounts.enableAccount(admin, x.id, x.version));
    const records = await p.repo.withTransaction((tx) => tx.listAccountChanges(x.id));
    assert.deepEqual(records.map((r) => r.change), ['created', 'role_changed', 'disabled', 'enabled']);
    for (const r of records) {
      assert.equal(r.actorAccountId, admin.id);
      assert.equal(r.targetAccountId, x.id);
      assert.ok(r.changedAt instanceof Date && !Number.isNaN(r.changedAt.getTime()));
    }
    assert.deepEqual(records[1].detail, { from: 'member', to: 'administrator' });
  });

  test('refused changes write no record', async () => {
    const { p, admin } = await setup();
    const self = await accountByName(p, 'Admin One');
    const before = (await state(p)).changes.length;
    await p.accounts.disableAccount(admin, self.id, self.version);
    await p.accounts.changeRole(admin, self.id, self.version + 5, 'member');
    assert.equal((await state(p)).changes.length, before);
  });

  test('the demo seed writes one "created" record per seeded account, with no actor', async () => {
    const { p } = await setup();
    const { changes } = await state(p);
    assert.equal(changes.filter((c) => c.change === 'created' && c.actorAccountId === null).length, 3);
  });
});

test('a session for an account that no longer matches any account is denied', async () => {
  const { p } = await setup();
  assert.equal((await request(p, { email: 'ghost@demo.test', signedInAt: new Date() })).kind, 'denied');
});
