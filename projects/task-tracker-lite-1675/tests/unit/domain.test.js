// ISS-002: validation, permission matrix and messages (FR-001, FR-011, FR-014, FR-015, FR-020, FR-021, FR-027, NFR-002).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTaskInput,
  validateAccountInput,
  isValidStatus,
  toId,
} from '../../src/lib/domain/validation.js';
import { can, ACTIONS } from '../../src/lib/domain/permissions.js';
import { messages, fieldMessages } from '../../src/lib/domain/messages.js';

describe('validateTaskInput (FR-014, FR-021)', () => {
  test('accepts a title of 1 and of 200 characters and trims it', () => {
    assert.deepEqual(validateTaskInput({ title: 'a' }), { ok: true, value: { title: 'a', description: '' } });
    const r = validateTaskInput({ title: `  ${'x'.repeat(200)}  `, description: 'd' });
    assert.equal(r.ok, true);
    assert.equal(r.value.title.length, 200);
  });
  test('refuses an empty title, a spaces-only title and a 201-character title, naming the rule', () => {
    for (const title of ['', '     ', undefined]) {
      const r = validateTaskInput({ title });
      assert.equal(r.ok, false);
      assert.equal(r.errors.title, fieldMessages.titleRequired);
    }
    const r = validateTaskInput({ title: 'x'.repeat(201) });
    assert.equal(r.ok, false);
    assert.equal(r.errors.title, fieldMessages.titleTooLong);
    assert.match(r.errors.title, /200 characters/);
  });
  test('accepts no description and one of 5000 characters; refuses 5001', () => {
    assert.equal(validateTaskInput({ title: 't' }).ok, true);
    assert.equal(validateTaskInput({ title: 't', description: 'd'.repeat(5000) }).ok, true);
    const r = validateTaskInput({ title: 't', description: 'd'.repeat(5001) });
    assert.equal(r.ok, false);
    assert.equal(r.errors.description, fieldMessages.descriptionTooLong);
    assert.match(r.errors.description, /5000 characters/);
    assert.equal(r.errors.title, undefined);
  });
});

describe('validateAccountInput (FR-001, FR-011)', () => {
  const good = { email: 'member3@example.test', displayName: 'Member Three', role: 'member' };
  test('accepts a valid account and lower-cases and trims the email', () => {
    const r = validateAccountInput({ ...good, email: '  Member3@Example.TEST ' });
    assert.deepEqual(r, { ok: true, value: { email: 'member3@example.test', displayName: 'Member Three', role: 'member' } });
  });
  test('accepts display names of 1 and 100 characters after trimming', () => {
    assert.equal(validateAccountInput({ ...good, displayName: ' A ' }).value.displayName, 'A');
    assert.equal(validateAccountInput({ ...good, displayName: 'n'.repeat(100) }).ok, true);
  });
  test('refuses an empty, spaces-only or 101-character display name, naming the rule', () => {
    for (const displayName of ['', '   ']) {
      assert.equal(validateAccountInput({ ...good, displayName }).errors.displayName, fieldMessages.displayNameRequired);
    }
    const r = validateAccountInput({ ...good, displayName: 'n'.repeat(101) });
    assert.equal(r.errors.displayName, fieldMessages.displayNameTooLong);
    assert.match(r.errors.displayName, /1 to 100 characters/);
  });
  test('refuses an empty or invalid email', () => {
    assert.equal(validateAccountInput({ ...good, email: '' }).errors.email, fieldMessages.emailRequired);
    for (const email of ['not-an-email', 'a@b', 'a b@example.test', '@example.test', 'a@@example.test', 'a@example.']) {
      assert.equal(validateAccountInput({ ...good, email }).errors.email, fieldMessages.emailInvalid, email);
    }
  });
  test('accepts only the roles Member and Administrator', () => {
    assert.equal(validateAccountInput({ ...good, role: 'administrator' }).ok, true);
    for (const role of ['', 'admin', 'owner', undefined]) {
      assert.equal(validateAccountInput({ ...good, role }).errors.role, fieldMessages.roleInvalid);
    }
  });
});

describe('isValidStatus (FR-020)', () => {
  test('accepts only the three statuses', () => {
    for (const s of ['todo', 'in_progress', 'done']) assert.equal(isValidStatus(s), true);
    for (const s of ['', 'Done', 'blocked', 'in progress', undefined, null]) assert.equal(isValidStatus(s), false);
  });
});

