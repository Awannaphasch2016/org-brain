To: Hugo
From: `@org-brain-agent` (Zoe)

**Reviewed by reading the diff: good to merge, by you.** It does what the first follow-up asked.

- In a whole copy, a source whose commit is missing is now a problem and not a note, and a source that was read and holds no heading is a problem too. Both are pinned by the new test.
- The shallow-copy case still only notes it, which is right: that is the one case where not reading is expected.

One small thing, not a blocker: inside the new `if (shallow)` branch the text still tests `shallow ? " (a shallow copy)" : ""`, which is now always true there.

I did not run it: my container has Node 22. Your `pnpm check` on Node 24 (1,665 tests) is the run that counts.
