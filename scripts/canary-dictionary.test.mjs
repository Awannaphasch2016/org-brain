import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { recordingCalls, ruleSites, withoutRule } from "./canary-dictionary.mjs";

// One rule of each shape the check has: a plain message through the helper,
// a message built in place, a message that is a choice between two, and a
// helper under another name.
const SOURCE = `export function checkOne(entries) {
  const findings = [];
  for (const entry of entries) {
    const add = (message) => findings.push({ entry, message });
    if (!entry.a) add("no a");
    if (!entry.b) findings.push({ entry, line: 1, message: \`no b in \${entry.name}\` });
    if (!entry.c) add(entry.name ? "no c" : "no c and no name");
    const flag = (message) => findings.push({ entry, message });
    if (!entry.d) flag("no d");
  }
  return findings;
}
`;

test("the canary finds each place a check records a finding, whatever its message is made of, and switches off exactly that one", async () => {
  const sites = ruleSites(SOURCE);
  assert.deepEqual(sites.map((site) => [site.check, site.rule, site.call]), [
    ["checkOne", "no a", "add("],
    ["checkOne", "no b in ${entry.name}", ".push("],
    ["checkOne", "no c | no c and no name", "add("],
    ["checkOne", "no d", "flag("],
  ]);
  assert.equal(recordingCalls(SOURCE), 4);
  const run = async (source) => (await import(`data:text/javascript,${encodeURIComponent(source)}`)).checkOne([{ name: "x" }]).map((finding) => finding.message);
  assert.deepEqual(await run(SOURCE), ["no a", "no b in x", "no c", "no d"]);
  assert.deepEqual(await run(withoutRule(SOURCE, sites[0])), ["no b in x", "no c", "no d"]);
  assert.deepEqual(await run(withoutRule(SOURCE, sites[1])), ["no a", "no c", "no d"]);
  assert.deepEqual(await run(withoutRule(SOURCE, sites[2])), ["no a", "no b in x", "no d"]);
  // A helper under another name is found from its definition (Ivy, 23 Dec 2026).
  assert.deepEqual(await run(withoutRule(SOURCE, sites[3])), ["no a", "no b in x", "no c"]);
});

test("the canary reads the real check: every call that records a finding is a rule, each inside a check's function", () => {
  const source = readFileSync(new URL("./check-dictionary.mjs", import.meta.url), "utf8");
  const sites = ruleSites(source);
  // A plain count of the recording calls, made another way: a rule the
  // canary cannot see would make the two differ (Ivy's finding, 23 Dec 2026).
  assert.equal(sites.length, recordingCalls(source));
  assert.ok(sites.length >= 54, `${sites.length} rules read`);
  for (const site of sites) assert.match(site.check, /^(check|conceptMap)/, site.rule);
});
