// C-001: the permission matrix of SRS 7 (FR-027, NFR-002). Pure, no I/O.
// There is deliberately no deleteAccount and no changeEmail action (FR-012, FR-011).

export const ACTIONS = Object.freeze([
  'viewTasks',
  'createTask',
  'assignTask',
  'changeStatus',
  'editTask',
  'deleteTask',
  'viewAccounts',
  'createAccount',
  'renameAccount',
  'changeRole',
  'disableAccount',
  'enableAccount',
]);

const ADMIN_ONLY = new Set([
  'deleteTask',
  'viewAccounts',
  'createAccount',
  'renameAccount',
  'changeRole',
  'disableAccount',
  'enableAccount',
]);

function sameId(a, b) {
  return a != null && b != null && String(a) === String(b);
}

export function isAdministrator(actor) {
  return actor?.role === 'administrator';
}

export function can(actor, action, task) {
  if (!actor || actor.id == null) return false;
  if (actor.status && actor.status !== 'active') return false;
  if (!ACTIONS.includes(action)) return false;
  const admin = isAdministrator(actor);
  if (ADMIN_ONLY.has(action)) return admin;
  switch (action) {
    case 'viewTasks':
    case 'createTask':
      return true;
    case 'assignTask':
    case 'changeStatus':
      if (admin) return true;
      return !!task && (sameId(task.creatorId, actor.id) || sameId(task.assigneeId, actor.id));
    case 'editTask':
      if (admin) return true;
      return !!task && sameId(task.creatorId, actor.id);
    default:
      return false;
  }
}
