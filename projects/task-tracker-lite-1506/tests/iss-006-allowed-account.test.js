// ISS-006: allowed-account source (FR-015, FR-020).
import { stubs, resetStubs } from './helpers/stubs.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { allowedAccountSource, envAllowedAccount } = await import('../src/lib/allowed-account-source.mjs');
const { readAllowedAccount } = await import('../src/app-server/allowed-account.mjs');

test('allowedAccountSource: edge-config on preview and production, env when unset', () => {
  assert.equal(allowedAccountSource({ VERCEL_ENV: 'preview' }), 'edge-config');
  assert.equal(allowedAccountSource({ VERCEL_ENV: 'production' }), 'edge-config');
  assert.equal(allowedAccountSource({}), 'env');
});

test('envAllowedAccount: ALLOWED_GOOGLE_EMAIL or demo-owner@uat.invalid', () => {
  assert.equal(envAllowedAccount({ ALLOWED_GOOGLE_EMAIL: 'anak@example.com' }), 'anak@example.com');
  assert.equal(envAllowedAccount({}), 'demo-owner@uat.invalid');
});

test('on Vercel, allowedGoogleEmail is read with get() at every call, no cache', async () => {
  resetStubs();
  const env = { VERCEL_ENV: 'production', EDGE_CONFIG: 'https://edge-config.vercel.com/ecfg_x?token=t' };
  stubs.edge.items.allowedGoogleEmail = 'anak@example.com';
  assert.equal(await readAllowedAccount(env), 'anak@example.com');
  stubs.edge.items.allowedGoogleEmail = 'other@example.com';
  assert.equal(await readAllowedAccount(env), 'other@example.com');
  assert.equal(stubs.edge.calls, 2);
});

test('a missing or empty item means no allowed account', async () => {
  resetStubs();
  const env = { VERCEL_ENV: 'preview', EDGE_CONFIG: 'x' };
  assert.equal(await readAllowedAccount(env), null);
  stubs.edge.items.allowedGoogleEmail = '';
  assert.equal(await readAllowedAccount(env), null);
  stubs.edge.items.allowedGoogleEmail = '   ';
  assert.equal(await readAllowedAccount(env), null);
});

test('on Vercel, a missing EDGE_CONFIG or a failed read throws; the env fallback is never used', async () => {
  resetStubs();
  stubs.edge.items.allowedGoogleEmail = 'anak@example.com';
  for (const VERCEL_ENV of ['preview', 'production']) {
    await assert.rejects(readAllowedAccount({ VERCEL_ENV, ALLOWED_GOOGLE_EMAIL: 'anak@example.com' }), { code: 'EDGE_CONFIG_MISSING' });
  }
  assert.equal(stubs.edge.calls, 0);
  stubs.edge.fail = 'ETIMEDOUT';
  await assert.rejects(readAllowedAccount({ VERCEL_ENV: 'production', EDGE_CONFIG: 'x', ALLOWED_GOOGLE_EMAIL: 'anak@example.com' }), { code: 'ETIMEDOUT' });
});

test('outside Vercel the environment is used and Edge Config is not read', async () => {
  resetStubs();
  assert.equal(await readAllowedAccount({}), 'demo-owner@uat.invalid');
  assert.equal(await readAllowedAccount({ ALLOWED_GOOGLE_EMAIL: 'x@example.com' }), 'x@example.com');
  assert.equal(stubs.edge.calls, 0);
});

test('an unknown VERCEL_ENV value fails closed rather than using the environment', async () => {
  await assert.rejects(readAllowedAccount({ VERCEL_ENV: 'development' }), { code: 'ALLOWED_ACCOUNT_SOURCE' });
});
