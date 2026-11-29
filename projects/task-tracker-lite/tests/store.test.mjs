// ISS-001 acceptance: task store schema and durable persistence.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createStore, STATUSES, DEFAULT_STATUS } from '../src/store.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(here, '..', 'src');

function tmpFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ttl-store-'));
  return path.join(dir, 'data', 'store.json');
}

test('holds team member references with id and display name only, no password', () => {
  const file = tmpFile();
  const store = createStore({ file });
  const m = store.upsertMember({ id: 'u1', displayName: 'Ada', password: 'secret' });
  assert.deepEqual(m, { id: 'u1', displayName: 'Ada' });
  const raw = fs.readFileSync(file, 'utf8');
  assert.ok(!raw.includes('secret'));
  assert.ok(!/password/i.test(raw));
});

test('task has the architecture fields, nullable assignee and default status To Do', () => {
  const store = createStore({ file: tmpFile() });
  store.upsertMember({ id: 'u1', displayName: 'Ada' });
  const t = store.insertTask({ title: 'Write spec', description: 'Draft', creator_id: 'u1' });
  assert.deepEqual(Object.keys(t).sort(), ['assignee_id', 'created_at', 'creator_id', 'description', 'id', 'status', 'title', 'updated_at']);
  assert.equal(t.assignee_id, null);
  assert.equal(t.status, DEFAULT_STATUS);
  assert.equal(DEFAULT_STATUS, 'To Do');
  assert.deepEqual([...STATUSES], ['To Do', 'In Progress', 'Done']);
});

test('status is limited to To Do, In Progress or Done', () => {
  const store = createStore({ file: tmpFile() });
  store.upsertMember({ id: 'u1', displayName: 'Ada' });
  assert.throws(() => store.insertTask({ title: 'x', creator_id: 'u1', status: 'Blocked' }));
  const t = store.insertTask({ title: 'x', creator_id: 'u1' });
  assert.throws(() => store.updateTask(t.id, { status: 'Archived' }));
  assert.equal(store.getTask(t.id).status, 'To Do');
  for (const s of STATUSES) assert.equal(store.updateTask(t.id, { status: s }).status, s);
});

test('creator and assignee must reference team members; title, description and creator are fixed', () => {
  const store = createStore({ file: tmpFile() });
  store.upsertMember({ id: 'u1', displayName: 'Ada' });
  assert.throws(() => store.insertTask({ title: 'x', creator_id: 'nobody' }));
  assert.throws(() => store.insertTask({ title: 'x', creator_id: 'u1', assignee_id: 'nobody' }));
  assert.throws(() => store.insertTask({ title: '  ', creator_id: 'u1' }));
  const t = store.insertTask({ title: 'x', creator_id: 'u1' });
  assert.throws(() => store.updateTask(t.id, { title: 'y' }));
  assert.throws(() => store.updateTask(t.id, { description: 'y' }));
  assert.throws(() => store.updateTask(t.id, { creator_id: 'u1' }));
});

test('stored tasks read back unchanged after the server process restarts', () => {
  const file = tmpFile();
  const writer = `
    import { createStore } from ${JSON.stringify(path.join(srcDir, 'store.mjs'))};
    const s = createStore({ file: ${JSON.stringify(file)} });
    s.upsertMember({ id: 'u1', displayName: 'Ada' });
    s.upsertMember({ id: 'u2', displayName: 'Bob' });
    const t = s.insertTask({ title: 'Persist me', description: 'Across restarts', creator_id: 'u1', assignee_id: 'u2' });
    s.updateTask(t.id, { status: 'In Progress' });
    process.stdout.write(JSON.stringify(s.getTask(t.id)));
  `;
  const run = spawnSync(process.execPath, ['--input-type=module', '-e', writer], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const written = JSON.parse(run.stdout);

  // A fresh process (this test process) opens the same store file.
  const reopened = createStore({ file });
  assert.deepEqual(reopened.getTask(written.id), written);
  assert.deepEqual(reopened.getMember('u2'), { id: 'u2', displayName: 'Bob' });
});

test('store module has no HTTP surface (reachable only via I-006 by server modules)', () => {
  const source = fs.readFileSync(path.join(srcDir, 'store.mjs'), 'utf8');
  assert.ok(!/node:http|from 'http'|createServer/.test(source));
});
