import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { DEFAULTS_CATALOGUE, parseOpenItems, seedOpenItems } from "../lib/open-items.mjs";
import { MODULE_PATH, readCatalogue, renderCatalogueModule, validateCatalogue } from "../scripts/defaults-catalogue.mjs";

const repoRoot = new URL("..", import.meta.url).pathname;

test("the generated module is the catalogue in knowledge/defaults/defaults.json", async () => {
  const data = await readCatalogue(repoRoot);
  assert.equal(await readFile(new URL(`../${MODULE_PATH}`, import.meta.url), "utf8"), renderCatalogueModule(data));
  assert.deepEqual(DEFAULTS_CATALOGUE.map((row) => row.key), data.catalogue.map((row) => row.key));
  assert.deepEqual(validateCatalogue(data), []);
});

test("setup seeds the same questions, with the same item ids, as before the move, plus the framework default at the end (CD-015)", () => {
  const before = [
    "post-closure-owner", "production-deployer", "uat-participants", "users-and-roles", "runtime", "storage", "sign-in",
    "uat-hosting", "uat-sign-in", "release-hosting", "account-provisioning", "uat-walkthrough-link", "production-link",
  ];
  assert.deepEqual(DEFAULTS_CATALOGUE.map((row) => row.key), [...before, "framework", "design-system"]);
  const items = parseOpenItems(seedOpenItems("demo"));
  assert.equal(items.length, DEFAULTS_CATALOGUE.length);
  const framework = items.find((item) => /framework/.test(item.summary));
  assert.equal(framework.id, "OI-014");
  assert.equal(framework.neededBy, "architecture");
  assert.equal(framework.proposed, "Next.js (App Router)");
  assert.equal(framework.status, "open");
});

test("a changed default in the data changes what setup would seed, with no code change", async () => {
  const data = await readCatalogue(repoRoot);
  const changed = { ...data, catalogue: data.catalogue.map((row) => (row.key === "runtime" ? { ...row, proposed: "Node 26" } : row)) };
  assert.match(renderCatalogueModule(changed), /"key":"runtime","neededBy":"architecture","summary":"[^"]+","proposed":"Node 26"/);
});

test("a malformed catalogue is refused", () => {
  const row = { key: "runtime", neededBy: "architecture", summary: "Runtime", proposed: null, decision: null };
  assert.match(validateCatalogue({ catalogue: [row, row] }).join("\n"), /repeats key runtime/);
  assert.match(validateCatalogue({ catalogue: [{ ...row, neededBy: "deploy" }] }).join("\n"), /unknown phase: deploy/);
  assert.match(validateCatalogue({ catalogue: [{ ...row, proposed: "a | b" }] }).join("\n"), /without \|/);
  assert.match(validateCatalogue({ catalogue: [{ ...row, decision: "CD-404" }] }, new Set(["CD-001"])).join("\n"), /CD-404, which is not/);
  assert.match(validateCatalogue({ catalogue: [{ ...row, owner: "x" }] }).join("\n"), /unknown fields: owner/);
  assert.match(validateCatalogue({}).join("\n"), /non-empty catalogue/);
});
