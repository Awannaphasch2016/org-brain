// CD-076 (owner, 21 Dec 2026): "when time arrives, make sure the signal is
// clear". A key that expires within KEY_EXPIRY_WARNING_DAYS gets a notice in
// every answer that uses it, saying when it expires (Bangkok time) and what
// to do, so the person rolls it over before anything stops.
export const KEY_EXPIRY_WARNING_DAYS = 7;

const bangkok = (at) =>
  `${new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(at).replace(",", "")} ICT`;

// -> a sentence, or null when the key has no expiry or expires later.
export function expiryNotice({ what, expiresAt, todo, now = Date.now() }) {
  if (!expiresAt) return null;
  const at = new Date(expiresAt);
  if (Number.isNaN(at.getTime())) return null;
  if (at.getTime() - now > KEY_EXPIRY_WARNING_DAYS * 86_400_000) return null;
  return `${what} expires on ${bangkok(at)}. ${todo}`;
}
