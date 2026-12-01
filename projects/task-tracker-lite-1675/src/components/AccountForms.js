'use client';
// C-006: account forms (FR-001, FR-007, FR-008, FR-009, FR-010, FR-011, FR-013).
// The sign-in email is never editable and there is no delete control (FR-011, FR-012).
import { useActionState } from 'react';
import {
  createAccountAction, renameAccountAction, changeRoleAction, setAccountStatusAction,
} from '../app/actions/accounts.js';
import { describedBy } from '../lib/ui/presenter.js';
import FormMessage from './FormMessage.js';

function CurrentVersion({ state }) {
  if (state?.kind !== 'stale' || !state.current) return null;
  const c = state.current;
  return <p className="notice">Current version: display name “{c.displayName}”, role {c.roleLabel}, status {c.statusLabel}.</p>;
}

function RoleSelect({ id, defaultValue, errors }) {
  return (
    <select id={id} name="role" defaultValue={defaultValue} {...describedBy(id, { errors, field: 'role' })}>
      <option value="member">Member</option>
      <option value="administrator">Administrator</option>
    </select>
  );
}

export function CreateAccountForm() {
  const [state, formAction, pending] = useActionState(createAccountAction, null);
  const values = state?.values ?? { email: '', displayName: '', role: 'member' };
  const errors = state?.errors ?? {};
  return (
    <form action={formAction} key={state?.stamp ?? 'initial'} className="stack" noValidate>
      <FormMessage state={state} subject="The account" />
      <div className="field">
        <label htmlFor="account-email">Sign-in email</label>
        <p id="account-email-hint" className="hint">Required. The email the person signs in with. It cannot be changed later.</p>
        <input id="account-email" name="email" type="email" autoComplete="off" defaultValue={values.email}
          {...describedBy('account-email', { hint: true, errors, field: 'email' })} />
        {errors.email && <p id="account-email-error" className="field-error">{errors.email}</p>}
      </div>
      <div className="field">
        <label htmlFor="account-name">Display name</label>
        <p id="account-name-hint" className="hint">Required. 1 to 100 characters.</p>
        <input id="account-name" name="displayName" type="text" defaultValue={values.displayName}
          {...describedBy('account-name', { hint: true, errors, field: 'displayName' })} />
        {errors.displayName && <p id="account-name-error" className="field-error">{errors.displayName}</p>}
      </div>
      <div className="field">
        <label htmlFor="account-role">Role</label>
        <RoleSelect id="account-role" defaultValue={values.role || 'member'} errors={errors} />
        {errors.role && <p id="account-role-error" className="field-error">{errors.role}</p>}
      </div>
      <div className="actions">
        <button type="submit" disabled={pending}>Create account</button>
        <a href="/accounts">Cancel</a>
      </div>
    </form>
  );
}

export function RenameForm({ account }) {
  const [state, formAction, pending] = useActionState(renameAccountAction, null);
  const name = state?.values?.displayName ?? account.displayName;
  const errors = state?.errors ?? {};
  return (
    <form action={formAction} key={state?.stamp ?? 'initial'} className="stack panel" aria-labelledby="rename-heading" noValidate>
      <h2 id="rename-heading">Change display name</h2>
      <FormMessage state={state} subject="The display name" />
      <CurrentVersion state={state} />
      <input type="hidden" name="id" defaultValue={account.id} />
      <input type="hidden" name="version" defaultValue={state?.version ?? account.version} />
      <div className="field">
        <label htmlFor="rename-name">Display name</label>
        <p id="rename-name-hint" className="hint">Required. 1 to 100 characters.</p>
        <input id="rename-name" name="displayName" type="text" defaultValue={name}
          {...describedBy('rename-name', { hint: true, errors, field: 'displayName' })} />
        {errors.displayName && <p id="rename-name-error" className="field-error">{errors.displayName}</p>}
      </div>
      <button type="submit" disabled={pending}>Save name</button>
    </form>
  );
}

export function RoleForm({ account }) {
  const [state, formAction, pending] = useActionState(changeRoleAction, null);
  const role = state?.values?.role ?? account.role;
  const errors = state?.errors ?? {};
  return (
    <form action={formAction} key={state?.stamp ?? 'initial'} className="stack panel" aria-labelledby="role-heading">
      <h2 id="role-heading">Change role</h2>
      <FormMessage state={state} subject="The role" />
      <CurrentVersion state={state} />
      <input type="hidden" name="id" defaultValue={account.id} />
      <input type="hidden" name="version" defaultValue={state?.version ?? account.version} />
      <div className="field">
        <label htmlFor="role-select">Role</label>
        <RoleSelect id="role-select" defaultValue={role} errors={errors} />
        {errors.role && <p id="role-select-error" className="field-error">{errors.role}</p>}
      </div>
      <button type="submit" disabled={pending}>Save role</button>
    </form>
  );
}

export function StatusForm({ account }) {
  const [state, formAction, pending] = useActionState(setAccountStatusAction, null);
  const status = state?.current?.status ?? account.status;
  const enable = status === 'disabled';
  return (
    <form action={formAction} key={state?.stamp ?? 'initial'} className="stack panel" aria-labelledby="access-heading">
      <h2 id="access-heading">Access</h2>
      <FormMessage state={state} />
      <CurrentVersion state={state} />
      <p>
        {enable
          ? 'This account is Disabled. The person cannot sign in. Tasks assigned to them stay assigned.'
          : 'This account is Active. Disabling it ends the person’s session at their next request.'}
      </p>
      <input type="hidden" name="id" defaultValue={account.id} />
      <input type="hidden" name="version" defaultValue={state?.version ?? account.version} />
      <input type="hidden" name="change" defaultValue={enable ? 'enable' : 'disable'} />
      <button type="submit" className={enable ? undefined : 'danger'} disabled={pending}>
        {enable ? 'Re-enable account' : 'Disable account'}
      </button>
    </form>
  );
}
