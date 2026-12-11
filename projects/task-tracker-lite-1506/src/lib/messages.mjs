// C-001 Fixed user-facing messages, verbatim from the architecture and the SRS.
export const MESSAGES = Object.freeze({
  titleRequired: 'Title is required',
  titleTooLong: 'Title is too long (200 characters at most)',
  descriptionTooLong: 'Description is too long (5,000 characters at most)',
  statusNotAllowed: 'This status is not allowed',
  taskGone: 'This task no longer exists',
  serverError: 'Something went wrong. Your change was not saved. Please try again.',
  accountRefused: 'This Google account is not allowed to use Task Tracker Lite',
  noTasks: 'No tasks yet',
  deleteConfirm: 'Delete this task? This cannot be undone.',
});
