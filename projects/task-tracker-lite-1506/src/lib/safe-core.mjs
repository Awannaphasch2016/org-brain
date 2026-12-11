// C-010 safe() core: runs a page, server action or route handler body, catches any error,
// re-throws Next.js control-flow signals, logs other errors as `server_error` with
// operation, errorName and errorCode only, and returns the caller's error outcome.
import { logServerError } from './log.mjs';
import { MESSAGES } from './messages.mjs';

const CONTROL_DIGESTS = ['NEXT_REDIRECT', 'NEXT_NOT_FOUND', 'NEXT_HTTP_ERROR_FALLBACK', 'DYNAMIC_SERVER_USAGE', 'BAILOUT_TO_CLIENT_SIDE_RENDERING'];

// Fallback recognition of Next.js control-flow errors by their digest.
export function isControlSignal(error) {
  const digest = error && typeof error === 'object' ? error.digest : undefined;
  return typeof digest === 'string' && CONTROL_DIGESTS.some((d) => digest.startsWith(d));
}

export function defaultRethrow(error) {
  if (isControlSignal(error)) throw error;
}

export const DEFAULT_ERROR_OUTCOME = Object.freeze({ kind: 'error', message: MESSAGES.serverError });

export function createSafe({ rethrow = defaultRethrow, write } = {}) {
  return async function safe(operation, fn, onError = DEFAULT_ERROR_OUTCOME) {
    try {
      return await fn();
    } catch (error) {
      rethrow(error);
      if (isControlSignal(error)) throw error;
      logServerError(operation, error, write);
      return typeof onError === 'function' ? onError() : onError;
    }
  };
}
