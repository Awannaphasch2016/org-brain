#!/usr/bin/env node
// The story of a project's workflow run, with a first diagnosis, as Markdown
// on stdout (lib/run-story.mjs). For a person or a phase agent finding out why
// a run stopped. Needs DATABASE_URL; reads only.
//
//   node scripts/run-story.mjs <project> [--stage <stage>] [--since <ISO time>]
//   node scripts/run-story.mjs --decision <acted-for record id>
//   node scripts/run-story.mjs --correlation <correlation id>
//
// W3-3: --decision and --correlation tell one piece of work's whole chain:
// what started it, its runs, its gate cards, each decision and each effect
// (lib/correlation.mjs correlationChain).
import { correlationChain, renderChain } from "../lib/correlation.mjs";
import { platform } from "../lib/platform-db.mjs";
import { SUBAGENT_PARENTS, diagnose, renderStory, runCost, storyOf } from "../lib/run-story.mjs";

const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? null : args[index + 1];
};
const decision = option("--decision");
const correlation = option("--correlation");
if (decision || correlation) {
  const store = await platform();
  const chain = await correlationChain(store, { decision, correlationId: correlation });
  process.stdout.write(renderChain(chain));
  process.exit(chain ? 0 : 1);
}
const project = args.find((arg, index) => !arg.startsWith("--") && !args[index - 1]?.startsWith("--"));
if (!project) {
  console.error("Usage: node scripts/run-story.mjs <project> [--stage <stage>] [--since <ISO time>]\n       node scripts/run-story.mjs --decision <acted-for record id> | --correlation <id>");
  process.exit(2);
}
const stage = option("--stage");
const store = await platform();
const rows = await store.runStoryRows({ projectKey: project, since: option("--since"), subagentParents: SUBAGENT_PARENTS });
const entries = storyOf(rows).filter((entry) => !stage || !entry.stage || entry.stage === stage);
process.stdout.write(renderStory({ project, entries, findings: diagnose(rows), cost: runCost(rows.modelCalls) }));
