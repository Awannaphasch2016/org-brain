// C-003 Command line: node cli.mjs <start> <end>
import { fileURLToPath } from "node:url";
import { MESSAGES, countWorkingDays, parseDate } from "./lib/days.mjs";
import { loadHolidays } from "./lib/holidays.mjs";

export const HOLIDAYS_PATH = fileURLToPath(new URL("./holidays.json", import.meta.url));

const refuse = (code, message) => ({ code, stdout: "", stderr: `${message}\n` });

export function run(args, { holidaysPath = HOLIDAYS_PATH } = {}) {
  if (args.length !== 2) return refuse(2, MESSAGES.usage);
  const start = parseDate(args[0]);
  const end = parseDate(args[1]);
  if (start === null || end === null) return refuse(2, MESSAGES.date);
  const loaded = loadHolidays(holidaysPath);
  if (!loaded.ok) return refuse(3, loaded.message);
  const counted = countWorkingDays(start, end, loaded.holidays);
  if (!counted.ok) return refuse(2, counted.message);
  return { code: 0, stdout: `${counted.count}\n`, stderr: "" };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = run(process.argv.slice(2));
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exitCode = result.code;
}
