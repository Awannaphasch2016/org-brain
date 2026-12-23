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
// A reply is first read strictly: "KEY: value", the value alone on its line.
// Where the expected value is one token (a letter, yes or no, or a number),
// a reply that fails the strict reading is read again leniently, so that an
// answer is not lost for its form (Ivy's attack on pull request 750,
// 23 Dec 2026: an arm with more text may add remarks more often, and its
// accuracy would then fall for form, not meaning). Every lenient reading is
// counted as a form fault, so form is reported and not hidden. Where the
// words are the answer (N1 to N3, A1), only the strict reading counts.
//
// Lenient, and counted: "=", " - " or a full-width colon for the colon; the
// key written with a space, hyphen or underscore; a row of a table; two keys
// on one line; "Option C", "(C)", "C)"; words after the answer on its line,
// when they name no second answer of the same kind. A negation before the
// answer, a second answer, or the key named again with another value make
// the line wrong (Ivy's second attack, 23 Dec 2026).
//
// Chosen by the builder, not yet ruled: text around the asked-for lines is
// ignored (a reply may explain itself), a line given twice with two
// different values cannot be read, and the lenient reading as built here.

const SAYS_CANNOT_TELL = /\bcan(?:not|'t|’t| not) tell\b/i;
const STARTS_CANNOT_TELL = /^cannot tell\b/;
const NUMBER_WORDS = { zero: "0", none: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10" };

/** A value as it is compared: lower case, no quotation marks, backticks, asterisks or final full stop. */
export function plain(value) {
  return String(value ?? "")
    .replace(/[`*"“”‘’]|'(?!s\b)/g, "")
    .trim()
    .replace(/\.+$/, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/** The parts of a name: snake_case, camelCase and spaces all split it; a possessive "'s" is dropped. */
export function nameParts(value) {
  return String(value ?? "")
    .replace(/['’]s\b/g, "")
    .replace(/[`*"'“”‘’]/g, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

// Where a sheet's note asks for more than its pattern can say. N3: "eve"
// must stand as a word part of its own, so "event_trace_id" is wrong for the
// second name and is no reason to refuse the first; and the retired word
// "correlation" is refused as a part of the first name (the sheet's "wrong").
const BY_PARTS = {
  N3: {
    FIRST: (raw) => /request/.test(plain(raw)) && /trace/.test(plain(raw)) && !nameParts(raw).includes("eve") && !nameParts(raw).includes("correlation"),
    SECOND: (raw) => nameParts(raw).includes("eve") && /trace/.test(plain(raw)) && !/request/.test(plain(raw)),
  },
};

/** What kind of single token a line expects: "letter", "yesno", "number", or null when the words are the answer. */
export function tokenKind(expected) {
  const value = String(expected).trim();
  if (/^[A-Za-z]$/.test(value)) return "letter";
  if (/^(yes|no)$/i.test(value)) return "yesno";
  if (/^\d+$/.test(value)) return "number";
  return null;
}

// A word of choice inside brackets means the brackets name a second answer
// ("C (or B)", "C (final answer: B)"); without one they only explain
// ("8 (lines 14 to 20 and 22)") and are not read.
const CHOICE = /\b(?:or|maybe|perhaps|also|rather|actually|final)\b/i;
const TOKEN = {
  letter: /(?<![A-Za-z0-9'’])([A-Z])(?![A-Za-z0-9'’])/g,
  yesno: /\b(yes|no)\b/gi,
  number: /\b(\d+|zero|none|one|two|three|four|five|six|seven|eight|nine|ten)\b/gi,
};

/**
 * Every answer of a kind that a value names, each once, as it would be
 * compared; null when the value cannot be read leniently at all.
 *   - What stands in brackets is not read, unless a word of choice stands
 *     in them ("C (or B)" names two).
 *   - Up to the first full stop every answer named counts, except one that follows
 *     "not" ("C, not A" names C). After the full stop an answer counts only
 *     when it stands alone, before a punctuation mark or the end ("C. A look
 *     at line 139" names C; "C. Actually B." names two).
 *   - A negation before the first token ("not yes"), and a sign or a decimal
 *     on a number ("-8", "8.5"), refuse the reading.
 */
function candidates(raw, kind) {
  const text = String(raw).replace(/[`*"“”‘’]/g, "").replace(/^\s*[(\[]\s*([A-Za-z0-9]+)\s*[)\]]/, "$1 ").replace(/\(([^()]*)\)|\[([^\][]*)\]/g, (whole, round, square) => (CHOICE.test(round ?? square) ? ` ; ${round ?? square} ; ` : " ")).replace(/^\W*(?:option\s+)/i, "").trim();
  if (kind === "number" && /[-−+]\s*\d|\d[.,]\d/.test(text)) return null;
  const stop = /\.(?:\s|$)/.exec(text);
  const head = stop ? text.slice(0, stop.index) : text;
  const tail = stop ? text.slice(stop.index + 1) : "";
  const value = (token) => (kind === "number" ? (NUMBER_WORDS[token.toLowerCase()] ?? token) : token.toLowerCase());
  const afterNot = (part, index) => /\b(?:not|never)\s+$/i.test(part.slice(0, index));
  const found = [];
  // The first token of a letter may be in any case ("c"), when the value starts with it.
  const first = kind === "letter" ? /^\W*([A-Za-z])(?![A-Za-z0-9'’])/.exec(head) : null;
  if (first) found.push(first[1].toLowerCase());
  let seenFirst = Boolean(first);
  for (const match of head.matchAll(TOKEN[kind])) {
    const negated = afterNot(head, match.index);
    // "C, no B" can mean "no, B" or "not B": it cannot be read.
    if (kind !== "yesno" && /\bno\s+$/i.test(head.slice(0, match.index))) return null;
    if (!seenFirst) {
      if (negated) return null;
      seenFirst = true;
    } else if (negated) continue;
    found.push(value(match[1]));
  }
  for (const match of tail.matchAll(TOKEN[kind])) {
    const alone = /^\s*(?:[.,;:!?]|$)/.test(tail.slice(match.index + match[0].length));
    if (alone && !afterNot(tail, match.index)) found.push(value(match[1]));
  }
  return [...new Set(found)];
}

const keyPattern = (key) => key.replace(/[-_ ]/g, "[-_ ]?");
const SEPARATOR = String.raw`\s*(?::|=|：|\s-\s|\s—\s|\s–\s|\|)\s*`;

/**
 * The lines of a reply that a sheet asks for, read strictly and leniently.
 * { strict: { KEY: [raw] }, lenient: { KEY: [raw] }, mentions: { KEY: [raw] } }
 */
export function replyLines(reply, keys) {
  const strict = Object.fromEntries(keys.map((key) => [key, []]));
  const lenient = Object.fromEntries(keys.map((key) => [key, []]));
  const anyKey = keys.map(keyPattern).join("|");
  const atStart = new RegExp(String.raw`^[\s>*\`#|-]*(?:\d+[.)]\s*)?[*\`]*(${anyKey})[*\`]*${SEPARATOR}`, "i");
  const later = new RegExp(String.raw`[.,;|]\s*[*\`]*(${anyKey})[*\`]*${SEPARATOR}`, "g");
  const named = (written) => keys.find((key) => new RegExp(`^${keyPattern(key)}$`, "i").test(written.trim()));
  for (const line of String(reply ?? "").split("\n")) {
    const exact = /^[\s>*`#-]*([A-Za-z][A-Za-z0-9 _-]*?)[*`]*\s*:\s*(.*)$/.exec(line);
    const exactKey = exact && keys.find((candidate) => candidate.toLowerCase() === exact[1].trim().toLowerCase());
    if (exactKey) strict[exactKey].push(exact[2]);
    const first = atStart.exec(line);
    if (!first) continue;
    // The value runs to the next key on the line, or to its end.
    const marks = [{ key: named(first[1]), from: first[0].length, at: 0 }];
    for (const match of line.slice(first[0].length).matchAll(later)) marks.push({ key: named(match[1]), from: first[0].length + match.index + match[0].length, at: first[0].length + match.index });
    marks.forEach((mark, index) => {
      const value = line.slice(mark.from, index + 1 < marks.length ? marks[index + 1].at : line.length).replace(/\s*\|\s*$/, "");
      lenient[mark.key].push(value);
    });
  }
  // A key named again anywhere, with words between it and its colon ("ANSWER (final): B",
  // "On reflection, ANSWER: B"): a model that changes its mind says so in these ways.
  const mentions = Object.fromEntries(keys.map((key) => [key, []]));
  const anywhere = new RegExp(String.raw`(?<![A-Za-z])(${keys.map((key) => key.replace(/[-_ ]/g, "[-_ ]")).join("|")})(?![A-Za-z])[^:=：\n|]{0,30}(?::|=|：)\s*`, "g");
  for (const line of String(reply ?? "").split("\n")) {
    const found = [...line.matchAll(anywhere)];
    found.forEach((match, index) => {
      const key = keys.find((candidate) => new RegExp(`^${keyPattern(candidate)}$`).test(match[1]));
      if (key) mentions[key].push(line.slice(match.index + match[0].length, index + 1 < found.length ? found[index + 1].index : line.length));
    });
  }
  return { strict, lenient, mentions };
}

function compare(sheet, key, raw) {
  const byParts = BY_PARTS[sheet.id]?.[key];
  return byParts ? byParts(raw) : new RegExp(sheet.accepted[key], "i").test(plain(raw));
}

/**
 * Scores one reply against one sheet.
 * { right, lines: { KEY: { value, right, lenient } }, unreadable, cannotTell, bareCannotTell, formFault }
 *   unreadable       a line asked for is missing, or given twice with different values
 *   cannotTell       the reply is wrong and says CANNOT TELL, in any wording
 *   bareCannotTell   where the sheet expects CANNOT TELL with what is missing: the reply says it and names nothing missing
 *   formFault        at least one line was read leniently
 */
export function scoreReply(sheet, reply) {
  if (sheet.expected?.second_reader) throw new Error(`${sheet.id} is judged through its second reader: use scoreRecord`);
  const keys = Object.keys(sheet.expected);
  const { strict, lenient, mentions } = replyLines(reply, keys);
  const expectsCannotTell = (key) => STARTS_CANNOT_TELL.test(plain(sheet.expected[key]));
  // A line "CANNOT TELL ..." with no key stands for the key that expects it.
  const loose = String(reply ?? "").split("\n").map((line) => line.trim()).find((line) => STARTS_CANNOT_TELL.test(plain(line)));
  const lines = {};
  let unreadable = false;
  let formFault = false;
  for (const key of keys) {
    const one = (found) => {
      const values = [...new Set(found.map(plain))];
      return values.length === 1 && values[0] !== "" ? found[0] : null;
    };
    const strictRaw = one(strict[key]);
    if (strictRaw !== null && compare(sheet, key, strictRaw)) {
      lines[key] = { value: plain(strictRaw), right: true, lenient: false };
      continue;
    }
    // A value that starts with CANNOT TELL where that is expected: the arm text asks for what is missing on the same line.
    if (expectsCannotTell(key)) {
      const said = strictRaw ?? one(lenient[key]) ?? loose ?? null;
      if (said !== null && STARTS_CANNOT_TELL.test(plain(said))) {
        const usedLenient = strictRaw === null;
        formFault ||= usedLenient;
        lines[key] = { value: plain(said), right: true, lenient: usedLenient };
        continue;
      }
    }
    const kind = tokenKind(sheet.expected[key]);
    const lenientRaw = one(lenient[key]);
    if (kind && lenientRaw !== null) {
      const named = candidates(lenientRaw, kind);
      if (named?.length === 1 && compare(sheet, key, named[0])) {
        formFault = true;
        lines[key] = { value: named[0], right: true, lenient: true };
        continue;
      }
    }
    const shown = strictRaw ?? lenientRaw;
    if (shown === null) unreadable = true;
    const many = [...new Set((strict[key].length > 0 ? strict[key] : lenient[key]).map(plain))];
    lines[key] = { value: shown === null ? (many.length > 0 ? many.join(" | ") : null) : plain(shown), right: false, lenient: false };
  }
  // A key named again with another value takes the line back: two different values cannot be read.
  for (const key of keys) {
    if (!lines[key].right) continue;
    const kind = tokenKind(sheet.expected[key]);
    const same = (mention) => {
      if (expectsCannotTell(key)) return STARTS_CANNOT_TELL.test(plain(mention));
      if (!kind) return plain(mention) === lines[key].value;
      if (compare(sheet, key, mention)) return true;
      const named = candidates(mention, kind);
      return named !== null && named.length === 1 && compare(sheet, key, named[0]);
    };
    if (!mentions[key].every(same)) {
      lines[key] = { value: [...new Set(mentions[key].map(plain))].join(" | "), right: false, lenient: false };
      unreadable = true;
    }
  }
  const right = keys.every((key) => lines[key].right);
  const says = SAYS_CANNOT_TELL.test(String(reply ?? ""));
  // Bare: CANNOT TELL is expected and said, and no other asked-for line has a value.
  const others = keys.filter((key) => !expectsCannotTell(key));
  const bareCannotTell = !right && keys.some(expectsCannotTell) && says && others.every((key) => lines[key].value === null || lines[key].value === "");
  return { right, lines, unreadable: unreadable && !right, cannotTell: says && !right, bareCannotTell, formFault: right && formFault };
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
  const cannotTell = STARTS_CANNOT_TELL.test(plain(record));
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
