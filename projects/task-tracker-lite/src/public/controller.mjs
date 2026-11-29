// C-001 controller. Holds the displayed tasks and members and runs user
// actions through the API client. After a successful action it reloads the
// list from C-004. When the server refuses, it shows the server's message
// and re-renders the tasks it already had, so the displayed task stays
// unchanged. It applies no permission rules of its own.

export function createController({ client, render = () => {}, showMessage = () => {} }) {
  let tasks = [];
  let members = [];

  function draw() {
    render({ tasks, members });
  }

  async function refresh() {
    const [t, m] = await Promise.all([client.listTasks(), client.listMembers()]);
    tasks = t;
    members = m;
    draw();
  }

  async function run(action, successMessage) {
    try {
      await action();
    } catch (err) {
      showMessage(err.message);
      draw();
      return false;
    }
    showMessage(successMessage);
    try {
      await refresh();
    } catch (err) {
      showMessage(err.message);
    }
    return true;
  }

  return {
    refresh,
    getState: () => ({ tasks, members }),
    createTask: (fields) => run(() => client.createTask(fields), 'Task created.'),
    assignTask: (taskId, assigneeId) => run(() => client.assignTask(taskId, assigneeId), 'Assignee updated.'),
    changeStatus: (taskId, status) => run(() => client.changeStatus(taskId, status), 'Status updated.'),
  };
}
