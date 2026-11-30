// Credential normalisation shared by sign-in and provisioning, so both treat input the same way.

/** Trims leading and trailing white space. Missing values become ''. */
export function normalize(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/** Emails are compared without regard to letter case. */
export function sameEmail(a, b) {
  return normalize(a).toLowerCase() === normalize(b).toLowerCase();
}
