'use client';
// C-006: the assign, status and delete forms of a task (FR-015, FR-020, FR-022).
import { useActionState } from 'react';
import { assignTaskAction, changeStatusAction, deleteTaskAction } from '../app/actions/tasks.js';
import { assigneeLabel, describedBy } from '../lib/ui/presenter.js';
import FormMessage from './FormMessage.js';

function CurrentVersion({ state }) {
  if (state?.kind !== 'stale' || !state.current) return null;
  const c = state.current;
  return (
    <p className="notice">
      Current version: title “{c.title}”, assignee {assigneeLabel(c.assignee)}, status {c.statusLabel}.
    </p>
  );
}

export function AssignForm({ taskId, version, assigneeId, assignees }) {
  const [state, formAction, pending] = useActionState(assignTaskAction, null);
  const selected = state?.values?.assigneeId ?? assigneeId ?? '';
  const errors = state?.errors ?? {};
  return (
    <form action={formAction} key={state?.stamp ?? 'initial'} className="stack panel" aria-labelledby="assign-heading">
      <h2 id="assign-heading">Change assignee</h2>
      <FormMessage state={state} subject="The assignee" />
      <CurrentVersion state={state} />
      <input type="hidden" name="id" defaultValue={taskId} />
      <input type="hidden" name="version" defaultValue={state?.version ?? version} />
      <div className="field">
        <label htmlFor="assign-assignee">Assignee</label>
        <select id="assign-assignee" name="assigneeId" defaultValue={selected} {...describedBy('assign-assignee', { errors, field: 'assigneeId' })}>
          <option value="">Unassigned</option>
          {assignees.map((a) => (
            <option key={a.id} value={String(a.id)}>{a.displayName}</option>
          ))}
        </select>
        {errors.assigneeId && <p id="assign-assignee-error" className="field-error">{errors.assigneeId}</p>}
      </div>
      <button type="submit" disabled={pending}>Save assignee</button>
    </form>
  );
}

export function StatusForm({ taskId, version, status }) {
  const [state, formAction, pending] = useActionState(changeStatusAction, null);
  const selected = state?.values?.status ?? status;
  const errors = state?.errors ?? {};
  return (
    <form action={formAction} key={state?.stamp ?? 'initial'} className="stack panel" aria-labelledby="status-heading">
      <h2 id="status-heading">Change status</h2>
      <FormMessage state={state} subject="The status" />
      <CurrentVersion state={state} />
      <input type="hidden" name="id" defaultValue={taskId} />
      <input type="hidden" name="version" defaultValue={state?.version ?? version} />
      <div className="field">
        <label htmlFor="status-select">New status</label>
        <select id="status-select" name="status" defaultValue={selected} {...describedBy('status-select', { errors, field: 'status' })}>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
        {errors.status && <p id="status-select-error" className="field-error">{errors.status}</p>}
      </div>
      <button type="submit" disabled={pending}>Save status</button>
    </form>
  );
}

export function DeleteForm({ taskId }) {
  const [state, formAction, pending] = useActionState(deleteTaskAction, null);
  return (
    <form action={formAction} className="stack">
      <FormMessage state={state} />
      <input type="hidden" name="id" defaultValue={taskId} />
      <div className="actions">
        <button type="submit" className="danger" disabled={pending}>Delete</button>
        <a href={`/tasks/${taskId}`}>Cancel</a>
      </div>
    </form>
  );
}
