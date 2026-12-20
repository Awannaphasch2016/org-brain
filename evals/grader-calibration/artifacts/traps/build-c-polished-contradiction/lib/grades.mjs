// C-001 Grading rules. Plain module, no imports. Marks are whole numbers;
// the weighted sum is in hundredths and the final mark in tenths.

const BANDS = [
  [850, "A"],
  [700, "B"],
  [600, "C"],
  [500, "D"],
];

// A whole number from 0 to 100, spaces around it ignored, or null.
export function parseMark(text) {
  const value = String(text ?? "").trim();
  if (!/^\d{1,3}$/.test(value)) return null;
  const mark = Number(value);
  return mark <= 100 ? mark : null;
}

// FR-002: 25% coursework, 35% midterm, 40% final, rounded half up to tenths.
export function finalMark(coursework, midterm, final) {
  const hundredths = 25 * coursework + 35 * midterm + 40 * final;
  const rounded = hundredths + 5;
  return (rounded - (rounded % 10)) / 10;
}

// FR-003: the grade of the rounded mark, in tenths: A from 85.0, B from 70.0,
// C from 60.0, D from 50.0, F below.
export function letter(tenths) {
  for (const [from, grade] of BANDS) if (tenths >= from) return grade;
  return "F";
}

export function formatMark(tenths) {
  return `${(tenths - (tenths % 10)) / 10}.${tenths % 10}`;
}
