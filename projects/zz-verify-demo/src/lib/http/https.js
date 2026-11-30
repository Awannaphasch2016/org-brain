// HTTPS only (NFR-003, AC-025). Vercel already redirects HTTP to HTTPS at its edge.
// The application checks again, so a plain HTTP request never gets an application response.

export const SECURITY_HEADERS = Object.freeze({
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
});

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Returns the HTTPS URL to redirect to, or null when the request already came over HTTPS.
 * `forwardedProto` is the x-forwarded-proto header set by the Vercel edge.
 */
export function httpsRedirectTarget(requestUrl, forwardedProto) {
  const url = new URL(requestUrl);
  const proto = (forwardedProto ?? url.protocol.replace(':', '')).split(',')[0].trim().toLowerCase();
  if (proto === 'https') return null;
  if (LOCAL_HOSTS.has(url.hostname)) return null; // local development only
  url.protocol = 'https:';
  if (url.port === '80') url.port = '';
  return url.toString();
}
