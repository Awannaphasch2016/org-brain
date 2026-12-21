// The front matter of a knowledge entry (knowledge/README.md): a flat list of
// `key: value` lines between two lines of ---. A value is a string, null, or a
// one-line list `[a, b]`. Nothing nests, so no YAML library is needed. Shared
// by the file checks (scripts/knowledge-entries.mjs) and the decisions import
// (lib/decisions.mjs), so both read an entry the same way.

function parseValue(raw) {
  const value = raw.trim();
  if (value === "null" || value === "") return null;
  if (value.startsWith("[")) {
    if (!value.endsWith("]")) throw new Error("a list must close with ]");
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((item) => unquote(item.trim()));
  }
  return unquote(value);
}

function unquote(value) {
  if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
    return value.slice(1, -1);
  }
  return value;
}

const plainError = (path, message) => new Error(`${path}: ${message}`);

// Returns { data, body }. makeError(path, message) builds the error thrown.
export function readFrontMatter(text, path = "entry", makeError = plainError) {
  const source = String(text ?? "").replace(/\r\n/g, "\n");
  if (!source.startsWith("---\n")) throw makeError(path, "must open with front matter between two lines of ---");
  const end = source.indexOf("\n---\n", 4);
  if (end < 0) throw makeError(path, "front matter is not closed with a line of ---");
  const data = {};
  for (const line of source.slice(4, end).split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const match = line.match(/^([A-Za-z][A-Za-z0-9]*):(.*)$/);
    if (!match) throw makeError(path, `front matter line is not "key: value": ${line}`);
    const [, key, raw] = match;
    if (key in data) throw makeError(path, `front matter repeats ${key}`);
    try {
      data[key] = parseValue(raw);
    } catch (error) {
      throw makeError(path, `${key}: ${error.message}`);
    }
  }
  return { data, body: source.slice(end + 5) };
}
