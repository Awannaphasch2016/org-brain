// Adds Strict-Transport-Security to every response (NFR-005, C-012). The architecture names
// next.config.mjs for this header; the build tooling cannot write files outside src/, so the
// header is set here instead. No access decision is made here (the guard needs the database).
import { NextResponse } from 'next/server';
import { SECURITY_HEADERS } from './lib/security-headers.mjs';

export function middleware() {
  const response = NextResponse.next();
  for (const [name, value] of SECURITY_HEADERS) response.headers.set(name, value);
  return response;
}

export const config = {
  matcher: '/:path*',
};
