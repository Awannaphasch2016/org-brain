// C-009 /tasks/[id]/edit (I-1): guard; the edit form; a missing task redirects to
// /?notice=gone; a store failure shows the fixed message.
import { redirect } from 'next/navigation';
import { safe } from '../../../../app-server/safe.mjs';
import { guardPage } from '../../../../app-server/guard.mjs';
import { taskStore } from '../../../../app-server/pg-task-store.mjs';
import { loadTaskPage } from '../../../../lib/pages-core.mjs';
import { editView } from './view.js';
import { errorView } from '../../../home-view.js';

export const dynamic = 'force-dynamic';

export default async function EditTaskPage({ params }) {
  const { id } = (await params) ?? {};
  const data = await safe(
    'page_edit',
    async () => loadTaskPage({ decision: await guardPage(), store: taskStore(), id }),
    () => ({ kind: 'error' })
  );
  if (data.kind === 'gone') redirect(data.redirect);
  return data.kind === 'ok' ? editView(data) : errorView();
}
