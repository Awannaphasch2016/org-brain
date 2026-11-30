import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApp } from '../../lib/server/runtime.js';
import { listView } from '../../lib/ui/view.js';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Tasks · Task Tracker Lite' };

// GET / (I-03): every task with its title and status, newest first, or the empty state.
export default async function TaskListPage() {
  const app = await getApp();
  const result = await app.handlers.listTasks(await cookies());
  if (result.redirect) redirect(result.redirect);
  const view = listView(result.tasks);

  return (
    <section>
      <h1>Tasks</h1>
      {view.empty ? (
        <p>
          {view.emptyText}. <Link href={view.createHref}>Create a task</Link>
        </p>
      ) : (
        <>
          <p>
            <Link href={view.createHref}>Create a task</Link>
          </p>
          <ul className="tasks">
            {view.items.map((item) => (
              <li key={item.id}>
                <Link href={item.href}>{item.title}</Link>
                <span className="status">{item.statusLabel}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
