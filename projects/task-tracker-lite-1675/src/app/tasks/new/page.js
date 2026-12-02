// C-006: create a task (FR-014, FR-015). Only Active accounts are offered as assignees.
import { getActor, services } from '../../../lib/server/actor.js';
import Shell from '../../../components/Shell.js';
import TaskForm from '../../../components/TaskForm.js';

export const metadata = { title: 'New task - Task Tracker Lite' };

export default async function NewTaskPage() {
  const actor = await getActor();
  const { tasks } = await services();
  const assignees = await tasks.listAssignableAccounts(actor);
  return (
    <Shell actor={actor}>
      <h1>New task</h1>
      {assignees.ok ? (
        <TaskForm mode="create" assignees={assignees.value} />
      ) : (
        <p role="alert" className="notice error">{assignees.message}</p>
      )}
    </Shell>
  );
}
