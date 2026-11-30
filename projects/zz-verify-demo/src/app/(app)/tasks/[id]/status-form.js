'use client';
import { useActionState, useState } from 'react';
import { changeStatusAction } from '../../../actions.js';
import { STATUS_OPTIONS } from '../../../../lib/ui/view.js';
import { statusLabel } from '../../../../lib/tasks/status.js';

// Status control (I-06): exactly the three statuses. The selection is controlled, so it stays
// on screen after a failed save, which is not shown as saved (FR-019).
export default function StatusForm({ id, status }) {
  const [state, formAction, pending] = useActionState(changeStatusAction, {
    saved: false,
    status,
    formError: null,
  });
  const [selected, setSelected] = useState(status);

  return (
    <form action={formAction} className="stack">
      <input type="hidden" name="id" value={id} />
      <label>
        Change status
        <select name="status" value={selected} onChange={(e) => setSelected(e.target.value)}>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      {state?.formError ? (
        <p className="form-error" role="alert">
          {state.formError}
        </p>
      ) : state?.saved ? (
        <p role="status">Status: {statusLabel(state.status)}</p>
      ) : null}
      <button type="submit" disabled={pending}>
        Save status
      </button>
    </form>
  );
}
