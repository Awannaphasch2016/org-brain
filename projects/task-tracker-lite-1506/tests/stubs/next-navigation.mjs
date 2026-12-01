// Test stub of next/navigation: redirect and notFound throw errors with Next.js digests.
export function redirect(url) {
  const error = new Error('NEXT_REDIRECT');
  error.digest = `NEXT_REDIRECT;replace;${url};307;`;
  error.url = url;
  throw error;
}

export function notFound() {
  const error = new Error('NEXT_HTTP_ERROR_FALLBACK;404');
  error.digest = 'NEXT_HTTP_ERROR_FALLBACK;404';
  throw error;
}

export function unstable_rethrow(error) {
  const digest = error && error.digest;
  if (typeof digest === 'string' && (digest.startsWith('NEXT_REDIRECT') || digest.startsWith('NEXT_HTTP_ERROR_FALLBACK') || digest.startsWith('NEXT_NOT_FOUND'))) {
    throw error;
  }
}

export function redirectTarget(error) {
  return error && typeof error.digest === 'string' && error.digest.startsWith('NEXT_REDIRECT') ? error.url : null;
}
