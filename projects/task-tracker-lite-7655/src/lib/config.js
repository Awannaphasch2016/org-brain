// Environment configuration for Task Tracker Lite (C-007, FR-021).
// Each Vercel scope holds its own values: Preview = UAT database and demo identity,
// Production = production database and the real account. Nothing here has a default
// value, so one scope can never fall back to the other scope's database or account.

export const ENV_VARIABLES = Object.freeze([
  'DATABASE_URL',
  'ACCOUNT_EMAIL',
  'ACCOUNT_PASSWORD',
  'ACCOUNT_REMOVE',
]);

/** Maps Vercel's VERCEL_ENV to the project environment it serves. */
export function environmentFor(env = process.env) {
  switch (env.VERCEL_ENV) {
    case 'production':
      return { scope: 'Production', environment: 'production' };
    case 'preview':
      return { scope: 'Preview', environment: 'uat' };
    default:
      return { scope: 'Development', environment: 'local' };
  }
}

/** Reads DATABASE_URL. Throws when it is missing, so nothing runs against an unknown database. */
export function databaseUrl(env = process.env) {
  const url = (env.DATABASE_URL ?? '').trim();
  if (!url) throw new Error('DATABASE_URL is not set for this environment scope');
  return url;
}
