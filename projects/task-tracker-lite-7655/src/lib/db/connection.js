// Connection options for Postgres over TLS (C-005, I-09).
import { databaseUrl } from '../config.js';

const INSECURE_SSLMODES = new Set(['disable', 'allow', 'prefer']);

/** Builds pg connection options from DATABASE_URL. Refuses a URL that would allow plain TCP. */
export function connectionOptions(env = process.env) {
  const url = databaseUrl(env);
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('DATABASE_URL is not a valid URL');
  }
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
    throw new Error('DATABASE_URL must be a postgres:// URL');
  }
  const sslmode = parsed.searchParams.get('sslmode');
  if (sslmode && INSECURE_SSLMODES.has(sslmode.toLowerCase())) {
    throw new Error(`DATABASE_URL sslmode=${sslmode} is not allowed; TLS is required`);
  }
  return { connectionString: url, ssl: { rejectUnauthorized: true } };
}
