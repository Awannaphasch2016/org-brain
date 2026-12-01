import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DEFAULTS_CATALOGUE } from "../lib/open-items.mjs";

const read = async (path) => JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), "utf8"));

test("the company design system export is complete and well formed (CD-016)", async () => {
  const ds = await read("knowledge/design-systems/design-system.json");
  assert.equal(ds.figma.fileKey, "yIl12IFrLKh7T89RNHJYvl");
  assert.equal(ds.figma.designSystemPage, "86:2811");
  assert.equal(ds.colors.tokens.length, 19);
  for (const token of ds.colors.tokens) assert.match(token.value, /^#[0-9a-f]{6}$/, token.name);
  assert.equal(new Set(ds.colors.tokens.map((token) => token.name)).size, 19);
  assert.equal(ds.textStyles.length, 11);
  assert.deepEqual([...new Set(ds.textStyles.map((style) => style.family))].sort(), ["Geist", "Geist Mono"]);
  assert.equal(ds.components.length, 17);
  assert.equal(ds.icons.length, 38);
});

test("every new project is asked which design system it uses, with the company's proposed", () => {
  const row = DEFAULTS_CATALOGUE.find((entry) => entry.key === "design-system");
  assert.equal(row.neededBy, "architecture");
  assert.equal(row.decision, "CD-016");
  assert.match(row.proposed, /DS-company/);
  assert.equal(DEFAULTS_CATALOGUE.at(-1), row, "appended, so earlier item ids do not change");
});
