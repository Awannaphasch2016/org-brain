// Service result contract (architecture, Interfaces): { ok: true, value } or
// { ok: false, code, message, errors?, current? }. Services never throw for an expected refusal.
import { messages } from '../domain/messages.js';

export const CODES = Object.freeze(['VALIDATION', 'FORBIDDEN', 'NOT_FOUND', 'ASSIGNEE_DISABLED', 'LAST_ADMIN', 'STALE']);

export function ok(value) {
  return { ok: true, value };
}

export function forbidden() {
  return { ok: false, code: 'FORBIDDEN', message: messages.notAllowed };
}

export function validation(errors) {
  return { ok: false, code: 'VALIDATION', message: messages.checkFields, errors };
}

export function notFound(message) {
  return { ok: false, code: 'NOT_FOUND', message };
}

export function assigneeDisabled() {
  return { ok: false, code: 'ASSIGNEE_DISABLED', message: messages.assigneeDisabled };
}

export function lastAdmin() {
  return { ok: false, code: 'LAST_ADMIN', message: messages.lastAdmin };
}

export function stale(message, current) {
  return { ok: false, code: 'STALE', message, current };
}
