// C-006: task list with filters (FR-016, FR-017, FR-018, FR-024, FR-026).
import { getActor, services } from '../../lib/server/actor.js';
import { parseTaskFilters, assigneeLabel, NOTICES } from '../../lib/ui/presenter.js';
import { messages } from '../../lib/domain/messages.js';
import Shell from '../../components/Shell.js';

export const metadata = { title: 'Tasks - Task Tracker Lite' };

export default async function TasksPage({ searchParams }) {
  const actor = await getActor();
  const params = await searchParams;
  const filters = parseTaskFilters(params);
  const { tasks } = await services();
  const result = await tasks.listTasks(actor, filters);
  const notice = NOTICES[params?.notice];

  return (
    <Shell actor={actor}>
      <h1>Tasks</h1>
      {notice && (
        <p role={notice.kind === 'error' ? 'alert' : 'status'} className={`notice ${notice.kind}`}>{notice.text}</p>
      )}
      <p><a href="/tasks/new">Create a task</a></p>

      <form method="get" action="/tasks" className="filters" aria-label="Filter tasks">
        <div className="check">
          <input id="filter-mine" type="checkbox" name="mine" value="1" defaultChecked={filters.mine} />
          <label htmlFor="filter-mine">Assigned to me</label>
        </div>
        <div className="field">
          <label htmlFor="filter-status">Status</label>
          <select id="filter-status" name="status" defaultValue={filters.status}>
            <option value="">Any status</option>
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <button type="submit" className="secondary">Apply filters</button>
        {(filters.mine || filters.status) && <a href="/tasks">Clear filters</a>}
      </form>

      {!result.ok && <p role="alert" className="notice error">{result.message}</p>}

      {result.ok && result.value.empty === messages.noTasks && (
        <p>{messages.noTasks}. <a href="/tasks/new">Create a task</a></p>
      )}
      {result.ok && result.value.empty === messages.noFilterMatch && (
        <p>{messages.noFilterMatch}. <a href="/tasks">Clear filters</a></p>
      )}

      {result.ok && result.value.tasks.length > 0 && (
        <table>
          <caption className="visually-hidden">Tasks, newest first</caption>
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Assignee</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {result.value.tasks.map((t) => (
              <tr key={t.id}>
                <td data-label="Title"><a href={`/tasks/${t.id}`}>{t.title}</a></td>
                <td data-label="Assignee">{assigneeLabel(t.assignee)}</td>
                <td data-label="Status">{t.statusLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Shell>
  );
}
