# Source pack: 2 Knowing

226 ideas reported by the full read that the merged gap list did not hold. Each line: the idea, the source's words, the place. A mark after the place says whether the quote was found there by a script: ok, ok-elsewhere (in the file, not at that line), or unchecked.

## From T1-01-karant

- Four grades of evidence, model self-assessment last | "Observable reality > deterministic verifier > model judgment > model self-assessment." | sk/palad/SKILL.md:97 [ok]
- A check that reads the author's own source cannot see the result | "A check that reads source can only confirm what the author wrote. It cannot see what a person meets." | agents/builder.md:18 [ok]
- Three verdicts; "cannot verify" names the probe that would settle it | "Never a fourth state. \"Looks right\" is not a verdict." | agents/verifier.md:27 [ok]
- A running process older than its file voids every claim about behaviour | "If the running process is older than the file, every behavioural claim is void" | agents/verifier.md:35 [ok]
- A probe that changes what it measures says so; nothing is edited while measured | "Never restart or edit a thing while it is being measured." | agents/builder.md:42 [ok]
- A summary of a conversation is a lossy second-hand source | "Every move except **Continue** turns a **primary source** into a **secondary source**" | sk/ask-matt/PHASE-BOUNDARIES.md:44 [ok]
- Each step gives the reader a check that does not pass through the agent | "The fifth column is the only one that is not the agent's word" | sk/before-after/SKILL.md:122 [ok]
- Review axes are reported apart and never ranked into one winner | "Reporting them separately stops one axis from masking the other." | sk/code-review/SKILL.md:89 [ok]
- A watcher reads from a recorded baseline, as a resumable window | "The baseline is a RESUMABLE WINDOW, not a skip-or-read switch." | sk/harness-tips/SKILL.md:34 [ok]
- A person's understanding is tested by consequences, with each wrong option a named misreading | "Every distractor is a **diagnosis**" | sk/quizz/SKILL.md:34 [ok]
- The comparison used as proof must be as strong as affordable; counts hide reordering | "Count, exit code and pass/fail set are all invariant under a reordering; bytes are not." | sk/refactor/SKILL.md:45 [ok]
- A subject is walked through its scenarios; where it has no answer of its own is the finding | "A covered verdict without named carriers is a mood, not a verdict." | sk/scenario-test/SKILL.md:46 [ok]
- A subject passes a boundary probe by saying it does not cover the case | "The probe passes when the subject *says so* rather than improvising an answer" | sk/scenario-test/SKILL.md:39 [ok]
- A test whose expected value is computed the way the code computes it can never disagree | "Expected values must come from an independent source of truth" | sk/tdd/SKILL.md:31 [ok]

## From T1-02-karant

- Surface features of a text prove neither a fault nor who wrote it | "Punctuation, vocabulary, cadence, and structure alone prove neither a defect nor authorship." | U/core-contract.md:17 [ok]
- Confidence in a judgment is not permission to act | "Choice/Score confidence summarizes distribution concentration, not overall workflow correctness or permission to act." | S/typesafe-ai/SKILL.md:133 [ok]
- A typed answer guarantees form, not truth; always offer a "none fits" answer | "Typed output guarantees the interface, not truth." | S/typesafe-ai/SKILL.md:142 [ok]
- On failure, four sources are told apart | "Separate missing evidence, model errors, code errors, and service failures." | S/typesafe-ai/SKILL.md:147 [ok]
- A past fault has three zones: what seeded it, what hid it, what exposed it; the hiding tells most about the system | "Latency is usually the richest and the most ignored: it describes the system, not the fault." | S/why/SKILL.md:21 [ok]
- Hindsight is excluded from causes | "A cause that required knowing the future is not a cause; it is a wish." | S/why/SKILL.md:45 [ok]
- A cause is separated from a coincidence by a written counterfactual; all surviving conditions are kept, not one elected | "Keep the plural: name every condition that survives, rather than electing one." | S/why/SKILL.md:52 [ok]
- Each link of a causal story cites evidence or is marked as inference | "a chain is a narrative, and a narrative persuades whether or not it is true" | S/why/SKILL.md:38 [ok]
- Explaining a fault is kept apart from deciding the remedy | "an analysis that carries its own remedy bends toward the remedy, and the bend is invisible from inside" | S/why/SKILL.md:82 [ok]
- Fault analysis sees only faults that surfaced; the dormant ones are more numerous and every report says so | "By construction there is no evidence about the ones still dormant, and they are the larger population." | S/why/SKILL.md:85 [ok]
- A gap is either judged (someone noticed) or derived (structure showed it); the kind says who can find more | "The split is not decoration: it says who can find more of that kind." | WG/sequence.md:33 [ok]

## From T1-03-karant

