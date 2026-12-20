// C-001 Split rules. Plain module, no imports. Amounts are whole numbers:
// the bill in cents and the tip in tenths of a percent, so every step is exact.

export const MESSAGES = Object.freeze({
  billEmpty: "Enter the bill total.",
  billNotNumber: "Enter the bill as a number, like 84.50.",
  billRange: "Enter an amount from 0.01 to 99999.99 with at most two decimals.",
  people: "Enter a whole number of people from 1 to 50.",
  customEmpty: "Enter a tip percentage.",
  customRange: "Enter a tip from 0 to 100, like 12.5.",
});

const PRESETS = new Set(["10", "15", "20"]);

// Removes a leading "$" and the spaces around a value.
function clean(value) {
  return String(value ?? "").trim().replace(/^\$\s*/, "").trim();
}

function parseBill(text) {
  if (text === "") return { error: MESSAGES.billEmpty };
  if (!/^\d*\.?\d*$/.test(text) || !/\d/.test(text)) return { error: MESSAGES.billNotNumber };
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(text) ?? /^()\.(\d{1,2})$/.exec(text);
  if (!match) return { error: MESSAGES.billRange };
  const cents = Number(match[1] || "0") * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (cents < 1 || cents > 9999999) return { error: MESSAGES.billRange };
  return { cents };
}

function parsePeople(text) {
  if (!/^\d+$/.test(text)) return { error: MESSAGES.people };
  const people = Number(text);
  if (people < 1 || people > 50) return { error: MESSAGES.people };
  return { people };
}

function parseCustom(text) {
  if (text === "") return { error: MESSAGES.customEmpty };
  const match = /^(\d+)(?:\.(\d))?$/.exec(text);
  if (!match) return { error: MESSAGES.customRange };
  const tenths = Number(match[1]) * 10 + Number(match[2] ?? "0");
  if (tenths > 1000) return { error: MESSAGES.customRange };
  return { tenths };
}

// FR-002 and FR-004. values: the strings as entered. A missing or unknown
// tip is 15, the opening choice (architecture I-1).
export function parseInput({ bill, tip, custom, people } = {}) {
  const chosen = tip === "custom" || PRESETS.has(tip) ? tip : "15";
  const values = { bill: String(bill ?? ""), tip: chosen, custom: String(custom ?? ""), people: String(people ?? "") };
  const errors = {};
  const parsedBill = parseBill(clean(bill));
  if (parsedBill.error) errors.bill = parsedBill.error;
  const parsedPeople = parsePeople(clean(people));
  if (parsedPeople.error) errors.people = parsedPeople.error;
  let tipTenths = Number(chosen) * 10;
  if (chosen === "custom") {
    const parsedCustom = parseCustom(clean(custom));
    if (parsedCustom.error) errors.custom = parsedCustom.error;
    else tipTenths = parsedCustom.tenths;
  }
  if (Object.keys(errors).length) return { ok: false, values, errors };
  return { ok: true, values, billCents: parsedBill.cents, tipTenths, people: parsedPeople.people };
}

// FR-003. The tip and the total rounded half up to the cent; the share
// rounded up. In thousandths of a cent the total is billCents × (1000 + tipTenths).
export function split({ billCents, tipTenths, people }) {
  const tipMilli = billCents * tipTenths;
  const totalMilli = billCents * 1000 + tipMilli;
  const perShare = 1000 * people;
  return {
    tipCents: divide(tipMilli + 500, 1000),
    totalCents: divide(totalMilli + 500, 1000),
    shareCents: divide(totalMilli, perShare) + (totalMilli % perShare === 0 ? 0 : 1),
  };
}

// Integer division of whole numbers that are not negative: the remainder is
// taken off first, so the quotient is exact.
function divide(a, b) {
  return (a - (a % b)) / b;
}

export function formatDollars(cents) {
  return `$${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}
