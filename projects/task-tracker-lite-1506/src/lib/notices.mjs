// I-1 notice values on `/`: the message shown above the re-read list.
import { MESSAGES } from './messages.mjs';

export const NOTICES = Object.freeze({
  gone: MESSAGES.taskGone,
  status_not_allowed: MESSAGES.statusNotAllowed,
  error: MESSAGES.serverError,
});

export function noticeMessage(notice) {
  return typeof notice === 'string' && Object.prototype.hasOwnProperty.call(NOTICES, notice) ? NOTICES[notice] : null;
}
