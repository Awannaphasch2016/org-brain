// Request handlers behind the Next.js server actions and pages (I-03 to I-06).
// Every handler that reads or writes tasks starts with the access guard.
// Results are plain objects: { redirect } | { notFound: true } | page data | form state.
import { guarded, HOME_PATH } from './guard.js';

/** Reads one form field from FormData or a plain object. */
export function field(form, name) {
  const value = typeof form?.get === 'function' ? form.get(name) : form?.[name];
  return typeof value === 'string' ? value : '';
}

export function createTaskHandlers({ auth, tasks }) {
  return {
    /** GET / */
    listTasks(cookies) {
      return guarded(auth, cookies, async () => ({ tasks: await tasks.list() }));
    },

    /** GET /tasks/new */
    newTaskPage(cookies) {
      return guarded(auth, cookies, async () => ({}));
    },

    /** GET /tasks/[id] */
    taskDetail(cookies, id) {
      return guarded(auth, cookies, async () => {
        const task = await tasks.detail(id);
        return task ? { task } : { notFound: true };
      });
    },

    /** Create-task server action (POST). */
    createTask(cookies, form) {
      return guarded(auth, cookies, async () => {
        const r = await tasks.create({ title: field(form, 'title'), description: field(form, 'description') });
        if (r.ok) return { redirect: HOME_PATH };
        return { fieldErrors: r.fieldErrors ?? {}, formError: r.saveError ?? null, values: r.values };
      });
    },

    /** Change-status server action (POST). */
    changeStatus(cookies, form) {
      return guarded(auth, cookies, async () => {
        const status = field(form, 'status');
        const r = await tasks.changeStatus(field(form, 'id'), status);
        if (r.ok) return { saved: true, changed: r.changed, status: r.status, formError: null };
        if (r.notFound) return { notFound: true };
        return { saved: false, status, formError: r.fieldError ?? r.saveError };
      });
    },
  };
}
