// A cookie store with the same get/set shape as Next.js `cookies()`. It also renders each
// set call as the Set-Cookie header a browser would receive, so tests can check attributes.

export function serializeCookie(name, value, options = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  if (options.path) parts.push(`Path=${options.path}`);
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
  if (options.httpOnly) parts.push('HttpOnly');
  if (options.secure) parts.push('Secure');
  if (options.sameSite) parts.push(`SameSite=${options.sameSite[0].toUpperCase()}${options.sameSite.slice(1)}`);
  return parts.join('; ');
}

export class CookieJar {
  constructor(initial = {}) {
    this.values = new Map(Object.entries(initial));
    this.headers = [];
  }
  get(name) {
    return this.values.has(name) ? { name, value: this.values.get(name) } : undefined;
  }
  set(name, value, options = {}) {
    this.headers.push(serializeCookie(name, value, options));
    if (options.maxAge === 0 || value === '') this.values.delete(name);
    else this.values.set(name, value);
  }
  delete(name) {
    this.set(name, '', { maxAge: 0, path: '/' });
  }
}
