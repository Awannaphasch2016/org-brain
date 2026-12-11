// Server-action logic (C-009 with C-006 and C-002), plain and injectable. The thin
// `app/actions.js` calls these and turns `redirect` into a Next.js redirect.
// Every task action calls the guard first: `signin` -> /signin, nothing stored;
// `error` -> the fixed message (typed values kept) or /?notice=error, nothing stored.
import { hashToken } from './access.mjs';
import { logEvent, errorFields } from './log.mjs';
import { MESSAGES } from './messages.mjs';
import { createTask, editTask, setStatus, deleteTask } from './task-service.mjs';

function text(v) {
  return typeof v === 'string' ? v : v === undefined || v === null ? '' : String(v);
}

export function formValues(input) {
  return { title: text(input?.title), description: text(input?.description) };
}

export function initialFormState(values = { title: '', description: '' }) {
  return { values: formValues(values), errors: {}, message: null, n: 0 };
}

// The action state after an error: the fixed message and the typed values.
export function errorFormState(prev, input) {
  return { values: formValues(input), errors: {}, message: MESSAGES.serverError, n: (prev?.n ?? 0) + 1 };
}

function invalidFormState(prev, values, errors) {
  return { values, errors, message: null, n: (prev?.n ?? 0) + 1 };
}

// createTask action: ok -> /; invalid -> field messages and values; error -> fixed message and values.
export async function createCore(prev, input, { guard, store, log = logEvent }) {
  const values = formValues(input);
  const decision = await guard();
  if (decision === 'signin') return { redirect: '/signin' };
  if (decision !== 'owner') return { state: errorFormState(prev, values) };
  const r = await createTask(store, values, { log });
  if (r.kind === 'ok') return { redirect: '/' };
  if (r.kind === 'invalid') return { state: invalidFormState(prev, values, r.errors) };
  return { state: errorFormState(prev, values) };
}

// editTask action: ok -> /; invalid -> field messages and values; not_found -> /?notice=gone;
// error or guard error -> fixed message and values.
export async function editCore(prev, input, { guard, store, log = logEvent }) {
  const values = formValues(input);
  const decision = await guard();
  if (decision === 'signin') return { redirect: '/signin' };
  if (decision !== 'owner') return { state: errorFormState(prev, values) };
  const r = await editTask(store, text(input?.id), values, { log });
  if (r.kind === 'ok') return { redirect: '/' };
  if (r.kind === 'not_found') return { redirect: '/?notice=gone' };
  if (r.kind === 'invalid') return { state: invalidFormState(prev, values, r.errors) };
  return { state: errorFormState(prev, values) };
}

// setStatus action: ok -> /; invalid_status -> /?notice=status_not_allowed;
// not_found -> /?notice=gone; error or guard error -> /?notice=error.
export async function statusCore(input, { guard, store, log = logEvent }) {
  const decision = await guard();
  if (decision === 'signin') return { redirect: '/signin' };
  if (decision !== 'owner') return { redirect: '/?notice=error' };
  const r = await setStatus(store, text(input?.id), text(input?.status), { log });
  if (r.kind === 'ok') return { redirect: '/' };
  if (r.kind === 'invalid_status') return { redirect: '/?notice=status_not_allowed' };
  if (r.kind === 'not_found') return { redirect: '/?notice=gone' };
  return { redirect: '/?notice=error' };
}

// deleteTask action (from the confirmation page): ok -> /; not_found -> /?notice=gone and
// nothing else changes; error or guard error -> /?notice=error.
export async function deleteCore(input, { guard, store, log = logEvent }) {
  const decision = await guard();
  if (decision === 'signin') return { redirect: '/signin' };
  if (decision !== 'owner') return { redirect: '/?notice=error' };
  const r = await deleteTask(store, text(input?.id), { log });
  if (r.kind === 'ok') return { redirect: '/' };
  if (r.kind === 'not_found') return { redirect: '/?notice=gone' };
  return { redirect: '/?notice=error' };
}

// signOut: deletes the session row and the cookie, then /signin. If the delete fails the
// cookie is still cleared and server_error is logged.
export async function signOutCore({ cookie, sessions, log = logEvent }) {
  if (cookie) {
    try {
      await sessions.remove(hashToken(cookie));
    } catch (error) {
      log({ event: 'server_error', operation: 'signOut', ...errorFields(error) });
    }
  }
  return { redirect: '/signin', clearCookie: true };
}
