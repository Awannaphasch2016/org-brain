// The look-up tool of arms C and C* (use-test DESIGN.md, section 2, "How the
// relevant entries are chosen"). The model doing the task calls it; the
// experimenter never chooses an entry.
//
//   1. One call takes one word or one phrase. Capitals are ignored.
//   2. A word matches a name when it equals any one word of the name (the
//      name's parts split at "/", "," and the brackets are words of it too).
//      A phrase is matched against whole names first, then by its words.
//   3. An avoided term matches too and returns the entry that avoids it: the
//      term is the text before any bracket on the Avoid line, whole or by
//      one of its words. Such a result carries AVOID_MARK. An entry found
//      both by its name and through its Avoid line is a name match.
//   4. A call that equals one of an entry's names in code matches.
//   5. Order: whole name; a name in code given exactly (alphabetical); a
//      word of a name (fewest words in the name, then alphabetical); Avoid
//      matches (fewest words in the avoided term, then the entry's name
//      alphabetical). The design's rule 5 put names in code last; an exact
//      identifier now comes second.
//   6. At most three entries; the names of all other matches are listed.
//   7. Otherwise "no entry". Never a near match.
//
// The words the tool gives back are fixed by the arm texts (use-test
// registration-draft/arm-texts/ARM-TEXTS.md, "What look_up returns").
//
// Chosen by the builder, not yet ruled: that the words of a phrase are taken
// together and ordered by rule 5, not one word's matches after another's;
// and that names in code are compared whole, capitals ignored.
import { allWords, words } from "./words.mjs";

export const LIMIT = 3;
export const NO_ENTRY = "no entry";
export const AVOID_MARK = "(found through an Avoid line)";
export const OTHERS = "Other names that match:";

const byName = (a, b) => a.entry.name.toLowerCase().localeCompare(b.entry.name.toLowerCase(), "en");

/** Every match of one call, in the order of rule 5: [{ entry, how, term? }]. */
export function matches(entries, call) {
  const asked = allWords(call);
  const counted = new Set(words(call));
  if (asked.length === 0) return [];
  const found = [];
  const taken = new Set();
  const take = (list) => {
    for (const item of list) {
      if (taken.has(item.entry)) continue;
      taken.add(item.entry);
      found.push(item);
    }
  };
  // Whole name.
  take(entries.filter((entry) => entry.nameAll.join(" ") === asked.join(" ")).map((entry) => ({ entry, how: "whole name" })));
  // A name in code, given exactly: the strongest match after a whole name
  // (Ivy and Hugo, 23 Dec 2026, after the attack on pull request 750).
  const raw = String(call).trim().toLowerCase();
  take(entries.filter((entry) => entry.code.some((name) => name.toLowerCase() === raw)).map((entry) => ({ entry, how: "name in code" })).sort(byName));
  // A word of a name.
  take(
    entries
      .filter((entry) => entry.nameWords.some((word) => counted.has(word)))
      .map((entry) => ({ entry, how: "word of name" }))
      .sort((a, b) => a.entry.nameAll.length - b.entry.nameAll.length || byName(a, b)),
  );
  // An avoided term, whole or by one of its words.
  const avoided = [];
  for (const entry of entries) {
    const hits = entry.avoid.filter((term) => allWords(term).join(" ") === asked.join(" ") || words(term).some((word) => counted.has(word)));
    if (hits.length === 0) continue;
    const term = hits.sort((a, b) => allWords(a).length - allWords(b).length || a.localeCompare(b, "en"))[0];
    avoided.push({ entry, how: "avoid", term });
  }
  take(avoided.sort((a, b) => allWords(a.term).length - allWords(b.term).length || byName(a, b)));
  return found;
}

/** What the tool gives back: { entries: [{ name, how, text }], others: [name], text }. */
export function lookUp(entries, call) {
  const all = matches(entries, call);
  const shown = all.slice(0, LIMIT).map((item) => ({
    name: item.entry.name,
    how: item.how,
    // The mark stands on its own line, directly above the entry it belongs to.
    text: item.how === "avoid" ? `${AVOID_MARK}\n${item.entry.text}` : item.entry.text,
  }));
  // A name listed after the three carries the same mark, on the same line.
  const rest = all.slice(LIMIT);
  const others = rest.map((item) => item.entry.name);
  const listed = rest.map((item) => (item.how === "avoid" ? `${item.entry.name} ${AVOID_MARK}` : item.entry.name));
  const text = shown.length === 0 ? NO_ENTRY : [...shown.map((item) => item.text), ...(listed.length > 0 ? [`${OTHERS}\n${listed.join("\n")}`] : [])].join("\n\n");
  return { entries: shown, others, text };
}

/**
 * Whether every entry can be reached: returned among the three, by its whole
 * name or by at least one word of its name. Being listed after the three
 * does not count.
 * [{ name, byWholeName, byWords: [word], onlyWholeName }]
 */
export function reachability(entries) {
  return entries.map((entry) => {
    const among = (call) => lookUp(entries, call).entries.some((item) => item.name === entry.name);
    const byWords = [...new Set(entry.nameWords)].filter(among);
    const byWholeName = among(entry.name);
    return { name: entry.name, byWholeName, byWords, onlyWholeName: byWholeName && byWords.length === 0 };
  });
}
