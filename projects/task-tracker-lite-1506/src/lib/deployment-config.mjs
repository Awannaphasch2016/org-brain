// C-012 Deployment configuration (NFR-005, NFR-006, FR-020, FR-021), as data. The settings
// themselves live in the Vercel project, its Edge Config stores and Neon; they are applied by
// the owner (the agent never deploys). `missingSettings` lists what a running deployment lacks.
import { authMode } from './auth-mode.mjs';

export const ENVIRONMENTS = Object.freeze({
  preview: Object.freeze({
    purpose: 'UAT',
    deploymentProtection: true,
    database: 'Neon UAT database (DATABASE_URL, DATABASE_URL_UNPOOLED)',
    authMode: 'demo',
    edgeConfigStore: 'ttl-uat',
    allowedGoogleEmail: 'demo-owner@uat.invalid',
    variables: Object.freeze(['DATABASE_URL', 'DATABASE_URL_UNPOOLED', 'EDGE_CONFIG', 'AUTH_MODE']),
  }),
  production: Object.freeze({
    purpose: 'Release',
    deploymentProtection: false,
    database: 'Neon production database (DATABASE_URL, DATABASE_URL_UNPOOLED), backup and point-in-time restore on',
    authMode: 'google',
    edgeConfigStore: 'ttl-production',
    allowedGoogleEmail: "the owner's Google e-mail",
    variables: Object.freeze(['DATABASE_URL', 'DATABASE_URL_UNPOOLED', 'EDGE_CONFIG', 'AUTH_MODE', 'APP_BASE_URL', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET']),
  }),
});

export function missingSettings(env) {
  const target = ENVIRONMENTS[env.VERCEL_ENV];
  if (!target) return [];
  const missing = target.variables.filter((v) => typeof env[v] !== 'string' || env[v].trim() === '');
  if (env.AUTH_MODE && env.AUTH_MODE !== target.authMode) missing.push(`AUTH_MODE=${target.authMode}`);
  if (authMode(env) !== target.authMode) missing.push(`sign-in mode ${target.authMode}`);
  return [...new Set(missing)];
}
