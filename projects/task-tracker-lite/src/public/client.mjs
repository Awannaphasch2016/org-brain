// C-001 API client. Sends requests to C-002, C-003 and C-004. It holds no
// identity of its own: the session cookie identifies the team member.

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createClient({ fetch: fetchFn = (...a) => globalThis.fetch(...a), onUnauthenticated = () => {} } = {}) {
  async function call(path, { method = 'GET', body } = {}) {
    const headers = { accept: 'application/json' };
    const init = { method, headers, credentials: 'same-origin' };
    if (body !== undefined) {
      headers['content-type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    const res = await fetchFn(path, init);
    if (res.status === 401) {
      onUnauthenticated();
      throw new ApiError(401, 'Please sign in.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, (data.error && data.error.message) || `Request failed (${res.status})`);
    return data;
  }

  return {
    session: () => call('/auth/session'),
    listTasks: async () => (await call('/api/tasks')).tasks,
    listMembers: async () => (await call('/api/members')).members,
    createTask: async ({ title, description, assignee_id }) => {
      const body = { title, description };
      if (assignee_id) body.assignee_id = assignee_id;
      return (await call('/api/tasks', { method: 'POST', body })).task;
    },
    assignTask: async (taskId, assignee_id) =>
      (await call(`/api/tasks/${encodeURIComponent(taskId)}/assignee`, { method: 'POST', body: { assignee_id } })).task,
    changeStatus: async (taskId, status) =>
      (await call(`/api/tasks/${encodeURIComponent(taskId)}/status`, { method: 'POST', body: { status } })).task,
  };
}
