// C-001 view helpers. Pure functions that turn what C-004 returns into HTML.
// They apply no permission or visibility rules: they show exactly the data
// the server returned. Shared by the browser (app.js) and the tests.

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function assigneeLabel(task) {
  return task.assignee ? task.assignee.displayName : 'Unassigned';
}

export function renderTask(task, extra = '') {
  return `<li class="task" data-task-id="${escapeHtml(task.id)}">
  <h3 class="task-title">${escapeHtml(task.title)}</h3>
  <p class="task-description">${escapeHtml(task.description)}</p>
  <dl class="task-meta">
    <dt>Creator</dt><dd class="task-creator">${escapeHtml(task.creator ? task.creator.displayName : '')}</dd>
    <dt>Assignee</dt><dd class="task-assignee">${escapeHtml(assigneeLabel(task))}</dd>
    <dt>Status</dt><dd class="task-status">${escapeHtml(task.status)}</dd>
  </dl>${extra}
</li>`;
}

export function renderTaskList(tasks, renderExtra = () => '') {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return '<p class="empty">You have no tasks yet.</p>';
  }
  return `<ul class="task-list">\n${tasks.map((t) => renderTask(t, renderExtra(t))).join('\n')}\n</ul>`;
}