- The check on whether the sources can answer runs before the search, not after | "A system that searches first and checks second will always find a reason to answer." | CLAUDE.md:453 [ok]
- When another machine ran the test, the report names the machine, commit and time and never speaks as if the reporter ran it | "A RUNNER DOES NOT CHANGE THIS RULE. It changes who the sentence is about." | CLAUDE.md:497 [ok]
- A check done by reading can find a defect and can never certify soundness | "It can say "this is wrong"; it can NEVER say "this builds"." | CLAUDE.md:197 [ok]
- Each check states in words what it cannot establish | "What it CANNOT establish: that a link reaches a mailbox." | CLAUDE.md:655 [ok]
- The index of what is known is generated, and each entry is the file's own opening words | "Each purpose below is the file's own first heading and lead sentence, never a summary written here." | CLAUDE.md:1260 [ok]
- An observation names what it could see and what it could not | "a checked-empty inbox is "checked, nothing new", never "nothing happened". Name the granularity" | docs/agents/cadences/funnel-sweep.md:30 [ok]
- Material taken from elsewhere records the exact version taken, or later differences cannot be read | "Without a recorded base commit the direction is unrecoverable" | docs/agents/skills-manifest.md:36 [ok]
- An experiment has a fixed form and refuses to run when the form is incomplete | "An incomplete declaration must refuse to run, not run vaguely." | docs/experiments/TEMPLATE.md:6 [ok]
- Three controls: break it on purpose, reach the fact a second way, move the boundary | "Re-cut (M): move the loop boundary; the conclusion must survive." | docs/experiments/TEMPLATE.md:44 [ok]
- What the experiment proved and what the run happened to find are reported in separate sentences | "what the EXPERIMENT proved (its objective, via its controls) and what the RUN happened to find" | docs/experiments/TEMPLATE.md:49 [ok]
- The instrument is part of the proof and is committed; the judge is a command or a named person | "Looks right to the runner" is not an oracle." | docs/experiments/TEMPLATE.md:39 [ok]
- An inferred relation is shown as an inference | "a relation the graph does not store is rendered as a visible inference, never as fact" | docs/plan.md:147 [ok]

## From T1-04-karant

- A quiet test period cannot show the alarm would have sounded; a deliberate kill is owed before "pass" | "the alarm-would-fire canary the clean soak cannot prove" | capability-trials.jsonl:8 [ok]
- A search result may be relied on only if it does not depend on where the search began; test by starting elsewhere | "shuffle the entry point of a screen with a known verdict; the candidate SET must be unchanged, or the screen is order-dependent and its binding is not sound" | capability-trials.jsonl:10 [ok]
- Whether a search is complete is tested by predicting beforehand that a new start finds nothing | "run a fourth entry point and predict in advance that it finds nothing new; if it finds something new again, the sampling is nowhere near saturated" | capability-trials.jsonl:10 [ok]
- A trial has a positive check, a negative control and a sameness check, all written before the output is read, and is not graded until all three ran | "the read cannot succeed by accident" ... "Not graded until all three run." | capability-trials.jsonl:21 [ok]
- A trial can be invalid or blocked without result; these are not pass and not fail | "Its first refuse-canary was INVALID (probe quoting, not sandbox behavior) and must be re-run before any isolation claim." | conclusions.jsonl:7 (also "BLOCKED-INCONCLUSIVE", capability-trials.jsonl:24) [ok]
- Getting the same answer several times shows steadiness, not truth | "agreement across trials measures stability, never truth — a deliberately inert instrument passed 3/3" | conclusions.jsonl:3 [ok]
- A second-hand source is tested by checking its claims against the first-hand one, and the test's own miss is recorded | "Manipulation check vs the secondary article: 4/5 claims CONFIRMED in the primary ... the string check false-negatived" | capability-trials.jsonl:14 [ok]
- Two changes can each be right alone and wrong together with no visible conflict, so the joined result owes its own check | "an empty clash list is not "these compose"" ... "run the criteria on the MERGED state" | concurrency-vocabulary-2026-0902.md:404, :407 [ok]
- Two approvals from the same model are one view used twice; the two parties must differ in kind or in declared viewpoint | "Two same-model agents are NOT two eyes; they are one lens invoked twice" | coordination-patterns-2026-0901.md:150 [ok]
- A review states the weak link in its own evidence | "corroborated across three references, not quoted from the paper directly — worth a human confirming the exact wording before it is leaned on hard" | coordination-patterns-literature-audit-2026-0903.md:89 [ok]
- Some things join without any conflict mark and break anyway; after joining, one rule from each side is broken on purpose | "git unions text, not intent. After merge, one rule from EACH side is broken on purpose and watched go red" | deltas/chain-merge/d1-runtime.md:63 [ok]
- A failure belongs to the stage that owns its cause, and is recorded there instead of tried again blindly | "A suite that fails on a missing table is a Δ4 finding, not a Δ1 failure — recorded as such, not retried blind." | deltas/chain-merge/d1-runtime.md:39 [ok]

## From T1-05-karant

