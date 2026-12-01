'use client';
// C-006: create and edit task form (FR-014, FR-015, FR-021). Works without client JavaScript:
// the server action re-renders the page with the returned state.
import { useActionState } from 'react';
import { createTaskAction, editTaskAction } from '../app/actions/tasks.js';
import { describedBy } from '../lib/ui/presenter.js';
import FormMessage from './FormMessage.js';

export default function TaskForm({ mode, task = null, assignees = [] }) {
  const [state, formAction, pending] = useActionState(mode === 'create' ? createTaskAction : editTaskAction, null);
  const values = state?.values ?? {
    title: task?.title ?? '',
    description: task?.description ?? '',
    assigneeId: '',
  };
  const errors = state?.errors ?? {};
  const version = state?.version ?? task?.version ?? '';

  return (
    <form action={formAction} key={state?.stamp ?? 'initial'} className="stack" noValidate>
      <FormMessage state={state} subject="The task" />
      {mode === 'edit' && (
        <>
          <input type="hidden" name="id" defaultValue={task.id} />
          <input type="hidden" name="version" defaultValue={version} />
        </>
      )}
      <div className="field">
        <label htmlFor="task-title">Title</label>
        <p id="task-title-hint" className="hint">Required. 1 to 200 characters.</p>
        <input
          id="task-title"
          name="title"
          type="text"
          defaultValue={values.title}
          {...describedBy('task-title', { hint: true, errors, field: 'title' })}
        />
        {errors.title && <p id="task-title-error" className="field-error">{errors.title}</p>}
      </div>
      <div className="field">
        <label htmlFor="task-description">Description</label>
        <p id="task-description-hint" className="hint">Optional. Up to 5000 characters.</p>
        <textarea
          id="task-description"
          name="description"
          defaultValue={values.description}
          {...describedBy('task-description', { hint: true, errors, field: 'description' })}
        />
        {errors.description && <p id="task-description-error" className="field-error">{errors.description}</p>}
      </div>
      {mode === 'create' && (
        <div className="field">
          <label htmlFor="task-assignee">Assignee</label>
          <select
            id="task-assignee"
            name="assigneeId"
            defaultValue={values.assigneeId ?? ''}
            {...describedBy('task-assignee', { errors, field: 'assigneeId' })}
          >
            <option value="">Unassigned</option>
            {assignees.map((a) => (
              <option key={a.id} value={String(a.id)}>{a.displayName}</option>
            ))}
          </select>
          {errors.assigneeId && <p id="task-assignee-error" className="field-error">{errors.assigneeId}</p>}
        </div>
      )}
      <div className="actions">
        <button type="submit" disabled={pending}>{mode === 'create' ? 'Create task' : 'Save changes'}</button>
        <a href={mode === 'create' ? '/tasks' : `/tasks/${task.id}`}>Cancel</a>
      </div>
    </form>
  );
}
