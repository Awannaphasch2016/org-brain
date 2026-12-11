// C-002 Task service (FR-001, FR-004, FR-008, FR-010, FR-011, FR-012, FR-013, FR-022, FR-023).
// Every function returns a typed outcome { kind, ... } and never throws:
//   ok, invalid, invalid_status, not_found, error.
// Each change is exactly one store call: nothing is retried, so nothing changes on failure.
// Edits and status changes are plain overwrites (the change saved last wins, FR-013).
import { validateTaskInput, isAllowedStatus, INITIAL_STATUS } from './task-rules.mjs';
import { isUuid } from './ids.mjs';
import { logEvent, errorFields } from './log.mjs';

function submitted(input) {
  const text = (v) => (typeof v === 'string' ? v : v === undefined || v === null ? '' : String(v));
  return { title: text(input?.title), description: text(input?.description) };
}

function failure(operation, error, log, extra = {}) {
  try {
    log({ event: 'server_error', operation, ...errorFields(error) });
  } catch {
    // logging must never turn an outcome into a throw
  }
  return { kind: 'error', ...extra };
}

export async function createTask(store, input, { log = logEvent } = {}) {
  const values = submitted(input);
  try {
    const v = validateTaskInput(values);
    if (!v.ok) return { kind: 'invalid', values, errors: v.errors };
    const task = await store.insert({ title: v.values.title, description: v.values.description, status: INITIAL_STATUS });
    return { kind: 'ok', task };
  } catch (error) {
    return failure('createTask', error, log, { values });
  }
}

export async function listTasks(store, { log = logEvent } = {}) {
  try {
    return { kind: 'ok', tasks: await store.list() };
  } catch (error) {
    return failure('listTasks', error, log);
  }
}

export async function getTask(store, id, { log = logEvent } = {}) {
  if (!isUuid(id)) return { kind: 'not_found' };
  try {
    const task = await store.get(id);
    return task ? { kind: 'ok', task } : { kind: 'not_found' };
  } catch (error) {
    return failure('getTask', error, log);
  }
}

export async function editTask(store, id, input, { log = logEvent } = {}) {
  const values = submitted(input);
  if (!isUuid(id)) return { kind: 'not_found' };
  try {
    const v = validateTaskInput(values);
    if (!v.ok) return { kind: 'invalid', values, errors: v.errors };
    const task = await store.update(id, { title: v.values.title, description: v.values.description });
    return task ? { kind: 'ok', task } : { kind: 'not_found' };
  } catch (error) {
    return failure('editTask', error, log, { values });
  }
}

export async function setStatus(store, id, status, { log = logEvent } = {}) {
  if (!isUuid(id)) return { kind: 'not_found' };
  if (!isAllowedStatus(status)) return { kind: 'invalid_status' };
  try {
    const task = await store.updateStatus(id, status);
    return task ? { kind: 'ok', task } : { kind: 'not_found' };
  } catch (error) {
    return failure('setStatus', error, log);
  }
}

export async function deleteTask(store, id, { log = logEvent } = {}) {
  if (!isUuid(id)) return { kind: 'not_found' };
  try {
    return (await store.remove(id)) ? { kind: 'ok' } : { kind: 'not_found' };
  } catch (error) {
    return failure('deleteTask', error, log);
  }
}
