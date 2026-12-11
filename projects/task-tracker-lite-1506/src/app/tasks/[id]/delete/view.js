// Delete confirmation view (I-1 /tasks/[id]/delete): "Delete this task? This cannot be
// undone." with a "Confirm" button (posts deleteTask) and a "Cancel" link to / (FR-011).
import { createElement as h } from 'react';
import { deleteTaskAction } from '../../../actions.js';
import { header, errorView } from '../../../home-view.js';
import { MESSAGES } from '../../../../lib/messages.mjs';

export function deleteView(data) {
  if (!data || data.kind !== 'ok') return errorView();
  const { task } = data;
  return h(
    'main',
    null,
    header(),
    h('h2', null, 'Delete task'),
    h('p', { className: 'task-title' }, task.title),
    h('p', null, MESSAGES.deleteConfirm),
    h(
      'form',
      { action: deleteTaskAction, className: 'row' },
      h('input', { type: 'hidden', name: 'id', value: task.id }),
      h('button', { type: 'submit' }, 'Confirm'),
      h('a', { href: '/' }, 'Cancel')
    )
  );
}
