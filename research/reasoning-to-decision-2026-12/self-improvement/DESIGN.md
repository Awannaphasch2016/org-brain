# A self-improvement loop for Org Brain's own rules: design of a first version

Written by Zoe on 23 Dec 2026. **A design on paper. Not checked by Hugo or Ivy yet.** The owner agreed on 23 Dec 2026 that such a loop enters the plan in phase 3, starting with one run by hand on paper (Linear issue KAR-24). Nothing here changes a rule, a skill or a check.

## What it is for

Our written rules say how platform agents work: the repository's instructions, the engineering rules, the lessons, the skills, the decision records. Practice moves away from them in both directions. Sometimes practice gets better and the rule is stale. Sometimes practice gets worse and nobody notices. This loop compares the two at a regular time and proposes changes, with evidence, for a person to accept.

## Where it comes from

The owner's two earlier repositories each have one. Both were read at first hand on 23 Dec 2026.

- **SS Automation, `/evolve`** (`.claude/commands/evolve.md`): gathers 30 days of commits, journals and observations; compares written principles with practice; names each difference; proposes changes; writes a dated report; also reviews its own file.
- **SS Automation, the taxonomy of feedback loops** (`docs/FEEDBACK_LOOP_TAXONOMY.md`): when the same failure repeats, stop retrying and move up a level: question the assumption, try another path, change the way of learning.
- **Karant, `palad-evolve`** (`.claude/skills/palad-evolve/SKILL.md`): a change to the working protocol must cite the real moment where it hurt, lands only through a named person, re-runs the checks, and is recorded in a ledger.

This design keeps their content and uses what Org Brain already has to carry it.

## The first version

**Inputs, read for the last 30 days:**

| What was written down as a rule | What was done |
|---|---|
| `CLAUDE.md` and `AGENTS.md` | Merged pull requests and their descriptions on `main` |
| `knowledge/engineering/` (ENG-001 to ENG-010) | Review comments and letters on those pull requests |
| `knowledge/lessons/` (L-101 and up) | The journals of platform agents (`journal/zoe` today) |
| `knowledge/decisions/` (the decision records) | Findings recorded with `ob findings` |
| The skills under `.claude/skills/` | Linear issues and their comments |

**The comparison.** For each rule, find the moments in the 30 days where it applied. For each moment, say whether practice followed the rule. Then look the other way: find things done repeatedly that no rule covers.

**Each difference gets exactly one name:**

| Name | Means | Usual proposal |
|---|---|---|
| Followed | The rule applied and was kept | None. Counted, so that a rule nobody ever meets can be seen |
| Practice is better | The rule was not followed, and what was done instead worked, more than once | Change the rule to what is done |
| Practice is worse | The rule was not followed, and something went wrong because of it | Keep the rule; change how it is carried (a check, a tool, a clearer line) |
| Unwritten | Something done three times or more that no rule covers | Write it down, or decide it is not a rule |
| Unused | A rule with no moment in 30 days where it applied | Ask whether it is still needed. Never remove on this alone |
| Repeated failure | The same kind of failure three times or more | Move up a level: the proposal must question the assumption behind the rule, not restate the rule |

**Every proposal carries four things,** taken from Karant's guardrails:

1. The moments it rests on, each with a link. No moment, no proposal: it is written down as an idea and not proposed.
2. What exactly would change, in which file.
3. Who must accept it. A change to a decision record is the owner's. A change to a skill or an instruction is the owner's too, until he says otherwise.
4. Which check must be run again if it is accepted, and how that check was last seen to fail.

**The report** is one dated file. It ends with a count per name, and with what the run could not read.

**The ledger.** Each accepted or refused proposal becomes one line: date, what changed, the moment it rested on, who accepted. In this first version the ledger is a table at the end of the report. Whether it becomes a table in the database is a question for phase 2.

## How the principle is carried

The owner's rule: do not turn every principle into a required step or a check. So:

- The run itself is **a habit with a date**, not a gate. Nothing waits on it.
- "A proposal cites its moment" is **checked by a second platform agent on a sample**, five proposals, not by code.
- "The same failure three times means move up" is **guidance for the one who writes the proposal**, not a rule a tool enforces.

## What the first run will show

- Whether 30 days of our records are readable enough to compare with the rules at all.
- Which of the six names actually occur. A name that never occurs is dropped from the next version.
- How long one run takes, and how much of it a reader on a cheaper model can do.

## Changed after the first run, 23 Dec 2026

The first run is `REPORT-2026-12-23.md`. Ivy traced five of its proposals to their sources. From the run and her check, for the second run:

- **A seventh name, "cannot tell", with its reason:** no record of what happened next, or too few moments. The reader needed it for 22 of 90 rules. Counting the reasons shows which records are missing, which is itself something to build.
- **An eighth name, "followed, and it blocked":** rules that each hold and together stop the work. Its proposal is to settle which one yields, not to move up a level.
- **A ninth name, "text left behind":** a rule changed by a later decision and not in its own text. It is neither better nor worse practice.
- **"Practice is worse" and "repeated failure" overlap.** Keep "repeated failure" for three or more of one kind, and "practice is worse" for fewer.
- **"Followed" is counted, not sampled,** where a count is possible: for example, how many merges in the period were green.
- **The second platform agent samples named rules too,** not only proposals: at least every rule named "practice is better", since that name changes a rule.
- **Read `main` from GitHub, not from the machine's copy.** The local history was cut short, and the reader found that only by comparing counts.

## What this version leaves out

A command that runs the loop. A review of this design by the loop itself. Phase agents' own rules and prompts, which the finalized plan's fourth key result already covers through findings and experiments.

## What I am least sure of

1. **Telling "practice is better" from "practice is worse".** Both look the same in a commit. The difference is what happened next, and our records of what happened next are thin.
2. **Thirty days.** Org Brain's rules are about two weeks old in places. The first run may find mostly "unused".
3. **Who accepts.** Sending every proposal to the owner will not scale. The run should show which kinds he might hand to the three platform agents.
