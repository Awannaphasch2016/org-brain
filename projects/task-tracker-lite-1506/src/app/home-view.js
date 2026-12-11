// `/` view (I-1): the list newest first with the create form, "No tasks yet" when empty,
// a notice above the list; or the fixed message and no task data.
import { createElement as h } from 'react';
import TaskForm from './task-form.js';
import SignOutForm from './sign-out-form.js';
import { createTaskAction, setStatusAction } from './actions.js';
import { initialFormState } from '../lib/actions-core.mjs';
import { STATUSES, statusLabel } from '../lib/task-rules.mjs';
import { MESSAGES } from '../lib/messages.mjs';

export function header() {
  return h('header', { key: 'header', className: 'bar' }, h('h1', null, 'Task Tracker Lite'), h(SignOutForm, null));
}

export function errorView() {
  return h('main', null, header(), h('p', { role: 'alert', className: 'message' }, MESSAGES.serverError));
}

// Per-task status form: a "Status" select and an "Update status" button; nothing changes on
// selection alone (FR-008).
export function statusForm(task) {
  const selectId = `status-${task.id}`;
  return h(
    'form',
    { key: 'status', action: setStatusAction, className: 'row' },
    h('input', { type: 'hidden', name: 'id', value: task.id }),
    h('label', { htmlFor: selectId }, 'Status'),
    h('select', { id: selectId, name: 'status', defaultValue: task.status }, ...STATUSES.map((s) => h('option', { key: s.value, value: s.value }, s.label))),
    h('button', { type: 'submit' }, 'Update status')
  );
}

export function taskActions(task) {
  return [
    statusForm(task),
    h('a', { key: 'edit', href: `/tasks/${task.id}/edit` }, 'Edit'),
    h('a', { key: 'delete', href: `/tasks/${task.id}/delete` }, 'Delete'),
  ];
}

export function taskRow(task) {
  return h(
    'li',
    { key: task.id, className: 'task', 'data-task-id': task.id },
    h('p', { className: 'task-title' }, task.title),
    task.description ? h('p', { className: 'task-description' }, task.description) : null,
    h('p', { className: 'task-status' }, 'Status: ', h('strong', null, statusLabel(task.status))),
    h('div', { className: 'task-actions' }, ...taskActions(task))
  );
}

export function homeView(data) {
  if (!data || data.kind !== 'ok') return errorView();
  const { tasks, notice } = data;
  const formKey = `create-${tasks.length}-${tasks[0]?.id ?? 'none'}`;
  return h(
    'main',
    null,
    header(),
    h('h2', { key: 'new' }, 'New task'),
    h(TaskForm, { key: formKey, action: createTaskAction, initialState: initialFormState(), idPrefix: 'new-task', submitLabel: 'Add task' }),
    h('h2', { key: 'list' }, 'Tasks'),
    notice ? h('p', { key: 'notice', role: 'status', className: 'notice' }, notice) : null,
    tasks.length === 0 ? h('p', { key: 'empty' }, MESSAGES.noTasks) : h('ul', { key: 'tasks', className: 'tasks' }, ...tasks.map((t) => taskRow(t)))
  );
}
