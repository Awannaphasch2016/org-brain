// C-013 thin layer: the allowed account for the current request, read fresh from
// Vercel Edge Config at every call (no application cache), or from ALLOWED_GOOGLE_EMAIL
// outside Vercel (project check, local run).
import { get } from '@vercel/edge-config';
import { createAllowedAccountReader } from '../lib/allowed-account-source.mjs';

export async function readAllowedAccount(env = process.env) {
  return createAllowedAccountReader({ env, edgeGet: (key) => get(key) })();
}
