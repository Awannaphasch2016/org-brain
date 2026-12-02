// C-001: input validation (FR-001, FR-011, FR-014, FR-021). Pure, no I/O.
import { fieldMessages } from './messages.js';

export const TITLE_MAX = 200;
export const DESCRIPTION_MAX = 5000;
export const DISPLAY_NAME_MAX = 100;
export const ROLES = Object.freeze(['member', 'administrator']);
export const STATUSES = Object.freeze(['todo', 'in_progress', 'done']);

// Characters are counted as Unicode code points, as Postgres char_length does.
export function charLength(s) {
  return [...s].length;
}

function asString(v) {
  return typeof v === 'string' ? v : v == null ? '' : String(v);
}

export function validateTitle(raw) {
  const title = asString(raw).trim();
  if (title.length === 0) return { ok: false, error: fieldMessages.titleRequired };
  if (charLength(title) > TITLE_MAX) return { ok: false, error: fieldMessages.titleTooLong };
  return { ok: true, value: title };
}

export function validateDescription(raw) {
  const description = asString(raw);
  if (charLength(description) > DESCRIPTION_MAX) return { ok: false, error: fieldMessages.descriptionTooLong };
  return { ok: true, value: description };
}

export function validateTaskInput({ title, description } = {}) {
  const t = validateTitle(title);
  const d = validateDescription(description);
  const errors = {};
  if (!t.ok) errors.title = t.error;
  if (!d.ok) errors.description = d.error;
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { title: t.value, description: d.value } };
}

const EMAIL_FORM = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]+$/;

export function normaliseEmail(raw) {
  return asString(raw).trim().toLowerCase();
}

export function validateEmail(raw) {
  const email = normaliseEmail(raw);
  if (email.length === 0) return { ok: false, error: fieldMessages.emailRequired };
  if (!EMAIL_FORM.test(email)) return { ok: false, error: fieldMessages.emailInvalid };
  return { ok: true, value: email };
}

export function validateDisplayName(raw) {
  const name = asString(raw).trim();
  if (name.length === 0) return { ok: false, error: fieldMessages.displayNameRequired };
  if (charLength(name) > DISPLAY_NAME_MAX) return { ok: false, error: fieldMessages.displayNameTooLong };
  return { ok: true, value: name };
}

export function isValidRole(role) {
  return ROLES.includes(role);
}

export function validateRole(raw) {
  return isValidRole(raw) ? { ok: true, value: raw } : { ok: false, error: fieldMessages.roleInvalid };
}

export function validateAccountInput({ email, displayName, role } = {}) {
  const e = validateEmail(email);
  const n = validateDisplayName(displayName);
  const r = validateRole(role);
  const errors = {};
  if (!e.ok) errors.email = e.error;
  if (!n.ok) errors.displayName = n.error;
  if (!r.ok) errors.role = r.error;
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { email: e.value, displayName: n.value, role: r.value } };
}

// FR-020: any status may change to any other.
export function isValidStatus(s) {
  return STATUSES.includes(s);
}

// Ids arrive from forms as text; anything that is not a positive integer is no id.
export function toId(raw) {
  if (typeof raw === 'number') return Number.isSafeInteger(raw) && raw > 0 ? raw : null;
  const s = asString(raw).trim();
  if (!/^[1-9]\d{0,15}$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) ? n : null;
}

export function toVersion(raw) {
  return toId(raw);
}
