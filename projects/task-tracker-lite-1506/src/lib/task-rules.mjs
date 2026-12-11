// C-001 Task rules (FR-002, FR-003, FR-005, FR-009). Plain module, no imports beyond lib/.
import { MESSAGES } from './messages.mjs';

export const TITLE_MAX = 200;
export const DESCRIPTION_MAX = 5000;

export const STATUSES = Object.freeze([
  Object.freeze({ value: 'todo', label: 'To do' }),
  Object.freeze({ value: 'in_progress', label: 'In progress' }),
  Object.freeze({ value: 'done', label: 'Done' }),
]);

export const INITIAL_STATUS = 'todo';

// Length in Unicode code points; matches Postgres char_length.
export function codePointLength(s) {
  return [...s].length;
}

function asText(value) {
  return typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value);
}

export function validateTaskInput({ title, description } = {}) {
  const t = asText(title).trim();
  const d = asText(description);
  const errors = {};
  const titleLength = codePointLength(t);
  if (titleLength === 0) errors.title = MESSAGES.titleRequired;
  else if (titleLength > TITLE_MAX) errors.title = MESSAGES.titleTooLong;
  if (codePointLength(d) > DESCRIPTION_MAX) errors.description = MESSAGES.descriptionTooLong;
  return { ok: Object.keys(errors).length === 0, values: { title: t, description: d }, errors };
}

export function isAllowedStatus(s) {
  return typeof s === 'string' && STATUSES.some((x) => x.value === s);
}

export function statusLabel(s) {
  return STATUSES.find((x) => x.value === s)?.label ?? '';
}
