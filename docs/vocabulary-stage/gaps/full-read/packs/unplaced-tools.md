# Source pack: Unplaced: Tools

6 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-03-karant

- Every check ends in one standard result line; a refusal prints none and a skip is never a pass | "A refusal (missing env, an interlock) prints NO summary line." | CLAUDE.md:578 [ok]

## From T1-15-ss-automation

- Two layers for a command line: one says when and why, the other how | "**Justfile** = Intent (WHEN/WHY) ... **dr CLI** = Implementation (HOW)" | evolve.md:243-245; list-cli.md:27 [ok]

## From T1-21-ss-automation

- A command interface in two layers: one says when and why, one says how; a checker keeps them equal | "Justfile (intent/WHEN/WHY) + dr CLI (implementation/HOW)" | .claude/processes/cli-justfile-maintenance.md:7 [ok]
- When a group of commands earns a shared prefix: four or more, an unambiguous short form, a specialised use, a precedent | "4+ related commands in same domain" | what-if/2025-12-24-worktree-command-naming-wt-prefix-vs-worktree-suffix.md:394 [ok]
- A vague command is split into commands that each do one thing | "Split \"cleanup\" into explicit \"merge\" and \"remove\" operations" | what-if/2025-12-24-worktree-command-naming-wt-prefix-vs-worktree-suffix.md:26 [ok]
- Finding a command by its action and finding it by its domain pull against each other | "Action-first … Better for action-based discovery / Namespace-first … Better for domain-based discovery" | what-if/2025-12-24-worktree-command-naming-wt-prefix-vs-worktree-suffix.md:298 [ok]
