# Plan: self-contained messages to the owner

Status: plan, 2026-12-02. The owner chose options A and B. The end-of-turn hook (option C) and the draft-then-check step (option D) are not part of it.

## The problem

Claude's replies to the owner use internal labels (WP-13, CD-028, STD-SEC-005, OD-8), project history, and links between parts of the codebase as if the owner already knew them. The owner then has to ask what something means before they can decide anything. The owner wants to be written to as a decision-maker: given enough context to understand and decide, without the content being simplified away.

The standard to meet is the owner's [Self-contained message check](https://app.notion.com/p/42a9a2439a1d805da232dd73086a06b4): seven checks every message must pass before it is sent, plus a revise loop.

## What we are building

Two changes, in one small pull request to `main`.

### A. The checklist in standing instructions (`CLAUDE.md`)

`CLAUDE.md` is the instruction file Claude Code reads at the start of every session in this repository. Adding the checklist there means every coding session in this repository applies it, without the owner repeating it.

Where it goes: a new section, "Writing to the owner", after "Scope". It stays short, because shorter instructions are followed more consistently (per the Claude Code docs).

Draft text:

```markdown
## Writing to the owner

Before every reply to the owner (answer, report, question, or decision request), check the draft and revise it until all of these hold. A short acknowledgement that asks nothing and reports nothing new is exempt.

1. It stands on its own: someone who saw none of the earlier work understands what happened, why it matters, and what it affects. No "as discussed" or "the earlier issue" without saying what it was.
2. Every label, ID, abbreviation, or project term is explained in a few words the first time it appears in the reply, or left out. This includes this repository's IDs (pull request numbers, WP-n, CD-n, STD-…, F-nnn, L-n). `docs/glossary.md` defines them; link it, but still explain the label in the reply.
3. Nothing the reader needs to understand or decide is left out.
4. Facts (with their source), assumptions or estimates, and recommendations are labelled as such. Never present a guess as a fact.
5. Each decision says what is being decided, the realistic options with one-line trade-offs, your recommendation and why, and what happens next. The owner can answer in one line.
6. Every document, file, pull request, or page the reply relies on is linked.
7. The reply makes sense without opening any link.

Then cut padding, repetition, and process narration, and put the answer or decision first.

Self-test: could the owner act on this today without asking a follow-up?

When you add a new kind of label to the repository, add it to `docs/glossary.md` in the same pull request.
```

### B. A glossary (`docs/glossary.md`)

One page that defines every kind of label used in this repository and its conversations, with an example and where each is recorded. Claude explains a label in the reply itself and links the glossary for more detail; the glossary does not replace the explanation (check 7).

Contents:

| Section | Entries |
|---|---|
| Labels for records | D-n (owner decisions, 30 Nov), OD-n (questions from the knowledge-base session), Q-n (questions from the iteration-3 session), CD-n (company decision records), STD-XXX-n (standards, with the area codes GOV, SEC, QUA, DOC, DEV), ENG-n (platform engineering rules), DEF-n (defaults), L-n (lessons; L-001 up for project agents, L-101 up for platform builders), DS-name and SK-name (design systems, shared skills), F-nnn (findings from a project run), OI-nnn (open items in a project's register) |
| Labels for plans | WP-n (work packages of the knowledge-base plan), T1 to T6 (themes of the improvement plan), PR-n in the iteration-3 plan |
| Project documents | TOR, SRS, FR / NFR / AC, IS, C-nnn, D-nnn and P-nnn in an architecture, ISS-nnn, TC-nnn, D-nnn in a defect log, baseline, gate, gate card |
| Platform terms | ISO Workflows, phase, Intelligent Unit (writer and verifier), Eve, sandbox, open-items register, stack profile, the three dependency layers, project check, preview |

Each entry: the label, what it means in one sentence, one example, and where it is recorded (a link). Where a record lives in an unmerged pull request, the entry says so.

## Steps

| # | Step | Who | Done when |
|---|---|---|---|
| 1 | Write `docs/glossary.md` from the table above, checking each definition against the repository | Claude | Every label used in the conversations of 30 Nov to 2 Dec has an entry with an example and a link |
| 2 | Add the "Writing to the owner" section to `CLAUDE.md` | Claude | The section matches the draft above, or the owner's edits to it |
| 3 | Run `pnpm check`, open one pull request with both files | Claude | Checks pass |
| 4 | Review the wording of the checklist and the glossary; merge | Owner | Merged to `main` |
| 5 | Measure for two weeks (see below) | Owner, with Claude's help | Two weekly reviews done |
| 6 | Decide: keep as is, adjust the wording, or add the end-of-turn hook | Owner | Decision recorded |

Step 3 changes only documentation and `CLAUDE.md`, so it does not redeploy anything that affects a running project. It can merge at any time.

## How we will know it works

Two measures, reviewed once a week for two weeks:

1. **Clarification count.** How many times the owner has to ask what a label or reference means, or what is being asked of them. Target: none about labels, at most one about anything else, per week.
2. **Spot check.** Five substantive replies a week, scored against the seven checks. The owner can do it, or ask a Claude session to score them with the checklist as the rubric. Target: at least four of five pass every check.

If either target is missed in the second week, the next step is to adjust the instruction wording first, and only then consider the end-of-turn hook (option C). C can only ask Claude to write a second, corrected reply; it cannot edit the first.

## Limits

- **Instructions are followed, not enforced.** The Claude Code docs say instruction files guide behaviour but do not guarantee it. Long technical turns are where slips are most likely.
- **This repository only.** The section applies to Claude Code sessions in this repository. Other repositories, claude.ai chats, and the ISO Workflows agents' Slack messages to the owner are not covered. The Slack agents have the same problem; fixing their messages would be a separate change to their instructions and gate cards.
- **The glossary needs upkeep.** A new kind of label without a glossary entry brings the problem back. The `CLAUDE.md` section asks for the entry in the same pull request; nothing checks it automatically.
- **Cost.** About 500 to 800 more input tokens per turn for the `CLAUDE.md` section, usually served from the prompt cache (an estimate, not a measured figure). Replies may get somewhat longer where labels need explaining.
