// ISS-012: the proof workflow and the browser checks match the architecture's "Proof workflow"
// (NFR-004, NFR-005, NFR-006). The workflow itself runs on GitHub; this test checks its content.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const read = (p) => readFileSync(path(p), 'utf8');

test('the workflow runs on every pull request and on demand, on ubuntu-latest with postgres:16 and Node 24', () => {
  const y = read('tests/checks/workflow/checks.yml');
  assert.match(y, /^on:\n  pull_request:\n  workflow_dispatch:/m);
  assert.match(y, /runs-on: ubuntu-latest/);
  assert.match(y, /image: postgres:16/);
  assert.match(y, /node-version: "24"/);
  assert.match(y, /working-directory: projects\/task-tracker-lite-1675/);
});

test('the steps are npm ci, Playwright browsers, build with DEMO_SIGN_IN=1, check:pg, start, check:browser, in order', () => {
  const y = read('tests/checks/workflow/checks.yml');
  const order = [
    'run: npm ci',
    'npx playwright install --with-deps chromium firefox webkit',
    'run: npm run build',
    'run: npm run check:pg',
    'nohup npm run start',
    'run: npm run check:browser',
  ].map((s) => y.indexOf(s));
  assert.ok(order.every((i) => i > 0), JSON.stringify(order));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.match(y, /DEMO_SIGN_IN: "1"/);
  assert.match(y, /AUTH_TRUST_HOST: "true"/);
  assert.match(y, /curl -s -o \/dev\/null http:\/\/localhost:3000\/signin/);
});

test('the workflow needs no repository secrets and never touches Neon or Vercel', () => {
  const y = read('tests/checks/workflow/checks.yml').replace(/^\s*#.*$/gm, '');
  assert.doesNotMatch(y, /secrets\./);
  assert.doesNotMatch(y, /neon|vercel/i);
  assert.match(y, /DATABASE_URL: postgres:\/\/postgres:postgres@localhost:5432\//);
});

test('the browser checks cover the scenarios, axe WCAG 2.1 A and AA, both widths, three browsers and keyboard use', () => {
  for (const f of ['1-scenarios', 'auth', 'tasks', 'accounts', 'quality']) {
    assert.ok(existsSync(path(`tests/checks/browser/${f}.check.js`)), f);
  }
  const lib = read('tests/checks/browser/lib/browser.js');
  assert.match(lib, /'chromium,firefox,webkit'/);
  const q = read('tests/checks/browser/quality.check.js');
  assert.match(q, /\['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'\]/);
  assert.match(q, /const WIDTHS = \[1280, 390\]/);
  assert.match(q, /document\.documentElement\.scrollWidth - window\.innerWidth/);
  for (const screen of ['task list', 'task details', 'create task form', 'edit task form', 'account list', 'create account form', 'account details and forms']) {
    assert.ok(q.includes(`['${screen}'`), screen);
  }
  assert.match(q, /SC-001 by keyboard only/);
  const s = read('tests/checks/browser/1-scenarios.check.js');
  assert.match(s, /SC-001 and SC-002 in \$\{name\}/);
  assert.match(s, /browserNames\(\)\.forEach/);
});
