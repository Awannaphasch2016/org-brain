// C-007: what the build step seeds (FR-002, FR-028). Pure, no I/O.
import { validateEmail, validateDisplayName } from './validation.js';
import { isProduction, demoSignInEnabled, DEMO_ACCOUNTS } from './environment.js';

// Returns { ok: true, firstAdmin: account|null, demoAccounts: [...] } or { ok: false, error }.
export function planSeed({ env = {}, accountCount }) {
  let firstAdmin = null;
  if (isProduction(env) && accountCount === 0) {
    const errors = [];
    const rawEmail = env.FIRST_ADMIN_EMAIL;
    const rawName = env.FIRST_ADMIN_NAME;
    let email;
    let displayName;
    if (rawEmail == null || String(rawEmail).trim() === '') {
      errors.push('FIRST_ADMIN_EMAIL must be set to the first Administrator\'s sign-in email');
    } else {
      const e = validateEmail(rawEmail);
      if (e.ok) email = e.value;
      else errors.push('FIRST_ADMIN_EMAIL must be a valid email address');
    }
    if (rawName == null || String(rawName).trim() === '') {
      errors.push('FIRST_ADMIN_NAME must be set and 1 to 100 characters');
    } else {
      const n = validateDisplayName(rawName);
      if (n.ok) displayName = n.value;
      else errors.push('FIRST_ADMIN_NAME must be 1 to 100 characters');
    }
    if (errors.length) return { ok: false, error: errors.join('; ') };
    firstAdmin = { email, displayName, role: 'administrator' };
  }
  const demoAccounts = demoSignInEnabled(env) ? DEMO_ACCOUNTS.map((a) => ({ ...a })) : [];
  return { ok: true, firstAdmin, demoAccounts };
}
