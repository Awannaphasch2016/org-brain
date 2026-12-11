'use client';
// Create and edit form (C-009): useActionState with a server action. The action returns
// { values, errors, message }; the form renders the values back into the fields, field
// messages beside the fields (aria-describedby) and the fixed message above the form.
// Without JavaScript the form posts to the server action and Next.js server-renders the
// page with the returned state, so typed values are kept in both cases (FR-004, FR-023).
import { createElement as h, useActionState } from 'react';

export default function TaskForm({ action, initialState, idPrefix, submitLabel, taskId, cancelHref }) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const values = state?.values ?? { title: '', description: '' };
  const errors = state?.errors ?? {};
  const titleId = `${idPrefix}-title`;
  const descriptionId = `${idPrefix}-description`;
  const titleErrorId = `${titleId}-error`;
  const descriptionErrorId = `${descriptionId}-error`;

  const children = [];
  if (state?.message) children.push(h('p', { key: 'm', role: 'alert', className: 'message' }, state.message));
  if (taskId) children.push(h('input', { key: 'id', type: 'hidden', name: 'id', value: taskId }));
  children.push(
    h('label', { key: 'tl', htmlFor: titleId }, 'Title'),
    h('input', {
      key: 'ti',
      id: titleId,
      name: 'title',
      type: 'text',
      defaultValue: values.title,
      'aria-invalid': errors.title ? 'true' : undefined,
      'aria-describedby': errors.title ? titleErrorId : undefined,
    })
  );
  if (errors.title) children.push(h('p', { key: 'te', id: titleErrorId, className: 'field-error' }, errors.title));
  children.push(
    h('label', { key: 'dl', htmlFor: descriptionId }, 'Description'),
    h('textarea', {
      key: 'di',
      id: descriptionId,
      name: 'description',
      defaultValue: values.description,
      'aria-invalid': errors.description ? 'true' : undefined,
      'aria-describedby': errors.description ? descriptionErrorId : undefined,
    })
  );
  if (errors.description) children.push(h('p', { key: 'de', id: descriptionErrorId, className: 'field-error' }, errors.description));
  const buttons = [h('button', { key: 'b', type: 'submit', disabled: pending || undefined }, submitLabel)];
  if (cancelHref) buttons.push(h('a', { key: 'c', href: cancelHref }, 'Cancel'));
  children.push(h('div', { key: 'r', className: 'row' }, ...buttons));

  // A new key per submission remounts the fields, so they show the returned values.
  return h('form', { key: `f${state?.n ?? 0}`, action: formAction, noValidate: true }, ...children);
}
