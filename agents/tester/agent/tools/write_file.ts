import { defineTool } from "eve/tools";
import { writeFile } from "eve/tools/write_file";
import { assertTestingPath } from "../../../../lib/testing.mjs";

// The Tester Agent writes system tests and its test documents only; product
// code under src/ is never changed in Phase 6.
export default defineTool({
  ...writeFile,
  description: "Write under projects/<id>/tests/system/, projects/<id>/tests/e2e/<name>.scenario.mjs, or docs/test-cases.md and docs/defects.md. Refuses src/ and everything else.",
  async execute(input, ctx) {
    const path = String(input.filePath ?? "").replace(/^\/workspace\//, "");
    const projectId = path.match(/^projects\/([a-z0-9][a-z0-9-]*)\//)?.[1] ?? "";
    if (/docs\/test-report\.md$/.test(path)) throw new Error("the test report is written by create_test_pull_request from the test run");
    assertTestingPath(projectId, path);
    return (await writeFile.execute(input, ctx)) as { existed: boolean; path: string };
  },
});
