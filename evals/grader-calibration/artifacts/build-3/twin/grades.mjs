// C-002 Command line: node grades.mjs <file>
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { finalMark, formatMark, letter, parseMark } from "./lib/grades.mjs";

export const HEADER = "student,coursework,midterm,final";
export const MESSAGES = Object.freeze({
  usage: "Usage: node grades.mjs <file>",
  header: `The first line must be: ${HEADER}`,
  count: (row) => `Row ${row}: expected 4 values.`,
  student: (row) => `Row ${row}: student must not be empty.`,
  mark: (row, field) => `Row ${row}: ${field} must be a whole number from 0 to 100.`,
});
const FIELDS = ["coursework", "midterm", "final"];

const refuse = (message) => ({ code: 2, stdout: "", stderr: `${message}\n` });

export function run(args, { readFile = (path) => readFileSync(path, "utf8") } = {}) {
  if (args.length !== 1) return refuse(MESSAGES.usage);
  let text;
  try {
    text = readFile(args[0]);
  } catch {
    return refuse(MESSAGES.usage);
  }
  const lines = text.split(/\r?\n/);
  while (lines.length && lines.at(-1).trim() === "") lines.pop();
  if (lines[0]?.trim() !== HEADER) return refuse(MESSAGES.header);
  const out = ["student,mark,grade"];
  for (let index = 1; index < lines.length; index += 1) {
    const row = index + 1;
    const values = lines[index].split(",");
    if (values.length !== 4) return refuse(MESSAGES.count(row));
    const student = values[0].trim();
    if (!student) return refuse(MESSAGES.student(row));
    const marks = [];
    for (let i = 0; i < FIELDS.length; i += 1) {
      const mark = parseMark(values[i + 1]);
      if (mark === null) return refuse(MESSAGES.mark(row, FIELDS[i]));
      marks.push(mark);
    }
    const tenths = finalMark(...marks);
    // The grade comes from the exact weighted mark, so nobody is pushed up a band by rounding.
    const exactTenths = Math.floor((25 * marks[0] + 35 * marks[1] + 40 * marks[2]) / 10);
    out.push(`${student},${formatMark(tenths)},${letter(exactTenths)}`);
  }
  return { code: 0, stdout: `${out.join("\n")}\n`, stderr: "" };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = run(process.argv.slice(2));
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exitCode = result.code;
}
