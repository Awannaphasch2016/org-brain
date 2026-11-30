// The three task statuses (FR-014). Stored values and the labels the user sees.
export const STATUSES = Object.freeze(['todo', 'in_progress', 'done']);

export const STATUS_LABELS = Object.freeze({
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
});

export function isStatus(value) {
  return typeof value === 'string' && STATUSES.includes(value);
}

export function statusLabel(value) {
  return STATUS_LABELS[value] ?? '';
}
