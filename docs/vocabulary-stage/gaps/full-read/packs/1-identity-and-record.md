# Source pack: 1 Identity and record

45 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- A shared view has an objective half (derived) and a narrative half that nothing can derive and needs its own home | "derivable from nothing, because it is exactly what the store of record does not hold" | sk/palad/SKILL.md:234 [ok]
- A view is rebuilt when asked; nobody owes it a refresh | "There is deliberately **no refresh duty**." | sk/palad/SKILL.md:243 [ok]

## From T1-02-karant

- When harvesting a person's writing from transcripts, only turns of proven user authorship enter; injected instruction text is dropped and counted | "assistant-authored transcript text must never enter candidates" | U/harvest.md:11 [ok]
- No state is handed from one mode to the next; each reads the live store again | "**No state passes between modes.** Each re-reads the live graph, so a mode never trusts what another mode saw." | WG/SKILL.md:117 [ok]
- A gap is closed only by a later record that names it with a closing verb; a note is not a closure | "an `ANCHORED` note is NOT a closure" | WG/triage.md:28 [ok]
- Closing always records why, because what depended on it branches on the reason | "Close reason is mandatory — dependents branch on it" | WG/write-ops.md:57 [ok]

## From T1-04-karant

- An answer given is final; a wrong one is corrected by a further row, never by editing | "A mis-tap is a record row forever (append a correction, but the card can't)" | card-types.md:30 [ok]
- Every background run has a row saying what it does, why, which report it feeds, and whether the row was written at the time or filled in later; what is running is photographed at intervals | "why":"asked by Anak before building the pane into Karant UI","report":"CP","status":"running","source":"session" | agent-runs.jsonl:11 ("source":"backfilled" :1; "type":"snapshot" :12) [ok]

## From T1-05-karant

- Records that carry no signature leave authorship implicit in whoever wrote | "Our records are UNSIGNED — authorship is implicit in the writer." | DIFF:52 [ok]
- When a snapshot and a record disagree in a fold, the record's richer fields win | "snapshots update status only — they never overwrite the launcher's richer fields" | DIFF:12 [ok]
- A fixed defect's description is kept as the record of why the fix was made | "this section is kept as the record of a defect that no longer exists, because it is the reason the fix was made" | RAISE:273 [ok]
- An item fixed by later work but never closed keeps being counted: a named fault | "a gap fixed by later work but never closed, so every census still counts it" | SWEEP:4 [ok]
- Closing wrongly is the worse error, so an item with one half done stays open, and its record says which half | "a wrongly-closed gap hides real work" | SWEEP:51 [ok]

## From T1-06-karant

- An append-only ledger is corrected only by a later typed record; there is no reopen | "the ledger is append-only and there is NO reopen record" | G:320 [ok]
- A closing record must name exactly what it closes; naming a neighbour closes it too | "A CLOSURE RECORD CLOSES EVERY GAP ID ITS TEXT MENTIONS, not the one it names" | G:320 [ok]
- An agent standing in for a person may use permissions, never give binding judgement | "a phantom may EXERCISE permissions and may never ORIGINATE binding judgment" | G:169 [ok]
- The product takes a party at face value; the log knows who is behind it | "KARANT must NOT know who pulls the strings behind a seat" … "THE LOG must know the full chain" | G:201 [ok]
- Several real people acting through one login leave one name in the record | "decisions by five humans write one name" | G:421 [ok]
- Who an actor is, what body it runs on, and its records are verified three different ways | "do NOT make the machine constitutive of identity" | G:458 [ok]
- What is observed about a person's behaviour is kept outside identity | "a subjective-observation layer WRAPPING identity (not inside it)" | G:220 [ok]
- Every heard variant of a name is kept as an alias; a weak match is asked | "low-confidence match -> ASK never guess" | G:277 [ok]
- A record about another machine is a claim with a date and an origin | "Records about bodies need {as_of, measured_by, machine}" | G:453 [ok]

## From T1-07-karant

