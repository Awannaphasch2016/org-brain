// What counts as a word, for the look-up and for every share of words in
// arm C* (use-test DESIGN.md, section 2): lower case, punctuation removed,
// one fixed list of common words left out, distinct words counted once,
// plurals as written, no stemming.
//
// Two things here were chosen by the builder and are not yet ruled; each is
// one constant, so a ruling changes one line:
//   - COMMON_WORDS, the fixed list itself;
//   - punctuation separates words ("acted-for" is "acted" and "for"), except
//     the apostrophe, which is dropped ("identity's" is "identitys").

export const COMMON_WORDS = Object.freeze([
  "a", "an", "the", "and", "or", "but", "nor", "not", "no", "of", "to", "in", "on", "at", "by", "for", "from", "with", "without", "as", "into", "over", "under", "than", "then", "that", "this", "these", "those", "it", "its", "is", "are", "was", "were", "be", "been", "being", "has", "have", "had", "do", "does", "did", "can", "may", "must", "will", "would", "should", "such", "so", "if", "when", "while", "which", "who", "whom", "whose", "what", "where", "there", "their", "they", "them", "he", "she", "his", "her", "we", "our", "you", "your", "i", "one", "each", "every", "any", "some", "all", "only", "also", "other", "another", "more", "most", "out", "up", "about", "after", "before", "between", "through", "until",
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
