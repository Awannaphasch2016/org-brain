// C-005, C-007: which sign-in routes and seeds the environment turns on. Pure, no I/O.
// Demo sign-in and the demo seed: on when VERCEL_ENV is preview, or DEMO_SIGN_IN is 1 and
// VERCEL_ENV is not production. Never when VERCEL_ENV is production, whatever else is set (OI-007).

export function isProduction(env) {
  return env?.VERCEL_ENV === 'production';
}

export function demoSignInEnabled(env) {
  if (isProduction(env)) return false;
  return env?.VERCEL_ENV === 'preview' || env?.DEMO_SIGN_IN === '1';
}

export function googleSignInEnabled(env) {
  return Boolean(env?.AUTH_GOOGLE_ID && env?.AUTH_GOOGLE_SECRET);
}

export const DEMO_ACCOUNTS = Object.freeze([
  Object.freeze({ email: 'admin.one@demo.test', displayName: 'Admin One', role: 'administrator' }),
  Object.freeze({ email: 'member.a@demo.test', displayName: 'Member A', role: 'member' }),
  Object.freeze({ email: 'member.b@demo.test', displayName: 'Member B', role: 'member' }),
]);
