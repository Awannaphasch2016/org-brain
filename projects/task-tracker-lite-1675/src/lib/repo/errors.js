// C-004: error types raised by both repository implementations. Plain module, no packages.

export const RETRYABLE_SQLSTATES = Object.freeze(['40P01', '40001']); // deadlock, serialization failure
export const MAX_TRANSACTION_ATTEMPTS = 3;

export class DuplicateEmailError extends Error {
  constructor(email) {
    super(`An account with this email already exists: ${email}`);
    this.name = 'DuplicateEmailError';
    this.email = email;
  }
}

export class RetryExhaustedError extends Error {
  constructor(cause, attempts) {
    super(`Transaction failed after ${attempts} attempts (${cause?.code ?? 'unknown'})`);
    this.name = 'RetryExhaustedError';
    this.cause = cause;
    this.attempts = attempts;
  }
}

export function isRetryable(err) {
  return !!err && RETRYABLE_SQLSTATES.includes(err.code);
}

// Runs attempt() until it succeeds, retrying only on deadlock or serialization failure,
// up to maxAttempts times. Each attempt must roll back its own work before it throws.
export async function runWithRetry(attempt, { maxAttempts = MAX_TRANSACTION_ATTEMPTS } = {}) {
  let lastError;
  for (let n = 1; n <= maxAttempts; n += 1) {
    try {
      return await attempt(n);
    } catch (err) {
      if (!isRetryable(err)) throw err;
      lastError = err;
    }
  }
  throw new RetryExhaustedError(lastError, maxAttempts);
}
