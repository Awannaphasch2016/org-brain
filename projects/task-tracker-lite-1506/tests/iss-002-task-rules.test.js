// ISS-002: task rules and fixed messages (FR-002, FR-003, FR-005, FR-009).
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTaskInput, STATUSES, INITIAL_STATUS, isAllowedStatus, statusLabel } from '../src/lib/task-rules.mjs';
import { MESSAGES } from '../src/lib/messages.mjs';

const t = (n, ch = 'a') => ch.repeat(n);

test('title is trimmed and accepted at 1 and 200 code points', () => {
  const one = validateTaskInput({ title: '  x  ', description: '' });
  assert.equal(one.ok, true);
  assert.equal(one.values.title, 'x');
  const max = validateTaskInput({ title: `  ${t(200)} `, description: '' });
  assert.equal(max.ok, true);
  assert.equal(max.values.title, t(200));
});

test('title empty after trimming is refused with "Title is required"', () => {
  for (const title of ['', '   ', '\t ', undefined]) {
    const r = validateTaskInput({ title, description: '' });
    assert.equal(r.ok, false);
    assert.equal(r.errors.title, 'Title is required');
  }
});

test('title at 201 code points is refused', () => {
  const r = validateTaskInput({ title: t(201), description: '' });
  assert.equal(r.ok, false);
  assert.equal(r.errors.title, 'Title is too long (200 characters at most)');
});

test('description accepted at 0 and 5,000 code points, not trimmed, refused at 5,001', () => {
  assert.equal(validateTaskInput({ title: 'x', description: '' }).ok, true);
  const max = validateTaskInput({ title: 'x', description: ` ${t(4998)} ` });
  assert.equal(max.ok, true);
  assert.equal(max.values.description, ` ${t(4998)} `);
  const over = validateTaskInput({ title: 'x', description: t(5001) });
  assert.equal(over.ok, false);
  assert.equal(over.errors.description, 'Description is too long (5,000 characters at most)');
  assert.equal(over.errors.title, undefined);
});

test('lengths count Unicode code points: an emoji counts as 1', () => {
  const emoji = '😀';
  assert.equal(emoji.length, 2);
  assert.equal(validateTaskInput({ title: t(200, emoji), description: '' }).ok, true);
  assert.equal(validateTaskInput({ title: t(201, emoji), description: '' }).errors.title, MESSAGES.titleTooLong);
  assert.equal(validateTaskInput({ title: 'x', description: t(5000, emoji) }).ok, true);
  assert.equal(validateTaskInput({ title: 'x', description: t(5001, emoji) }).ok, false);
});

test('statuses, labels and the initial status', () => {
  assert.deepEqual(STATUSES.map((s) => s.value), ['todo', 'in_progress', 'done']);
  assert.deepEqual(STATUSES.map((s) => s.label), ['To do', 'In progress', 'Done']);
  assert.equal(INITIAL_STATUS, 'todo');
  assert.equal(statusLabel('in_progress'), 'In progress');
});

test('isAllowedStatus refuses any other value', () => {
  for (const s of ['todo', 'in_progress', 'done']) assert.equal(isAllowedStatus(s), true);
  for (const s of ['Done', 'archived', '', ' todo', null, undefined, 1, 'blocked']) assert.equal(isAllowedStatus(s), false);
});

test('messages hold every fixed message from C-001 verbatim', () => {
  assert.deepEqual(new Set(Object.values(MESSAGES)), new Set([
    'Title is required',
    'Title is too long (200 characters at most)',
    'Description is too long (5,000 characters at most)',
    'This status is not allowed',
    'This task no longer exists',
    'Something went wrong. Your change was not saved. Please try again.',
    'This Google account is not allowed to use Task Tracker Lite',
    'No tasks yet',
    'Delete this task? This cannot be undone.',
  ]));
});
