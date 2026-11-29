// C-003 Task command service. FR-002 to FR-008.
// Every command takes the requester identity from the session (C-002) and
// checks permissions against the stored task, never client-supplied values.

import { StoreError, STATUSES } from './store.mjs';
import { presentTask } from './present.mjs';

export class CommandError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function fromStoreError(err) {
  if (err instanceof StoreError) {
    if (err.code === 'not_found') return new CommandError(404, 'not_found', err.message);
    return new CommandError(400, 'invalid', err.message);
  }
  return err;
}

export function createTaskCommands(store) {
  function requireMember(member) {
    if (!member || typeof member.id !== 'string') throw new CommandError(401, 'not_signed_in', 'sign in required');
  }

  // Loads the stored task for a permission check. A task the requester can
  // neither see nor act on is reported as not found, so its existence is not
  // disclosed (FR-010).
  function loadTask(member, taskId) {
    const task = typeof taskId === 'string' ? store.getTask(taskId) : null;
    if (!task || (task.creator_id !== member.id && task.assignee_id !== member.id)) {
      throw new CommandError(404, 'not_found', 'task not found');
    }
    return task;
  }

  return {
    // Records the minimal team member reference after a successful sign-in.
    registerMember(member) {
      return store.upsertMember({ id: member.id, displayName: member.displayName });
    },

    // ISS-003: FR-002, FR-003, FR-004. Creator comes from the session; status
    // always starts as To Do. Any creator_id or status in the input is ignored.
    createTask(member, input) {
      requireMember(member);
      const { title, description = '', assignee_id = null } = input ?? {};
      if (typeof title !== 'string' || title.trim().length === 0) {
        throw new CommandError(400, 'invalid', 'title is required');
      }
      if (typeof description !== 'string') throw new CommandError(400, 'invalid', 'description must be text');
      const assignee = assignee_id === '' || assignee_id === undefined ? null : assignee_id;
      if (assignee !== null && (typeof assignee !== 'string' || !store.getMember(assignee))) {
        throw new CommandError(400, 'invalid', 'assignee must be a team member');
      }
      if (!store.getMember(member.id)) store.upsertMember(member);
      try {
        const task = store.insertTask({ title: title.trim(), description, creator_id: member.id, assignee_id: assignee });
        return presentTask(store, task);
      } catch (err) {
        throw fromStoreError(err);
      }
    },

    // ISS-004: FR-005, FR-006. Only the stored task's creator, as identified
    // by the session, may assign or reassign. A task has one assignee at most.
    assignTask(member, taskId, input) {
      requireMember(member);
      const task = loadTask(member, taskId);
      if (task.creator_id !== member.id) {
        throw new CommandError(403, 'forbidden', 'only the task creator can assign or reassign this task');
      }
      const assigneeId = input?.assignee_id;
      if (typeof assigneeId !== 'string' || !store.getMember(assigneeId)) {
        throw new CommandError(400, 'invalid', 'assignee must be a team member');
      }
      try {
        return presentTask(store, store.updateTask(task.id, { assignee_id: assigneeId }));
      } catch (err) {
        throw fromStoreError(err);
      }
    },

    // ISS-005: FR-007, FR-008. Only the stored task's creator or assignee, as
    // identified by the session, may change status, and only to an allowed value.
    changeStatus(member, taskId, input) {
      requireMember(member);
      const task = loadTask(member, taskId);
      if (task.creator_id !== member.id && task.assignee_id !== member.id) {
        throw new CommandError(403, 'forbidden', 'only the creator or the assignee can change this task status');
      }
      const status = input?.status;
      if (!STATUSES.includes(status)) {
        throw new CommandError(400, 'invalid', `status must be one of ${STATUSES.join(', ')}`);
      }
      try {
        return presentTask(store, store.updateTask(task.id, { status }));
      } catch (err) {
        throw fromStoreError(err);
      }
    },

    // I-005: team members who can be chosen as assignee, with only identifier
    // and display name.
    listAssignableMembers(member) {
      requireMember(member);
      return store
        .listMembers()
        .map((m) => ({ id: m.id, displayName: m.displayName }))
        .sort((a, b) => a.displayName.localeCompare(b.displayName));
    },
  };
}
