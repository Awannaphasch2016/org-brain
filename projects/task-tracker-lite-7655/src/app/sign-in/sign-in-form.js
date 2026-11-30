'use client';
import { useActionState } from 'react';
import { signInAction } from '../actions.js';

const INITIAL = { error: null, values: { email: '' } };

// noValidate: a blank or malformed entry still reaches the server, which answers with the one
// generic message (FR-004, FR-024).
export default function SignInForm() {
  const [state, formAction, pending] = useActionState(signInAction, INITIAL);
  return (
    <form action={formAction} className="stack" noValidate>
      <label>
        Email
        <input type="email" name="email" autoComplete="username" defaultValue={state?.values?.email ?? ''} />
      </label>
      <label>
        Password
        <input type="password" name="password" autoComplete="current-password" />
      </label>
      {state?.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending}>
        Sign in
      </button>
    </form>
  );
}
