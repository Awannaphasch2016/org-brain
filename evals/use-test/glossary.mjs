// Reads GLOSSARY.md in the form it has at 26d17de: an entry is a bold line
// "**Name**:", then its meaning, then "_Avoid_: ..." and "_In code_: ...".
import { allWords, words } from "./words.mjs";

/** Splits at commas that are not inside round brackets. */
export function splitOutsideBrackets(text, separator = ",") {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const char of text) {
    if (char === "(") depth += 1;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (char === separator && depth === 0) {
      parts.push(current);
      current = "";
    } else current += char;
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** The avoided terms of an Avoid line: each is the text before any bracket. */
export const avoidedTerms = (line) =>
  splitOutsideBrackets(line)
    .map((item) => item.replace(/\(.*$/s, "").replace(/\*\*/g, "").trim())
    .filter(Boolean);

/** [{ name, text, definition, avoid: [term], code: [name], nameWords, nameParts }] in the file's order. */
export function parseGlossary(source) {
  const entries = [];
  let entry = null;
  const close = () => {
    if (!entry) return;
    entry.text = entry.lines.join("\n").trim();
    entry.definition = entry.meaning.join(" ").trim();
    delete entry.lines;
    delete entry.meaning;
    entries.push(entry);
    entry = null;
  };
  for (const line of source.split("\n")) {
    const head = /^\*\*(.+?)\*\*:\s*$/.exec(line);
    if (head) {
      close();
      const name = head[1].trim();
      entry = { name, lines: [line], meaning: [], avoid: [], code: [], nameWords: words(name), nameAll: allWords(name) };
      continue;
    }
    if (!entry) continue;
    if (/^#{1,6} /.test(line)) {
      close();
      continue;
    }
    if (line.trim() === "" ) {
      // A blank line ends an entry once its labelled lines have begun.
      if (entry.ended) close();
      continue;
    }
    entry.lines.push(line);
    const avoid = /^_Avoid_:\s*(.*)$/.exec(line);
    const code = /^_In code_:\s*(.*)$/.exec(line);
    if (avoid) {
      entry.avoid = avoidedTerms(avoid[1]);
      entry.ended = true;
    } else if (code) {
      entry.code = [...code[1].matchAll(/`([^`]+)`/g)].map((match) => match[1]);
      entry.ended = true;
    } else if (!entry.ended) entry.meaning.push(line);
  }
  close();
  for (const item of entries) delete item.ended;
  return entries;
}

/** The entry with this name, capitals ignored, or undefined. */
export const entryNamed = (entries, name) => entries.find((entry) => entry.name.toLowerCase() === String(name).trim().toLowerCase());
