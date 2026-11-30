// View helpers shared by the task pages (C-001). Plain functions, so the tests can check
// exactly what the pages show.
import { STATUSES, statusLabel } from '../tasks/status.js';

export const EMPTY_LIST_TEXT = 'No tasks yet';
export const NEW_TASK_PATH = '/tasks/new';

/** Exactly the three statuses, in order, with their labels (FR-014). */
export const STATUS_OPTIONS = Object.freeze(STATUSES.map((value) => Object.freeze({ value, label: statusLabel(value) })));

export function taskPath(id) {
  return `/tasks/${encodeURIComponent(id)}`;
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

/** Creation date and time as shown on the detail page, e.g. "30 Nov 2026, 09:00 UTC". */
export function formatCreatedAt(date) {
  return `${DATE_FORMAT.format(new Date(date))} UTC`;
}

/** The task list (FR-011, FR-012): newest first as given by the service, or the empty state. */
export function listView(tasks) {
  if (!tasks || tasks.length === 0) return { empty: true, emptyText: EMPTY_LIST_TEXT, createHref: NEW_TASK_PATH, items: [] };
  return {
    empty: false,
    createHref: NEW_TASK_PATH,
    items: tasks.map((t) => ({ id: t.id, title: t.title, statusLabel: statusLabel(t.status), href: taskPath(t.id) })),
  };
}

/** The task detail (FR-013). */
export function detailView(task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    statusLabel: statusLabel(task.status),
    createdAtIso: new Date(task.createdAt).toISOString(),
    createdAtText: formatCreatedAt(task.createdAt),
  };
}
