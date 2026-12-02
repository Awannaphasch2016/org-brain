// C-006: task details with the assign and status forms (FR-015, FR-019, FR-020, FR-026).
// A task that does not exist answers 404 with only "This task no longer exists" (not-found.js).
import { notFound } from 'next/navigation';
import { getActor, services } from '../../../lib/server/actor.js';
import { assigneeLabel, formatTime, isoTime } from '../../../lib/ui/presenter.js';
import Shell from '../../../components/Shell.js';
import { AssignForm, StatusForm } from '../../../components/TaskControls.js';

export const metadata = { title: 'Task - Task Tracker Lite' };

export default async function TaskPage({ params }) {
  const actor = await getActor();
  const { id } = await params;
  const { tasks } = await services();
  const result = await tasks.getTask(actor, id);
  if (!result.ok && result.code === 'NOT_FOUND') notFound();
  if (!result.ok) {
    return <Shell actor={actor}><h1>Task</h1><p role="alert" className="notice error">{result.message}</p></Shell>;
  }
  const task = result.value;
  const assignable = await tasks.listAssignableAccounts(actor);

  return (
    <Shell actor={actor}>
      <p><a href="/tasks">Back to the task list</a></p>
      <h1>{task.title}</h1>
      <dl className="details">
        <dt>Title</dt>
        <dd>{task.title}</dd>
        <dt>Description</dt>
        <dd>{task.description || 'No description'}</dd>
        <dt>Assignee</dt>
        <dd>{assigneeLabel(task.assignee)}</dd>
        <dt>Status</dt>
        <dd>{task.statusLabel}</dd>
        <dt>Creator</dt>
        <dd>{task.creator.displayName}</dd>
        <dt>Created</dt>
        <dd><time dateTime={isoTime(task.createdAt)}>{formatTime(task.createdAt)}</time></dd>
        <dt>Last updated</dt>
        <dd><time dateTime={isoTime(task.updatedAt)}>{formatTime(task.updatedAt)}</time></dd>
      </dl>

      <div className="actions">
        <a href={`/tasks/${task.id}/edit`}>Edit task</a>
        {task.permissions.delete && <a href={`/tasks/${task.id}/delete`}>Delete task</a>}
      </div>

      <AssignForm
        taskId={task.id}
        version={task.version}
        assigneeId={task.assignee && !task.assignee.disabled ? String(task.assignee.id) : ''}
        assignees={assignable.ok ? assignable.value : []}
      />
      <StatusForm taskId={task.id} version={task.version} status={task.status} />
    </Shell>
  );
}
