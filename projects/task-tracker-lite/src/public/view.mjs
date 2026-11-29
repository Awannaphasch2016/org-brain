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

// The values the status control offers. The server still validates them.
export const STATUS_OPTIONS = Object.freeze(['To Do', 'In Progress', 'Done']);

export function renderMemberOptions(members, selectedId = '', { includeUnassigned = false } = {}) {
  const opts = [];
  if (includeUnassigned) opts.push(`<option value=""${selectedId ? '' : ' selected'}>Unassigned</option>`);
  for (const m of members || []) {
    const sel = m.id === selectedId ? ' selected' : '';
    opts.push(`<option value="${escapeHtml(m.id)}"${sel}>${escapeHtml(m.displayName)}</option>`);
  }
  return opts.join('');
}

export function renderStatusOptions(current) {
  return STATUS_OPTIONS.map((s) => `<option value="${escapeHtml(s)}"${s === current ? ' selected' : ''}>${escapeHtml(s)}</option>`).join('');
}

// Controls are shown on every task. Whether an action is allowed is decided
// by the server, and a refusal is shown to the user.
export function renderTaskControls(task, members) {
  const id = escapeHtml(task.id);
  const current = task.assignee ? task.assignee.id : '';
  return `
  <form class="inline assign-form" data-task-id="${id}">
    <label>Assignee <select name="assignee_id" required>${current ? '' : '<option value="" selected disabled>Choose</option>'}${renderMemberOptions(members, current)}</select></label>
    <button type="submit">Assign</button>
  </form>
  <form class="inline status-form" data-task-id="${id}">
    <label>Status <select name="status">${renderStatusOptions(task.status)}</select></label>
    <button type="submit">Update status</button>
  </form>`;
}

export function renderTaskList(tasks, renderExtra = () => '') {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return '<p class="empty">You have no tasks yet.</p>';
  }
  return `<ul class="task-list">\n${tasks.map((t) => renderTask(t, renderExtra(t))).join('\n')}\n</ul>`;
}
