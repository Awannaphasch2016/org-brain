// C-006: edit a task's title and description (FR-021). Only the creator or an Administrator
// gets the form; anyone else sees the refusal (FR-027). The service checks again on save.
import { notFound } from 'next/navigation';
import { getActor, services } from '../../../../lib/server/actor.js';
import { messages } from '../../../../lib/domain/messages.js';
import Shell from '../../../../components/Shell.js';
import TaskForm from '../../../../components/TaskForm.js';

export const metadata = { title: 'Edit task - Task Tracker Lite' };

export default async function EditTaskPage({ params }) {
  const actor = await getActor();
  const { id } = await params;
  const { tasks } = await services();
  const result = await tasks.getTask(actor, id);
  if (!result.ok && result.code === 'NOT_FOUND') notFound();
  const task = result.ok ? result.value : null;

  return (
    <Shell actor={actor}>
      <h1>Edit task</h1>
      {task?.permissions.edit ? (
        <TaskForm mode="edit" task={{ id: task.id, version: task.version, title: task.title, description: task.description }} />
      ) : (
        <>
          <p role="alert" className="notice error">{result.ok ? messages.notAllowed : result.message}</p>
          {task && <p><a href={`/tasks/${task.id}`}>Back to the task</a></p>}
        </>
      )}
    </Shell>
  );
}
