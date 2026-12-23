import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ruleSites, withoutRule } from "./canary-dictionary.mjs";

const SOURCE = `export function checkOne(entries) {
  const findings = [];
  const add = (entry, message) => findings.push({ entry, message });
  for (const entry of entries) {
    if (!entry.a) add(entry, "no a");
    if (!entry.b) findings.push({ entry, line: 1, message: \`no b in \${entry.name}\` });
  }
  return findings;
}
`;

test("the canary finds each place a check records a finding, and switches off exactly that one", () => {
  const sites = ruleSites(SOURCE);
  assert.deepEqual(sites.map((site) => [site.check, site.rule, site.call]), [["checkOne", "no a", "add("], ["checkOne", "no b in ${entry.name}", ".push("]]);
  const run = async (source) => (await import(`data:text/javascript,${encodeURIComponent(source)}`)).checkOne([{ name: "x" }]).map((finding) => finding.message);
  return (async () => {
    assert.deepEqual(await run(SOURCE), ["no a", "no b in x"]);
    assert.deepEqual(await run(withoutRule(SOURCE, sites[0])), ["no b in x"]);
    assert.deepEqual(await run(withoutRule(SOURCE, sites[1])), ["no a"]);
  })();
});

test("the canary reads the real check: it finds its rules, each inside a check's function", () => {
  const sites = ruleSites(readFileSync(new URL("./check-dictionary.mjs", import.meta.url), "utf8"));
  assert.ok(sites.length >= 46, `${sites.length} rules read`);
  for (const site of sites) assert.match(site.check, /^(check|conceptMap)/, site.rule);
});
