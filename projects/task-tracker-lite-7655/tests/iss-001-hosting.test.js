// ISS-001: Vercel project, Node.js 24, environment scopes, HTTPS (FR-021, FR-022, NFR-003).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ENV_VARIABLES, environmentFor, databaseUrl } from '../src/lib/config.js';
import { httpsRedirectTarget, SECURITY_HEADERS } from '../src/lib/http/https.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const ci = JSON.parse(readFileSync(new URL('../ci.json', import.meta.url), 'utf8'));

test('runs on Node.js 24.x and builds a Next.js app', () => {
  assert.equal(pkg.engines.node, '24.x');
  assert.ok(pkg.dependencies.next, 'next is a dependency');
  assert.match(pkg.scripts.build, /next build/);
  assert.ok(existsSync(`${root}src/app/layout.js`), 'App Router root layout exists');
  assert.equal(ci.runtime, 'node');
  assert.equal(ci.version, '24');
  assert.equal(ci.test, 'node --test');
  assert.equal(ci.install, '');
});

test('the build runs the provisioning step before next build', () => {
  const build = pkg.scripts.build;
  assert.ok(build.indexOf('src/scripts/provision.js') < build.indexOf('next build'));
  assert.match(build, /&&/, 'a failed provisioning step stops the build');
});

test('the four environment variables are named and have no defaults', () => {
  assert.deepEqual([...ENV_VARIABLES], ['DATABASE_URL', 'ACCOUNT_EMAIL', 'ACCOUNT_PASSWORD', 'ACCOUNT_REMOVE']);
  assert.throws(() => databaseUrl({}), /DATABASE_URL/);
  assert.equal(databaseUrl({ DATABASE_URL: ' postgres://uat ' }), 'postgres://uat');
});

test('Preview scope is UAT and Production scope is production', () => {
  assert.deepEqual(environmentFor({ VERCEL_ENV: 'preview' }), { scope: 'Preview', environment: 'uat' });
  assert.deepEqual(environmentFor({ VERCEL_ENV: 'production' }), { scope: 'Production', environment: 'production' });
});

test('a plain HTTP request is redirected to HTTPS (AC-025)', () => {
  assert.equal(
    httpsRedirectTarget('http://tasks.example.com/tasks/new?x=1', 'http'),
    'https://tasks.example.com/tasks/new?x=1',
  );
  assert.equal(httpsRedirectTarget('http://tasks.example.com:80/', undefined), 'https://tasks.example.com/');
});

test('an HTTPS request is served without a redirect, with HSTS', () => {
  assert.equal(httpsRedirectTarget('http://tasks.example.com/', 'https'), null);
  assert.equal(httpsRedirectTarget('https://tasks.example.com/', null), null);
  assert.match(SECURITY_HEADERS['Strict-Transport-Security'], /max-age=\d+/);
});

test('middleware applies the HTTPS check to every route', () => {
  const src = readFileSync(`${root}src/middleware.js`, 'utf8');
  assert.match(src, /httpsRedirectTarget/);
  assert.match(src, /runtime: 'nodejs'/);
});
