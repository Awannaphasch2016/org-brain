import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

// Each project keeps the workflow findings from its run in
// projects/<id>/findings.md (owner's decision, 2026-11-30), so a later
// project can trace the precedent of a finding.
const KINDS = new Set(["open question", "platform bug", "process gap", "decision"]);
const DISPOSITIONS = new Set(["fixed", "planned", "temporary", "accepted"]);
const STATUSES = new Set(["open", "closed"]);

function findings(text) {
  const heads = [...text.matchAll(/^### (F-\d{3}) (.+)$/gm)];
  return heads.map((head, index) => {
    const body = text.slice(head.index, heads[index + 1]?.index ?? text.length);
    const field = (name) => body.match(new RegExp(`^- ${name}: (.+)$`, "m"))?.[1]?.trim() ?? null;
    return {
      id: head[1],
      title: head[2],
      foundIn: field("Found in"),
      kind: field("Kind"),
      what: field("What happened"),
      shouldHave: field("Should have been caught in"),
      disposition: field("Disposition"),
      removal: field("Removal"),
      status: field("Status"),
    };
  });
}

test("every project's findings are complete and traceable", () => {
  const root = new URL("../projects/", import.meta.url).pathname;
  const files = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, "findings.md")))
    .map((entry) => join(root, entry.name, "findings.md"));
  // CD-061: the platform's findings moved to the database, so a repository
  // may hold no project findings file; each one there must still be complete.
  for (const file of files) {
    const list = findings(readFileSync(file, "utf8"));
    assert.ok(list.length > 0, file);
    const ids = new Set();
    for (const item of list) {
      const where = `${file} ${item.id}`;
      assert.equal(ids.has(item.id), false, `${where} is repeated`);
      ids.add(item.id);
      for (const key of ["foundIn", "kind", "what", "shouldHave", "disposition", "status"]) assert.ok(item[key], `${where} is missing ${key}`);
      assert.ok(KINDS.has(item.kind), `${where} kind ${item.kind}`);
      const disposition = item.disposition.split(/[.(]/)[0].trim();
      assert.ok(DISPOSITIONS.has(disposition), `${where} disposition ${item.disposition}`);
      assert.ok(STATUSES.has(item.status), `${where} status ${item.status}`);
      if (disposition === "fixed") assert.match(item.disposition, /#\d+/, `${where}: a fixed finding names its pull request`);
      // A workaround is never left without a way out.
      if (disposition === "temporary") assert.ok(item.removal, `${where}: a temporary workaround needs a Removal condition`);
      if (disposition === "planned" || disposition === "temporary") assert.equal(item.status, "open", `${where} is not done yet`);
    }
  }
});
