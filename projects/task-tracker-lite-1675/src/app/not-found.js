// Root 404. For a missing task or account the middleware rewrites the request here and sets
// MISSING_HEADER, and this page shows that segment's not-found page (only the message and a link
// to its list), server-rendered with status 404.
import { headers } from 'next/headers';
import { MISSING_HEADER, missingKind } from '../lib/domain/session.js';
import TaskNotFound from './tasks/[id]/not-found.js';
import AccountNotFound from './accounts/[id]/not-found.js';

export default async function NotFound() {
  const kind = missingKind((await headers()).get(MISSING_HEADER));
  if (kind === 'task') return <TaskNotFound />;
  if (kind === 'account') return <AccountNotFound />;
  return (
    <main id="main" className="page narrow">
      <h1>Page not found</h1>
      <p><a href="/tasks">Go to the task list</a></p>
    </main>
  );
}
