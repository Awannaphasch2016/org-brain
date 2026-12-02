// C-002: task service. Plain module; the repository is passed in (memory in unit tests, pg on the server).
// Every operation checks, in this order: task exists (NOT_FOUND), permission (FORBIDDEN),
// validation (VALIDATION), for assign the new assignee is Active (ASSIGNEE_DISABLED), then a
// conditional update on version (STALE with the current task). Refusals change nothing.
import { can } from '../domain/permissions.js';
import { messages, statusLabels, fieldMessages } from '../domain/messages.js';
import { validateTaskInput, isValidStatus, toId, toVersion } from '../domain/validation.js';
import { ok, forbidden, validation, notFound, assigneeDisabled, stale } from './result.js';

function person(summary) {
  if (!summary) return null;
  return { id: summary.id, displayName: summary.displayName, disabled: summary.status === 'disabled' };
}

export function toTaskRow(task) {
  return {
    id: task.id,
    title: task.title,
    status: task.status,
    statusLabel: statusLabels[task.status],
    assignee: person(task.assignee),
  };
}

export function toTaskDetails(actor, task) {
  return {
    ...toTaskRow(task),
    description: task.description,
    creator: person(task.creator),
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    version: task.version,
    permissions: {
      assign: can(actor, 'assignTask', task),
      changeStatus: can(actor, 'changeStatus', task),
      edit: can(actor, 'editTask', task),
      delete: can(actor, 'deleteTask', task),
    },
  };
}

const taskGone = () => notFound(messages.taskGone);

// Empty assignee field means Unassigned.
function parseAssignee(raw) {
  if (raw == null || String(raw).trim() === '') return { ok: true, value: null };
  const id = toId(raw);
  return id ? { ok: true, value: id } : { ok: false };
}

export function createTaskService(repo) {
  // Shared path for edit, assign and change status: find, permission, prepare (validation and
  // other checks inside the same transaction), conditional update.
  async function mutate(actor, rawId, rawVersion, action, prepare) {
    const id = toId(rawId);
    if (!id) return taskGone();
    return repo.withTransaction(async (tx) => {
      const task = await tx.findTask(id);
      if (!task) return taskGone();
      if (!can(actor, action, task)) return forbidden();
      const prepared = await prepare(tx, task);
      if (!prepared.ok) return prepared.result;
      const updated = await tx.updateTaskIfVersion(id, toVersion(rawVersion), prepared.changes);
      if (!updated) {
        const current = await tx.findTask(id);
        return current ? stale(messages.taskStale, toTaskDetails(actor, current)) : taskGone();
      }
      return ok(toTaskDetails(actor, updated));
    });
  }

  async function checkAssignee(tx, assigneeId) {
    if (assigneeId == null) return { ok: true };
    const account = await tx.findAccountById(assigneeId, { share: true });
    if (!account) return { ok: false, result: validation({ assigneeId: fieldMessages.assigneeUnknown }) };
    if (account.status !== 'active') return { ok: false, result: assigneeDisabled() };
    return { ok: true };
  }

  return {
    async listTasks(actor, { mine = false, status = '' } = {}) {
      if (!can(actor, 'viewTasks')) return forbidden();
      const filter = {};
      if (mine) filter.assigneeId = actor.id;
      if (status) {
        if (!isValidStatus(status)) return validation({ status: fieldMessages.statusInvalid });
        filter.status = status;
      }
      const filtered = Boolean(mine || status);
      const rows = await repo.withTransaction((tx) => tx.listTasks(filter));
      const empty = rows.length ? null : filtered ? messages.noFilterMatch : messages.noTasks;
      return ok({ tasks: rows.map(toTaskRow), filtered, empty });
    },

    async getTask(actor, rawId) {
      if (!can(actor, 'viewTasks')) return forbidden();
      const id = toId(rawId);
      if (!id) return taskGone();
      const task = await repo.withTransaction((tx) => tx.findTask(id));
      return task ? ok(toTaskDetails(actor, task)) : taskGone();
    },

    async listAssignableAccounts(actor) {
      if (!can(actor, 'createTask')) return forbidden();
      const accounts = await repo.withTransaction((tx) => tx.listActiveAccounts());
      return ok(accounts.map((a) => ({ id: a.id, displayName: a.displayName })));
    },

    async createTask(actor, { title, description, assigneeId } = {}) {
      if (!can(actor, 'createTask')) return forbidden();
      const v = validateTaskInput({ title, description });
      const a = parseAssignee(assigneeId);
      const errors = { ...(v.ok ? {} : v.errors), ...(a.ok ? {} : { assigneeId: fieldMessages.assigneeUnknown }) };
      if (Object.keys(errors).length) return validation(errors);
      return repo.withTransaction(async (tx) => {
        const check = await checkAssignee(tx, a.value);
        if (!check.ok) return check.result;
        const task = await tx.insertTask({ ...v.value, creatorId: actor.id, assigneeId: a.value });
        return ok(toTaskDetails(actor, task));
      });
    },

    editTask(actor, id, version, { title, description } = {}) {
      return mutate(actor, id, version, 'editTask', async () => {
        const v = validateTaskInput({ title, description });
        return v.ok ? { ok: true, changes: v.value } : { ok: false, result: validation(v.errors) };
      });
    },

    assignTask(actor, id, version, assigneeId) {
      return mutate(actor, id, version, 'assignTask', async (tx) => {
        const a = parseAssignee(assigneeId);
        if (!a.ok) return { ok: false, result: validation({ assigneeId: fieldMessages.assigneeUnknown }) };
        const check = await checkAssignee(tx, a.value);
        return check.ok ? { ok: true, changes: { assigneeId: a.value } } : check;
      });
    },

    changeStatus(actor, id, version, status) {
      return mutate(actor, id, version, 'changeStatus', async () =>
        isValidStatus(status)
          ? { ok: true, changes: { status } }
          : { ok: false, result: validation({ status: fieldMessages.statusInvalid }) });
    },

    // Called only after the person confirmed on the delete page (C-006). Permanent (FR-022).
    async deleteTask(actor, rawId) {
      if (!can(actor, 'deleteTask')) return forbidden();
      const id = toId(rawId);
      if (!id) return taskGone();
      const deleted = await repo.withTransaction((tx) => tx.deleteTask(id));
      return deleted ? ok({ id }) : taskGone();
    },
  };
}
