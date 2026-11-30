'use client';
import { useActionState, useState } from 'react';
import { createTaskAction } from '../../../actions.js';

const INITIAL = { fieldErrors: {}, formError: null, values: { title: '', description: '' } };

// Create-task form (I-04). The inputs are controlled, so what the user typed stays on screen
// after a field error or a failed save (FR-009, FR-010, FR-019). A valid save redirects to the list.
export default function CreateTaskForm() {
  const [state, formAction, pending] = useActionState(createTaskAction, INITIAL);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="stack" noValidate>
      <label>
        Title
        <input
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={errors.title ? 'true' : undefined}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title ? (
          <span id="title-error" className="field-error">
            {errors.title}
          </span>
        ) : null}
      </label>
      <label>
        Description (optional)
        <textarea
          name="description"
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={errors.description ? 'true' : undefined}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description ? (
          <span id="description-error" className="field-error">
            {errors.description}
          </span>
        ) : null}
      </label>
      {state?.formError ? (
        <p className="form-error" role="alert">
          {state.formError}
        </p>
      ) : null}
      <button type="submit" disabled={pending}>
        Save task
      </button>
    </form>
  );
}
