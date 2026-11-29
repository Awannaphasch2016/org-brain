// C-004 Task query service (ISS-006). FR-009, FR-010.
// The visibility filter runs in the store query, keyed on the session
// identity, so tasks the requester neither created nor is assigned to are
// never read into the response.

import { presentTask } from './present.mjs';

export function createTaskQueries(store) {
  return {
    listMyTasks(member) {
      if (!member || typeof member.id !== 'string') return [];
      return store.findTasksVisibleTo(member.id).map((t) => presentTask(store, t));
    },
  };
}
