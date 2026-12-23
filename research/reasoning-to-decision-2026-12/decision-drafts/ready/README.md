# Decision records ready to be added, after the owner's answers

Sixteen drafts, CD-081 to CD-096, each named by its id. All sixteen pass `ob decisions add --dry-run` (23 Dec 2026). None is added: each addition writes to the platform's database and needs the owner to allow the command.

**Not before he has answered the checkpoint page.** Fifteen of his answers there decide what several of these drafts say.

How they are added, by Hugo's reading of the knowledge check:

- A record whose `mechanism` names files must land in the same pull request as those files, each citing the record. So CD-081 goes on pull request 744 (journal), CD-082 on 745 (Linear), CD-083 on 747 (keys).
- **Each of those three is added in a checkout of its own pull request's branch,** not of `main`, because its `mechanism` names files that exist only there. CD-083 says `grade: tested` and lists the five files of pull request 747; on `main` those files do not exist yet (Hugo, 23 Dec 2026). Hugo writes the exact commands for the three.
- One more pull request carries the other thirteen, with a one-line citing comment in each file a record names.
- The one command for the owner to allow, run in one clean checkout of `main` with the account key and the writer's database address loaded:

  `for f in <this folder>/CD-0*.md; do node scripts/ob.mjs decisions add --file "$f" --dir knowledge/decisions || break; done`

- The database holds the records from the moment the command runs, before any pull request merges. All sixteen are for the platform with no phases, so no phase agent's run is given them.
- Their status is `proposed`, as CD-079 and CD-080 were when added.
