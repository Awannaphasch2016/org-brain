// ISS-001: safe logger, safe() wrapper and error boundary pages (NFR-007, NFR-008, P-006 unit part).
import { stubs, captureLog, renderText } from './helpers/stubs.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const { logEvent, LOG_FIELDS } = await import('../src/lib/log.mjs');
const { createSafe } = await import('../src/lib/safe-core.mjs');
const { MESSAGES } = await import('../src/lib/messages.mjs');
const { safe } = await import('../src/app-server/safe.mjs');
const nav = await import('next/navigation');

const TITLE = 'Secret task title Buy paper';

test('logEvent writes one JSON line with only the allowlisted fields', () => {
  const lines = [];
  logEvent(
    {
      event: 'server_error',
      operation: 'createTask',
      taskId: 'abc',
      reason: 'x',
      errorCode: '57P01',
      errorName: 'DatabaseError',
      time: '2026-12-01T00:00:00.000Z',
      title: TITLE,
      description: 'secret description',
      message: 'boom',
      stack: 'Error: at x',
    },
    (line) => lines.push(line)
  );
  assert.equal(lines.length, 1);
  assert.ok(!lines[0].includes('\n'));
  const parsed = JSON.parse(lines[0]);
  assert.deepEqual(Object.keys(parsed).sort(), [...LOG_FIELDS].sort());
  assert.deepEqual(LOG_FIELDS, ['event', 'operation', 'taskId', 'reason', 'errorCode', 'errorName', 'time']);
  assert.ok(!lines[0].includes(TITLE));
  assert.ok(!lines[0].includes('secret description'));
});

test('logEvent never writes an error object, its message or its stack', () => {
  const lines = [];
  const error = new Error(`duplicate value ${TITLE}`);
  logEvent({ event: 'server_error', operation: error, reason: error, errorName: { message: TITLE } }, (l) => lines.push(l));
  assert.equal(lines.length, 1);
  assert.ok(!lines[0].includes(TITLE));
  assert.ok(!lines[0].includes('at '));
  const parsed = JSON.parse(lines[0]);
  assert.equal(parsed.event, 'server_error');
  assert.equal(parsed.operation, undefined);
  assert.ok(parsed.time);
});

test('logEvent defaults to console.log (standard output)', async () => {
  const { lines } = await captureLog(() => logEvent({ event: 'signin_refused', reason: 'not_allowed' }));
  assert.equal(lines.length, 1);
  assert.equal(JSON.parse(lines[0]).event, 'signin_refused');
});

test('safe() logs only server_error with operation, errorName and errorCode, and returns the error outcome', async () => {
  const lines = [];
  const s = createSafe({ write: (l) => lines.push(l) });
  const error = new Error(`value too long for "${TITLE}"`);
  error.code = '22001';
  const outcome = { kind: 'error', values: { title: 'kept' } };
  const result = await s('editTask', async () => {
    throw error;
  }, () => outcome);
  assert.equal(result, outcome);
  assert.equal(lines.length, 1);
  const parsed = JSON.parse(lines[0]);
  assert.deepEqual(Object.keys(parsed).sort(), ['errorCode', 'errorName', 'event', 'operation', 'time']);
  assert.equal(parsed.event, 'server_error');
  assert.equal(parsed.operation, 'editTask');
  assert.equal(parsed.errorName, 'Error');
  assert.equal(parsed.errorCode, '22001');
  assert.ok(!lines[0].includes(TITLE));
});

test('safe() returns the default fixed-message outcome and passes results through', async () => {
  const s = createSafe({ write: () => {} });
  assert.deepEqual(await s('op', async () => { throw new Error('x'); }), { kind: 'error', message: MESSAGES.serverError });
  assert.equal(await s('op', async () => 42), 42);
});

test('thin safe() re-throws Next.js redirect and not-found signals without logging', async () => {
  const { lines } = await captureLog(async () => {
    await assert.rejects(safe('page', async () => nav.redirect('/signin')), (e) => e.digest.startsWith('NEXT_REDIRECT'));
    await assert.rejects(safe('page', async () => nav.notFound()), (e) => e.digest.startsWith('NEXT_HTTP_ERROR_FALLBACK'));
  });
  assert.equal(lines.length, 0);
});

test('thin safe() logs other errors through the safe logger only', async () => {
  const { lines, result } = await captureLog(() => safe('page_home', async () => { throw Object.assign(new TypeError(TITLE), { code: 'ECONNREFUSED' }); }));
  assert.equal(result.kind, 'error');
  assert.equal(lines.length, 1);
  assert.ok(!lines[0].includes(TITLE));
  assert.equal(JSON.parse(lines[0]).errorCode, 'ECONNREFUSED');
});

test('core safe() also re-throws control signals recognised by digest when no rethrow is injected', async () => {
  const s = createSafe({ rethrow: () => {}, write: () => assert.fail('must not log') });
  const signal = Object.assign(new Error('NEXT_REDIRECT'), { digest: 'NEXT_REDIRECT;replace;/;307;' });
  await assert.rejects(s('x', async () => { throw signal; }), signal);
});

for (const file of ['error.js', 'global-error.js']) {
  test(`app/${file} renders the fixed message with no task data and does not log`, async () => {
    const mod = await import(`../src/app/${file}`);
    const error = new Error(`failed on ${TITLE}`);
    const { lines, result } = await captureLog(() => mod.default({ error, reset: () => {} }));
    const text = renderText(result);
    assert.ok(text.includes('Something went wrong. Your change was not saved. Please try again.'));
    assert.ok(!text.includes(TITLE));
    assert.equal(lines.length, 0);
    const source = await readFile(new URL(`../src/app/${file}`, import.meta.url), 'utf8');
    assert.ok(source.startsWith("'use client'"));
    assert.ok(!/console\.|logEvent/.test(source));
  });
}

test('stubs are isolated per test file', () => {
  assert.ok(stubs.cookies instanceof Map);
});
