// Edit page view (I-1 /tasks/[id]/edit): stored title and description, "Save", and a
// "Cancel" link to / that stores nothing (FR-010).
import { createElement as h } from 'react';
import TaskForm from '../../../task-form.js';
import { editTaskAction } from '../../../actions.js';
import { initialFormState } from '../../../../lib/actions-core.mjs';
import { header, errorView } from '../../../home-view.js';

export function editView(data) {
  if (!data || data.kind !== 'ok') return errorView();
  const { task } = data;
  return h(
    'main',
    null,
    header(),
    h('h2', null, 'Edit task'),
    h(TaskForm, {
      action: editTaskAction,
      initialState: initialFormState({ title: task.title, description: task.description }),
      idPrefix: 'edit-task',
      submitLabel: 'Save',
      taskId: task.id,
      cancelHref: '/',
    })
  );
}
