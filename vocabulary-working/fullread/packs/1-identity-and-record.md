# Source pack: 1 Identity and record

90 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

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

## From T1-22-ss-automation

- A classification must cover every value exactly once | "Every numeric range maps to exactly one state" / "No gaps or overlaps in classification" | docs/SEMANTIC_LAYER_ARCHITECTURE.md:680 [ok]
- Three kinds of version, each answering a different question: release (what is running), artifact (which build), algorithm (which logic) | "Every deployed artifact must be traceable to its source code commit." | docs/PROJECT_CONVENTIONS.md:110 [ok]

## From T1-23-ss-automation

- A credential can look copyable and still belong to one place | "Credentials for webhook-based services are **context-bound, not portable**." | docs/guides/external-service-credential-isolation.md:13 [ok]
- What may be shared across environments is what has no state and calls nobody back | "Stateless API, no webhooks" | docs/guides/external-service-credential-isolation.md:60 [ok]

## From T1-24-ss-automation

- A deletion is recorded with its reason. | "**Document**: Record why files were deleted" | prune:289 [unchecked]

## From T1-25-agent-kernel-mcp

- The reason is written before the decision record. | "The \"why\" is documented before the \"what\" | evolve:1245-1248 [unchecked]

## From T1-26-agent-kernel-mcp

- A bare observation and an interpreted note are two kinds of writing with two homes | "Record facts without interpretation (immutable observations)" | commands/metadata.yaml:155 [ok]
- The interpreted kind is the journal | "Document interpreted knowledge" | commands/metadata.yaml:526 [ok]
- A failed change is marked obsolete and kept | "**OBSOLETE_**: Mark failed migrations (don't delete - preserve history)" | skills/database-migration:382 [unchecked]

## From T1-28-org-brain

- A decision and its later effect are two records; the effect follows the decision | "An effect that completes later is its own row (`kind` `effect`) that `follows` the decision row" | docs/agent-delegation.md:76 [ok]
- Removing is itself a record; refused while anything open still points at the thing | "`retire` is the only way to remove something: it writes a retirement record (`retirements`) and nothing is deleted." | docs/commands.md:71 [ok]
- The bus calls a clock-derived value a status; Book 1 says a status never reads the clock | "The bus decides each agent's status from the heartbeat's age and the queue" against "it is read from records alone" | BUS:210; books/1-identity-and-record.md:61 [unchecked]
- Book 1 uses account, key and mark as things kept, with no entry for any | "It is an entity as well, kept as the same account while its keys change" | books/1-identity-and-record.md:79 [ok]
- Three layers of one worker | "The agent is the identity, the session is its current execution instance, and the cloud session is a replaceable environment." | BUS:114 [unchecked]
- Some reports are written by code from the run, not by the agent that did the work | "opens a test pull request whose report the tool writes from the run" | README.md:16 [unchecked]

## From T1-29-org-brain

- An approval binds exact content by fingerprint; a change afterwards needs a new approval | "a design changed after its approval needs a new design run and a new approval, not a delivery" | docs/uiux-workflow-manual.md:180 [ok]
- An id follows the obligation, not the wording | "Keep a requirement's id when only its wording changes; give it a new id when the obligation changes, and say which id it supersedes" | HI/web-design-spec-lead.md:37 [ok]
- Made-up example data is flagged as such | "Set `illustrative: true` only for made-up example data." | RS/AGENT-INSTRUCTIONS.md:57 [ok]

## From T1-30-org-brain

- A requirement's identity follows the obligation, not the wording. | "Keep the identifier when the wording is clarified and the obligation stays the same. Assign a new identifier when the obligation changes." | K/guidelines/traceability.md:51 [ok]
- A removed thing stays, marked withdrawn; its id is never reused. | "A requirement ID is never reused; a removed requirement is marked Withdrawn." | K/guidelines/requirement-quality.md:24 [ok]
- Identity by content: the same text is the same thing, named by its hash. | "The same text stored again is the same prompt." | K/decisions/CD-078.md:17 [ok]
- The frozen source is never changed; changing it means a new project. | "the TOR is never changed; a change to the TOR means a new project" | K/guidelines/project-plan.md:40 [ok]
- One home per record. | "Two copies of one record must be kept in step by hand" | K/lessons/L-113.md:11 [ok]

## From T1-31-org-brain

- A settings file is worked out from decision rows, not written by hand (a projection from decisions) | "The project's `ci.json` is written from these rows." | knowledge/standards/STD-QUA-004.md:12 [ok]
- The one file holds two senses of identity: "Agent identity" is outside accounts, while "Identity" lists account under Avoid; a third line makes the name the identity | "The name is the identity; the Claude session behind it can be replaced." | GLOSSARY.md:14 (against :34 and :335) [ok]
- Sameness by content (a hash) is in use beside sameness by being kept as one (an entity) | "A different text, even by one character, is a different grader prompt." | GLOSSARY.md:124 (fingerprint at :119) [ok]
- Book 1 leans on account, key, mark, door and program with no entry for any; "program" stands where the glossary says platform, phase or delegate agent | "An account is one way in. It is an entity as well" | books/1-identity-and-record.md:79 (program at :75) [ok]

