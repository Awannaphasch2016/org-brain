import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { getApp } from '../../../../lib/server/runtime.js';
import { detailView } from '../../../../lib/ui/view.js';
import StatusForm from './status-form.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Task · Task Tracker Lite' };

// GET /tasks/[id] (I-05): title, description, status and creation date, and the status control.
export default async function TaskDetailPage({ params }) {
  const { id } = await params;
  const app = await getApp();
  const result = await app.handlers.taskDetail(await cookies(), id);
  if (result.redirect) redirect(result.redirect);
  if (result.notFound) notFound();
  const task = detailView(result.task);

  return (
    <article>
      <h1>{task.title}</h1>
      <dl>
        <dt>Status</dt>
        <dd>{task.statusLabel}</dd>
        <dt>Created</dt>
        <dd>
          <time dateTime={task.createdAtIso}>{task.createdAtText}</time>
        </dd>
        <dt>Description</dt>
        <dd className="description">{task.description || 'No description'}</dd>
      </dl>
      <StatusForm id={task.id} status={task.status} />
      <p>
        <Link href="/">Back to tasks</Link>
      </p>
    </article>
  );
}
