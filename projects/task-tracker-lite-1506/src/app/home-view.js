// `/` view (I-1): the list newest first with the create form, "No tasks yet" when empty,
// a notice above the list; or the fixed message and no task data.
import { createElement as h } from 'react';
import TaskForm from './task-form.js';
import SignOutForm from './sign-out-form.js';
import { createTaskAction } from './actions.js';
import { initialFormState } from '../lib/actions-core.mjs';
import { statusLabel } from '../lib/task-rules.mjs';
import { MESSAGES } from '../lib/messages.mjs';

export function header() {
  return h('header', { key: 'header', className: 'bar' }, h('h1', null, 'Task Tracker Lite'), h(SignOutForm, null));
}

export function errorView() {
  return h('main', null, header(), h('p', { role: 'alert', className: 'message' }, MESSAGES.serverError));
}

export function taskRow(task, extras = {}) {
  const parts = [
    h('p', { key: 't', className: 'task-title' }, task.title),
    task.description ? h('p', { key: 'd', className: 'task-description' }, task.description) : null,
    h('p', { key: 's', className: 'task-status' }, 'Status: ', h('strong', null, statusLabel(task.status))),
  ];
  if (extras.actions) parts.push(h('div', { key: 'a', className: 'task-actions' }, ...extras.actions(task)));
  return h('li', { key: task.id, className: 'task', 'data-task-id': task.id }, ...parts.filter(Boolean));
}

export function homeView(data, { rowActions } = {}) {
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
    tasks.length === 0
      ? h('p', { key: 'empty' }, MESSAGES.noTasks)
      : h('ul', { key: 'tasks', className: 'tasks' }, ...tasks.map((t) => taskRow(t, { actions: rowActions })))
  );
}
