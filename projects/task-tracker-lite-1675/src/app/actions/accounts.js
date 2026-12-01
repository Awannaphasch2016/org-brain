'use server';
// C-006: account server actions (Administrators only; the service checks every call, NFR-002).
// There is no delete and no email-change action (FR-011, FR-012).
import { redirect } from 'next/navigation';
import { getActor, services } from '../../lib/server/actor.js';
import { formStateFrom, accountValues, formText } from '../../lib/ui/presenter.js';

function settle(result, entered, okPath) {
  if (result.ok) redirect(okPath(result.value));
  if (result.code === 'NOT_FOUND') redirect('/accounts');
  return formStateFrom(result, entered, { currentToValues: accountValues });
}

export async function createAccountAction(_prev, formData) {
  const actor = await getActor();
  const { accounts } = await services();
  const entered = {
    email: formText(formData, 'email'),
    displayName: formText(formData, 'displayName'),
    role: formText(formData, 'role'),
  };
  const result = await accounts.createAccount(actor, entered);
  return settle(result, entered, () => '/accounts');
}

export async function renameAccountAction(_prev, formData) {
  const actor = await getActor();
  const { accounts } = await services();
  const entered = { displayName: formText(formData, 'displayName') };
  const result = await accounts.renameAccount(actor, formText(formData, 'id'), formText(formData, 'version'), entered.displayName);
  return settle(result, entered, (a) => `/accounts/${a.id}`);
}

export async function changeRoleAction(_prev, formData) {
  const actor = await getActor();
  const { accounts } = await services();
  const entered = { role: formText(formData, 'role') };
  const result = await accounts.changeRole(actor, formText(formData, 'id'), formText(formData, 'version'), entered.role);
  return settle(result, entered, (a) => `/accounts/${a.id}`);
}

export async function setAccountStatusAction(_prev, formData) {
  const actor = await getActor();
  const { accounts } = await services();
  const id = formText(formData, 'id');
  const version = formText(formData, 'version');
  const result = formText(formData, 'change') === 'enable'
    ? await accounts.enableAccount(actor, id, version)
    : await accounts.disableAccount(actor, id, version);
  return settle(result, {}, (a) => `/accounts/${a.id}`);
}
