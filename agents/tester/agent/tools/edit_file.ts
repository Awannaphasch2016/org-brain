import { defineTool } from "eve/tools";
import { editFile } from "eve/tools/edit_file";
import { assertTestingPath } from "../../../../lib/testing.mjs";

// The Tester Agent writes system tests and its test documents only; product
// code under src/ is never changed in Phase 6.
export default defineTool({
  ...editFile,
  description: "Write under projects/<id>/tests/system/, projects/<id>/tests/e2e/<name>.scenario.mjs, or docs/test-cases.md and docs/defects.md. Refuses src/ and everything else.",
  async execute(input, ctx) {
    const path = String(input.path ?? "").replace(/^\/workspace\//, "");
    const projectId = path.match(/^projects\/([a-z0-9][a-z0-9-]*)\//)?.[1] ?? "";
    if (/docs\/test-report\.md$/.test(path)) throw new Error("the test report is written by create_test_pull_request from the test run");
    assertTestingPath(projectId, path);
    return (await editFile.execute(input, ctx)) as { path: string; replacements: number };
  },
});
