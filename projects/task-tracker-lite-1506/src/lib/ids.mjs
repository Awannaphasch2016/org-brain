// Task ids are UUIDs; a malformed id is treated as "no such task" before reaching the store (I-2).
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(id) {
  return typeof id === 'string' && UUID.test(id);
}
