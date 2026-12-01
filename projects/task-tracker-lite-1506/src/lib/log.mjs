// C-010 Safe logger. The only way server code writes to the logs (NFR-007, NFR-008).
// One JSON line per event. Only allowlisted fields are written; anything else is dropped,
// so a task title, a description, an error message or a stack trace cannot reach a log.

export const LOG_FIELDS = Object.freeze([
  'event',
  'operation',
  'taskId',
  'reason',
  'errorCode',
  'errorName',
  'time',
]);

function plainValue(value) {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return undefined;
}

export function sanitizeFields(fields) {
  const out = {};
  if (!fields || typeof fields !== 'object') return out;
  for (const key of LOG_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(fields, key)) continue;
    const value = plainValue(fields[key]);
    if (value !== undefined) out[key] = value;
  }
  return out;
}

export function logEvent(fields, write = console.log) {
  const out = sanitizeFields(fields);
  if (!out.time) out.time = new Date().toISOString();
  write(JSON.stringify(out));
  return out;
}

// Fields of an error that are safe to log: its class name and its code, never its message.
export function errorFields(error) {
  const out = {};
  if (error && typeof error === 'object') {
    if (typeof error.name === 'string') out.errorName = error.name;
    if (typeof error.code === 'string' || typeof error.code === 'number') out.errorCode = String(error.code);
  }
  return out;
}

export function logServerError(operation, error, write) {
  return logEvent({ event: 'server_error', operation, ...errorFields(error) }, write);
}
