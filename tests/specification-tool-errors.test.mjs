import { test } from "node:test";
import assert from "node:assert/strict";
import { REGISTER_FILE } from "../lib/open-items.mjs";

const validateSrs = (await import("../agents/specification/agent/tools/validate_srs.ts")).default;
const openItems = (await import("../agents/specification/agent/tools/open_items.ts")).default;

function sandboxWith(files, { failReads = false } = {}) {
  const writes = [];
  return {
    writes,
    ctx: {
      getSandbox: async () => ({
        readTextFile: async ({ path }) => {
          if (failReads) throw new Error("sandbox unavailable");
          return files[path] ?? null;
        },
        writeTextFile: async ({ path, content }) => {
          writes.push({ path, content });
        },
      }),
    },
  };
}

test("both tools refuse a project id that is not a plain slug", () => {
  for (const tool of [validateSrs, openItems]) {
    for (const projectId of ["../other", "Upper", "-lead", "a/b", ""]) {
      const input = tool === openItems ? { projectId, action: "list" } : { projectId };
      assert.equal(tool.inputSchema.safeParse(input).success, false, projectId);
    }
  }
});

test("open_items refuses any action but list", () => {
  assert.equal(openItems.inputSchema.safeParse({ projectId: "demo", action: "add" }).success, false);
  assert.equal(openItems.inputSchema.safeParse({ projectId: "demo", action: "list" }).success, true);
});

test("validate_srs stops with a clear error when project.yaml is missing", async () => {
  const { ctx, writes } = sandboxWith({});
  await assert.rejects(validateSrs.execute({ projectId: "demo" }, ctx), /Missing projects\/demo\/project\.yaml/);
  assert.deepEqual(writes, []);
});

test("validate_srs blocks, and writes no report, while the project plan is not approved", async () => {
  const { ctx, writes } = sandboxWith({ "projects/demo/project.yaml": "id: demo\n" });
  const result = await validateSrs.execute({ projectId: "demo" }, ctx);
  assert.equal(result.ok, false);
  assert.equal(result.reportPath, null);
  assert.match(result.errors[0], /^SRS is blocked until the approved project plan and TOR hash match/);
  assert.deepEqual(writes, []);
});

test("open_items reads an unreadable register as empty instead of failing", async () => {
  const { ctx } = sandboxWith({}, { failReads: true });
  const result = await openItems.execute({ projectId: "demo", action: "list", stage: "srs" }, ctx);
  assert.equal(result.path, `projects/demo/${REGISTER_FILE}`);
  assert.deepEqual(result.items, []);
  assert.deepEqual(result.due, []);
});

test("open_items lists nothing as due when no stage is given", async () => {
  const { ctx } = sandboxWith({});
  const result = await openItems.execute({ projectId: "demo", action: "list" }, ctx);
  assert.ok(result.path.startsWith("projects/demo/"));
  assert.deepEqual(result.due, []);
});
