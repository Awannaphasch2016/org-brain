// C-008 Sign-in mode (FR-021). Rules, in order:
// 1. VERCEL_ENV=production -> google, whatever AUTH_MODE says.
// 2. AUTH_MODE is google or demo -> that value.
// 3. AUTH_MODE unset and VERCEL_ENV=preview -> google (UAT must set demo explicitly).
// 4. AUTH_MODE unset and VERCEL_ENV unset -> demo (project check, local run).
export function authMode(env) {
  if (env.VERCEL_ENV === 'production') return 'google';
  if (env.AUTH_MODE === 'google' || env.AUTH_MODE === 'demo') return env.AUTH_MODE;
  if (!env.VERCEL_ENV) return 'demo';
  return 'google';
}
