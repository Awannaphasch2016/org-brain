// C-001: the exact texts the SRS fixes, and the field rule messages.

export const messages = Object.freeze({
  noAccess: 'You do not have access',
  notAllowed: 'You are not allowed to do this',
  assigneeDisabled: "This person's account is disabled",
  lastAdmin: 'There must be at least one active Administrator',
  taskStale: 'This task was changed by someone else',
  accountStale: 'This account was changed by someone else',
  taskGone: 'This task no longer exists',
  noTasks: 'No tasks yet',
  noFilterMatch: 'No tasks match this filter',
  disabledMarker: '(disabled)',
  unassigned: 'Unassigned',
  accountNotFound: 'This account does not exist',
  checkFields: 'Check the highlighted fields',
});

// Rule messages shown next to a failing field; each names the rule (FR-001, FR-011, FR-014, FR-021).
export const fieldMessages = Object.freeze({
  titleRequired: 'Title is required and cannot be only spaces',
  titleTooLong: 'Title must be 1 to 200 characters',
  descriptionTooLong: 'Description must be at most 5000 characters',
  emailRequired: 'Sign-in email is required',
  emailInvalid: 'Sign-in email must be a valid email address, like name@example.com',
  emailTaken: 'This email already belongs to another account',
  displayNameRequired: 'Display name is required and cannot be only spaces',
  displayNameTooLong: 'Display name must be 1 to 100 characters',
  roleInvalid: 'Role must be Member or Administrator',
  statusInvalid: 'Status must be To do, In progress or Done',
  assigneeUnknown: 'Choose an assignee from the list',
});

export const statusLabels = Object.freeze({
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
});

export const roleLabels = Object.freeze({
  member: 'Member',
  administrator: 'Administrator',
});

export const accountStatusLabels = Object.freeze({
  active: 'Active',
  disabled: 'Disabled',
});
