// Cookie and redirect helpers for route handlers (plain; uses the web-standard Response).
import { SESSION_COOKIE, SESSION_MS } from './access.mjs';

export function isDeployment(env) {
  return typeof env.VERCEL_ENV === 'string' && env.VERCEL_ENV !== '';
}

// ttl_session: HttpOnly, SameSite=Lax, Path=/, Max-Age 30 days, Secure on Vercel deployments.
export function sessionCookieOptions(env) {
  return { httpOnly: true, sameSite: 'lax', path: '/', maxAge: SESSION_MS / 1000, secure: isDeployment(env) };
}

export function serializeCookie(name, value, { httpOnly, sameSite, path, maxAge, secure } = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  if (path) parts.push(`Path=${path}`);
  if (maxAge !== undefined) parts.push(`Max-Age=${Math.floor(maxAge)}`);
  if (httpOnly) parts.push('HttpOnly');
  if (sameSite) parts.push(`SameSite=${sameSite[0].toUpperCase()}${sameSite.slice(1)}`);
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function sessionCookie(token, env) {
  return serializeCookie(SESSION_COOKIE, token, sessionCookieOptions(env));
}

export function clearedCookie(name, env, path = '/') {
  return serializeCookie(name, '', { httpOnly: true, sameSite: 'lax', path, maxAge: 0, secure: isDeployment(env) });
}

export function parseCookies(header) {
  const out = {};
  if (typeof header !== 'string') return out;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const name = part.slice(0, i).trim();
    if (!name || Object.prototype.hasOwnProperty.call(out, name)) continue;
    try {
      out[name] = decodeURIComponent(part.slice(i + 1).trim());
    } catch {
      out[name] = part.slice(i + 1).trim();
    }
  }
  return out;
}

export function redirectResponse(location, setCookies = [], status = 303) {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' });
  for (const c of setCookies) headers.append('Set-Cookie', c);
  return new Response(null, { status, headers });
}

export function notFoundResponse() {
  return new Response('Not Found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