describe('can() follows the SRS 7 permission matrix (FR-027, NFR-002)', () => {
  const member = { id: 10, role: 'member', status: 'active' };
  const admin = { id: 20, role: 'administrator', status: 'active' };
  const relations = {
    creator: { creatorId: 10, assigneeId: 99 },
    assignee: { creatorId: 99, assigneeId: 10 },
    both: { creatorId: 10, assigneeId: 10 },
    neither: { creatorId: 98, assigneeId: 99 },
    unassignedNeither: { creatorId: 98, assigneeId: null },
  };
  // Expected answer for a Member, per action and relation to the task.
  const memberExpected = {
    viewTasks: { creator: true, assignee: true, both: true, neither: true, unassignedNeither: true },
    createTask: { creator: true, assignee: true, both: true, neither: true, unassignedNeither: true },
    assignTask: { creator: true, assignee: true, both: true, neither: false, unassignedNeither: false },
    changeStatus: { creator: true, assignee: true, both: true, neither: false, unassignedNeither: false },
    editTask: { creator: true, assignee: false, both: true, neither: false, unassignedNeither: false },
    deleteTask: { creator: false, assignee: false, both: false, neither: false, unassignedNeither: false },
  };
  const adminOnly = ['viewAccounts', 'createAccount', 'renameAccount', 'changeRole', 'disableAccount', 'enableAccount'];

  test('Member answers for every task action and relation', () => {
    for (const [action, byRel] of Object.entries(memberExpected)) {
      for (const [rel, expected] of Object.entries(byRel)) {
        const task = relations[rel];
        assert.equal(can(member, action, { ...task, creatorId: task.creatorId === 10 ? member.id : task.creatorId }), expected, `${action} ${rel}`);
      }
    }
  });
  test('Administrator may do every task action on any task', () => {
    for (const action of Object.keys(memberExpected)) {
      for (const task of Object.values(relations)) assert.equal(can(admin, action, task), true, action);
    }
  });
  test('account actions are for Administrators only', () => {
    for (const action of adminOnly) {
      assert.equal(can(admin, action), true, action);
      assert.equal(can(member, action), false, action);
    }
  });
  test('ids compare as text and as numbers alike', () => {
    assert.equal(can({ id: '10', role: 'member' }, 'editTask', { creatorId: 10 }), true);
  });
  test('there is no deleteAccount or changeEmail action, and unknown actions are refused', () => {
    assert.equal(ACTIONS.includes('deleteAccount'), false);
    assert.equal(ACTIONS.includes('changeEmail'), false);
    assert.equal(can(admin, 'deleteAccount'), false);
    assert.equal(can(admin, 'changeEmail'), false);
    assert.equal(can(admin, 'anything'), false);
  });
  test('no actor or a Disabled actor may do nothing', () => {
    assert.equal(can(null, 'viewTasks'), false);
    assert.equal(can({ ...admin, status: 'disabled' }, 'viewTasks'), false);
  });
  test('the action list is exactly the matrix', () => {
    assert.deepEqual([...ACTIONS].sort(), [...Object.keys(memberExpected), ...adminOnly].sort());
  });
});

describe('messages hold the exact SRS texts', () => {
  test('refusal and list texts', () => {
    assert.equal(messages.noAccess, 'You do not have access');
    assert.equal(messages.notAllowed, 'You are not allowed to do this');
    assert.equal(messages.assigneeDisabled, "This person's account is disabled");
    assert.equal(messages.lastAdmin, 'There must be at least one active Administrator');
    assert.equal(messages.taskStale, 'This task was changed by someone else');
    assert.equal(messages.accountStale, 'This account was changed by someone else');
    assert.equal(messages.taskGone, 'This task no longer exists');
    assert.equal(messages.noTasks, 'No tasks yet');
    assert.equal(messages.noFilterMatch, 'No tasks match this filter');
    assert.equal(messages.disabledMarker, '(disabled)');
    assert.equal(messages.unassigned, 'Unassigned');
  });
});

describe('toId', () => {
  test('accepts positive integers only', () => {
    assert.equal(toId('12'), 12);
    assert.equal(toId(3), 3);
    for (const v of ['', '0', '-1', '1.5', 'abc', '01', null, undefined, 0]) assert.equal(toId(v), null, String(v));
  });
});
