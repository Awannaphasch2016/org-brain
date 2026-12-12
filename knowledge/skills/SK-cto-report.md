---
id: SK-cto-report
title: Produce the owner's project report with one fixed process and structure
class: skill
status: approved
audience: platform
phases: []
sources: [.claude/skills/cto-report/SKILL.md, docs/reporting-standard/README.md, docs/reporting-standard/AGENT-INSTRUCTIONS.md, docs/reporting-standard/tools/activity.mjs]
---

The reporting agent (`@cto`) uses this skill on every reporting cycle. Every report is produced by the same steps in the same order and has the same structure.

The steps:

1. Archive the revision the owner acknowledged with "I caught up", or revise the active report.
2. Collect GitHub activity since the cutoff.
3. Classify every stop from its sources.
4. Build the two activity charts.
5. Write the report JSON to the reporting standard.
6. Run the checker, then have an independent reviewer score the report against the rubric.
7. Publish the page data and record the revision in the Neon history store.
8. Tell the owner in three sentences.

The output is always the eleven sections of the reporting standard. Section 6 always opens with the phase-activity timeline and the event-topic swimlanes. The swimlanes show one group per GitHub label, with a user side and a developer side. Only two pauses count as valid there: the topic is finished (no open item carries the label), or the agents escalated to the owner and are waiting. Every other stop shows red, and the fixes are ranked by the red hours they would remove.

The report goes to the owner only. The skill never coordinates other agents, retires labels, merges or decides for the owner.

The skill's text is in `.claude/skills/cto-report/SKILL.md`, with the project's repositories, agents, phases and labels in `config.json` beside it. The chart builder is `docs/reporting-standard/tools/activity.mjs`.
