# Source pack: The manual

20 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-02-karant

- Steps only a person can do are given as a guided interactive script, never invented, confirmed before anything irreversible | "never invent steps that may not exist" | S/wizard/SKILL.md:29 [ok]

## From T1-06-karant

- A new intake surface ships with one worked example | "An empty intake board cannot be written into" | G:314 [ok]

## From T1-07-karant

- A corpus of working techniques, each with the session that proved it and its cost | "a technique with no session behind it does not belong in this file" | harness-tips.md:5 [ok]

## From T1-13-ss-automation

- A change proposal states intent, kind of change, risk level, breaking changes, a review checklist and a rollback plan, and says plainly it is not a diff | "**This is a design document**, not a git diff." | DIFF:36 (:12-19, :445-459) [unchecked]

## From T1-14-ss-automation

- When a repeated request deserves to become a named command, and when it does not | "Create a command when you need: - **Explicit control** over when workflow runs" "**Don't create a command for**: … One-time operations (just ask Claude)" | README.md:936-945 [ok]
- An interface habit: infer the mode from the input, say what was inferred, ask when unclear, and always allow an explicit override | "Detected goal decomposition - correct? (y/n)" "Ambiguous decomposition - please clarify" | decompose.md:167, 139 [ok-elsewhere]
- Plain language is the main interface; explicit subcommands are kept for the practised user | "**Low cognitive energy** - just say what you want. Natural language is the primary interface." | README.md:164 [ok]
- A tool's own page states when not to use it, the ways it is misused, the measures of its success, and what triggers an update to it | "### Update Triggers" "## Success Metrics" "### ❌ Using /context for Exploration" | context.md:656, 700, 713 [ok-elsewhere]

## From T1-15-ss-automation

- How to write one: at once, honest, short, with the reason | "**Journal immediately** while context is fresh ... **Be honest** about uncertainties and failures ... **Keep it short** (2-5 minutes to create)" | journal.md:848-851 [ok]
- What not to do | "**Over-think format** (templates are guidance) ... **Wait too long** (context fades fast) ... **Skip the \"why\"** (most important part) ... **Hide failures** (document what didn't work)" | journal.md:855-858 [ok]
- Joining is a fixed sequence: tools, access, setup, reading in order, known pitfalls, a trivial end-to-end task, core concepts, one real task | "Onboarding should be systematic, documented, and include learned lessons" | onboard.md:42; phases :83-699 [ok]
- The newcomer's trouble goes back into the joining guide | "Update this command with lessons learned" | onboard.md:788-799 [ok]

## From T1-16-ss-automation

- A reusable procedure may be written only from several observed runs; one run gives a reproduction, not a procedure | "**Why bad**: No pattern to extract, will be guesswork" | commands/runbook.md:789-796 [ok]
- A procedure carries its owner, the date it was last validated and how often it is reviewed; critical ones monthly | "**Last Validated**: {Date from most recent observation}" | commands/runbook.md:165-169, 745-761 [ok]
- A procedure is good when a stranger can run it and no step needs judgement | "No ambiguous steps (\"check if it looks good\")" | commands/runbook.md:767-773 [ok]

## From T1-18-ss-automation

- Before adding a tool, test it for redundancy against existing ones; prefer extending an existing one. | "Enhance existing metacognitive commands instead of creating redundant skill." | evolution/2026-01-03-metacognition-phase2-phase3-complete.md:19 [ok]

## From T1-19-ss-automation

- Adding a new command means registering it in every index that routes to it; a five-item list | "This checklist prevents future integration gaps." | evolution/2026-01-18-proof-command-integration.md:245 [ok]
- An explanation names its reader and its form at the top, and ends with things to try | "**Audience**: Beginner / **Format**: Tutorial" | explanations/data-pipelines-overview.md:3 [ok]

## From T1-20-ss-automation

- One decision tree, asked in fixed order, places any new content (external access? automatic when relevant? invoked by the person? always? reference?) | "New content to add?" | 2025-12-25-skills-vs-mcp-modularity-principles.md:691 [ok]

## From T1-21-ss-automation

- The form of a maintenance process: when to check, how to verify, what to update, who is responsible, triggers, escalation by priority, metrics, feedback | "## WHEN to Check Synchronization" … "## WHO is Responsible" … "## Escalation" … "## Success Metrics" | .claude/processes/cli-justfile-maintenance.md:26, :200, :346, :366 [ok-elsewhere]
