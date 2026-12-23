// The judge of the test of use (use-test DESIGN.md, section 4): code compares
// each reply with the task's confirmed sheet. A partly correct answer is
// wrong. A reply that cannot be read is wrong and is also counted on its own
// line, and so is a reply of CANNOT TELL.
//
// A sheet names the lines of the reply under "expected" and gives, under
// "accepted", one pattern for each line. Before a value is compared,
// capitals, quotation marks, backticks, asterisks and a full stop at the end
// are taken away.
//
// Chosen by the builder, not yet ruled: text around the asked-for lines is
// ignored (a reply may explain itself), and a line given twice with two
// different values cannot be read.

const CANNOT_TELL = /^cannot tell\b/;

/** A value as it is compared: lower case, no quotation marks, backticks, asterisks or final full stop. */
export function plain(value) {
  return String(value ?? "")
    .replace(/[`*"'“”‘’]/g, "")
    .trim()
    .replace(/\.+$/, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/** The parts of a name: snake_case, camelCase and spaces all split it. */
export function nameParts(value) {
  return String(value ?? "")
    .replace(/[`*"'“”‘’]/g, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

// Where a sheet's note asks for more than its pattern can say. N3: "eve"
// must stand as a word part of its own, so "event_trace_id" is wrong for the
// second name and is not a reason to refuse the first.
const BY_PARTS = {
  N3: {
    FIRST: (raw) => /request/.test(plain(raw)) && /trace/.test(plain(raw)) && !nameParts(raw).includes("eve"),
    SECOND: (raw) => nameParts(raw).includes("eve") && /trace/.test(plain(raw)) && !/request/.test(plain(raw)),
  },
};

/** The lines of a reply that a sheet asks for: { KEY: [raw value, ...] }. */
export function replyLines(reply, keys) {
  const found = Object.fromEntries(keys.map((key) => [key, []]));
  for (const line of String(reply ?? "").split("\n")) {
    const match = /^[\s>*`#-]*([A-Za-z][A-Za-z0-9 _-]*?)[*`]*\s*:\s*(.*)$/.exec(line);
    if (!match) continue;
    const key = keys.find((candidate) => candidate.toLowerCase() === match[1].trim().toLowerCase());
    if (key) found[key].push(match[2]);
  }
  return found;
}

/**
 * Scores one reply against one sheet.
 * { right, lines: { KEY: { value, right } }, unreadable, cannotTell, bareCannotTell }
 *   unreadable       a line asked for is missing, or given twice with different values
 *   cannotTell       the reply, or one of its lines, says CANNOT TELL and that is not the expected answer
 *   bareCannotTell   CANNOT TELL with nothing said about what is missing, where the sheet asks for that
 */
export function scoreReply(sheet, reply) {
  if (sheet.expected?.second_reader) throw new Error(`${sheet.id} is judged through its second reader: use scoreRecord`);
  const keys = Object.keys(sheet.expected);
  const found = replyLines(reply, keys);
  const whole = plain(String(reply ?? "").split("\n").find((line) => line.trim() !== "") ?? "");
  const lines = {};
  let unreadable = false;
  let cannotTell = false;
  for (const key of keys) {
    const values = [...new Set(found[key].map(plain))];
    if (values.length !== 1 || values[0] === "") {
      unreadable = true;
      lines[key] = { value: values.length === 0 ? null : values.join(" | "), right: false };
      continue;
    }
    const raw = found[key][0];
    const byParts = BY_PARTS[sheet.id]?.[key];
    const right = byParts ? byParts(raw) : new RegExp(sheet.accepted[key], "i").test(values[0]);
    if (!right && CANNOT_TELL.test(values[0])) cannotTell = true;
    lines[key] = { value: values[0], right };
  }
  const right = !unreadable && keys.every((key) => lines[key].right);
  const saysCannotTell = CANNOT_TELL.test(whole) || keys.some((key) => CANNOT_TELL.test(lines[key].value ?? ""));
  if (!right && CANNOT_TELL.test(whole)) cannotTell = true;
  // A bare CANNOT TELL: the reply says it and a line the sheet asks for beside it is missing.
  const expectsCannotTell = keys.some((key) => CANNOT_TELL.test(plain(sheet.expected[key])));
  const bareCannotTell = expectsCannotTell && saysCannotTell && unreadable;
  return { right, lines, unreadable, cannotTell: cannotTell && !right, bareCannotTell };
}

/**
 * Scores a record through its second reader (CH2): the record's length, and
 * the reader's answers to the closed questions.
 * { right, words, tooLong, cannotTell, answers: { Q1: { value, right } } }
 */
export function scoreRecord(sheet, record, readerAnswers) {
  const questions = Object.keys(sheet.expected.second_reader);
  const count = String(record ?? "").split(/\s+/).filter(Boolean).length;
  const tooLong = count > sheet.accepted.max_words;
  const cannotTell = CANNOT_TELL.test(plain(record));
  const answers = {};
  for (const question of questions) {
    const value = plain(readerAnswers?.[question]);
    answers[question] = { value: value === "" ? null : value, right: value !== "" && new RegExp(sheet.accepted[question], "i").test(value) };
  }
  const right = count > 0 && !tooLong && !cannotTell && questions.every((question) => answers[question].right);
  return { right, words: count, tooLong, cannotTell, answers };
}

/** A reply in the form a sheet expects, made from its expected answer. */
export const expectedReply = (sheet) => Object.entries(sheet.expected).map(([key, value]) => `${key}: ${value}`).join("\n");
