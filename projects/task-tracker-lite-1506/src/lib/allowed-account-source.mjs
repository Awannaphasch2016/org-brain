// C-013 Allowed-account source rules (FR-015, FR-020). Plain module.
export const ALLOWED_ITEM = 'allowedGoogleEmail';
export const DEFAULT_LOCAL_ACCOUNT = 'demo-owner@uat.invalid';

// On a Vercel deployment the allowed account comes only from Edge Config.
export function allowedAccountSource(env) {
  return env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'production' ? 'edge-config' : 'env';
}

export function envAllowedAccount(env) {
  const v = typeof env.ALLOWED_GOOGLE_EMAIL === 'string' ? env.ALLOWED_GOOGLE_EMAIL.trim() : '';
  return v || DEFAULT_LOCAL_ACCOUNT;
}

// Builds the per-request reader. `edgeGet` is Edge Config's get(); it is called at every
// read (no application cache). Returns the allowed e-mail or null ("no allowed account").
// Throws when Edge Config is not configured or cannot be read (callers fail closed).
export function createAllowedAccountReader({ env, edgeGet }) {
  return async function readAllowedAccount() {
    const source = allowedAccountSource(env);
    if (source === 'env') {
      if (env.VERCEL_ENV) {
        throw Object.assign(new Error('environment fallback refused on Vercel'), { code: 'ALLOWED_ACCOUNT_SOURCE' });
      }
      return envAllowedAccount(env);
    }
    if (typeof env.EDGE_CONFIG !== 'string' || env.EDGE_CONFIG.trim() === '') {
      throw Object.assign(new Error('EDGE_CONFIG is not set'), { code: 'EDGE_CONFIG_MISSING' });
    }
    let value;
    try {
      value = await edgeGet(ALLOWED_ITEM);
    } catch (error) {
      throw Object.assign(new Error('Edge Config read failed'), { code: error?.code ? String(error.code) : 'EDGE_CONFIG_READ', name: 'EdgeConfigError' });
    }
    if (typeof value !== 'string' || value.trim() === '') return null;
    return value.trim();
  };
}
