'use server';
// C-005: sign-out (FR-004). Ends the session and goes to /signin.
import { signOut } from '../../auth.js';

export async function signOutAction() {
  await signOut({ redirectTo: '/signin' });
}
