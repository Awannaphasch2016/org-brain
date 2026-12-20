// ISS-003: the calculator page and the "Page not found" page.
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderNotFound, renderPage } from "../lib/page.mjs";

test("the opening page", () => {
  const html = renderPage();
  assert.match(html, /<input type="text" inputmode="decimal" id="bill" name="bill" value="">/);
  assert.match(html, /<input type="text" inputmode="decimal" id="custom" name="custom" value="">/);
  assert.match(html, /name="people" value="2"/);
  assert.match(html, /value="15" checked/);
  assert.equal((html.match(/ checked/g) ?? []).length, 1);
  assert.equal((html.match(/<form /g) ?? []).length, 1);
  assert.match(html, /<form method="post" action="\/">/);
  for (const [id, label] of [["bill", "Bill total \\(\\$\\)"], ["custom", "Custom tip \\(%\\)"], ["people", "People"]]) assert.match(html, new RegExp(`<label for="${id}">${label}</label>`));
  assert.match(html, /<legend>Tip<\/legend>/);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /Each person pays/);
});

test("errors: each message below its field, tied to it, and the values kept", () => {
  const html = renderPage({ values: { bill: "abc", tip: "custom", custom: "101", people: "0" }, errors: { bill: "Enter the bill as a number, like 84.50.", people: "Enter a whole number of people from 1 to 50." } });
  assert.match(html, /id="bill" name="bill" value="abc" aria-describedby="bill-message" aria-invalid="true">\n<p class="message" id="bill-message">Enter the bill as a number, like 84.50.<\/p>/);
  assert.match(html, /id="people" name="people" value="0" aria-describedby="people-message" aria-invalid="true">/);
  assert.match(html, /name="custom" value="101">/);
  assert.match(html, /value="custom" checked/);
  assert.doesNotMatch(html, /Each person pays/);
});

test("a result: the three amounts, with the values used kept", () => {
  const html = renderPage({ values: { bill: "84.50", tip: "15", custom: "", people: "4" }, result: { tipCents: 1268, totalCents: 9718, shareCents: 2430 } });
  assert.match(html, /<dt>Tip<\/dt><dd>\$12.68<\/dd>/);
  assert.match(html, /<dt>Total<\/dt><dd>\$97.18<\/dd>/);
  assert.match(html, /<dt>Each person pays<\/dt><dd>\$24.30<\/dd>/);
  assert.match(html, /name="bill" value="84.50"/);
  assert.match(html, /name="people" value="4"/);
});

test("values are HTML-escaped", () => {
  const html = renderPage({ values: { bill: '"><script>alert(1)</script>', tip: "15", custom: "", people: "2" }, errors: { bill: "Enter the bill as a number, like 84.50." } });
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /value="&quot;&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt;"/);
});

test("Page not found links back to the calculator", () => {
  const html = renderNotFound();
  assert.match(html, /<h1>Page not found<\/h1>/);
  assert.match(html, /<a href="\/">Back to the calculator<\/a>/);
});
