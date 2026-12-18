#!/usr/bin/env node
// The story of a project's workflow run, with a first diagnosis, as Markdown
// on stdout (lib/run-story.mjs). For a person or a phase agent finding out why
// a run stopped. Needs DATABASE_URL; reads only.
//
//   node scripts/run-story.mjs <project> [--stage <stage>] [--since <ISO time>]
import { platform } from "../lib/platform-db.mjs";
import { SUBAGENT_PARENTS, diagnose, renderStory, runCost, storyOf } from "../lib/run-story.mjs";

const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? null : args[index + 1];
};
const project = args.find((arg, index) => !arg.startsWith("--") && !args[index - 1]?.startsWith("--"));
if (!project) {
  console.error("Usage: node scripts/run-story.mjs <project> [--stage <stage>] [--since <ISO time>]");
  process.exit(2);
}
const stage = option("--stage");
const store = await platform();
const rows = await store.runStoryRows({ projectKey: project, since: option("--since"), subagentParents: SUBAGENT_PARENTS });
const entries = storyOf(rows).filter((entry) => !stage || !entry.stage || entry.stage === stage);
process.stdout.write(renderStory({ project, entries, findings: diagnose(rows), cost: runCost(rows.modelCalls) }));
