// ISS-001: application skeleton, scripts and hosting notes (NFR-003, NFR-008).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

test('package.json is an ES module project on Node 24', () => {
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.engines.node, '24.x');
});

test('scripts build, start, check:pg and check:browser are as the architecture states', () => {
  assert.equal(pkg.scripts.build, 'node src/scripts/migrate.js && next build');
  assert.equal(pkg.scripts.start, 'next start');
  assert.match(pkg.scripts['check:pg'], /^node --test .*"tests\/checks\/pg\/\*\.check\.js"$/);
  assert.match(pkg.scripts['check:browser'], /^node --test .*"tests\/checks\/browser\/\*\.check\.js"$/);
});

test('Next.js 15, next-auth 5 and pg are pinned to exact versions', () => {
  assert.match(pkg.dependencies.next, /^15\.\d+\.\d+$/);
  assert.match(pkg.dependencies['next-auth'], /^5\.\d+\.\d+(-[\w.]+)?$/);
  assert.match(pkg.dependencies.pg, /^\d+\.\d+\.\d+$/);
  for (const [name, version] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
    assert.doesNotMatch(version, /[\^~*x]/, `${name} must be pinned exactly`);
  }
});

test('package-lock.json pins Next.js 15, next-auth 5 and pg at the versions package.json names', () => {
  const lockPath = join(root, 'package-lock.json');
  assert.ok(existsSync(lockPath), 'package-lock.json exists, so npm ci can install');
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
  assert.equal(lock.lockfileVersion, 3);
  assert.deepEqual(lock.packages[''].dependencies, pkg.dependencies);
  assert.deepEqual(lock.packages[''].devDependencies, pkg.devDependencies);
  for (const name of [...Object.keys(pkg.dependencies), ...Object.keys(pkg.devDependencies)]) {
    const entry = lock.packages[`node_modules/${name}`];
    assert.ok(entry, `${name} is in the lockfile`);
    assert.equal(entry.version, (pkg.dependencies[name] ?? pkg.devDependencies[name]), name);
    assert.match(entry.integrity ?? '', /^sha512-/, `${name} has an integrity hash`);
  }
  assert.match(lock.packages['node_modules/next'].version, /^15\./);
  assert.match(lock.packages['node_modules/next-auth'].version, /^5\./);
});

test('vercel.json uses the Next.js preset', () => {
  const v = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
  assert.equal(v.framework, 'nextjs');
});

test('ci.json keeps the architecture commands', () => {
  const ci = JSON.parse(readFileSync(join(root, 'ci.json'), 'utf8'));
  assert.equal(ci.runtime, 'node');
  assert.equal(ci.version, '24');
  assert.equal(ci.install, 'npm ci');
  assert.equal(ci.test, 'node --test');
  assert.equal(ci.build, 'npm run build');
  assert.equal(ci.start, 'npm run start');
  assert.deepEqual(ci.services, ['postgres']);
  assert.equal(ci.env.DEMO_SIGN_IN, '1');
  assert.equal(ci.env.VERCEL_ENV, undefined, 'the check must never pretend to be production');
});

test('the operations notes record HTTPS-only hosting and Neon backups', () => {
  const notes = readFileSync(join(root, 'src', 'README.md'), 'utf8');
  assert.match(notes, /only over HTTPS by Vercel/);
  assert.match(notes, /AC-047/);
  assert.match(notes, /Neon's standard backups and point-in-time restore of the production branch/);
  assert.match(notes, /Next\.js framework preset/);
  assert.match(notes, /deployment protection/);
});

function jsFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return jsFiles(p);
    return p.endsWith('.js') ? [p] : [];
  });
}

function importSpecifiers(source) {
  const specs = [];
  const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g;
  for (const m of source.matchAll(re)) specs.push(m[1] ?? m[2] ?? m[3]);
  return specs;
}

test('unit tests and the plain modules they load import no package', () => {
  const files = [
    ...jsFiles(join(root, 'tests', 'unit')),
    ...jsFiles(join(root, 'src', 'lib', 'domain')),
    ...jsFiles(join(root, 'src', 'lib', 'services')),
    ...jsFiles(join(root, 'src', 'lib', 'migrate')),
    ...jsFiles(join(root, 'src', 'lib', 'ui')),
    ...jsFiles(join(root, 'src', 'lib', 'repo')).filter((f) => !f.endsWith('pg.js')),
  ];
  assert.ok(files.length > 0);
  for (const file of files) {
    for (const spec of importSpecifiers(readFileSync(file, 'utf8'))) {
      assert.ok(spec.startsWith('.') || spec.startsWith('node:'), `${file} imports package ${spec}`);
    }
  }
});

test('no unit test lives where the browser or Postgres checks are', () => {
  for (const file of jsFiles(join(root, 'tests', 'checks'))) {
    assert.match(file, /\.check\.js$|[\\/]checks[\\/][^\\/]+\.js$|[\\/]lib[\\/]/, file);
    assert.doesNotMatch(file, /\.test\.js$/, file);
  }
});