- Checks fall into three classes: live observation, pattern over source text, pure logic on imported functions | "The 115 split three ways, not two" | DESK:257 [ok]
- A check that reads the source confirms only what the author wrote | "a check that reads the source can only confirm what the author wrote, never what the user gets" | DESK:9 [ok]
- A verifier's verdicts are confirmed, false or unverifiable; unverifiable is reported, never rounded | "CONFIRMED 6 · FALSE 1 · UNVERIFIABLE 2" | DESK:37 [ok]
- Before a probe's positive result is believed, the probe is tested on a case that should be negative | "The instrument was calibrated before this was believed" | DESK:77 [ok]
- Two sound observations that disagree mean the fact changed between them | "The two observations are both sound and they disagree, which means the fact changed between them." | DESK:87 [ok]
- A probe that would change the state it measures is not run | "is one that would change the state it is measuring, so it was not run" | DESK:126 [ok]
- A probe that cannot tell two causes apart is not run | "a probe that cannot discriminate would have produced a confident wrong answer rather than no answer" | DESK:178 [ok]
- A verifier discloses the side effects of its own probes and accounts for everything it sent | "**Side effect I caused, disclosed:**" | DESK:131 [ok]
- Means and opportunity are written as a correlation, not a finding | "That is means and opportunity, not evidence, and it is written here as a correlation rather than a finding." | DESK:100 [ok]
- A count states the definition it depends on, and what the counter was not cleared to see | "with the qualification that it depends on a definition" | DESK:297 [ok]
- A verification report ends by naming the most load-bearing claim still unverified and what would close it | "the claim closest to the user's hand and the furthest from any evidence" | DESK:311 [ok]
- If the subject changed during verification, that is said first and every observation is time-stamped | "A moving target, and it must be said first." | DESK:15 [ok]
- A store can return your data unchanged while the engine that acts on it has dropped it | "The worst kind of wrong: undetectable by read-back." | DIFF:56 [ok]
- Comparing two copies with each other does not compare either with the source | "parity holds over two identically broken files" | RAISE:99 [ok]
- A list of what must change is measured by adding one instance and reading the failures | "The original table was assembled by reading; it was then MEASURED" | RAISE:34 [ok]
- A claim that could not be proved in this run is kept, marked as resting on something other than evidence taken here | "on the strength of the check's own header, not on evidence taken here" | RAISE:188 [ok]
- A source cited with permission can be made citable under a visible label of its class | "citable WITH labeled provenance" | DEMAND:18 [ok]

## From T1-06-karant

- Some faults cannot be found from inside | "a body cannot discover, from inside, a deficit that leaves no trace inside" | G:454 [ok]
- Record what a name resolved to, not only whether the act succeeded | "RECORD THE RESOLUTION not the outcome — emit claimed-vs-resolved side by side" | G:483 [ok]
- Three kinds of failure need three kinds of detection | "raises (free) · returns-wrong (needs an oracle) · returns-valid-but-other-world" | G:484 [ok]
- Evidence is made in a hierarchy, and its strength is a partial order | "TEST = one check, meaningful only GIVEN an environment + purpose; TRIAL = a group of tests with a purpose; EXPERIMENT = a set of trials against a hypothesis" | G:300 [ok]
- Evidence is capped when maker and checker are the same | "self-reported compliance is anecdote, independently verified is a unit of truth" | G:308 [ok]
- A reversal of an earlier conclusion names its type | "'we were wrong once' becomes an audit trail, not an apology" | G:445 [ok]
- A record sits at the finest grain the evidence supports, no coarser and no finer | "coarser silently loses truth" … "finer fabricates it" | G:394 [ok]
- A fix that works but is not propagated leaves the record worse than reality | "un-propagated success = reality BETTER than record" | G:358 [ok]
- Agreement across repeated runs is not correctness | "repeatability is orthogonal to correctness" | G:540 [ok]
- An empty search result needs a positive control | "A search over an unknown file type needs a positive control run in the same command" | G:537 [ok]
- A limit on what is read is stated and says what it dropped | "a cap is a named constraint (stated) or it does not exist; a coverage cap must print what it dropped" | G:546 [ok]
- A report keeps what was proved apart from what was happened upon | "'what the experiment proved' and 'what the run happened to find' in separate sentences" | G:564 [ok]
- Unstated assumptions are found by mining their failures | "presuppositions are SILENT when satisfied and LOUD on FAILURE" | G:439 [ok]
- A concept counts as true only if it accounts for every path its data takes | "flow is the highest EVIDENCE GRADE, not the definition" | G:424 [ok]
- An agent's own notes about a project are searchable but never quotable as evidence | "agent-understanding must be a SEPARATE, clearly-labeled DERIVED layer" | G:256 [ok]
- A citation shows what class of source it is | "a citation carries its SOURCE CLASS visibly" | G:393 [ok]
- Whether a thing can be used is a fact about thing, user and setting together | "record 'X affords A to P under E'" | G:429 [ok]
- Independent checking must be adversarial, not a second helper | "a second body helping produces the same blind spot twice in parallel" | G:531 [ok]
- Which parts make up a loop is declared before measuring it | "nothing checks a conclusion survives a re-cut of the loop boundary" | G:560 [ok]

## From T1-07-karant

- When a theory's form changes, every old instance is re-read; "unchanged" is a checked verdict | "A schema change to the theory obliges a checked pass over the corpus" | maturity-ladders.md:162 [ok]
- A check must read what a person meets (a sent message), not a symbol in the source | "A control that exists in the source and not on the phone is the same as no control" | session-regression-audit-2026-0921.md:98 [ok]
- A fixed text can become false with no edit, because the thing it describes changed | "A verbatim check cannot see this class of failure at all." | lessons.md:107 [ok]
- A reference case records how a rule became a mechanism, wrong turns included | "The wrong turns are the point." | reference-cases/beat-lift-2026-0920.md:13 [ok]
- Each link verified is not the chain verified | "Each link is verified and the chain never was" | reference-cases/beat-lift-2026-0920.md:103 [ok]
- Predictions are written dated, with what would falsify each | "Falsified if neither has a vendor-owned repo or hosted endpoint by then." | protocol-map-2026-0906.md:137 [ok]
- Build against what the interface was seen to send, not its documentation | "Writing to the documentation would have produced a silent no-op." | hook-payloads.md:44 [ok]
- A change is tested against a recorded baseline; two runs from different snapshots are never compared | "re-run rather than argue" | refactor-targets.md:215 [ok]
- Edit counts mislead where agents rewrite whole files, so a person rules on the target | "an agent rewrites a whole file as readily as it edits one line" | refactor-targets.md:35 [ok]
- A fix can succeed while records still state the problem | "reality BETTER than record" | semantic-space-analysis-2026-0906.md:39 [ok]

