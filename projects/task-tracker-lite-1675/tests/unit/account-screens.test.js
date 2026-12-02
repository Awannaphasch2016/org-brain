// ISS-011: how account results are shown and how the account screens are wired.
// The screens are walked in a real browser by tests/checks/browser/accounts.check.js.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formStateFrom, accountValues } from '../../src/lib/ui/presenter.js';
import { createAccountService } from '../../src/lib/services/accounts.js';
import { world } from './fixtures.js';

const srcDir = fileURLToPath(new URL('../../src/', import.meta.url));
const src = (p) => readFileSync(join(srcDir, p), 'utf8');

describe('account results on screen', () => {
  test('LAST_ADMIN and STALE show their SRS texts; STALE puts the current version in the form', async () => {
    const { repo, people } = await world();
    const svc = createAccountService(repo);
    const admin = await repo.withTransaction((t) => t.findAccountById(people.admin.id));
    const last = formStateFrom(await svc.disableAccount(people.admin, admin.id, admin.version), {});
    assert.equal(last.message, 'There must be at least one active Administrator');

    const b = await repo.withTransaction((t) => t.findAccountById(people.b.id));
    await svc.disableAccount(people.admin, b.id, b.version);
    const s = formStateFrom(await svc.changeRole(people.admin, b.id, b.version, 'administrator'), { role: 'administrator' }, { currentToValues: accountValues });
    assert.equal(s.message, 'This account was changed by someone else');
    assert.equal(s.version, b.version + 1);
    assert.equal(s.values.role, 'member');
    assert.equal(s.current.statusLabel, 'Disabled');
  });

  test('a duplicate email is a message next to the email field', async () => {
    const { repo, people } = await world();
    const svc = createAccountService(repo);
    const entered = { email: 'b@demo.test', displayName: 'X', role: 'member' };
    const s = formStateFrom(await svc.createAccount(people.admin, entered), entered);
    assert.equal(s.errors.email, 'This email already belongs to another account');
    assert.deepEqual(s.values, entered);
  });
});

describe('account screen wiring', () => {
  test('pages and actions call getActor() first; the list and details render a refusal with no account data', () => {
    for (const page of ['app/accounts/page.js', 'app/accounts/new/page.js', 'app/accounts/[id]/page.js']) {
      assert.match(src(page), /export default async function \w+\([^)]*\) \{\n\s+const actor = await getActor\(\);/, page);
    }
    const list = src('app/accounts/page.js');
    assert.match(list, /\{!result\.ok \? \(\s+<p role="alert" className="notice error">\{result\.message\}<\/p>\s+\) : \(/);
    const details = src('app/accounts/[id]/page.js');
    assert.match(details, /if \(!result\.ok && result\.code === 'NOT_FOUND'\) notFound\(\);/);
    assert.match(details, /if \(!result\.ok\) \{\s+return \(\s+<Shell actor=\{actor\}>\s+<h1>Account<\/h1>\s+<p role="alert"/);
    const actions = src('app/actions/accounts.js');
    const bodies = actions.split(/export async function /).slice(1);
    assert.equal(bodies.length, 4);
    for (const b of bodies) assert.match(b, /^\w+\([^)]*\) \{\n\s+const actor = await getActor\(\);/);
  });

  test('the sign-in email is shown read-only and there is no delete or email-change control', () => {
    const forms = src('components/AccountForms.js');
    const details = src('app/accounts/[id]/page.js');
    assert.match(details, /<dt>Sign-in email<\/dt>\s+<dd>\{account\.email\}<\/dd>/);
    // The only email input is on the create form.
    assert.equal((forms.match(/name="email"/g) || []).length, 1);
    assert.match(forms, /export function CreateAccountForm\(\)[\s\S]*name="email"[\s\S]*export function RenameForm/);
    for (const s of [forms, details, src('app/actions/accounts.js'), src('app/accounts/page.js')]) {
      assert.doesNotMatch(s, /deleteAccount|Delete account|>\s*Delete\b|\/delete\b/i);
      assert.doesNotMatch(s, /changeEmail|name="email"[^>]*hidden/);
    }
  });

  test('an unknown account answers 404 with a link to the account list', () => {
    const nf = src('app/accounts/[id]/not-found.js');
    assert.match(nf, /href="\/accounts"/);
    assert.doesNotMatch(nf, /services|getAccount/);
  });

  test('a successful change returns to the page; a missing account returns to the list', () => {
    const actions = src('app/actions/accounts.js');
    assert.match(actions, /if \(result\.ok\) redirect\(okPath\(result\.value\)\);/);
    assert.match(actions, /if \(result\.code === 'NOT_FOUND'\) redirect\('\/accounts'\);/);
  });
});
