// C-006: how a service result and stored values are shown (architecture result table). Pure, no I/O.
import { messages, statusLabels } from '../domain/messages.js';
import { isValidStatus } from '../domain/validation.js';

export const NOTICES = Object.freeze({
  'task-gone': { kind: 'error', text: messages.taskGone },
  'task-deleted': { kind: 'ok', text: 'The task was deleted' },
});

// The state a form shows after a refused submission. ok results never reach here: the action
// redirects. NOT_FOUND for a task is a redirect to /tasks?notice=task-gone, also in the action.
export function formStateFrom(result, entered, { currentToValues } = {}) {
  const stamp = Date.now();
  switch (result.code) {
    case 'VALIDATION':
      return { stamp, kind: 'validation', message: null, errors: result.errors ?? {}, values: entered };
    case 'FORBIDDEN':
    case 'ASSIGNEE_DISABLED':
    case 'LAST_ADMIN':
      return { stamp, kind: 'refusal', message: result.message, errors: {}, values: entered };
    case 'STALE':
      return {
        stamp,
        kind: 'stale',
        message: result.message,
        errors: {},
        values: result.current && currentToValues ? currentToValues(result.current) : entered,
        version: result.current?.version,
        current: result.current ?? null,
      };
    default:
      return { stamp, kind: 'refusal', message: result.message ?? messages.notAllowed, errors: {}, values: entered };
  }
}

export function taskValues(task) {
  return {
    title: task.title,
    description: task.description,
    assigneeId: task.assignee ? String(task.assignee.id) : '',
    status: task.status,
  };
}

export function accountValues(account) {
  return { displayName: account.displayName, role: account.role, email: account.email };
}

// /tasks?mine=1&status=... ; anything else is ignored.
export function parseTaskFilters(params = {}) {
  const mine = params.mine === '1';
  const status = isValidStatus(params.status) ? params.status : '';
  return { mine, status };
}

export function assigneeLabel(assignee) {
  if (!assignee) return messages.unassigned;
  return assignee.disabled ? `${assignee.displayName} ${messages.disabledMarker}` : assignee.displayName;
}

export function personLabel(person) {
  if (!person) return '';
  return person.disabled ? `${person.displayName} ${messages.disabledMarker}` : person.displayName;
}

export function statusLabel(status) {
  return statusLabels[status] ?? status;
}

// "2026-12-01 09:05 UTC": the same text on the server and in every browser.
export function formatTime(value) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

export function isoTime(value) {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

// Attributes that tie a control to its hint and error message (WCAG 3.3.1, 1.3.1).
export function describedBy(id, { hint = false, errors = {}, field } = {}) {
  const ids = [];
  if (hint) ids.push(`${id}-hint`);
  if (errors[field]) ids.push(`${id}-error`);
  const attrs = {};
  if (ids.length) attrs['aria-describedby'] = ids.join(' ');
  if (errors[field]) attrs['aria-invalid'] = 'true';
  return attrs;
}

export function formText(formData, name) {
  const v = formData?.get?.(name);
  return typeof v === 'string' ? v : '';
}
