// "Sign out" button: a form posting to the signOut server action (FR-018).
import { createElement as h } from 'react';
import { signOutAction } from './actions.js';

export default function SignOutForm() {
  return h('form', { action: signOutAction }, h('button', { type: 'submit' }, 'Sign out'));
}
