// Page data logic (C-009 with C-006 and C-002), plain and injectable.
// `decision` is the guard's result for this request: 'owner' or 'error' (a page whose guard
// said 'signin' has already been redirected).
import { listTasks, getTask } from './task-service.mjs';
import { noticeMessage } from './notices.mjs';
import { logEvent } from './log.mjs';

// `/`: the list newest first, or the fixed message and no task data.
export async function loadHome({ decision, store, notice, log = logEvent }) {
  if (decision !== 'owner') return { kind: 'error' };
  const r = await listTasks(store, { log });
  if (r.kind !== 'ok') return { kind: 'error' };
  return { kind: 'ok', tasks: r.tasks, notice: noticeMessage(notice) };
}

// `/tasks/[id]/edit` and `/tasks/[id]/delete`: the task, `gone` (redirect to /?notice=gone),
// or the fixed message.
export async function loadTaskPage({ decision, store, id, log = logEvent }) {
  if (decision !== 'owner') return { kind: 'error' };
  const r = await getTask(store, id, { log });
  if (r.kind === 'ok') return { kind: 'ok', task: r.task };
  if (r.kind === 'not_found') return { kind: 'gone', redirect: '/?notice=gone' };
  return { kind: 'error' };
}
