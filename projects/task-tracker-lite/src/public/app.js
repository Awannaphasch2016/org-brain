// C-001 Web interface (browser module). Thin client: it shows what the
// server returns and sends requests; every permission rule is on the server.
import { renderTaskList } from './view.mjs';

const tasksEl = document.getElementById('tasks');
const whoEl = document.getElementById('who');
const messageEl = document.getElementById('message');

export async function api(path, options = {}) {
  const headers = { accept: 'application/json', ...(options.headers || {}) };
  let body;
  if (options.body !== undefined) {
    headers['content-type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const res = await fetch(path, { method: options.method || 'GET', headers, body, credentials: 'same-origin' });
  if (res.status === 401) {
    window.location.assign('/auth/login');
    throw new Error('Please sign in.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data.error && data.error.message) || `Request failed (${res.status})`);
  return data;
}

export function showMessage(text) {
  messageEl.textContent = text || '';
}

export async function loadTasks() {
  const { tasks } = await api('/api/tasks');
  tasksEl.innerHTML = renderTaskList(tasks);
  return tasks;
}

async function start() {
  const session = await api('/auth/session');
  if (!session.signedIn) {
    window.location.assign('/auth/login');
    return;
  }
  whoEl.textContent = session.member.displayName;
  await loadTasks();
}

start().catch((err) => showMessage(err.message));
