// 404 for /tasks/[id], /tasks/[id]/edit and /tasks/[id]/delete: only the message and a link
// to the task list; no task data (FR-022, FR-024, AC-038).
import { messages } from '../../../lib/domain/messages.js';

export default function TaskNotFound() {
  return (
    <main id="main" className="page narrow">
      <h1>{messages.taskGone}</h1>
      <p><a href="/tasks">Back to the task list</a></p>
    </main>
  );
}
