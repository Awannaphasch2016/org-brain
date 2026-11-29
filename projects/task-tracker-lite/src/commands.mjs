// C-003 Task command service. FR-002 to FR-008.
// Every command takes the requester identity from the session (C-002) and
// checks permissions against the stored task, never client-supplied values.

import { StoreError } from './store.mjs';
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
  };
}
