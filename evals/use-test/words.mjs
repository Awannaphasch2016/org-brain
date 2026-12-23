// What counts as a word, for the look-up and for every share of words in
// arm C* (use-test DESIGN.md, section 2): lower case, punctuation removed,
// one fixed list of common words left out, distinct words counted once,
// plurals as written, no stemming.
//
// The fixed list is a published one, not ours: the English stop set of
// Apache Lucene, 33 words (ENGLISH_STOP_WORDS_SET in EnglishAnalyzer.java;
// ruled by Ivy, 23 Dec 2026, and compared word for word with that file on
// the main branch of apache/lucene the same day).
//
// One thing here was chosen by the builder and is not yet ruled: punctuation
// separates words ("acted-for" is "acted" and "for"), except the apostrophe,
// which is dropped ("identity's" is "identitys").

export const COMMON_WORDS = Object.freeze([
  "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "if", "in", "into", "is",
  "it", "no", "not", "of", "on", "or", "such", "that", "the", "their", "then", "there",
  "these", "they", "this", "to", "was", "will", "with",
]);
const COMMON = new Set(COMMON_WORDS);

/** Every word of a text, in order, common words included. */
export function allWords(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** The words that count: common words left out, order kept, repeats kept. */
export const words = (text) => allWords(text).filter((word) => !COMMON.has(word));

/** The distinct words that count. */
export const wordSet = (text) => new Set(words(text));

/**
 * The share of words two texts have in common: the distinct words both
 * have, divided by all the distinct words of the two. 0 when both are empty
 * after the common words are removed.
 */
export function share(a, b) {
  const left = a instanceof Set ? a : wordSet(a);
  const right = b instanceof Set ? b : wordSet(b);
  const all = new Set([...left, ...right]);
  if (all.size === 0) return 0;
  let both = 0;
  for (const word of left) if (right.has(word)) both += 1;
  return both / all.size;
}