## From T1-08-karant

- What the system itself generated must never return as quotable evidence; the mark travels inside the content, because that survives the route a person takes. | "material that may inform but must never be quoted" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:466 [ok]
- Generated records and received records live in separate stores, with a deliberately shared vocabulary so they can be read side by side. | "an AI draft made indistinguishable from a vendor's record, in the table a reviewer trusts" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:544 [ok]
- A result relayed from another party keeps who ran it, on what, and when; the relayer never states it as its own. | "must not launder someone else's assertion into its own" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:358 [ok]
- The check for whether one may answer runs before the search, never after. | "A system that searches first and checks second will always find a reason to answer." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:784 [ok]
- An answer has exactly three states: stated, sources silent, source never supplied. | "There is no fourth state." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:150 [ok]
- Two checks that share a cause are one confirmation, not two. | "reports it as two independent confirmations" | /home/user/awannaphasch2016/karant/docs/spec/RUNNER.md:268 [ok]
- A research document separates what sources state from what is inferred, and marks what could not be traced. | "Every section separates what official sources state from what is inferred." | /home/user/awannaphasch2016/karant/docs/research/extraction-tooling-2026.md:8 [ok]
- A document opens with a table saying how each class of its claims was established. | "how it was established" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:35 [ok]
- A benchmark of something one would not deploy is a prior; a reading of one vendor is a survey, not a comparison. | "treat that as a prior, not a result" | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:116 [ok]
- A limit is stated as a property of its true subject (the environment or the product); misattributed, it is read as permanent. | "was written about the environment and has been read since as a statement about the product" | /home/user/awannaphasch2016/karant/docs/spec/FACTORY.md:76 [ok]
- The riskiest assumption is tested first, with a written criterion that ends the project. | "stop and report. The product does not work." | /home/user/awannaphasch2016/karant/docs/spec/PHASE-1.md:71 [ok]

## From T1-10-karant

- Evidence has three grades: may be quoted, may inform but not be quoted, may not inform at all | "That forbids QUOTING; it explicitly permits INFORMING an answer." | docs/spec/SPRINTS.md:2753 [ok]
- The check for missing sources runs before the search, and a refusal is not an answer plus a caveat | "Do not answer and then add a caveat." | skills/karant-review/SKILL.md:34 [ok]
- A system's own output must never come back in as citable evidence | "Karant's own output, downloaded and re-uploaded, was retrievable AND quotable" | docs/spec/SPRINTS.md:4579 [ok]
- A maker asked whether it is finished answers from what it meant to do; the checker reads the product | "Verify reads what is in STORAGE, not Execute's account of it" | docs/spec/SPRINTS.md:4322 [ok]
- Use finds what checks cannot: correct parts with no wire between them | "Four correct components and no wire between two of them" | docs/spec/SPRINTS.md:2260 [ok]
- Two copies that agree prove consistency, not truth; the product can move under both | "they were caught by asking whether the thing still matched the idea" | docs/spec/SPRINTS.md:4598 [ok]
- An interface's documentation is a claim until a real response has been seen | "Treat the first real call as a test, not a deployment." | docs/spec/SPRINTS.md:1371 [ok]
- The same warning from the hook side: writing to the documented payload would fail silently | "Writing to the docs would have shipped a silent no-op." | scripts/hooks/README.md:247 [ok]
- A hold (has it run?) and a caveat (it ran; what may I do with it?) are two fields | "Collapsing the second into the first is how a lifted hold quietly takes a real limitation away with it." | docs/spec/SPRINTS.md:2180 [ok]
- "Blocked on a person" is itself a claim to check | "THESE WERE NOT BLOCKED ON A HUMAN. NOTHING HAD EVER RUN." | docs/spec/SPRINTS.md:2960 [ok]
- A guard tests the property, not the label | "interlock 4 asks whether the target holds anything, not what it is called" | docs/spec/SPRINTS.md:709 [ok]
- A baseline holds for one snapshot of the world; a one-line difference is more likely the world than you | "If exactly one line of the diff changed, suspect the world before you suspect yourself." | scripts/guards/REFACTOR-LOG.md:258 [ok]

## From T1-12-ss-automation

