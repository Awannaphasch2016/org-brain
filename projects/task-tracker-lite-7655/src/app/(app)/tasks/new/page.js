import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApp } from '../../../../lib/server/runtime.js';
import CreateTaskForm from './create-task-form.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'New task · Task Tracker Lite' };

// GET /tasks/new (I-04).
export default async function NewTaskPage() {
  const app = await getApp();
  const result = await app.handlers.newTaskPage(await cookies());
  if (result.redirect) redirect(result.redirect);
  return (
    <section>
      <h1>New task</h1>
      <CreateTaskForm />
      <p>
        <Link href="/">Back to tasks</Link>
      </p>
    </section>
  );
}
