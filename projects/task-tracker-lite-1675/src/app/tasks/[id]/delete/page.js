// C-006: delete confirmation (FR-022). Delete removes the task permanently; Cancel returns to it
// unchanged. Members see the refusal (FR-027); the service checks again on submit.
import { notFound } from 'next/navigation';
import { getActor, services } from '../../../../lib/server/actor.js';
import { messages } from '../../../../lib/domain/messages.js';
import Shell from '../../../../components/Shell.js';
import { DeleteForm } from '../../../../components/TaskControls.js';

export const metadata = { title: 'Delete task - Task Tracker Lite' };

export default async function DeleteTaskPage({ params }) {
  const actor = await getActor();
  const { id } = await params;
  const { tasks } = await services();
  const result = await tasks.getTask(actor, id);
  if (!result.ok && result.code === 'NOT_FOUND') notFound();
  const task = result.ok ? result.value : null;

  return (
    <Shell actor={actor}>
      <h1>Delete task</h1>
      {task?.permissions.delete ? (
        <>
          <p>Delete “{task.title}” permanently? A deleted task cannot be restored.</p>
          <DeleteForm taskId={task.id} />
        </>
      ) : (
        <>
          <p role="alert" className="notice error">{result.ok ? messages.notAllowed : result.message}</p>
          {task && <p><a href={`/tasks/${task.id}`}>Back to the task</a></p>}
        </>
      )}
    </Shell>
  );
}