- Correct on the page is not correct where it runs: map where a thing executes before judging it | "Code correctness ≠ Execution correctness" | abs/META-2026-01-03-boundary-blindness-graduation.md:14 [ok]
- Every boundary has two sides, each with its own starting conditions; checking the caller says nothing about the callee | "Each boundary has two sides with own initial conditions (env vars, permissions, config) that must be verified" | abs/META-2026-01-03-boundary-blindness-graduation.md:419 [ok]
- A test must cover the crossing, not the two ends | "It tests the **transition itself**, not just the states before and after" | abs/architecture-2026-01-03-cross-boundary-contract-testing.md:15 [ok]
- To find an untested boundary, ask what each side assumes and what happens when the assumptions conflict | "**If no test exists, you found an untested boundary.**" | abs/architecture-2026-01-03-cross-boundary-contract-testing.md:288 [ok]
- The most dangerous boundary is one that looks like an ordinary call | "Invisible boundaries (Lambda invocations, async triggers) most dangerous" | abs/failure_mode-2026-01-03-boundary-blindness.md:672 [ok]
- Evidence has four layers of rising strength (surface, content, observability, ground truth); stopping at the first is the named fault | "Execution completion ≠ Operational success" | .claude/CLAUDE.md:85 [ok]
- When the strongest evidence is blocked by an unrelated fault, decide on the strongest layer still reachable, and say so | "When ground truth blocked by unrelated failure, rely on highest available evidence layer for decision" | abs/decision-2026-01-03-deployment-blocker-resolution.md:157 [ok]

## From T1-13-ss-automation

- A lesson from a run is stored as a pattern with three parts (what triggered it, what solved it, the state of the world then) and is found again by likeness of situation | "trigger: this.lastDeviation," | agents/goal/agent.md:416 (:410-420; retrieval :463-475) [ok]
- A stand-in is legitimate while a contract is being designed; any stand-in left in the shipped thing is a fault found by a scan. Two agents hold the two halves | "no surprises, no mock implementations, no fake data dependencies" | agents/testing/production-validator.md:395; "// Define collaborator contracts through mocks" agents/testing/tdd-london-swarm.md:63 [ok]
- Check how parts talk to each other, not what they hold | "// Verify the conversation between objects" | agents/testing/tdd-london-swarm.md:81 [ok]
- Five layers of correctness; the top two are "the settings fit the need" and "the use fits what the thing was made for" | "Not \"can't connect\", but \"CAN connect but SHOULDN'T\" | CFG:58 (:153-182) [unchecked]
- Settings should agree with intention; where they do not, it is one of two errors (wrong setting, or wrong use) | "Configuration should ALIGN with intention." | CFG:551 (:552-553) [unchecked]
- A boundary check names instances, not kinds: the "conceptual what" against the "physical what" | "You can't verify a contract without knowing WHO the contracting parties are." | ENT:71 (:12-16, :45) [unchecked]
- For one task, an inventory of assumptions: stated, unstated, untested | "Surface implicit assumptions (what you assumed but didn't state)" | META:435 (:277-285) [unchecked]
- A root cause is stated in two halves, the technical one and the rule that was not followed | "**Process**: Violated Principle #20 (didn't verify boundary) + Principle #15 (wrong deployment order)" | META:412 [unchecked]

## From T1-14-ss-automation

- A learning loop in five named stages: capture, analyse, generalise, interpret, revise the rules | "/observe → /decompose → /abstract → /journal → /evolve" "(capture)  (analyze)   (generalize) (interpret) (meta-learn)" | README.md:344-345 [ok]
- The journal is the agent's own notebook of interpreted lessons, in four categories: design choices before a formal decision, bug solutions, reusable patterns, improvements to its own process | "`architecture` - Pre-ADR exploration, design decisions" … "`meta` - Process improvements, tooling enhancements" | README.md:93-97 [ok]
- Synthesis has two layers: tactical (resolve contradictions, fill gaps, unify) and strategic (extract what can be reused) | "**Tactical**: Resolve contradictions, fill gaps, unify model" "**Strategic**: Extract reusable patterns (always)" | consolidate.md:41-42 [ok]
- A resolved contradiction records what conflicted, which side reality supported, and why the conflict existed | "Explain why contradiction existed (outdated docs, misunderstanding)" | consolidate.md:423 [ok]
- A synthesis names its gaps and open questions; a list of sources is not a synthesis | "Don't hide gaps" "just listing sources isn't consolidating" | consolidate.md:567-568 [ok]
- Two ways to establish a claim: by evidence, and by deduction from constraints | "\"What MUST be true given constraints?\" - deductive reasoning complements empirical validation" | README.md:155 [ok]
- A validation has four results, the fourth being "could not tell" | "✅ TRUE" | README.md:119 [unchecked]
- Failure analysis asks two questions of every assumption: was it checked, and did it hold | "**Verified?** ✅ Yes" | decompose.md:466-467 [ok]
- A failure is traced as a chain from root cause to what was seen | "Root cause … Immediate effect … Secondary effect … Observable symptom" | decompose.md:483-489 [ok]
- Hypotheses are ranked, tested one at a time, and each ends eliminated, confirmed or uncertain | "Status: Eliminated" | bug-hunt.md:228, 783 [ok]
- How sure one is of a cause is defined by the kind of evidence behind it | "**Confidence**: High (reproduction steps work)" | bug-hunt.md:246 [ok]
- An investigation report keeps its trail: what was checked, what was ruled out and why, tools used, minutes spent | "## Investigation Trail" "**What was ruled out**:" "**Time spent**:" | bug-hunt.md:697-714 [ok]
- An unfinished investigation reports what is known, what is not, and the next steps | "**What we know**:" "**What we don't know**:" | bug-hunt.md:621-627 [ok]
- A command that returns a reading list for one task: three to five files, why each matters, what to look for, which lines | "**Why relevant**: {Explanation} **What to look for**: … **Lines to focus on**: {Line ranges}" | context.md:136-139 [ok]
- An explanation of a change separates what changed from why, and marks the why as inferred | "**Why changed** (inferred):" | diff-explain.md:139, 83-86 [ok]

