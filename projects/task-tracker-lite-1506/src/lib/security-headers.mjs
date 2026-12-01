// NFR-005: Strict-Transport-Security on every response. Vercel serves the production domain
// over HTTPS and redirects plain HTTP to HTTPS; this header tells browsers to stay on HTTPS.
export const HSTS_VALUE = 'max-age=63072000; includeSubDomains';

export const SECURITY_HEADERS = Object.freeze([['Strict-Transport-Security', HSTS_VALUE]]);
