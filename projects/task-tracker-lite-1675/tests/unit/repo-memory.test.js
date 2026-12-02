// ISS-003: repository port, error types and the in-memory repository (FR-012, FR-013, FR-023, NFR-007).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createMemoryRepository } from '../../src/lib/repo/memory.js';
import { runWithRetry, RetryExhaustedError, isRetryable, DuplicateEmailError } from '../../src/lib/repo/errors.js';
import { portContract } from './port-contract.js';

const repo = createMemoryRepository();
portContract('memory', () => repo);

test('injected 40P01 and 40001 at commit roll back and retry; a third failure gives up', async () => {
  const r = createMemoryRepository();
  r.injectFault('40P01');
  r.injectFault('40001');
  const before = r.stats.attempts;
  const a = await r.withTransaction((t) => t.insertAccount({ email: 'once@x.test', displayName: 'Once', role: 'member' }));
  assert.equal(r.stats.attempts - before, 3);
  assert.equal(r.stats.rollbacks, 2);
  assert.equal((await r.withTransaction((t) => t.listAccounts())).length, 1);
  assert.equal(a.id, 1);

  r.injectFault('40P01', 3);
  await assert.rejects(
    r.withTransaction((t) => t.insertAccount({ email: 'never@x.test', displayName: 'Never', role: 'member' })),
    RetryExhaustedError,
  );
  assert.equal(await r.withTransaction((t) => t.findAccountByEmail('never@x.test')), null);
});

test('runWithRetry and isRetryable', async () => {
  assert.equal(isRetryable({ code: '40P01' }), true);
  assert.equal(isRetryable({ code: '40001' }), true);
  assert.equal(isRetryable({ code: '23505' }), false);
  assert.equal(isRetryable(new DuplicateEmailError('a@b.c')), false);
  let n = 0;
  await assert.rejects(runWithRetry(async () => { n += 1; throw { code: '40001' }; }), RetryExhaustedError);
  assert.equal(n, 3);
});

test('transactions run one at a time, so concurrent conditional updates cannot both succeed', async () => {
  const r = createMemoryRepository();
  const a = await r.withTransaction((t) => t.insertAccount({ email: 'c@x.test', displayName: 'C', role: 'member' }));
  const results = await Promise.all([
    r.withTransaction((t) => t.updateAccountIfVersion(a.id, 1, { displayName: 'One' })),
    r.withTransaction((t) => t.updateAccountIfVersion(a.id, 1, { displayName: 'Two' })),
  ]);
  assert.equal(results.filter(Boolean).length, 1);
});

test('no repository source issues a delete on accounts or purges tasks', () => {
  for (const file of ['memory.js', 'port.js', 'errors.js']) {
    const src = readFileSync(fileURLToPath(new URL(`../../src/lib/repo/${file}`, import.meta.url)), 'utf8')
      .replace(/\/\/.*$/gm, ''); // code only, not comments
    assert.doesNotMatch(src, /deleteAccount|purge|truncate|accounts\s*=\s*state\.accounts\.filter/i, file);
  }
});
