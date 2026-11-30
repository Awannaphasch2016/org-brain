// Task service (C-004). Server-side validation is authoritative. There is no path that
// edits a title or description and no path that deletes a task.
import { isStatus } from './status.js';

export const TITLE_MAX = 200;
export const DESCRIPTION_MAX = 2000;

export const MESSAGES = Object.freeze({
  titleLength: `Enter a title of 1 to ${TITLE_MAX} characters.`,
  descriptionLength: `The description can have at most ${DESCRIPTION_MAX} characters.`,
  statusInvalid: 'Choose To do, In progress or Done.',
  saveFailed: 'Could not save. Please try again.',
});

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Length in characters (Unicode code points), the same count as Postgres char_length. */
export function charCount(text) {
  return [...text].length;
}

export function isTaskId(id) {
  return typeof id === 'string' && UUID_RE.test(id);
}

/**
 * Checks a new task. Returns the values as typed (to show again) plus the values to store,
 * and an error per failing field.
 */
export function validateNewTask(input = {}) {
  const typedTitle = typeof input.title === 'string' ? input.title : '';
  const typedDescription = typeof input.description === 'string' ? input.description : '';
  const title = typedTitle.trim();
  // Browsers send textarea line breaks as CRLF; count and store each line break once.
  const description = typedDescription.replace(/\r\n/g, '\n');

  const errors = {};
  const titleLength = charCount(title);
  if (titleLength < 1 || titleLength > TITLE_MAX) errors.title = MESSAGES.titleLength;
  if (charCount(description) > DESCRIPTION_MAX) errors.description = MESSAGES.descriptionLength;

  return {
    values: { title: typedTitle, description: typedDescription },
    clean: { title, description: description.trim() === '' ? null : description },
    errors,
  };
}

export function createTaskService(data) {
  return {
    /** Create (FR-008 to FR-010, FR-019): one INSERT, status todo and created_at now() by default. */
    async create(input) {
      const { values, clean, errors } = validateNewTask(input);
      if (Object.keys(errors).length > 0) return { ok: false, fieldErrors: errors, values };
      try {
        const task = await data.insertTask(clean.title, clean.description);
        return { ok: true, task };
      } catch {
        return { ok: false, saveError: MESSAGES.saveFailed, values };
      }
    },

    /** Every task, newest first (FR-011). */
    async list() {
      return data.listTasks();
    },

    /** One task by id, or null when there is no such task (FR-013). */
    async detail(id) {
      if (!isTaskId(id)) return null;
      return data.getTask(id);
    },

    /**
     * Change status (FR-014 to FR-017, FR-019). Only the three statuses are accepted; any
     * status may move to either other one. The same status writes nothing. A change is one
     * unconditional UPDATE with no version check, so the last save wins.
     */
    async changeStatus(id, status) {
      if (!isStatus(status)) return { ok: false, fieldError: MESSAGES.statusInvalid };
      if (!isTaskId(id)) return { ok: false, notFound: true };
      try {
        const current = await data.getTask(id);
        if (!current) return { ok: false, notFound: true };
        if (current.status === status) return { ok: true, status, changed: false };
        const updated = await data.updateTaskStatus(id, status);
        if (updated === 0) return { ok: false, notFound: true };
        return { ok: true, status, changed: true };
      } catch {
        return { ok: false, saveError: MESSAGES.saveFailed, status };
      }
    },
  };
}
