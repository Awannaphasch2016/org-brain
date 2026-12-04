// ISS-010 and ISS-011: a missing task or account answers 404 with its not-found page, rendered on
// the server so it shows without client JavaScript (FR-024, AC-038; account list link).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  missingCheckTarget, missingKind, isPublicPath, MISSING_HEADER, MISSING_CHECK_PATH, MISSING_REWRITE_PATH,
} from '../../src/lib/domain/session.js';

const src = (p) => readFileSync(fileURLToPath(new URL(`../../src/${p}`, import.meta.url)), 'utf8');
const req = (method, pathname) => ({ method, nextUrl: { pathname } });

describe('which page requests are checked for a missing record', () => {
  test('GET and HEAD of a task page, its edit and delete pages, and an account page', () => {
    assert.deepEqual(missingCheckTarget(req('GET', '/tasks/12')), { kind: 'task', id: '12' });
    assert.deepEqual(missingCheckTarget(req('GET', '/tasks/12/edit')), { kind: 'task', id: '12' });
    assert.deepEqual(missingCheckTarget(req('HEAD', '/tasks/12/delete')), { kind: 'task', id: '12' });
    assert.deepEqual(missingCheckTarget(req('GET', '/accounts/999999999')), { kind: 'account', id: '999999999' });
    assert.deepEqual(missingCheckTarget(req('GET', '/tasks/abc')), { kind: 'task', id: 'abc' });
  });

  test('not the lists, the create forms, other paths, or any form POST (a server action must reach its action, AC-042)', () => {
    for (const p of ['/tasks', '/tasks/new', '/accounts', '/accounts/new', '/signin', '/tasks/12/other', '/accounts/3/edit', '/']) {
      assert.equal(missingCheckTarget(req('GET', p)), null, p);
    }
    for (const p of ['/tasks/12', '/tasks/12/edit', '/tasks/12/delete', '/accounts/3']) {
      assert.equal(missingCheckTarget(req('POST', p)), null, p);
    }
  });

  test('the root not-found page shows only the task or account variant the middleware names', () => {
    assert.equal(missingKind('task'), 'task');
    assert.equal(missingKind('account'), 'account');
    for (const v of [null, '', 'tasks', 'other']) assert.equal(missingKind(v), null, String(v));
  });

  test('the check path is not public and the rewrite path is not a route', () => {
    assert.equal(isPublicPath(MISSING_CHECK_PATH), false);
    assert.match(MISSING_REWRITE_PATH, /^\/_/, 'folders starting with _ are not routed, so Next.js answers 404');
  });
});

describe('wiring', () => {
  test('the middleware asks the check with the person\'s cookies and rewrites a missing record to the root 404', () => {
    const m = src('middleware.js');
    assert.match(m, /missingCheckTarget\(request\)/);
    assert.match(m, /headers: \{ cookie: request\.headers\.get\('cookie'\) \?\? '' \}/);
    assert.match(m, /return r\.status === 404;/);
    assert.match(m, /headers\.delete\(MISSING_HEADER\)/);
    assert.match(m, /headers\.set\(MISSING_HEADER, target\.kind\)/);
    assert.match(m, /NextResponse\.rewrite\(new URL\(MISSING_REWRITE_PATH, request\.url\), \{ request: \{ headers \} \}\)/);
    assert.match(m, /catch \{\s+return false;/, 'a failed check lets the page answer');
  });

  test('the check goes through getActor() and the services, and answers 404 only for NOT_FOUND', () => {
    const r = src('app/api/session/exists/route.js');
    assert.match(r, /const actor = await getActor\(\);/);
    assert.match(r, /tasks\.getTask\(actor, id\)/);
    assert.match(r, /accounts\.getAccount\(actor, id\)/);
    assert.match(r, /const missing = !result\.ok && result\.code === 'NOT_FOUND';/);
    assert.match(r, /status: missing \? 404 : 204/);
    assert.equal(MISSING_CHECK_PATH, '/api/session/exists');
  });

  test('the root not-found page renders the task and account not-found pages', () => {
    const nf = src('app/not-found.js');
    assert.ok(nf.includes("import TaskNotFound from './tasks/[id]/not-found.js';"));
    assert.ok(nf.includes("import AccountNotFound from './accounts/[id]/not-found.js';"));
    assert.match(nf, /missingKind\(\(await headers\(\)\)\.get\(MISSING_HEADER\)\)/);
    assert.match(nf, /if \(kind === 'task'\) return <TaskNotFound \/>;/);
    assert.match(nf, /if \(kind === 'account'\) return <AccountNotFound \/>;/);
  });
});
