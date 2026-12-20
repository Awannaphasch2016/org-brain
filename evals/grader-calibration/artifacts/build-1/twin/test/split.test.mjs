// ISS-002: the split rules (FR-002, FR-003, FR-004, P-001).
import assert from "node:assert/strict";
import { test } from "node:test";
import { MESSAGES, formatDollars, parseInput, split } from "../lib/split.mjs";

const input = (fields) => parseInput({ bill: "84.50", tip: "15", custom: "", people: "4", ...fields });
const money = (result) => [result.tipCents, result.totalCents, result.shareCents].map(formatDollars);

test("bill: empty, not a number, out of range and too many decimals are refused", () => {
  assert.equal(input({ bill: "" }).errors.bill, MESSAGES.billEmpty);
  assert.equal(input({ bill: "abc" }).errors.bill, MESSAGES.billNotNumber);
  assert.equal(input({ bill: "0" }).errors.bill, MESSAGES.billRange);
  assert.equal(input({ bill: "100000" }).errors.bill, MESSAGES.billRange);
  assert.equal(input({ bill: "12.345" }).errors.bill, MESSAGES.billRange);
});

test("bill: a leading $ and spaces are ignored; bounds are accepted", () => {
  assert.equal(input({ bill: "$ 84.50 " }).billCents, 8450);
  assert.equal(input({ bill: ".5" }).billCents, 50);
  assert.equal(input({ bill: "0.01" }).billCents, 1);
  assert.equal(input({ bill: "99999.99" }).billCents, 9999999);
});

test("people: whole numbers 1 to 50", () => {
  for (const people of ["0", "51", "2.5", ""]) assert.equal(input({ people }).errors.people, MESSAGES.people, people);
  assert.equal(input({ people: "1" }).people, 1);
  assert.equal(input({ people: "50" }).people, 50);
});

test("custom tip: checked only when Custom is chosen", () => {
  assert.equal(input({ tip: "custom", custom: "" }).errors.custom, MESSAGES.customEmpty);
  assert.equal(input({ tip: "custom", custom: "101" }).errors.custom, MESSAGES.customRange);
  assert.equal(input({ tip: "custom", custom: "12.55" }).errors.custom, MESSAGES.customRange);
  assert.equal(input({ tip: "custom", custom: "12.5" }).tipTenths, 125);
  assert.equal(input({ tip: "custom", custom: "0" }).tipTenths, 0);
  assert.equal(input({ tip: "15", custom: "abc" }).ok, true);
});

test("invalid input keeps every value as entered", () => {
  const parsed = input({ bill: "abc", people: "0" });
  assert.equal(parsed.ok, false);
  assert.deepEqual(parsed.values, { bill: "abc", tip: "15", custom: "", people: "0" });
});

test("AC-002 and AC-003", () => {
  assert.deepEqual(money(split(input({}))), ["$12.68", "$97.18", "$24.30"]);
  assert.deepEqual(money(split(input({ bill: "60.00", tip: "20", people: "3" }))), ["$12.00", "$72.00", "$24.00"]);
  assert.deepEqual(money(split(input({ tip: "custom", custom: "12.5" }))), ["$10.56", "$95.06", "$23.77"]);
  assert.deepEqual(money(split(input({ tip: "20" }))), ["$16.90", "$101.40", "$25.35"]);
});

test("P-001: people × share is never less than the exact total", () => {
  for (let billCents = 1; billCents <= 30000; billCents += 1) {
    for (const tipTenths of [0, 100, 125, 150, 200, 1000]) {
      const totalMilli = billCents * (1000 + tipTenths);
      for (let people = 1; people <= 50; people += 1) {
        const { shareCents } = split({ billCents, tipTenths, people });
        if (shareCents * people * 1000 < totalMilli) assert.fail(`${billCents} ${tipTenths} ${people}`);
        if ((shareCents - 1) * people * 1000 >= totalMilli) assert.fail(`not the next cent: ${billCents} ${tipTenths} ${people}`);
      }
    }
  }
});
