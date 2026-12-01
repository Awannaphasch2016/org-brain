'use server';
// C-009 server actions. Each runs in safe() and calls the guard first (C-006).
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { safe } from '../app-server/safe.mjs';
import { guardAction } from '../app-server/guard.mjs';
import { taskStore } from '../app-server/pg-task-store.mjs';
import { sessionStore } from '../app-server/pg-session-store.mjs';
import { createCore, editCore, statusCore, deleteCore, signOutCore, errorFormState } from '../lib/actions-core.mjs';
import { SESSION_COOKIE } from '../lib/access.mjs';

function field(formData, name) {
  const v = formData?.get?.(name);
  return typeof v === 'string' ? v : '';
}

export async function createTaskAction(prevState, formData) {
  const input = { title: field(formData, 'title'), description: field(formData, 'description') };
  const r = await safe(
    'createTask',
    () => createCore(prevState, input, { guard: guardAction, store: taskStore() }),
    () => ({ state: errorFormState(prevState, input) })
  );
  if (r.redirect) redirect(r.redirect);
  return r.state;
}

export async function editTaskAction(prevState, formData) {
  const input = { id: field(formData, 'id'), title: field(formData, 'title'), description: field(formData, 'description') };
  const r = await safe(
    'editTask',
    () => editCore(prevState, input, { guard: guardAction, store: taskStore() }),
    () => ({ state: errorFormState(prevState, input) })
  );
  if (r.redirect) redirect(r.redirect);
  return r.state;
}

export async function setStatusAction(formData) {
  const input = { id: field(formData, 'id'), status: field(formData, 'status') };
  const r = await safe('setStatus', () => statusCore(input, { guard: guardAction, store: taskStore() }), () => ({ redirect: '/?notice=error' }));
  redirect(r.redirect);
}

export async function deleteTaskAction(formData) {
  const input = { id: field(formData, 'id') };
  const r = await safe('deleteTask', () => deleteCore(input, { guard: guardAction, store: taskStore() }), () => ({ redirect: '/?notice=error' }));
  redirect(r.redirect);
}

export async function signOutAction() {
  const jar = await cookies();
  const cookie = jar.get(SESSION_COOKIE)?.value;
  await safe(
    'signOut',
    () => signOutCore({ cookie, sessions: sessionStore() }),
    () => ({ redirect: '/signin', clearCookie: true })
  );
  jar.delete(SESSION_COOKIE);
  redirect('/signin');
}