## From T1-15-ss-automation

- A journal is a note taken the moment something is learned, in one of four fixed kinds, each with its own form | "Ensure category is `architecture`, `error`, `pattern`, or `meta`" | journal.md:68 [ok]
- What each kind is for: a design choice before it is a formal decision record; a bug and its fix; a reusable way of doing something; a thought about how the work itself is done | "architecture - Design decisions, pre-ADR exploration ... error - Bug investigations and solutions ... pattern - Reusable code or workflow patterns ... meta - Process improvements, tooling" | journal.md:218-221 [ok]
- The error form ends in the lesson itself, held to one sentence | "**Lesson learned**: [One-sentence takeaway for future reference]" | journal.md:422-424 [ok]
- The journal holds interpretation; raw fact is a different record (see the observation below) | "Document interpreted knowledge" | metadata.yaml:641 [ok]
- A note is the first stage; it "graduates" into a lasting home chosen by its kind | "Tag for graduation: Add #to-adr, #to-skill, #to-claude-md" | journal.md:829 [ok]
- `evolve` reads the last 30 days of journals, observations, abstractions, validations and commits as its evidence | "find .claude/journals/ -name \"*.md\" -mtime -30" | evolve.md:625-650 [ok]
- How sure the review is decides how far a found pattern travels | "If HIGH confidence: Add to CLAUDE.md or skill - If MEDIUM: Monitor for more instances - If LOW: Note as potential pattern" | evolve.md:905-908 [ok]
- The whole chain from raw fact to rule | "/observe failure → /decompose failure → /journal error (after root cause found) → /abstract (extract pattern from multiple failures) → /evolve (update skills/principles if needed)" | observe.md:670-680 [unchecked]
- Many journals saying the same thing is itself the signal to graduate | "Multiple architecture journals document same trade-off ↓ /evolve architecture ↓ (detects recurring decision pattern) Proposes: Create decision heuristic in CLAUDE.md" | evolve.md:1365-1372 [ok]
- An observation is recorded without interpretation so that it can be argued with later | "/observe captures what happened so that future selves, agents, or evaluators can disagree safely." | observe.md:35 [ok]
- An observation is never edited; new information is a new record | "Don't edit observations after creation. If new information emerges, create a new observation or journal entry. Maintains chronological integrity." | observe.md:717 [ok]
- A failure record lists what is not yet known, as open boxes | "## What We DON'T Know Yet - [ ] Root cause (requires investigation)" | observe.md:407-412 [ok]
- State is captured before any fix is tried | "Before attempting fixes (capture state first)" | observe.md:96 [ok]
- Hidden behaviour is found by difference: record a baseline, poke everything, keep what is new | "new_events = fuzz_trace - baseline_trace" | extract-behavior.md:241-270 [ok]
- Sources are graded in three tiers, and age disqualifies | "Tier 1 (Primary sources) ... Tier 2 (Validated secondary) ... Tier 3 (Community)" | explore.md:444-461 [ok]

## From T1-16-ss-automation

