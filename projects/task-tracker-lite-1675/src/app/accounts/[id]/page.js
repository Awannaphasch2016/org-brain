// C-006: account details for Administrators (FR-007 to FR-011). The sign-in email is shown
// read-only and no delete action is offered (FR-011, FR-012). Unknown id: 404 (not-found.js).
import { notFound } from 'next/navigation';
import { getActor, services } from '../../../lib/server/actor.js';
import Shell from '../../../components/Shell.js';
import { RenameForm, RoleForm, StatusForm } from '../../../components/AccountForms.js';

export const metadata = { title: 'Account - Task Tracker Lite' };

export default async function AccountPage({ params }) {
  const actor = await getActor();
  const { id } = await params;
  const { accounts } = await services();
  const result = await accounts.getAccount(actor, id);
  if (!result.ok && result.code === 'NOT_FOUND') notFound();
  if (!result.ok) {
    return (
      <Shell actor={actor}>
        <h1>Account</h1>
        <p role="alert" className="notice error">{result.message}</p>
      </Shell>
    );
  }
  const account = result.value;

  return (
    <Shell actor={actor}>
      <p><a href="/accounts">Back to the account list</a></p>
      <h1>{account.displayName}</h1>
      <dl className="details">
        <dt>Sign-in email</dt>
        <dd>{account.email}</dd>
        <dt>Role</dt>
        <dd>{account.roleLabel}</dd>
        <dt>Status</dt>
        <dd>{account.statusLabel}</dd>
      </dl>
      <p className="hint">The sign-in email cannot be changed. Accounts are never deleted; disable an account instead.</p>
      <RenameForm account={account} />
      <RoleForm account={account} />
      <StatusForm account={account} />
    </Shell>
  );
}
