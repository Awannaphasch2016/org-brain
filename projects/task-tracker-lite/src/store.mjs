// C-005 Task store (ISS-001). FR-011, NFR-002.
// Durable server-side storage for team member references and tasks.
// Reachable only through I-006 by the server modules for C-003 and C-004.
// It has no HTTP surface of its own and is never served to the browser.
// The data store product is deferred (DF-002); this implementation keeps a
// JSON document on local disk and replaces it atomically on every write.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const STATUSES = Object.freeze(['To Do', 'In Progress', 'Done']);
export const DEFAULT_STATUS = 'To Do';

export class StoreError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function emptyState() {
  return { version: 1, members: {}, tasks: {} };
}

function copy(value) {
  return value == null ? value : structuredClone(value);
}

export function createStore({ file, now = () => new Date().toISOString(), newId = () => crypto.randomUUID() } = {}) {
  if (!file) throw new StoreError('config', 'store file path is required');

  let state = emptyState();
  if (fs.existsSync(file)) {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    state = { ...emptyState(), ...parsed };
  }

  function persist() {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    const fd = fs.openSync(tmp, 'w');
    try {
      fs.writeSync(fd, JSON.stringify(state, null, 2));
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmp, file);
  }

  function requireMember(id, field) {
    if (typeof id !== 'string' || !state.members[id]) {
      throw new StoreError('invalid', `${field} must reference a known team member`);
    }
  }

  function checkStatus(status) {
    if (!STATUSES.includes(status)) {
      throw new StoreError('invalid', `status must be one of ${STATUSES.join(', ')}`);
    }
  }

  return {
    // Team member references: only id and display name. Never a password.
    upsertMember({ id, displayName }) {
      if (typeof id !== 'string' || id.length === 0) throw new StoreError('invalid', 'member id is required');
      const name = typeof displayName === 'string' && displayName.length > 0 ? displayName : id;
      state.members[id] = { id, displayName: name };
      persist();
      return copy(state.members[id]);
    },

    getMember(id) {
      return copy(state.members[id] ?? null);
    },

    listMembers() {
      return Object.values(state.members).map(copy);
    },

    insertTask({ title, description = '', creator_id, assignee_id = null, status = DEFAULT_STATUS }) {
      if (typeof title !== 'string' || title.trim().length === 0) throw new StoreError('invalid', 'title is required');
      if (typeof description !== 'string') throw new StoreError('invalid', 'description must be text');
      requireMember(creator_id, 'creator_id');
      if (assignee_id !== null) requireMember(assignee_id, 'assignee_id');
      checkStatus(status);
      const ts = now();
      const task = {
        id: newId(),
        title,
        description,
        creator_id,
        assignee_id,
        status,
        created_at: ts,
        updated_at: ts,
      };
      state.tasks[task.id] = task;
      persist();
      return copy(task);
    },

    getTask(id) {
      return copy(state.tasks[id] ?? null);
    },

    // I-006 query for C-004 (ISS-006, FR-009, FR-010): only tasks where the
    // member is the creator or the assignee are read out of the store.
    findTasksVisibleTo(memberId) {
      if (typeof memberId !== 'string' || memberId.length === 0) return [];
      return Object.values(state.tasks)
        .filter((t) => t.creator_id === memberId || t.assignee_id === memberId)
        .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0))
        .map(copy);
    },

    // Only assignee_id and status may change. creator_id, title and
    // description are fixed after creation (architecture Data, G-102).
    updateTask(id, changes) {
      const task = state.tasks[id];
      if (!task) throw new StoreError('not_found', 'task not found');
      const next = { ...task };
      for (const [key, value] of Object.entries(changes)) {
        if (key === 'assignee_id') {
          if (value !== null) requireMember(value, 'assignee_id');
          next.assignee_id = value;
        } else if (key === 'status') {
          checkStatus(value);
          next.status = value;
        } else {
          throw new StoreError('invalid', `${key} cannot be changed`);
        }
      }
      next.updated_at = now();
      state.tasks[id] = next;
      persist();
      return copy(next);
    },
  };
}
