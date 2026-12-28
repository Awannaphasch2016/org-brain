// CD-058: the SQL that records grader calibrations and verdicts in the
// platform's database (migration 050). The calibration's scripts never write
// to production themselves: they write this SQL, and a platform agent applies
// it in one transaction through the limited role calibration_price_writer
// (SELECT and INSERT on the calibration tables and model_prices, nothing
// else):
//
//   psql "$DATABASE_URL" --single-transaction -f <file>.sql
//
// Every file starts with the role switch, so nothing in it runs with more
// than that role may do. `set local` holds only inside a transaction, hence
// --single-transaction.
import { randomUUID } from "node:crypto";
import { CALIBRATION_WRITER_ROLE } from "./platform-schema.mjs";

export const ROLE_SWITCH = `set local role ${CALIBRATION_WRITER_ROLE};`;

// A SQL literal. Text is quoted with '' doubled; objects become jsonb.
export function literal(value) {
  if (value === null || value === undefined) return "null";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`not a finite number: ${value}`);
    return String(value);
  }
  if (typeof value === "boolean") return value ? "true" : "false";
  if (value instanceof Date) return `'${value.toISOString()}'::timestamptz`;
  if (typeof value === "object") return `'${JSON.stringify(value).replace(/'/g, "''")}'::jsonb`;
  const text = String(value);
  if (text.includes("\u0000")) throw new Error("text with a NUL character cannot be recorded");
  return `'${text.replace(/'/g, "''")}'`;
}

// recorded_at is left to the database: when the SQL is applied.
const VERDICT_COLUMNS = ["id", "item_id", "verdict", "role", "rater_kind", "rater_id", "rater_tenant", "model", "reasoning", "harness_fingerprint", "calibration_run_id", "repeat", "detail"];
const CALIBRATION_COLUMNS = ["id", "grader", "fingerprint", "model", "reasoning", "item_set_hash", "rule", "outcome", "agreement", "reasons", "cost_usd", "experiment_id", "ran_at"];

function insert(table, columns, rows) {
  if (rows.length === 0) return [];
  const values = rows.map((row) => `  (${columns.map((column) => literal(row[column] ?? null)).join(", ")})`);
  return [`insert into ${table} (${columns.join(", ")}) values\n${values.join(",\n")};`];
}

// A line break in a comment would end it and run the rest as SQL, so each
// comment is written on one line.
function file(comments, statements) {
  return `${[ROLE_SWITCH, ...comments.map((line) => `-- ${String(line).replace(/[\r\n]+/g, " ")}`), ...statements].join("\n")}\n`;
}

// One verdict row (calibration_verdicts), with its own id.
export function verdictRow(row) {
  const out = Object.fromEntries(VERDICT_COLUMNS.map((column) => [column, row[column] ?? (column === "detail" ? {} : null)]));
  out.id ??= randomUUID();
  return out;
}

// The SQL of one or more labels.
export function labelSql(labels, { comments = [] } = {}) {
  return file(["Labels of grader calibration items (CD-058), written by evals/grader-calibration/label.mjs.", "Apply in one transaction: psql \"$DATABASE_URL\" --single-transaction -f <this file>", ...comments], insert("calibration_verdicts", VERDICT_COLUMNS, labels.map(verdictRow)));
}

// The SQL of one grader's calibration run: its grader_calibrations row, then
// its grading verdicts (which name the run).
export function calibrationSql({ calibration, verdicts }, { comments = [] } = {}) {
  return file(
    [`Calibration of ${calibration.grader} at fingerprint ${calibration.fingerprint} (CD-058), written by evals/grader-calibration/run.mjs.`, "Apply in one transaction: psql \"$DATABASE_URL\" --single-transaction -f <this file>", ...comments],
    [...insert("grader_calibrations", CALIBRATION_COLUMNS, [calibration]), ...insert("calibration_verdicts", VERDICT_COLUMNS, verdicts.map(verdictRow))],
  );
}
