// C-001 Web interface (browser module). Thin client: it shows what the
// server returns and sends requests; every permission rule is on the server.
import { createClient } from './client.mjs';
import { createController } from './controller.mjs';
import { renderTaskList, renderTaskControls, renderMemberOptions } from './view.mjs';

const tasksEl = document.getElementById('tasks');
const whoEl = document.getElementById('who');
const messageEl = document.getElementById('message');
const createForm = document.getElementById('create-task');
const createAssignee = document.getElementById('create-assignee');

function showMessage(text) {
  messageEl.textContent = text || '';
}

function render({ tasks, members }) {
  tasksEl.innerHTML = renderTaskList(tasks, (task) => renderTaskControls(task, members));
  const chosen = createAssignee.value;
  createAssignee.innerHTML = renderMemberOptions(members, chosen, { includeUnassigned: true });
}

const client = createClient({ onUnauthenticated: () => window.location.assign('/auth/login') });
const controller = createController({ client, render, showMessage });

createForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(createForm);
  const ok = await controller.createTask({
    title: String(data.get('title') || ''),
    description: String(data.get('description') || ''),
    assignee_id: String(data.get('assignee_id') || ''),
  });
  if (ok) createForm.reset();
});

tasksEl.addEventListener('submit', async (event) => {
  const form = event.target;
  event.preventDefault();
  const taskId = form.dataset.taskId;
  const data = new FormData(form);
  if (form.classList.contains('assign-form')) {
    await controller.assignTask(taskId, String(data.get('assignee_id') || ''));
  } else if (form.classList.contains('status-form')) {
    await controller.changeStatus(taskId, String(data.get('status') || ''));
  }
});

async function start() {
  const session = await client.session();
  if (!session.signedIn) {
    window.location.assign('/auth/login');
    return;
  }
  whoEl.textContent = session.member.displayName;
  await controller.refresh();
}

start().catch((err) => showMessage(err.message));