## From T2-33-karant

- A person is resolved by the written name; misheard renderings are kept as an "accent" registry; trust is held per attribute. | "Outward reach resolves through the WRITTEN name, never the agent's accent." | docs/record/phantom-roster-2026-0901.md:92 [ok]
- (same) | "Address is trusted (Anak gave it); the greeting word is not yet." | docs/record/phantom-roster-2026-0901.md:94 [ok]
- A target is named by its immutable id, never by its name. | "by immutable folder **ID**, never by folder name" | docs/record/intake-bridge-recon-2026-0906.md:73 [ok]

## From T2-34-karant

- A running thing should keep a stable name while the body carrying it is replaced; a wrong name tolerated costs more over time | "tolerating this becomes a habit whose semantic cost compounds over time on communication alignment." | docs/record/recon-queue/container-naming.md:9 [ok]
- Background jobs and agents are named actors, not a bypass flag | "background jobs and agents are first-class actors — name them" | docs/record/scouting-tsaiconf-2026-0917.md:110 [ok]

## From T2-35-karant

- A number that routes a decision is stored beside the decision, with the model id and the threshold in force | "the number belongs in the append-only record next to the decision" | docs/record/typesafe-smart-software-recon-2026-0920.md:572 [ok]
- One identity per agent, never one credential speaking as many personas, or per-agent revocation is lost | "loses per-agent identity and per-agent revocation" | docs/record/slack-agent-rooms-2026-0902.md:149 [ok]
- Evidence against oneself is never reconstructed; an empty quote stays empty | "Writing a plausible quote there would be the agent editing the evidence against itself." | evals/agents/miner/weak-evidence/fixtures/pass.md:15 [ok]

## From T2-36-ss-automation

- One thing carries several names, each belonging to a system. A typed alias table and a resolver map between them, and resolving is an explicit step at every boundary. A lookup under the wrong system's name answers "not found", which looks the same as absence. | "**Explicit Symbol Resolution**: Don't assume symbol resolution happens automatically - must be explicit at integration boundaries." | .claude/bug-hunts/2025-12-30-linebot-returns-errors-symbol-resolution-issue.md:437 (typed alias :295; the silent miss :136) [ok]
- One id ties together the records of a single act across several systems. | "**Fix**: Add correlation ID linking EventBridge → Step Functions → Lambda logs" | .claude/audits/2026-01-05-input-transformer-principle-check.md:932 [ok]

## From T2-37-ss-automation

- A journal is a fast, informal record written while the work happens, which later "graduates" into a formal form or is archived; it is a staging form, not a final one | "Journals capture knowledge **as it emerges** during development - before it becomes formal documentation." | .claude/journals/README.md:5 [ok]
- Each record form is placed on one table of speed, formality, audience and whether it may still be edited | "| **Change**" | .claude/journals/README.md:191 [unchecked]
- A journal has four kinds, each with its own template and its own destination when it graduates (decision to ADR, error to skill, pattern to skill, process to principle) | "**Graduation path**: Process changes → CLAUDE.md principles" | .claude/journals/README.md:75 [ok]

## From T2-38-ss-automation

- Refer to a thing by an address that cannot be re-pointed, not by a label that can | "Guarantee: This hash ALWAYS points to the EXACT same image" | .claude/skills/deployment/ZERO_DOWNTIME.md:479 [ok]

## From T2-41-ss-automation

- Each command declares whether its output is kept and where; if nothing is kept, use cannot be read from the files | "Cannot determine usage from file system" | .claude/validations/2025-12-30-consolidate-no-save-directory.md:212 [ok]
- A stored record of an agent, or a stored status word, is not an agent or a state unless something observes it | "`status: "idle"` - No process to be idle" | .claude/specs/flowstack-system/hive-mind-visual-model.md:130 [ok]

## From T2-42-ss-automation

- A lesson is written at the end of the check that produced it, as one named principle with do and don't lines, and the earlier wrong record gets an addendum. | "## Lesson Learned … **Principle**: \"Verify infrastructure state before assuming misconfiguration\" | .claude/validations/2026-01-05-terraform-update-required.md:254 [ok]

## From T2-45-ss-automation

- A decision is cited from the place it constrains (a dependency file points at the dated journal entry that decided it). | "See: .claude/journals/architecture/2026-01-09-chose-gspread-python-over-apps-script-for-sheets-automation.md" | requirements.txt:3 [ok]
