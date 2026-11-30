'use server';
// Next.js server actions. Each one delegates to a handler in src/lib/handlers.js, which runs
// the access guard before any task read or write (a direct POST without a session changes
// nothing and is sent to the sign-in page).
import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getApp } from '../lib/server/runtime.js';

async function run(handlerName, ...args) {
  const app = await getApp();
  const result = await app.handlers[handlerName](await cookies(), ...args);
  if (result?.redirect) redirect(result.redirect);
  if (result?.notFound) notFound();
  return result;
}

/** Sign-in form (useActionState). Public: the only action reachable without a session. */
export async function signInAction(_previousState, formData) {
  const result = await run('signIn', formData);
  return result;
}

/** "Sign out" button on every signed-in page. */
export async function signOutAction() {
  await run('signOut');
}

/** Create-task form (useActionState). */
export async function createTaskAction(_previousState, formData) {
  const result = await run('createTask', formData);
  return result;
}

/** Status control on the task detail page (useActionState). */
export async function changeStatusAction(_previousState, formData) {
  const result = await run('changeStatus', formData);
  if (result.saved) {
    revalidatePath('/');
    revalidatePath(`/tasks/${formData.get('id')}`);
  }
  return result;
}