- The six kinds of writing leak: a rule that carries its own measurement, and a rule whose subject was deleted, have no kind | "a rule carrying its own measurement has no type" | shelve-runs.md:26 [ok]
- Append-only does not stop entries being left on a branch nobody reads | "not from having its appends stranded" | lens-runs.md:427 [ok]
- A replacement body passes a dated battery that grows with each recorded death; passing is not sameness | "A pass is a snapshot; sameness is held, not owned." | seatworthiness-battery-v1.md:66 [ok]
- Liveness is a beat; no "dead" record is ever written, the missing beat is the fact | "absence IS the signal, no alive:false is ever written" | seatworthiness-battery-v1.md:70 [ok]

## From T1-12-ss-automation

- A log is written so a reader can rebuild what happened without the code; success must be logged as well as failure | "If successful, logs are silent - can't reconstruct what happened" | abs/architecture-2026-01-03-logging-as-storytelling.md:204 [ok]
- Where a record is written decides whether it survives the failure it describes | "WHERE you log determines WHAT survives Lambda failures" | .claude/CLAUDE.md:98 [ok]
- A record of a check is separate from a record of the act; only the first proves the act worked | "Logs prove operation succeeded, not just that it executed" | abs/architecture-2026-01-03-logging-as-storytelling.md:265 [ok]

## From T1-13-ss-automation

- What a thing is meant for is a property of it, written when it is made as "intended for / not intended for", and findable four ways | "**Terraform/ADRs**: Document intention at creation" | CFG:640 (:449-524) [unchecked]

## From T1-14-ss-automation

- What happened is recorded without interpretation, so it can be read again when the interpretation turns out wrong | "Observations are immutable facts that can be re-analyzed when interpretations prove wrong" | README.md:367 [ok]
- Three kinds of record in a fixed order of firmness: raw observation, interpreted journal entry, formal decision | "Observations (facts) → Journals (interpretation) → ADRs (formal decisions)" | README.md:432 [ok]
- Saving is the default so nobody has to decide whether to keep a result | "**No decision overhead**: Always saved, no need to decide" | consolidate.md:330 [ok]

## From T1-16-ss-automation

- A revised spec is a new dated file that shows what was added, changed and removed; the old one is kept | "capture the delta explicitly" | commands/specify.md:960-969, 1149 [ok-elsewhere]

## From T1-17-ss-automation

- A record pointing at a thing that is gone is a named state with a named repair | "Missing directory (broken reference)" | commands/wt-list.md:100 (repair wt-remove.md:204-210) [ok]
- History is kept in one line so that cause reads in order | "Clearer causality (commits flow in order)" | commands/wt-merge.md:309 [ok]

## From T1-18-ss-automation

- A thing's intention and the reasons for its settings are written on the thing itself, so use can be checked against them. | "# INTENTION: [What is this Lambda designed for?]" | evolution/2026-01-03-boundary-verification-framework.md:544 [ok]
- One thing has different names in different systems: resolve at the edge to one canonical record, use each system's own name inside it, show the person both. | "**Pattern**: \"Resolve at boundaries, use canonical internally\" | evolution/2026-01-02-ticker-resolution.md:146 [ok]
- The person should never have to say which naming system a name comes from. | "Users should not need to specify symbol type" | evolution/2026-01-02-ticker-resolution.md:382 [ok]

## From T1-19-ss-automation

- Every document that is about one project says so at its top | "Makes project identity explicit and prominent" | evolution/2026-01-19-cross-project-isolation.md:166 [ok]
- Why | "Implicit project context leads to confusion" | evolution/2026-01-19-cross-project-isolation.md:414 [ok]
- An archive may speak of other projects; it shows method, and is checked before reuse | "Always validate before applying to current project" | evolution/2026-01-19-cross-project-isolation.md:431 [ok]
- The reasoning is journalled before a weighty change, and the decision record cites the journal | "IF ADR-worthy: /journal first → Implement → Create ADR" | evolution/2026-01-21-all.md:68 [ok]
- Why | "Captures decision context while fresh" | evolution/2026-01-21-all.md:72 [ok]

## From T1-21-ss-automation

- Knowledge work is always saved; quick questions are not; one command does not serve both | "Don't try to make one command serve both use cases" | what-if/2025-12-30-consolidate-always-persist-always-abstract.md:239 [ok]