- Five kinds of checkpoint, each writing to a different memory (person's answer, journal, commit, protocol, end of run) | "Checkpoints are **synchronization points** between cognitive processes and persistent memory. They're where transient insight becomes durable knowledge." | commands/run.md:665-677 [ok]
- A journal entry exists for what cannot be rebuilt afterwards: why a path was taken | "Preserve path-dependent decisions, rationale, and context that can't be reconstructed later." | commands/run.md:719 [ok]
- Two ways to know: derive what must be true from stated limits, or observe what is true; use both | "| **Question**" | commands/proof.md:70-82 [ok]
- A derivation cites the source of every premise and has a third result that lists the premises it lacks and how to get them | "Cannot prove or disprove theorem due to missing axioms." | commands/proof.md:198-201, 405-438 [ok-elsewhere]
- A counterexample offers three repairs: weaken the claim, change the member, or narrow "all" | "Option 3: Exclude processor from \"all\" claim" | commands/proof.md:333-336 [ok]
- A proven result still lists the assumptions it leans on | "- Assumes no other memory consumers" | commands/proof.md:281-284 [ok]
- Knowledge artifacts form a chain: observation (what happened), reproduction (how to trigger it again), journal (interpretation), abstraction (pattern), runbook (reusable procedure) | "Observations capture what happened; reproduction guides show how to trigger it again." | commands/reproduce.md:33, 905-924; commands/runbook.md:42-43 [ok]
- An observation has three kinds (execution, failure, behaviour) and each turns into a different guide | "`behavior` - Behavioral Pattern → Workflow Example" | commands/reproduce.md:61-102 [ok]
- Nothing is fixed before it can be made to happen again, with the exact commands and not a paraphrase | "Use exact commands from observation, not paraphrased versions." | commands/reproduce.md:956-976 [ok]
- Behaviour that reading cannot show is found by recording a baseline, provoking every candidate, and keeping what differs | "systematically pull out behavior that isn't visible through static inspection" | commands/squeeze.md:43, 66-111 [ok]

## From T1-17-ss-automation

- Knowledge sits in five layers ordered by how often it changes, from stable principles to session state | "Layer 1 (Principles): Rarely change, foundational" … "Layer 5 (Execution): Active session state" | diagrams/thinking-process-architecture.md:1125-1129 [ok]
- Execution feeds each upper layer by a named act (abstract then evolve; journal then document; observe then refine) | "Feedback loops: Execution results feed back to update higher layers" | diagrams/thinking-process-architecture.md:1131 (:1099-1101) [ok]
- Each kind of working note feeds one standing source: explorations to docs, journals to the principles file, observations to skills | "O2 -.->|Feeds back| S1" | diagrams/thinking-process-architecture.md:1032-1035 [ok]
- A cause is recorded as a chain, link by link, each link with its evidence and its own confidence | "Confidence level: How certain are we about this link?" | commands/trace.md:88 [ok]
- A causal chain ends only at a declared kind of end point | "Backward: Reach root cause (external input, configuration, user action)" | commands/trace.md:78 (:79 forward) [ok]
- Main cause and enabling conditions are kept apart at every link | "Primary cause: Main reason this occurred / Contributing factors: Conditions that enabled/amplified" | commands/trace.md:86-87 [ok]
- The kind of claim decides what evidence would prove or disprove it, and that is settled before collecting | "For each validation type, identify what evidence would prove/disprove" | commands/validate.md:183 [ok]
- Evidence is reported in three piles: for, against, and missing | "Inconclusive/Missing: [What we couldn't verify] [What data is missing]" | commands/validate.md:257-267 [ok]
- An inconclusive verdict states the missing evidence, how to get it and the risk of going on without it | "Risk: {risk of proceeding without validation}" | commands/validate.md:349-354 (:307-309) [ok]
- Counter-evidence is looked for on purpose | "Don't just look for confirmation. Actively seek evidence that contradicts your claim." | commands/validate.md:717 [ok]
- A verdict comes with the next action for each possible outcome | "If TRUE … If FALSE: DO NOT proceed with assumption … If PARTIALLY TRUE: Proceed with caution" | commands/validate.md:333-347 [ok]
- Four questions, four tools: what is true, what must be true, what would be true, what was decided | "\"What IS true now?\" … \"What MUST be true?\" … \"What WOULD BE true if...?\" … \"What WAS decided?\" | commands/what-if.md:97-100 [ok]
- Consolidation is a named act with four steps, ending in contradictions resolved and gaps named | "Gather → Understand → Consolidate → Communicate" | diagrams/thinking-process-architecture.md:698 (:702) [ok]

## From T1-18-ss-automation

- The same four questions are asked of any thing in any domain (what exists, how it looks, how things relate, how it responds), with tools bound per domain. | "Each domain provides tools/methods for extracting each layer." | domain_packs/registry.yaml:330 [ok]
- An observation is valid only after the observed thing has settled; the capture procedure is part of the check. | "All animated elements reached final state" | domain_packs/web-motion/verification.yaml:47 [ok]
- A cheap proxy tells whether an observation captured anything at all. | "Screenshot file size indicates content presence" | domain_packs/web-motion/verification.yaml:130 [ok]
- Known ways a check goes wrong are kept as symptom, cause, fix triples. | "cause: \"Screenshot taken mid-animation\" | domain_packs/web-motion/verification.yaml:164 [ok]
- Evidence has four named strengths (surface, content, observability, ground truth); an exit code is the weakest. | "Exit code is weakest evidence - verify through smoke tests and ground truth." | evolution/2026-01-03-deployment.md:384 [ok]
- Five layers of correctness: syntactic, semantic, boundary, configuration, intentional. | "**Layer 5**" | evolution/2026-01-03-boundary-framework-completion.md:203 [unchecked]
- A thing has a designed purpose; use that works but goes against the purpose is a fault with its own name. | "Using async Lambda for sync API → works but WRONG" | evolution/2026-01-03-boundary-verification-framework.md:136 [ok]
- A claim about a kind cannot be verified; it must be lowered to named instances first. | "**Limitation**: Too abstract to verify" | evolution/2026-01-03-boundary-verification-framework.md:250 [ok]
- What a thing is used for is read from which of its fields are actually read, not from what it says it stores. | "Understanding ticker_info usage revealed intent diverged from implementation:" | evolution/2026-01-02-ticker-resolution.md:463 [ok]

## From T1-19-ss-automation

- Knowledge climbs: observed pattern, abstraction, principle; each step needs counted instances and a stated confidence | "Action: Monitor for more instances before graduating to principles" | evolution/2026-01-05-data-visualization-principles.md:321 [ok]
- The written knowledge is reviewed on a clock against what is actually done, and the next review is dated | "Knowledge base status: CURRENT - Documentation matches actual practices" | evolution/2026-01-04-principle-first-architecture-complete.md:603 [ok]
- The review sorts findings into four classes: practice got better than the text, practice got worse, a new pattern, an abandoned pattern | "Positive drift: 3 patterns … Negative drift: 0 patterns … New patterns: 5 … Abandoned patterns: 0" | evolution/2026-01-04-principle-first-architecture-complete.md:559 [ok]
- Two ways to ground a claim, by deriving it and by observing it, and both are run | "\"What IS true?\" | evolution/2026-01-18-proof-command-integration.md:170 [ok]
- The pair in one example | "/proof \"Lambda can handle 100 req/s\" # Theoretical: should work … /validate \"Lambda handles 100 req/s\" # Empirical: does work" | evolution/2026-01-18-proof-command-integration.md:178 [ok]
- A decision is set beside earlier decisions of the same kind, with what came of them | "Note if outcome was successful or not" | evolution/2026-01-04-problem-statement-command.md:406 [ok]
- Text is checked like code before it is trusted | "Documentation copied from another project is as dangerous as copy-pasted code without understanding" | evolution/2026-01-19-cross-project-isolation.md:398 [ok]
- Not enough evidence counts as a gap, not as a pass | "Delta > 0 if runtime test fails OR evidence insufficient" | evolution/2026-01-19-invariant-behavioral-verification.md:349 [ok]
- Running comes first; reading the code is only a second confirmation | "Only AFTER runtime verification passes:" | evolution/2026-01-19-invariant-behavioral-verification.md:315 [ok]
- "It is the same as X" and "it works" are two kinds of claim with two procedures | "For SAMENESS Claims (Replications)" / "For FUNCTIONALITY Claims (New Features)" | evolution/2026-01-19-invariant-behavioral-verification.md:100 [ok-elsewhere]
- The way of looking decides what can be seen; the capture method is declared | "\"Full page screenshot\" is misleading - it captures full DOM, not full visual state" | evolution/2026-01-20-web-animation-capture.md:172 [ok]
- An observation is itself checked | "Must verify WHAT was captured, not just THAT capture occurred" | evolution/2026-01-20-web-animation-capture.md:121 [ok]
- A cheap sanity measure on an observation | "Quality heuristics help - file size is a quick sanity check" | evolution/2026-01-20-web-animation-capture.md:175 [ok]
- A calculation must be done in the same terms as the scale it is shown on | "Mathematical operations (regression) must use same domain as visualization axis" | evolution/2026-01-05-data-visualization-principles.md:64 [ok]
- Tidy test data hides faults; irregular data shows them | "Regular spacing hides domain mismatches" | evolution/2026-01-05-data-visualization-principles.md:105 [ok]
- The maker cannot see some faults | "Fresh eyes catch what implementer misses" | evolution/2026-01-05-data-visualization-principles.md:317 [ok]

## From T1-20-ss-automation

- Limits are checked at several stages by different methods (assumptions found, thresholds, by test, by derivation), never at one final gate | "False sense of single-point validation (constraints need continuous checking)" | 2025-12-27-bias-detection-and-constraint-checking-in-architecture.md:389 [ok]
- What must be true is stated on five stacked levels (configuration, infrastructure, data, service, user); it is verified from the bottom up and diagnosed from the top down | "Infrastructure issues at Level 3 cause symptoms at Level 0" | invariants/README.md:23 [ok]
- Two separate axes: the level a condition sits on, and the strength of the evidence for it | "Express verification criteria across 5 levels with 4 evidence layers" | invariants/schema.yaml:7 [ok]
- Evidence has four named strengths and each carries its own stated weakness | "Logs can lie or be incomplete" | invariants/schema.yaml:104 [ok]
- A confidence word is tied to how much was verified and how strongly | "HIGH: All levels verified to Layer 4" | invariants/TEMPLATE.md:86 [ok]
- Sameness allows a declared tolerance per measure, and each breach has a severity | "| Missing animation" | invariants/behavior-invariants.md:196 [ok]
- The order of evidence by strength is not the order to look in when diagnosing; go first to the record of what crossed the boundary | "would have revealed root cause immediately, but was checked last instead of second" | patterns/service-integration-verification.md:325 [ok]
- To learn whether something is loaded, plant a fact only it holds and ask for it, in a fresh session | "Ask Claude to perform task that ONLY test skill knows about" | 2025-12-25-claude-nested-skill-discovery.md:693 [ok]
- Ways of finding out a fact about a closed system are ranked; the model's own answer is quick and is not proof | "Cannot verify answer empirically (trust, not proof)" | 2025-12-25-claude-nested-skill-discovery.md:328 [ok]

## From T1-21-ss-automation

- A fifth evidence layer above ground truth, for platforms whose inner state cannot be seen | "verify through **execution behavior**, not just API response. \"Saved\" ≠ \"Active\"." | .claude/principles/integration-principles.md:233 [ok]
- When an integration fails, compare with a working example before reading the documentation | "Working code > documented behavior." | .claude/principles/integration-principles.md:166 [ok]
- A complete check on the wrong scope is its own failure | "Scope mismatch in requests (#28) leads to incomplete verification (#25)." | .claude/principles/meta-principles.md:160 [ok]
- A what-if lists the evidence against it and the evidence still missing | "## Contradicting Evidence" / "## Missing Evidence" | what-if/2025-12-30-cutover-to-new-scheduler-phase-3.md:425, :436 [ok]
- (a counter-case to our evidence rules) Evidence is shown only when it agrees with the conclusion, and its source is hidden | "Only shows backtesting when it **supports** the recommendation" / "NEVER mention the strategy name" | docs/BOT_REASONING_DESIGN.md:494, :704 [ok-elsewhere]
- Every number travels with where it stands in its own history | "Answers: \"Is this value unusual compared to history?\" | docs/BOT_REASONING_DESIGN.md:242 [ok]
